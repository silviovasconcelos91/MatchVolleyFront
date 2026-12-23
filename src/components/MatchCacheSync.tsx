import React, { useEffect, useState } from 'react';
import { Text, StyleSheet } from 'react-native';
import { useLiveBroadcast } from '../context/LiveBroadcastContext';
import { useLiveStats } from '../context/LiveStatsContext';
import { useMatch } from '../context/MatchContext';
import { saveCachedMatch } from '../data/matchCache';
import type { Team } from '../data/teams';
import { tokenStore } from '../data/tokenStore';
import { COLORS, FONT_SIZE, SPACING } from '../constants/theme';

type Props = { team: Team };

// Sauvegarde le match sur l'appareil à chaque changement. Visible uniquement en cas d'échec.
const MatchCacheSync = ({ team }: Props) => {
  const { state: match } = useMatch();
  const { state: live } = useLiveStats();
  const { broadcast } = useLiveBroadcast();
  // Lu une fois : le compte disparaît de tokenStore si la session expire pendant le match.
  const [account] = useState(() => tokenStore.getAccount());
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    saveCachedMatch({ account, team, match, live, broadcast })
      .then(() => { if (!cancelled) setFailed(false); })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [account, team, match, live, broadcast]);

  if (!failed) return null;
  return (
    <Text style={styles.warning}>
      ⚠ Sauvegarde impossible sur cet appareil : ne fermez pas l'application.
    </Text>
  );
};

const styles = StyleSheet.create({
  warning: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.bgError,
    color: COLORS.redLight,
    fontSize: FONT_SIZE.md,
    textAlign: 'center',
  },
});

export default MatchCacheSync;
