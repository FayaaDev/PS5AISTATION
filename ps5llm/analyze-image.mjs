import { extname, resolve } from "node:path";

const model = "/data/PS5LM/models/Qwen3-VL-30B-A3B-Instruct-Q4_K_M.gguf";
const server = process.env.PS5LM_URL?.replace(/\/+$/, "");
const [path, ...words] = Bun.argv.slice(2);
const question = words.join(" ").trim();
if (!server || !path || !question) {
  throw new Error('Usage: PS5LM_URL=http://console:8081 bun ps5llm/analyze-image.mjs IMAGE_OR_MP4 "QUESTION"');
}

const types = { ".jpg": "jpeg", ".jpeg": "jpeg", ".png": "png", ".bmp": "bmp" };
const extension = extname(path).toLowerCase();
const video = extension === ".mp4";
const type = types[extension];
if (!type && !video) throw new Error("Use a JPEG, PNG, BMP, or MP4 file.");

const modelsResponse = await fetch(`${server}/v1/models`, { signal: AbortSignal.timeout(5000) });
if (!modelsResponse.ok) throw new Error(`PS5LM model list: HTTP ${modelsResponse.status}`);
const models = await modelsResponse.json();
const active = models.data?.find(entry => entry.id === model);
if (!active?.architecture?.input_modalities?.includes("image")) {
  throw new Error("Select Qwen3-VL with its vision projector in PS5LLM-MoE first.");
}

function imagePart(bytes, format) {
  if (!bytes.length) throw new Error("No image data was read.");
  return { type: "image_url", image_url: { url: `data:image/${format};base64,${Buffer.from(bytes).toString("base64")}` } };
}

const content = [];
if (video) {
  const ffmpeg = Bun.which("ffmpeg");
  const ffprobe = Bun.which("ffprobe");
  if (!ffmpeg || !ffprobe) throw new Error("MP4 input requires ffmpeg and ffprobe on this computer.");

  const input = resolve(path);
  const probe = await Bun.$`${ffprobe} -v error -select_streams v:0 -show_entries stream=duration,avg_frame_rate:format=duration -of json -i ${input}`.quiet().json();
  const track = probe.streams?.[0];
  const duration = Number(track?.duration) || Number(probe.format?.duration);
  if (!track || !Number.isFinite(duration) || duration <= 0) {
    throw new Error("The MP4 must contain a video track with a readable duration.");
  }

  const [frames, seconds] = (track.avg_frame_rate ?? "").split("/").map(Number);
  const frameInterval = frames > 0 && seconds > 0 ? seconds / frames : 0;
  const lastSeek = Math.max(0, duration - frameInterval);
  const timestamps = new Set([0.125, 0.375, 0.625, 0.875].map(fraction =>
    Math.min(duration * fraction, lastSeek).toFixed(3)
  ));
  for (const timestamp of timestamps) {
    const frame = await Bun.$`${ffmpeg} -v error -nostdin -ss ${timestamp} -i ${input} -map 0:v:0 -frames:v 1 -vf scale=448:448:force_original_aspect_ratio=decrease -f image2pipe -c:v mjpeg pipe:1`.quiet();
    content.push({ type: "text", text: `Video frame at ${timestamp}s:` }, imagePart(frame.stdout, "jpeg"));
  }
} else {
  content.push(imagePart(await Bun.file(path).bytes(), type));
}
content.push({ type: "text", text: question });

const response = await fetch(`${server}/v1/chat/completions`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model,
    messages: [{ role: "user", content }],
    max_tokens: 256,
    stream: false,
  }),
  signal: AbortSignal.timeout(300000),
});
if (!response.ok) throw new Error(`PS5LM: HTTP ${response.status} ${await response.text()}`);
const result = await response.json();
const answer = result.choices?.[0]?.message?.content?.trim();
if (!answer) throw new Error("PS5LM returned no answer.");
console.log(answer);
