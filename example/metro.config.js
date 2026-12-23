const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const pkg = require('../package.json');

const root = path.resolve(__dirname, '..');
const modules = path.resolve(__dirname, 'node_modules');

const config = getDefaultConfig(__dirname);

// Watch the monorepo root so changes to the library's `src` are picked up.
config.watchFolders = [root];

// Make sure every file (both the example app and the library's `src`,
// which lives one level up but is watched/bundled directly) resolves
// shared deps (React, React Native, Reanimated, Worklets, SVG) from the
// same, single place: the example's own node_modules first, falling back
// to the repo root's hoisted node_modules for anything only installed
// there (e.g. dependencies Yarn hoisted because only one copy exists).
// `disableHierarchicalLookup` turns off Metro's default "walk up from the
// requesting file's directory" behavior, which would otherwise resolve
// `src/*` files (physically outside `example/`) against the repo root's
// node_modules while `App.tsx` resolves against the example's own,
// yielding two different copies of React/React Native and
// "Invalid hook call" errors.
config.resolver.nodeModulesPaths = [modules, path.resolve(root, 'node_modules')];
config.resolver.disableHierarchicalLookup = true;

// Resolve the library's package name straight to its TypeScript entry
// file, so the example always runs against current `src`, never the built
// `lib/` output. Mapping the package name to the *root directory* (e.g.
// via `extraNodeModules`) is not enough: Metro would then resolve the
// entry point using `resolverMainFields`, which for the web platform
// prefers `browser`/`main` (the compiled, possibly stale `lib/`) over the
// `react-native` field that points at `src`.
const libraryEntry = path.join(root, 'src', 'index.ts');
const defaultResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === pkg.name) {
    return { type: 'sourceFile', filePath: libraryEntry };
  }
  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
