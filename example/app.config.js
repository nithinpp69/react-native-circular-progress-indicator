// The docs site serves the web build under a sub-path (GitHub Pages); set
// EXPO_BASE_URL at export time, e.g. EXPO_BASE_URL=/repo/app.
module.exports = ({ config }) => ({
  ...config,
  experiments: {
    ...config.experiments,
    ...(process.env.EXPO_BASE_URL
      ? { baseUrl: process.env.EXPO_BASE_URL }
      : {}),
  },
});
