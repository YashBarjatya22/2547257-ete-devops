"use strict";

const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const createServer = require("./server");

let server;
let baseUrl;

before(async () => {
  server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("serves the Cats vs Dogs page", async () => {
  const response = await fetch(baseUrl);
  assert.equal(response.status, 200);
  const page = await response.text();
  assert.match(page, /<h1>Cats vs Dogs<\/h1>/);
  assert.match(page, /Version 1\.0\.1/);
});

test("reports healthy status at /healthz", async () => {
  const response = await fetch(`${baseUrl}/healthz`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("returns 404 for an unknown route", async () => {
  const response = await fetch(`${baseUrl}/not-a-route`);
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: "Not found" });
});
