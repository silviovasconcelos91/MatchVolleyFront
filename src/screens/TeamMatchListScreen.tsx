import React, { useCallback, useEffect, useState, memo } from 'react';
import {
  View, Text, TouchableOpacity, FlatList, ActivityIndicator, StatusBar, ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getTeamMatches } from '../data/matchApi';
import type { MatchSummary } from '../data/matchApi';
import { COLORS, SPACING } from '../constants/theme';
import { styles } from './TeamMatchListScreen.styles';

type Props = {
  teamId: number;
  teamName: string;
  onBack: () => void;
  onSelectMatch: (matchId: string, matchDate: string) => void;
};

type MatchRowProps = {
  match: MatchSummary;
  onPress: (matchId: string, matchDate: string) => void;
};

const formatDate = (iso: string): string => {
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
};

const MatchRow = memo(({ match, onPress }: MatchRowProps) => {
  const won = (match.result ?? '').toLowerCase() === 'won';
  const hasLocation = match.home !== null && match.home !== undefined;
  const matchId = match.id ?? '';
  const matchDate = match.date ?? '';

  return (
    <TouchableOpacity
      style={styles.matchRow}
      onPress={() => onPress(matchId, matchDate)}
      activeOpacity={0.7}
    >
      <View style={[styles.resultBadge, won ? styles.resultWon : styles.resultLost]}>
        <Text style={[styles.resultText, won ? styles.resultTextWon : styles.resultTextLost]}>
          {won ? 'V' : 'D'}
        </Text>
      </View>

      <View style={styles.matchInfo}>
        <Text style={styles.matchName} numberOfLines={1}>
          {match.title ?? '—'}
        </Text>
        <View style={styles.matchMeta}>
          <Text style={styles.matchDate}>{formatDate(matchDate)}</Text>
          {hasLocation && (
            <View style={[
              styles.locationBadge,
              match.home ? styles.locationHome : styles.locationAway,
            ]}>
              <Text style={[
                styles.locationText,
                match.home ? styles.locationTextHome : styles.locationTextAway,
              ]}>
                {match.home ? 'Dom.' : 'Ext.'}
              </Text>
            </View>
          )}
        </View>
      </View>

      <Text style={styles.matchScore}>
        {match.mySets ?? 0} – {match.oppSets ?? 0}
      </Text>
      <Text style={styles.matchChevron}>›</Text>
    </TouchableOpacity>
  );
});

const TeamMatchListScreen = ({ teamId, teamName, onBack, onSelectMatch }: Props) => {
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    getTeamMatches(teamId)
      .then(setMatches)
      .catch(() => setError('Impossible de charger les matchs'))
      .finally(() => setLoading(false));
  }, [teamId]);

  useEffect(() => { load(); }, [load]);

  const renderMatch = useCallback(({ item }: ListRenderItemInfo<MatchSummary>) => (
    <MatchRow match={item} onPress={onSelectMatch} />
  ), [onSelectMatch]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bgCard} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
          <Text style={styles.backBtnText}>‹ Équipes</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{teamName}</Text>
        <Text style={styles.headerSubtitle}>Historique des matchs</Text>
      </View>

      {loading && (
        <View style={styles.centered}>
          <ActivityIndicator color={COLORS.blue} size="large" />
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      )}

      {!loading && error !== null && (
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={load}>
            <Text style={styles.retryBtnText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      )}

      {!loading && error === null && (
        <FlatList<MatchSummary>
          data={matches}
          keyExtractor={item => item.id ?? ''}
          renderItem={renderMatch}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Aucun match enregistré.</Text>
          }
        />
      )}
    </SafeAreaView>
  );
};

export default TeamMatchListScreen;
