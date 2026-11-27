// Quick Exit destination: a plain notes screen with no HashGuard branding,
// so the app looks harmless if someone glances at it.
// Press and hold the "Notes" title to go back to the lock screen.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/store/useAuthStore';
import { fontFamilyFor } from '@/theme';

const font = (w: 'regular' | 'bold') => fontFamilyFor('en', w);

const initialItems = ['Milk', 'Bread', 'Rice', 'Bananas', 'Tea', 'Notebook for school'];

export default function NeutralScreen() {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const lock = useAuthStore((s) => s.lock);

  return (
    <SafeAreaView style={styles.root}>
      <Pressable onLongPress={() => {
          lock();
          router.replace('/lock');
        }} delayLongPress={800} accessibilityRole="header">
        <Text style={styles.title}>Notes</Text>
      </Pressable>
      <Text style={styles.subtitle}>Shopping list</Text>
      <ScrollView contentContainerStyle={styles.list}>
        {initialItems.map((item) => {
          const done = checked.has(item);
          return (
            <Pressable
              key={item}
              onPress={() =>
                setChecked((prev) => {
                  const next = new Set(prev);
                  if (next.has(item)) next.delete(item);
                  else next.add(item);
                  return next;
                })
              }
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
              style={styles.row}
            >
              <View style={[styles.box, done && styles.boxDone]} />
              <Text style={[styles.item, done && styles.itemDone]}>{item}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAFAF7', paddingHorizontal: 20 },
  title: { fontFamily: font('bold'), fontSize: 30, color: '#222', marginTop: 16 },
  subtitle: { fontFamily: font('regular'), fontSize: 15, color: '#777', marginTop: 2 },
  list: { paddingVertical: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    borderBottomWidth: 1,
    borderBottomColor: '#ECECE6',
  },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: '#B5B5AE' },
  boxDone: { backgroundColor: '#B5B5AE' },
  item: { fontFamily: font('regular'), fontSize: 17, color: '#222' },
  itemDone: { color: '#999', textDecorationLine: 'line-through' },
});
