class NoHealthyProvider extends Error {
  constructor(attempts) {
    super("No healthy provider is available.");
    this.name = "NoHealthyProvider";
    this.attempts = attempts;
  }
}

function chatCompletionsUrl(baseUrl) {
  const url = new URL(baseUrl);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new TypeError("Provider URL must use HTTP or HTTPS.");
  }
  const basePath = url.pathname.replace(/\/+$/, "");
  url.pathname = `${basePath}/chat/completions`;
  url.search = "";
  url.hash = "";
  return url;
}

function createRouter({ providers, fetchImpl = globalThis.fetch, failureThreshold = 2, cooldownMs = 90000, now = Date.now }) {
  if (!Array.isArray(providers)) throw new TypeError("providers must be an ordered array.");
  if (typeof fetchImpl !== "function") throw new TypeError("fetchImpl must be a function.");
  if (!Number.isInteger(failureThreshold) || failureThreshold < 1) {
    throw new TypeError("failureThreshold must be a positive integer.");
  }
  if (!Number.isFinite(cooldownMs) || cooldownMs < 0) {
    throw new TypeError("cooldownMs must be a non-negative number.");
  }

  const entries = providers.map((provider) => {
    if (!provider || typeof provider.id !== "string" || !provider.id) {
      throw new TypeError("Each provider needs a non-empty id.");
    }
    if (typeof provider.baseUrl !== "string" || !provider.baseUrl) {
      throw new TypeError(`Provider ${provider.id} needs a baseUrl.`);
    }
    return provider;
  });
  if (new Set(entries.map((entry) => entry.id)).size !== entries.length) {
    throw new TypeError("Provider ids must be unique.");
  }

  const health = new Map(entries.map((entry) => [entry.id, { failures: 0, cooldownUntil: 0 }]));

  async function route(request) {
    const attempts = [];
    for (const entry of entries) {
      if (entry.enabled === false) continue;
      const state = health.get(entry.id);
      if (state.cooldownUntil > now()) continue;

      try {
        const headers = { "content-type": "application/json" };
        if (entry.apiKey) headers.authorization = `Bearer ${entry.apiKey}`;
        const response = await fetchImpl(chatCompletionsUrl(entry.baseUrl), {
          method: "POST",
          headers,
          body: JSON.stringify(request),
        });
        if (!response.ok) throw new Error(`Provider returned HTTP ${response.status}.`);
        const result = await response.json();
        state.failures = 0;
        state.cooldownUntil = 0;
        return {
          entry: { id: entry.id, label: entry.label ?? entry.id },
          response: result,
        };
      } catch (error) {
        state.failures += 1;
        attempts.push({ id: entry.id, failures: state.failures });
        if (state.failures >= failureThreshold) state.cooldownUntil = now() + cooldownMs;
      }
    }
    throw new NoHealthyProvider(attempts);
  }

  return Object.freeze({ route });
}

module.exports = { NoHealthyProvider, createRouter };
