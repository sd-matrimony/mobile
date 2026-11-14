// Learn more https://docs.expo.io/guides/customizing-metro
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

/** @type {import('expo/metro-config').MetroConfig} */
const config = withNativewind(getDefaultConfig(__dirname), { warnings: "none" });

// react-native-css re-exports `react-native` through a fixed list that omits `AssetRegistry`,
// which expo-asset (used by expo-font / vector icons) imports. Give these packages the real module.
const bypassCssProxy = /[\\/]node_modules[\\/](expo-asset|expo-image)[\\/]/;
const nativewindResolve = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === "react-native" && bypassCssProxy.test(context.originModulePath)) {
    return context.resolveRequest(context, moduleName, platform);
  }
  return nativewindResolve
    ? nativewindResolve(context, moduleName, platform)
    : context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
