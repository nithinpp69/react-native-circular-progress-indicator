import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  mirror: { transform: [{ scaleX: -1 }] },
  noMirror: { transform: [{ scaleX: 1 }] },
});

export default styles;
