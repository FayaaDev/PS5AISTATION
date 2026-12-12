const server = process.env.PS5LM_URL?.replace(/\/+$/, "");
const expectedModel = Bun.argv[2] || process.env.PS5LM_MODEL;
if (!server || !expectedModel) throw new Error("Set PS5LM_URL and pass the full model ID or set PS5LM_MODEL.");

const original = `export function normalizeInventory(rows) {
  const inventory = new Map();
  for (const row of rows) {
    const sku = String(row.sku).trim().toUpperCase();
    if (!sku || !Number.isFinite(row.units) || row.units < 0) continue;
    const prior = inventory.get(sku) ?? { sku, units: 0, locations: [] };
    prior.units += row.units;
    if (row.location && !prior.locations.includes(row.location)) {
      prior.locations.push(row.location);
    }
    inventory.set(sku, prior);
  }
  return [...inventory.values()].sort((a, b) => a.sku.localeCompare(b.sku));
}`;
const prompts = [
  {
    name: "code edit",
    messages: [
      { role: "user", content: "Here is our inventory helper. Repeat it verbatim before I send you a requested change.\n\n" + original },
      { role: "assistant", content: "```js\n" + original + "\n```" },
      { role: "user", content: "Make one surgical edit: if row.location is a string, trim its whitespace before checking it for duplicates and adding it. Ignore non-string and blank locations. Return the whole revised JavaScript function. Keep every other behavior and structure." },
    ],
  },
  {
    name: "fresh prose",
    messages: [
      { role: "user", content: "Write an original 240-word field journal entry from an engineer who is restoring a weather station on a remote island. Include a broken instrument, a physical test that distinguishes two causes, and a decision about whether the data can be trusted. Use concrete detail and no headings." },
    ],
  },
];

async function request(path, body) {
  const response = await fetch(server + path, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(90000),
  });
  if (!response.ok) throw new Error(`${path}: ${response.status} ${await response.text()}`);
  return response.json();
}

const models = await request("/v1/models");
const activeModel = models.data?.[0]?.id;
if (activeModel !== expectedModel) throw new Error(`Unexpected model: ${activeModel}`);
console.log(JSON.stringify({ activeModel }));

const fill = { temperature: 0, cache_prompt: false };
await request("/completion", { ...fill, prompt: "A short warmup:", n_predict: 8 });
for (let trial = 1; trial <= 2; trial++) {
  for (const { name, messages } of prompts) {
    const rendered = await request("/apply-template", { messages, chat_template_kwargs: { enable_thinking: false } });
    if (typeof rendered.prompt !== "string") throw new Error("No rendered chat prompt.");
    const result = await request("/completion", { ...fill, prompt: rendered.prompt, n_predict: 256, return_tokens: true });
    const t = result.timings;
    if (!(t?.predicted_n > 0 && Number.isFinite(t.predicted_per_second))) {
      throw new Error(`${name} returned no decode timing: ${JSON.stringify(t)}`);
    }
    console.log(JSON.stringify({
      name, trial, promptTokens: t.prompt_n, generatedTokens: t.predicted_n,
      prefillTps: t.prompt_per_second, decodeTps: t.predicted_per_second,
      draftTokens: t.draft_n, acceptedDraftTokens: t.draft_n_accepted,
      sample: trial === 1 ? result.content?.slice(0, 180) : undefined,
    }));
  }
}
