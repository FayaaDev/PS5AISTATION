import { Resolver } from "node:dns/promises";
import { mkdtemp, rm } from "node:fs/promises";
import { BlockList, isIPv4 } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

const maxDownloadBytes = 19_000_000;
const maxPageBytes = 500_000;
const socksProxy = "socks5h://tor:9050";
const blocked = new BlockList();
for (const [address, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8],
  ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24],
  ["192.88.99.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
  ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 3],
]) {
  blocked.addSubnet(address, prefix);
}
const resolver = new Resolver({ timeout: 4000, tries: 1 });

export async function downloadRoute(input, resolve = host => resolver.resolve4(host)) {
  let url;
  try {
    url = new URL(input);
  } catch {
    throw new Error("Use a full HTTP or HTTPS URL.");
  }
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.port) {
    throw new Error("Use HTTP or HTTPS on its standard port, without a username or password.");
  }
  url.hash = "";
  const host = url.hostname.replace(/\.$/, "");
  url.hostname = host;
  if (host.endsWith(".onion")) {
    if (!/^[a-z2-7]{56}\.onion$/.test(host)) throw new Error("Use a valid v3 .onion address.");
    return { url, onion: true };
  }
  if (!host.includes(".") || /\.(localhost|local|internal|lan|home|test|invalid|example)$/.test(host)) {
    throw new Error("Only public internet addresses are supported.");
  }
  const addresses = isIPv4(host) ? [host] : await resolve(host).catch(() => []);
  if (!addresses.length || addresses.some(address => !isIPv4(address) || blocked.check(address))) {
    throw new Error("The site must resolve to a public IPv4 address.");
  }
  return { url, onion: false, address: addresses[0] };
}

async function retrieve(url, path, limit, expectedTor) {
  let route = await downloadRoute(url);
  const useTor = route.onion;
  if (expectedTor !== undefined && useTor !== expectedTor) {
    throw new Error(useTor ? "Use the onion reader for .onion websites." : "Use the public web reader for this URL.");
  }
  const deadline = Date.now() + 90_000;

  for (let redirects = 0; redirects <= 4; redirects++) {
    const seconds = Math.floor((deadline - Date.now()) / 1000);
    if (seconds < 1) throw new Error("The request timed out.");
    const port = route.url.protocol === "https:" ? 443 : 80;
    const network = useTor
      ? ["--proxy", socksProxy, "--noproxy", ""]
      : ["--noproxy", "*", "--resolve", `${route.url.hostname}:${port}:${route.address}`];
    // curl cannot auto-follow redirects: each destination must pass the same checks.
    const process = Bun.spawn([
      "curl", "--disable", "--silent", "--globoff", "--proto", "=http,https",
      "--connect-timeout", "25", "--max-time", String(seconds),
      "--max-filesize", String(limit), "--output", path, "--write-out", "%{json}",
      ...network, "--url", route.url.href,
    ], { stdout: "pipe", stderr: "ignore" });
    const [exitCode, output] = await Promise.all([process.exited, new Response(process.stdout).text()]);
    if (exitCode === 63) throw new Error(`The response is larger than ${limit.toLocaleString("en-US")} bytes.`);
    if (exitCode !== 0) {
      throw new Error(useTor ? "Couldn't reach the onion site through Tor." : "Couldn't reach the download URL.");
    }
    const info = JSON.parse(output);
    if ([301, 302, 303, 307, 308].includes(info.http_code) && info.redirect_url) {
      route = await downloadRoute(info.redirect_url);
      if (route.onion !== useTor) throw new Error("Redirects between public and onion sites are blocked.");
      continue;
    }
    if (info.http_code < 200 || info.http_code >= 300) throw new Error(`The site returned HTTP ${info.http_code}.`);
    const file = Bun.file(path);
    if (!(await file.exists()) || file.size === 0 || file.size > limit) throw new Error("The response contains no usable file.");
    return { file, url: route.url, type: info.content_type?.split(";")[0].trim().toLowerCase() };
  }
  throw new Error("The site redirected too many times.");
}

export async function useInternet(tool, url, deliver) {
  const directory = await mkdtemp(join(tmpdir(), "telegram-internet-"));
  try {
    const expectedTor = { read_onion_page: true, read_web_page: false }[tool];
    const readPage = expectedTor !== undefined;
    const { file, url: finalUrl, type } = await retrieve(
      url, join(directory, "response"), readPage ? maxPageBytes : maxDownloadBytes, expectedTor,
    );
    if (!readPage) {
      const filename = finalUrl.pathname.split("/").at(-1).replace(/[^a-zA-Z0-9._-]/g, "_").slice(-100);
      await deliver({ file, filename: filename && !/^\.+$/.test(filename) ? filename : "download" });
      return;
    }
    let text = await file.text();
    if (type === "text/html" || type === "application/xhtml+xml") {
      const parts = [];
      await new HTMLRewriter()
        .on("script, style, noscript, template, svg", { element: element => element.remove() })
        .on("body", { text: chunk => parts.push(chunk.text) })
        .transform(new Response(text)).text();
      text = parts.join(" ");
    } else if (!type?.startsWith("text/") && type !== "application/json") {
      throw new Error("This isn't a text page. Ask for the file as an attachment instead.");
    }
    text = text.replace(/\s+/gu, " ").trim();
    if (!text) throw new Error("The page contains no readable text.");
    await deliver({ text: text.length > 3000 ? `${text.slice(0, 3000)}…` : text });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
