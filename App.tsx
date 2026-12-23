// ─────────────────────────────────────────────
//  APP.TSX — POINT D'ENTRÉE PRINCIPAL
//
//  Structure de l'application :
//    - MatchProvider  : fournit l'état global du match
//    - ScoreHeader    : en-tête avec scores et boutons rapides
//    - SetBanner      : bannière fin de set (conditionnelle)
//    - LiveStatsProvider : événements saisis en temps réel (par set)
//    - Onglets live   : Saisie, 5-1, Positions, Graphe, Stats
//
//  Flux match : accueil → config match → équipe → roster
//               → config set → saisie temps réel
// ─────────────────────────────────────────────

import './src/data/apiClient';

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  StyleSheet,
  BackHandler,
  Platform,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as ScreenOrientation from 'expo-screen-orientation';

// Contextes globaux
import { MatchProvider, useMatch } from './src/context/MatchContext';
import { FORMAT_CONFIG } from './src/data/matchFormat';
import { TeamProvider, useTeam } from './src/context/TeamContext';
import { canManageSharing } from './src/data/teams';
import type { Team } from './src/data/teams';

// Composants permanents (toujours visibles pendant le match)
import ScoreHeader from './src/components/ScoreHeader';
import SetBanner   from './src/components/SetBanner';

// Écrans affichés avant les onglets (flux de démarrage)
import HomeScreen          from './src/screens/HomeScreen';
import MatchSetupScreen    from './src/screens/MatchSetupScreen';
import TeamSelectionScreen from './src/screens/TeamSelectionScreen';

// Écrans des onglets
import RosterScreen         from './src/screens/RosterScreen';
import GraphScreen          from './src/screens/GraphScreen';
import PositionScreen       from './src/screens/PositionScreen';
import SetSetupScreen       from './src/screens/SetSetupScreen';
import PlayerManagementScreen    from './src/screens/PlayerManagementScreen';
import StatsTeamSelectionScreen  from './src/screens/StatsTeamSelectionScreen';
import StatsHubScreen            from './src/screens/StatsHubScreen';
import TeamMatchListScreen       from './src/screens/TeamMatchListScreen';
import StatsPlayersScreen        from './src/screens/StatsPlayersScreen';
import PlayerSeasonStatsScreen  from './src/screens/PlayerSeasonStatsScreen';
import LiveStatsScreen from './src/screens/LiveStatsScreen';
import LiveStatsSummaryScreen from './src/screens/LiveStatsSummaryScreen';
import LiveMatchAnalysisScreen from './src/screens/LiveMatchAnalysisScreen';
import AccessLostBanner from './src/components/AccessLostBanner';
import MatchCacheSync from './src/components/MatchCacheSync';
import type { CachedMatch } from './src/data/matchCache';
import LivePositionSetupTab from './src/screens/LivePositionSetupTab';
import LiveNotesTab from './src/screens/LiveNotesTab';
import { LiveStatsProvider } from './src/context/LiveStatsContext';
import { LiveBroadcastProvider } from './src/context/LiveBroadcastContext';
import LiveOverlayScreen, { getLiveOverlayRoute } from './src/screens/LiveOverlayScreen';

// Thème
import { COLORS, SPACING, FONT_SIZE } from './src/constants/theme';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import LoginScreen    from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';

// ── Onglets du mode saisie temps réel ──
type LiveTabId = 'live' | 'position' | 'setup' | 'graph' | 'stats' | 'notes';
const LIVE_TABS: { id: LiveTabId; label: string; activeColor: string }[] = [
  { id: 'live',     label: 'Saisie',    activeColor: COLORS.green  },
  { id: 'position', label: '5-1',       activeColor: COLORS.yellow },
  { id: 'setup',    label: 'Positions', activeColor: COLORS.yellow },
  { id: 'graph',    label: 'Graphe',    activeColor: COLORS.blue   },
  { id: 'stats',    label: 'Stats',     activeColor: COLORS.blue   },
  { id: 'notes',    label: 'Notes',     activeColor: COLORS.textSecondary },
];

// ── Auth gate: renders auth screens or app based on session state ──
const AuthGate = () => {
  const { isAuthenticated, loading } = useAuth();
  const [showRegister, setShowRegister] = useState(false);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color={COLORS.green} size="large" />
      </View>
    );
  }

  if (!isAuthenticated) {
    if (showRegister) {
      return <RegisterScreen onSwitchToLogin={() => setShowRegister(false)} />;
    }
    return <LoginScreen onSwitchToRegister={() => setShowRegister(true)} />;
  }

  return (
    <TeamProvider>
      <MatchProvider>
        <AppContent />
      </MatchProvider>
    </TeamProvider>
  );
};

// ── Composant principal ──
const AppContent = () => {
  const { state: teamState, actions: teamActions } = useTeam();
  const { state: matchState, actions: matchActions } = useMatch();
  const { selectedTeam } = teamState;
  const { rosterValidated, setSetupPending, matchName, setNum } = matchState;

  const [homeVisible, setHomeVisible] = useState(true);
  const [rosterOverlayVisible, setRosterOverlayVisible] = useState(false);
  const [playerMgmtVisible, setPlayerMgmtVisible] = useState(false);
  const [selectedLiveTab, setLiveTab] = useState<LiveTabId>('live');
  // Match repris depuis le cache : état initial des providers live.
  const [resumed, setResumed] = useState<CachedMatch | null>(null);

  // 4x4 : pas de rotation → pas d'onglet 5-1 (repli sur Saisie si resté sélectionné d'un match 6x6)
  const rotationEnabled = FORMAT_CONFIG[matchState.format].rotation;
  const visibleLiveTabs = rotationEnabled ? LIVE_TABS : LIVE_TABS.filter(t => t.id !== 'position');
  const liveTab: LiveTabId = !rotationEnabled && selectedLiveTab === 'position' ? 'live' : selectedLiveTab;

  type StatsStep = 'teamSelection' | 'hub' | 'matchList' | 'matchDetail' | 'playerList' | 'playerDetail';
  const [statsStep, setStatsStep] = useState<StatsStep | null>(null);
  const [statsTeam, setStatsTeam] = useState<Team | null>(null);
  const [statsMatch, setStatsMatch] = useState<{ id: string; date: string } | null>(null);
  const [statsPlayer, setStatsPlayer] = useState<{ id: number; name: string; numero: number } | null>(null);

  useEffect(() => {
    if (!selectedTeam || !rosterValidated) {
      setRosterOverlayVisible(false);
    }
  }, [selectedTeam, rosterValidated]);

  const handleResume = useCallback((cached: CachedMatch) => {
    setResumed(cached);
    teamActions.restoreTeam(cached.team);
    matchActions.restoreMatch(cached.match);
  }, [teamActions, matchActions]);

  // Match clos : le suivant ne doit pas repartir des saisies du match repris.
  useEffect(() => {
    if (!rosterValidated) setResumed(null);
  }, [rosterValidated]);

  // ── Bouton retour Android ──
  const handleBack = useCallback((): boolean => {
    if (playerMgmtVisible) {
      setPlayerMgmtVisible(false);
      return true;
    }
    if (statsStep !== null) {
      if (statsStep === 'teamSelection')  { setStatsStep(null);           return true; }
      if (statsStep === 'hub')            { setStatsStep('teamSelection'); return true; }
      if (statsStep === 'matchList')      { setStatsStep('hub');           return true; }
      if (statsStep === 'matchDetail')    { setStatsStep('matchList');     return true; }
      if (statsStep === 'playerList')     { setStatsStep('hub');           return true; }
      if (statsStep === 'playerDetail')   { setStatsStep('playerList');    return true; }
    }
    if (!matchName && !homeVisible) {
      setHomeVisible(true);
      return true;
    }
    if (matchName && !selectedTeam) {
      matchActions.clearMatchSetup();
      return true;
    }
    if (selectedTeam && !rosterValidated) {
      teamActions.clearTeam();
      return true;
    }
    if (rosterOverlayVisible) {
      setRosterOverlayVisible(false);
      return true;
    }
    if (rosterValidated && setSetupPending && setNum === 1) {
      matchActions.resetRoster();
      return true;
    }
    return rosterValidated;

  }, [
    playerMgmtVisible, statsStep, matchName, homeVisible,
    selectedTeam, rosterValidated, rosterOverlayVisible,
    setSetupPending, setNum, matchActions, teamActions,
  ]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', handleBack);
    return () => sub.remove();
  }, [handleBack]);

  // ── Gestion joueurs (accessible depuis l'accueil, hors match) ──
  if (playerMgmtVisible) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.bgCard} />
        <PlayerManagementScreen onClose={() => setPlayerMgmtVisible(false)} />
      </SafeAreaView>
    );
  }

  // ── Statistiques (accessible depuis l'accueil, hors match) ──
  if (statsStep !== null) {
    if (statsStep === 'teamSelection') {
      return (
        <StatsTeamSelectionScreen
          onBack={() => setStatsStep(null)}
          onSelectTeam={team => { setStatsTeam(team); setStatsStep('hub'); }}
        />
      );
    }
    if (statsStep === 'hub' && statsTeam !== null) {
      return (
        <StatsHubScreen
          teamName={statsTeam.name}
          onBack={() => setStatsStep('teamSelection')}
          onMatchStats={() => setStatsStep('matchList')}
          onPlayerStats={() => setStatsStep('playerList')}
        />
      );
    }
    if (statsStep === 'matchList' && statsTeam !== null) {
      return (
        <TeamMatchListScreen
          teamId={statsTeam.id}
          teamName={statsTeam.name}
          canDelete={canManageSharing(statsTeam)}
          onBack={() => setStatsStep('hub')}
          onSelectMatch={(id, date) => { setStatsMatch({ id, date }); setStatsStep('matchDetail'); }}
        />
      );
    }
    if (statsStep === 'matchDetail' && statsMatch !== null) {
      return (
        <LiveMatchAnalysisScreen
          matchId={statsMatch.id}
          matchDate={statsMatch.date}
          onBack={() => setStatsStep('matchList')}
        />
      );
    }
    if (statsStep === 'playerList' && statsTeam !== null) {
      return (
        <StatsPlayersScreen
          teamId={statsTeam.id}
          teamName={statsTeam.name}
          onBack={() => setStatsStep('hub')}
          onSelectPlayer={(id, name, numero) => {
            setStatsPlayer({ id, name, numero });
            setStatsStep('playerDetail');
          }}
        />
      );
    }
    if (statsStep === 'playerDetail' && statsTeam !== null && statsPlayer !== null) {
      return (
        <PlayerSeasonStatsScreen
          playerId={statsPlayer.id}
          playerName={statsPlayer.name}
          playerNumero={statsPlayer.numero}
          teamId={statsTeam.id}
          onBack={() => setStatsStep('playerList')}
        />
      );
    }
  }

  // ── Étape 0 : écran d'accueil ──
  if (homeVisible && !matchName) {
    return (
      <HomeScreen
        // Équipes actualisées : l'une d'elles a pu être partagée ou retirée entre-temps.
        onNewMatch={() => { teamActions.reload(); setHomeVisible(false); }}
        onResume={handleResume}
        onManagePlayers={() => { teamActions.reload(); setPlayerMgmtVisible(true); }}
        onStats={() => setStatsStep('teamSelection')}
      />
    );
  }

  // ── Étape 1 : configuration du match (nom + domicile/extérieur) ──
  if (!matchName) {
    return <MatchSetupScreen onBack={() => setHomeVisible(true)} />;
  }

  // ── Étape 2 : sélection de l'équipe ──
  if (!selectedTeam) {
    return <TeamSelectionScreen />;
  }

  // ── Étape 3 : composition du roster (titulaires + banc + libero) ──
  if (!rosterValidated) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.bgCard} />
        <View style={styles.screenContainer}>
          <RosterScreen />
        </View>
      </SafeAreaView>
    );
  }

  // ── Étapes 4 + 5 : config du set puis saisie temps réel ──
  // Sous le même LiveStatsProvider pour préserver les événements entre les sets.
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bgCard} />
      <LiveStatsProvider initial={resumed?.live}>
        <LiveBroadcastProvider initial={resumed?.broadcast}>
          <MatchCacheSync team={selectedTeam} />
          <AccessLostBanner />
          {setSetupPending ? (
            <SetSetupScreen />
          ) : (
            <>
              <ScoreHeader onRosterPress={() => setRosterOverlayVisible(true)} />
              <SetBanner />
              {rosterOverlayVisible ? (
                <View style={styles.screenContainer}>
                  <RosterScreen onClose={() => setRosterOverlayVisible(false)} />
                </View>
              ) : (
                <>
                  <View style={styles.tabBar}>
                    {visibleLiveTabs.map(t => {
                      const isActive = t.id === liveTab;
                      return (
                        <TouchableOpacity
                          key={t.id}
                          style={styles.tabItem}
                          onPress={() => setLiveTab(t.id)}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.tabLabel, isActive && { color: t.activeColor, fontWeight: '500' }]}>
                            {t.label}
                          </Text>
                          <View style={[styles.tabIndicator, isActive && { backgroundColor: t.activeColor }]} />
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  <View style={styles.screenContainer}>
                    {liveTab === 'live'     && <LiveStatsScreen team={selectedTeam} />}
                    {liveTab === 'position' && <PositionScreen />}
                    {liveTab === 'setup'    && <LivePositionSetupTab />}
                    {liveTab === 'graph'    && <GraphScreen />}
                    {liveTab === 'stats'    && <LiveStatsSummaryScreen />}
                    {liveTab === 'notes'    && <LiveNotesTab />}
                  </View>
                </>
              )}
            </>
          )}
        </LiveBroadcastProvider>
      </LiveStatsProvider>
    </SafeAreaView>
  );
};

// ── Point d'entrée avec les Providers ──
// TeamProvider  : charge les équipes et gère la sélection
// MatchProvider : gère l'état du match en cours
// Route web publique `/live/{code}` (overlay OBS) : lue une fois au chargement.
const liveOverlayRoute = getLiveOverlayRoute();

export default function App() {
  // L'app est en portrait ; seul le board entraîneur débloque la rotation (voir CoachBoardScreen).
  useEffect(() => {
    if (Platform.OS === 'web') return;
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => undefined);
  }, []);

  // Overlay public : aucune auth, aucun provider de match.
  if (liveOverlayRoute) {
    return <LiveOverlayScreen {...liveOverlayRoute} />;
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AuthGate />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  // Zone sécurisée (évite les encoches et barres systèmes)
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },

  // Barre d'onglets
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.sm + 2,
  },
  tabLabel: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textMuted,
  },
  // Trait coloré sous l'onglet actif
  tabIndicator: {
    height: 2,
    width: '60%',
    borderRadius: 1,
    marginTop: 4,
    backgroundColor: 'transparent',
  },

  // Conteneur de l'écran (flex pour remplir l'espace restant)
  screenContainer: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.bgApp,
  },
});