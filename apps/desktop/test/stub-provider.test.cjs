const assert = require("node:assert/strict");
const test = require("node:test");

test("stub provider returns a canned OpenAI-shaped completion", async () => {
  const { startStubProvider } = await import("../../../scripts/stub-provider.mjs");
  const stub = await startStubProvider();
  try {
    const response = await fetch(`${stub.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        authorization: "Bearer stub",
        "content-type": "application/json",
      },
      body: JSON.stringify({ model: "godrick-stub", messages: [] }),
    });
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.object, "chat.completion");
    assert.equal(body.choices[0].message.content, "stub round-trip ok");
  } finally {
    await new Promise((resolve, reject) => stub.server.close((error) => (error ? reject(error) : resolve())));
  }
});
