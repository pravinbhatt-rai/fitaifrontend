module.exports = ({ config }) => ({
  ...config,
  name: 'FitAI',
  slug: 'fitai',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'fitai',
  userInterfaceStyle: 'automatic',
  newArchEnabled: true,
  splash: {
    image: './assets/images/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#0f172a',
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.fitai.app',
    infoPlist: {
      NSCameraUsageDescription: 'FitAI uses the camera to analyse food photos.',
      NSPhotoLibraryUsageDescription: 'FitAI accesses your photo library to log food.',
      NSLocationWhenInUseUsageDescription: 'FitAI tracks your jog route to claim territory.',
      NSLocationAlwaysAndWhenInUseUsageDescription: 'FitAI tracks your jog route to claim territory.',
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/images/adaptive-icon.png',
      backgroundColor: '#0f172a',
    },
    package: 'com.fitai.app',
    permissions: [
      'CAMERA',
      'READ_EXTERNAL_STORAGE',
      'ACCESS_FINE_LOCATION',
      'ACCESS_COARSE_LOCATION',
    ],
  },
  web: {
    bundler: 'metro',
    output: 'static',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-font',
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        imageWidth: 200,
        resizeMode: 'contain',
        backgroundColor: '#0f172a',
      },
    ],
    'expo-location',
    [
      'expo-image-picker',
      {
        photosPermission: 'FitAI accesses your photo library to log food.',
        cameraPermission: 'FitAI uses the camera to analyse food photos.',
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
  extra: {
    apiUrl: process.env.EXPO_PUBLIC_API_URL,
    eas: {
      projectId: 'your-eas-project-id',
    },
  },
});
