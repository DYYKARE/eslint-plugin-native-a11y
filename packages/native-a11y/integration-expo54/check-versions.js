// Fails the run if these tests aren't using Expo SDK 54's React Native and React.
const rn = require('react-native/Libraries/Core/ReactNativeVersion').version;
const react = require('react').version;
if (`${rn.major}.${rn.minor}` !== '0.81' || !react.startsWith('19.1.')) {
  throw new Error(`expected React Native 0.81 and React 19.1, got ${rn.major}.${rn.minor}.${rn.patch} and ${react}`);
}
