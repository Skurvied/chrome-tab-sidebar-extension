module.exports = function override(config, env) {
  // Disable code splitting for Chrome extension
  config.optimization.runtimeChunk = false;
  config.optimization.splitChunks = {
    cacheGroups: {
      default: false,
    },
  };

  // Return modified config
  return config;
};
