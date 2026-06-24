module.exports = function (api) {
  api.cache(true);
  // babel-preset-expo auto-adds the react-native-worklets/reanimated plugin
  // (required by react-native-draggable-flatlist) when the package is present.
  return {
    presets: ['babel-preset-expo'],
  };
};
