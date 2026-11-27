// Home (Figma: "Home"). Greeting, hero card, quick actions, recent activity
// and a support call-out.
import { router, type Href } from 'expo-router';
import type { FC, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { SvgProps } from 'react-native-svg';

import ArrowRightPurple from '../../../assets/icons/arrow-right-purple.svg';
import ArrowRightWhiteSm from '../../../assets/icons/arrow-right-white-sm.svg';
import CardArrow from '../../../assets/icons/card-arrow.svg';
import BellIcon from '../../../assets/icons/home-bell.svg';
import HeroShield from '../../../assets/icons/home-hero-shield.svg';
import ProfileIcon from '../../../assets/icons/home-profile.svg';
import SupportPeople from '../../../assets/icons/home-support-people.svg';
import EvidencePlusIcon from '../../../assets/icons/tile-evidence-plus.svg';
import GearIcon from '../../../assets/icons/tile-gear.svg';
import LockIcon from '../../../assets/icons/tile-lock.svg';
import ShieldCheckIcon from '../../../assets/icons/tile-shield-check.svg';
import SparklesIcon from '../../../assets/icons/tile-sparkles.svg';
import { EmptyState } from '@/components/layout/EmptyState';
import { SectionTitle } from '@/components/layout/ScreenHeader';
import { TabScreen } from '@/components/layout/TabScreen';
import { BrandMark } from '@/components/ui/BrandMark';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip, type ChipTone } from '@/components/ui/Chip';
import { GradientView } from '@/components/ui/GradientView';
import { IconTile } from '@/components/ui/IconTile';
import { ListGroup, ListRow } from '@/components/ui/ListRow';
import { useDataStore } from '@/store/useDataStore';
import { useProfileStore } from '@/store/useProfileStore';
import type { TimelineCategory } from '@/types';
import { formatWhen } from '@/utils/format';
import { cardGap, colors, font, gradients, radius, shadows, spacing, textStyle } from '@/theme';

type Action = { title: string; description: string; icon: FC<SvgProps>; href: Href };

const actions: Action[] = [
  {
    title: 'home.quickCheckTitle',
    description: 'home.quickCheckBody',
    icon: ShieldCheckIcon,
    href: '/quick-check/1',
  },
  {
    title: 'home.assistantTitle',
    description: 'home.assistantBody',
    icon: SparklesIcon,
    href: '/threat-assistant',
  },
  {
    title: 'home.evidenceTitle',
    description: 'home.evidenceBody',
    icon: LockIcon,
    href: '/evidence/new',
  },
  {
    title: 'home.privacyTitle',
    description: 'home.privacyBody',
    icon: GearIcon,
    href: '/privacy-checkup',
  },
];

const activityStyle: Record<TimelineCategory, { icon: FC<SvgProps>; status: string; tone: ChipTone }> = {
  evidence: { icon: EvidencePlusIcon, status: 'home.statusSecured', tone: 'brand' },
  reports: { icon: ShieldCheckIcon, status: 'home.statusReady', tone: 'success' },
  updates: { icon: ShieldCheckIcon, status: 'home.statusUpdated', tone: 'lavender' },
};

export default function HomeScreen() {
  const { t } = useTranslation();
  const nickname = useProfileStore((s) => s.nickname);
  const timeline = useDataStore((s) => s.timeline);
  const recent = timeline.slice(0, 2);

  return (
    <TabScreen>
      {/* Header */}
      <View style={styles.header}>
        <BrandMark size={34} />
        <View style={styles.headerActions}>
          <CircleButton label={t('home.notifications')}>
            <BellIcon />
            <View style={styles.badgeDot} />
          </CircleButton>
          <CircleButton label={t('home.profile')} onPress={() => router.push('/profile')}>
            <ProfileIcon />
          </CircleButton>
        </View>
      </View>

      <Text style={styles.greeting} accessibilityRole="header">
        {nickname ? t('home.greetingName', { name: nickname }) : t('home.greeting')}
      </Text>
      <Text style={styles.greetingSub}>{t('home.greetingSub')}</Text>

      {/* Hero */}
      <GradientView colors={gradients.hero.colors} angle={gradients.hero.angle} style={styles.hero}>
        <View style={styles.heroText}>
          <Text style={styles.heroEyebrow}>{t('home.heroEyebrow')}</Text>
          <Text style={styles.heroTitle}>{t('home.heroTitle')}</Text>
          <Text style={styles.heroBody}>{t('home.heroBody')}</Text>
          <Button
            label={t('home.heroCta')}
            size="sm"
            iconRight={<ArrowRightWhiteSm />}
            onPress={() => router.push('/quick-check/1')}
            style={styles.heroButton}
          />
        </View>
        <View style={styles.heroBlob}>
          <HeroShield />
        </View>
      </GradientView>

      {/* Quick actions */}
      <SectionTitle title={t('home.actionsTitle')} />
      <View style={styles.grid}>
        {actions.map(({ title, description, icon: Icon, href }) => (
          <Card
            key={title}
            onPress={() => router.push(href)}
            accessibilityLabel={`${t(title)}. ${t(description)}`}
            style={styles.actionCard}
          >
            <View style={styles.actionTop}>
              <IconTile tone="lavender" size={42} rounded={radius.md}>
                <Icon />
              </IconTile>
              <CardArrow />
            </View>
            <Text style={styles.actionTitle}>{t(title)}</Text>
            <Text style={styles.actionDescription}>{t(description)}</Text>
          </Card>
        ))}
      </View>

      {/* Recent activity */}
      <SectionTitle title={t('home.recentTitle')} actionLabel={t('home.viewAll')} onAction={() => router.push('/evidence/timeline')} />
      {recent.length === 0 ? (
        <EmptyState title={t('home.emptyTitle')} body={t('home.emptyBody')} />
      ) : (
        <ListGroup>
          {recent.map((e) => {
            const { icon: Icon, status, tone } = activityStyle[e.category];
            return (
              <ListRow
                key={e.id}
                title={t(`events.${e.title}`, { defaultValue: e.title })}
                subtitle={`${formatWhen(e.createdAt)} · ${t('common.onDevice')}`}
                icon={<Icon />}
                iconTone="pink"
                right={<Chip label={t(status)} tone={tone} />}
              />
            );
          })}
        </ListGroup>
      )}

      {/* Support call-out */}
      <Pressable
        onPress={() => router.push('/support')}
        accessibilityRole="button"
        accessibilityLabel={`${t('home.supportTitle')} ${t('home.supportBody')}`}
        style={({ pressed }) => [styles.support, pressed && styles.pressed]}
      >
        <IconTile tone="white" size={48} rounded={radius.md + 2}>
          <SupportPeople />
        </IconTile>
        <View style={styles.supportText}>
          <Text style={styles.supportTitle}>{t('home.supportTitle')}</Text>
          <Text style={styles.supportBody}>{t('home.supportBody')}</Text>
        </View>
        <ArrowRightPurple />
      </Pressable>
    </TabScreen>
  );
}

function CircleButton({ label, onPress, children }: { label: string; onPress?: () => void; children: ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.circleButton, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerActions: { flexDirection: 'row', gap: spacing.sm },
  circleButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  pressed: { opacity: 0.8 },

  greeting: {
    fontFamily: font('bold'),
    fontSize: 20,
    lineHeight: 28,
    color: colors.textHeading,
    marginTop: spacing.sm,
  },
  greetingSub: { ...textStyle('caption'), fontSize: 13, color: colors.textSecondary },

  hero: {
    marginTop: spacing.lg,
    minHeight: 190,
    borderRadius: radius.hero,
    padding: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    ...shadows.hero,
  },
  heroText: { flex: 1, paddingRight: spacing.sm },
  heroEyebrow: { ...textStyle('overline'), color: colors.textEyebrow },
  heroTitle: {
    fontFamily: font('regular'),
    fontSize: 27,
    lineHeight: 34,
    letterSpacing: -1,
    color: colors.textHeading,
    marginTop: spacing.xs,
  },
  heroBody: { ...textStyle('caption'), fontSize: 13, lineHeight: 19, color: colors.textBody, marginTop: spacing.xs },
  heroButton: { marginTop: spacing.md },
  heroBlob: {
    width: 84,
    height: 84,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 50,
    borderBottomRightRadius: 45,
    borderBottomLeftRadius: 38,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: cardGap },
  actionCard: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 136,
    padding: spacing.md + 2,
  },
  actionTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  actionTitle: { ...textStyle('subheading'), fontSize: 15, color: colors.textTitle, marginTop: spacing.md },
  actionDescription: { ...textStyle('caption'), color: colors.textSecondary, marginTop: 2 },

  support: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.list,
    backgroundColor: colors.surfacePinkSoft,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  supportText: { flex: 1 },
  supportTitle: { ...textStyle('subheading'), color: colors.textHeading },
  supportBody: { ...textStyle('caption'), color: colors.textSecondary, marginTop: 2 },
});
