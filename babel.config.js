module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind', worklets: false }],
      'nativewind/babel',
    ],
    plugins: [
      [
        'module-resolver',
        {
          root: ['.'],
          alias: {
            '@': './',
            '@/app': './app',
            '@/features': './features',
            '@/services': './services',
            '@/store': './store',
            '@/hooks': './hooks',
            '@/components': './components',
            '@/constants': './constants',
            '@/utils': './utils',
            '@/animations': './animations',
            '@/providers': './providers',
            '@/types': './types',
          },
        },
      ],
      'react-native-reanimated/plugin',
    ],
  };
};
