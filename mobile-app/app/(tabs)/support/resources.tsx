// Resources (Figma: "Support 02"). Tap a topic to read a short guide.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import ArrowRightDark from '../../../assets/icons/arrow-right-dark.svg';
import ResourceShield from '../../../assets/icons/resource-shield.svg';
import { SupportHeader } from '@/components/features/SupportHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { Card } from '@/components/ui/Card';
import { IconTile } from '@/components/ui/IconTile';
import { resources } from '@/data/resources';
import { colors, radius, spacing, textStyle } from '@/theme';

export default function ResourcesScreen() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <TabScreen>
      <SupportHeader current="resources" />

      <View style={styles.list}>
        {resources.map((r) => {
          const expanded = open === r.id;
          return (
            <Card key={r.id} rounded={radius.list} style={styles.card}>
              <Pressable
                onPress={() => setOpen(expanded ? null : r.id)}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                style={styles.row}
              >
                <IconTile tone="pink" size={42} rounded={radius.sm + 2}>
                  <ResourceShield />
                </IconTile>
                <Text style={styles.title}>{r.title}</Text>
                <View style={expanded && styles.arrowOpen}>
                  <ArrowRightDark />
                </View>
              </Pressable>
              {expanded ? <Text style={styles.body}>{r.body}</Text> : null}
            </Card>
          );
        })}
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: spacing.lg, gap: spacing.sm + 2 },
  card: { overflow: 'hidden' },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  title: { ...textStyle('bodyStrong'), color: '#50465D', flex: 1 },
  arrowOpen: { transform: [{ rotate: '90deg' }] },
  body: {
    ...textStyle('body'),
    fontSize: 14,
    color: colors.textBody,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
});
