import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getLiveMatchAnalysis } from '../../data/matchApi';
import type { LiveMatchAnalysis } from '../../data/liveStatsAnalysis';
import { COLORS } from '../../constants/theme';
import ResumeTab from './ResumeTab';
import SetsTab from './SetsTab';
import PlayersTab from './PlayersTab';
import { styles } from './LiveMatchAnalysisScreen.styles';

type Props = {
  matchId: string;
  matchDate: string;
  onBack: () => void;
};

type TabId = 'resume' | 'sets' | 'players' | 'opp';

const TABS: { id: TabId; label: string }[] = [
  { id: 'resume',  label: 'Résumé'     },
  { id: 'sets',    label: 'Par set'    },
  { id: 'players', label: 'Joueurs'    },
  { id: 'opp',     label: 'Adversaire' },
];

const formatDate = (iso: string): string => {
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
};

const PlaceholderTab = () => (
  <View style={styles.placeholder}>
    <Text style={styles.placeholderText}>À venir</Text>
  </View>
);

const LiveMatchAnalysisScreen = ({ matchId, matchDate, onBack }: Props) => {
  const [data, setData]           = useState<LiveMatchAnalysis | null>(null);
  const [status, setStatus]       = useState<'loading' | 'error' | 'not_found' | 'ok'>('loading');
  const [activeTab, setActiveTab] = useState<TabId>('resume');

  const load = useCallback(() => {
    setStatus('loading');
    setData(null);
    getLiveMatchAnalysis(matchId)
      .then(d => { setData(d); setStatus('ok'); })
      .catch((err: Error & { status?: number }) => {
        setStatus(err.status === 404 ? 'not_found' : 'error');
      });
  }, [matchId]);

  useEffect(() => { load(); }, [load]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bgCard} />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack} activeOpacity={0.7}>
          <Text style={styles.backBtnText}>‹ Matchs</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{formatDate(matchDate)}</Text>
        <Text style={styles.headerSubtitle}>Analyse live</Text>
      </View>

      {status === 'loading' && (
        <View style={styles.centered}>
          <ActivityIndicator color={COLORS.blue} size="large" />
        </View>
      )}

      {status === 'not_found' && (
        <View style={styles.centered}>
          <Text style={styles.errorText}>Pas de stats live pour ce match.</Text>
        </View>
      )}

      {status === 'error' && (
        <View style={styles.centered}>
          <Text style={styles.errorText}>Impossible de charger l'analyse live.</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={load}>
            <Text style={styles.retryBtnText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      )}

      {status === 'ok' && data !== null && (
        <>
          <View style={styles.tabBar}>
            {TABS.map(t => {
              const isActive = t.id === activeTab;
              return (
                <TouchableOpacity
                  key={t.id}
                  style={styles.tabItem}
                  onPress={() => setActiveTab(t.id)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                    {t.label}
                  </Text>
                  <View style={[styles.tabIndicator, isActive && styles.tabIndicatorActive]} />
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.screenContainer}>
            {activeTab === 'resume'  && <ResumeTab data={data} />}
            {activeTab === 'sets'    && <SetsTab data={data} />}
            {activeTab === 'players' && <PlayersTab data={data} />}
            {activeTab === 'opp'     && <PlaceholderTab />}
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

export default LiveMatchAnalysisScreen;
