import { Image, Pressable, Switch, Text, TextInput, View } from 'react-native';

export function Screen({ close, save, ids }) {
  return (
    <View>
      <Pressable onPress={close}>
        <CloseIcon />
      </Pressable>
      <Pressable onPress={save} accessibilityRole="button">
        <Text allowFontScaling={false}>Save</Text>
      </Pressable>
      <View role="clickable" aria-hidden="true" aria-describedby="hint" />
      <Pressable testID={ids.save} accessibilityLabel={ids.save} accessibilityRole="button">
        <Text>Save</Text>
      </Pressable>
      <Text maxFontSizeMultiplier={1.2}>Small cap</Text>
      <TextInput />
      <View accessible={true}>
        <Pressable accessibilityRole="button"><Text>Inner</Text></Pressable>
      </View>
      <Image source={{ uri: 'https://example.com/a.png' }} />
      <View accessibilityState={{ disabled: 'yes' }} accessibilityValue={{ min: 0, max: 10 }} />
      <View
        accessibilityActions={[{ name: 'activate' }, { name: 'escape' }]}
        onAccessibilityAction={(event) => {
          switch (event.nativeEvent.actionName) {
            case 'activate':
              save();
              break;
          }
        }}
      />
      <View
        accessibilityActions={[{ name: 'activate' }, { name: 'escape' }]}
        onAccessibilityAction={(event) => {
          switch (event.nativeEvent.actionName) {
            case 'activate':
              save();
              break;
          }
          close(event);
        }}
      />
      <Switch value={true} />
      <Slider x={0} />
    </View>
  );
}

function Slider({ x }) {
  return <View style={{ left: x }} />;
}
