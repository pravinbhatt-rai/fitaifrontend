// Web stub for react-native-maps — the map game runs on iOS/Android only.
const React = require('react');
const { View, Text } = require('react-native');

const MapPlaceholder = (props) =>
  React.createElement(
    View,
    {
      style: [
        { backgroundColor: '#1A1636', borderRadius: 12, alignItems: 'center', justifyContent: 'center', minHeight: 200 },
        props.style,
      ],
    },
    React.createElement(
      Text,
      { style: { color: '#A89CC8', fontSize: 14, textAlign: 'center', padding: 16 } },
      '🗺️ Interactive map is available on the iOS and Android apps.\nInstall Expo Go on your phone to play.',
    ),
  );

MapPlaceholder.displayName = 'MapView';

module.exports = MapPlaceholder;
module.exports.default = MapPlaceholder;
module.exports.Marker = () => null;
module.exports.Polygon = () => null;
module.exports.Polyline = () => null;
module.exports.Circle = () => null;
module.exports.PROVIDER_DEFAULT = null;
module.exports.PROVIDER_GOOGLE = null;
