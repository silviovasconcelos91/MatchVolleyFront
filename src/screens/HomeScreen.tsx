import React from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, FONT_SIZE, RADIUS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useCachedMatch } from '../hooks/useCachedMatch';
import type { CachedMatch } from '../data/matchCache';
import { confirmAction } from '../components/confirmAction';
import ResumeMatchCard from '../components/ResumeMatchCard';

type Props = {
  onNewMatch:      () => void;
  onResume:        (cached: CachedMatch) => void;
  onManagePlayers: () => void;
  onStats:         () => void;
};

function HomeScreen({ onNewMatch, onResume, onManagePlayers, onStats }: Props) {
  const { logout } = useAuth();
  const { cached, loading, discard } = useCachedMatch();

  const handleDiscard = () => confirmAction({
    title:        'Abandonner le match ?',
    message:      'Toutes les saisies de ce match seront perdues.',
    confirmLabel: 'Abandonner',
    onConfirm:    discard,
  });

  const handleNewMatch = () => {
    if (!cached) {
      onNewMatch();
      return;
    }
    confirmAction({
      title:        'Un match est en cours',
      message:      'Commencer un nouveau match effacera toutes ses saisies.',
      confirmLabel: 'Nouveau match',
      onConfirm:    () => { discard(); onNewMatch(); },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bgCard} />

      {/* ── En-tête ── */}
      <View style={styles.header}>
        <Text style={styles.title}>VolleyCoach</Text>
        <Text style={styles.subtitle}>Que voulez-vous faire ?</Text>
      </View>

      {/* ── Actions ── */}
      <View style={styles.content}>

        {cached && (
          <ResumeMatchCard cached={cached} onResume={() => onResume(cached)} onDiscard={handleDiscard} />
        )}

        <TouchableOpacity
          style={styles.cardActive}
          onPress={handleNewMatch}
          disabled={loading}
          activeOpacity={0.7}
        >
          <Text style={styles.cardIcon}>🏐</Text>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Nouveau match</Text>
            <Text style={styles.cardDesc}>Configurer et suivre un match en direct</Text>
          </View>
          <Text style={styles.cardChevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cardActive}
          onPress={onStats}
          activeOpacity={0.7}
        >
          <Text style={styles.cardIcon}>📊</Text>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Statistiques</Text>
            <Text style={styles.cardDesc}>Historique et analyses des matchs</Text>
          </View>
          <Text style={styles.cardChevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cardActive}
          onPress={onManagePlayers}
          activeOpacity={0.7}
        >
          <Text style={styles.cardIcon}>👥</Text>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Équipes & joueurs</Text>
            <Text style={styles.cardDesc}>Créer et gérer vos effectifs</Text>
          </View>
          <Text style={styles.cardChevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={logout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },

  header: {
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },

  content: {
    padding: SPACING.xl,
    gap: SPACING.md,
  },

  // Carte active
  cardActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1.5,
    borderColor: `${COLORS.yellow}55`,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
  },
  cardIcon: {
    fontSize: 28,
  },
  cardText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  cardDesc: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  cardChevron: {
    fontSize: FONT_SIZE.xl,
    color: COLORS.yellow,
    lineHeight: FONT_SIZE.xl,
  },

  logoutButton: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    marginTop: SPACING.sm,
  },
  logoutText: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textMuted,
  },
});

export default HomeScreen;