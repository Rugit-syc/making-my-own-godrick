const { NoHealthyProvider, createRouter } = require("./router.cjs");

function createProviderRouter(config, options) {
  if (!config || !Array.isArray(config.providers)) {
    throw new TypeError("Provider config must contain an ordered providers array.");
  }
  return createRouter({ ...options, providers: config.providers });
}

module.exports = { NoHealthyProvider, createProviderRouter };
