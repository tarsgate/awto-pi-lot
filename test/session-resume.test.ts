import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { discoverAndLoadExtensions } from "@earendil-works/pi-coding-agent";

const entry = fileURLToPath(new URL("../index.ts", import.meta.url));

test("a replacement extension runtime registers startup models without fetching or logging", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "pi-as-you-go-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  process.env.NANOGPT_API_KEY = "test"; // Do not read the user's auth.json.
  const requests = t.mock.method(globalThis, "fetch", async (input: Parameters<typeof fetch>[0]) => {
    const url = input instanceof Request ? input.url : input.toString();
    const model = url.startsWith("https://api.ppq.ai/")
      ? { id: "auto", name: "Auto", pricing: {}, context_length: 8192 }
      : {
          id: "auto-model",
          capabilities: {},
          pricing: {},
          context_length: 8192,
        };
    return Response.json({ data: [model] });
  });
  const log = t.mock.method(console, "log", () => {});
  const error = t.mock.method(console, "error", () => {});

  async function load() {
    const { errors, runtime } = await discoverAndLoadExtensions(
      [entry],
      dir,
      dir
    );
    assert.deepEqual(errors, []);
    return Object.fromEntries(
      runtime.pendingProviderRegistrations.map(({ name, config }) => [
        name,
        config.models?.map((model) => model.id),
      ])
    );
  }

  const startup = await load();
  assert.deepEqual(startup, { ppq: ["auto"], nanogpt: ["auto-model"] });
  assert.equal(requests.mock.callCount(), 2);
  assert.ok(log.mock.callCount() > 0);
  log.mock.resetCalls();

  assert.deepEqual(await load(), startup);
  assert.equal(requests.mock.callCount(), 2);
  assert.equal(log.mock.callCount(), 0);
  assert.equal(error.mock.callCount(), 0);
});
