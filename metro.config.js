// eslint-disable-next-line @typescript-eslint/no-require-imports
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Firebase JS SDK: its packages ship .cjs builds and an exports map that
// Metro's package-exports resolution trips over ("Unable to resolve
// firebase/auth", "Component auth has not been registered yet"). The
// documented fix is to resolve via the classic main/react-native fields
// and let Metro read .cjs sources.
config.resolver.sourceExts.push('cjs');
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
