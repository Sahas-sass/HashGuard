// On-device fingerprinting demonstration.
import { StyleSheet, Text, View } from 'react-native';

export default function FingerprintScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fingerprint</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF8FB' },
  title: { fontSize: 22, fontWeight: '600', color: '#393047' },
});
