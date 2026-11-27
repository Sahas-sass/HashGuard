// Root layout: fonts, i18n, PIN-lock gate and providers will be added here.
import { Stack } from 'expo-router';

export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
