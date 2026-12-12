import assert from "node:assert/strict";
import { dirname, join } from "node:path";

const files = new Set((await Bun.$`git ls-files -z`.text()).split("\0").filter(Boolean));
let links = 0;
let profiles = 0;
for (const path of files) {
  assert(!/(^|\/)(\.env|env\.md|secrets|.*\.(gguf|pkg|pem|key))($|\/)/i.test(path), `Private artifact: ${path}`);
  const text = await Bun.file(path).text();
  if (path.endsWith(".json")) JSON.parse(text);
  if (/\.ya?ml$/.test(path)) Bun.YAML.parse(text);
  if (path.endsWith(".md")) {
    for (const [, link] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:|#)/.test(link)) continue;
      const target = join(dirname(path), decodeURIComponent(link.split("#")[0]));
      assert(files.has(target), `${path}: missing ${target}`);
      links++;
    }
  }
  if (path.endsWith(".args")) {
    const args = text.trim().split("\n");
    const value = flag => args[args.indexOf(flag) + 1];
    const [, size] = path.match(/-(\d+)k\.args$/);
    assert.equal(Number(value("-c")), Number(size) * 1024, path);
    assert(args.includes("--moe-stream") && !args.includes(""), path);
    const folder = path.includes("/huihui-") ? "huihui/" : "";
    assert.equal(value("-m"), `/data/PS5LM/models/${folder}Qwen4-35B-A3B-UD-IQ2_XXS-00001-of-00002.gguf`, path);
    profiles++;
  }
}
assert(profiles > 0 && links > 0, "Run from the repository root");
console.log(`Checked ${files.size} files, ${links} local links, ${profiles} profiles`);
