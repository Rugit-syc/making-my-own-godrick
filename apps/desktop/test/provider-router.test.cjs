const assert = require("node:assert/strict");
const test = require("node:test");
const { NoHealthyProvider, createProviderRouter } = require("../providers/index.cjs");

async function withStub(run) {
  const { startStubProvider } = await import("../../../scripts/stub-provider.mjs");
  const stub = await startStubProvider();
  try {
    await run(stub.baseUrl);
  } finally {
    await new Promise((resolve, reject) => stub.server.close((error) => (error ? reject(error) : resolve())));
  }
}

function entry(id, baseUrl) {
  return { id, baseUrl, apiKey: "stub" };
}

function request() {
  return { model: "godrick-stub", messages: [{ role: "user", content: "route" }] };
}

test("router honors configured order and selects the first healthy provider", async () => {
  await withStub(async (baseUrl) => {
    const calls = [];
    const router = createProviderRouter(
      { providers: [entry("first", baseUrl), entry("second", baseUrl)] },
      {
        fetchImpl: (url, options) => {
          calls.push(String(url));
          return fetch(url, options);
        },
      },
    );
    const routed = await router.route(request());
    assert.equal(routed.entry.id, "first");
    assert.equal(routed.response.choices[0].message.content, "stub round-trip ok");
    assert.equal(calls.length, 1);
  });
});

test("router falls through an unhealthy first provider to the next entry", async () => {
  await withStub(async (baseUrl) => {
    const router = createProviderRouter(
      { providers: [entry("unhealthy", `${baseUrl}/missing`), entry("healthy", baseUrl)] },
      { failureThreshold: 1 },
    );
    const routed = await router.route(request());
    assert.equal(routed.entry.id, "healthy");
  });
});

test("router skips a provider after its consecutive-failure threshold", async () => {
  await withStub(async (baseUrl) => {
    let firstAttempts = 0;
    let clock = 0;
    const router = createProviderRouter(
      { providers: [entry("unhealthy", `${baseUrl}/missing`), entry("healthy", baseUrl)] },
      {
        failureThreshold: 2,
        cooldownMs: 1000,
        now: () => clock,
        fetchImpl: (url, options) => {
          if (String(url).includes("/missing/")) firstAttempts += 1;
          return fetch(url, options);
        },
      },
    );

    assert.equal((await router.route(request())).entry.id, "healthy");
    clock = 1;
    assert.equal((await router.route(request())).entry.id, "healthy");
    assert.equal(firstAttempts, 2);
    clock = 2;
    assert.equal((await router.route(request())).entry.id, "healthy");
    assert.equal(firstAttempts, 2);
  });
});

test("router throws typed NoHealthyProvider when every entry fails", async () => {
  await withStub(async (baseUrl) => {
    const router = createProviderRouter(
      { providers: [entry("one", `${baseUrl}/missing`), entry("two", `${baseUrl}/also-missing`)] },
      { failureThreshold: 1 },
    );
    await assert.rejects(router.route(request()), (error) => {
      assert.ok(error instanceof NoHealthyProvider);
      assert.deepEqual(error.attempts.map((attempt) => attempt.id), ["one", "two"]);
      return true;
    });
  });
});

test("router retries after cooldown and resets health after success", async () => {
  await withStub(async (baseUrl) => {
    let clock = 0;
    let calls = 0;
    const router = createProviderRouter(
      { providers: [entry("recovering", baseUrl)] },
      {
        failureThreshold: 1,
        cooldownMs: 100,
        now: () => clock,
        fetchImpl: (url, options) => {
          calls += 1;
          if (clock < 100) return Promise.reject(new Error("offline"));
          return fetch(url, options);
        },
      },
    );

    await assert.rejects(router.route(request()), NoHealthyProvider);
    clock = 50;
    await assert.rejects(router.route(request()), NoHealthyProvider);
    assert.equal(calls, 1);
    clock = 101;
    assert.equal((await router.route(request())).entry.id, "recovering");
    clock = 102;
    assert.equal((await router.route(request())).entry.id, "recovering");
    assert.equal(calls, 3);
  });
});
