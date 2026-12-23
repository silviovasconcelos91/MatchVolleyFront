import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { useLiveBroadcast } from '../context/LiveBroadcastContext';
import { COLORS, FONT_SIZE, SPACING } from '../constants/theme';

// Équipe partagée dont l'accès ou le droit de saisie a été retiré pendant le match : prévenir avant l'envoi final.
const AccessLostBanner = () => {
  const { accessLost } = useLiveBroadcast();
  if (!accessLost) return null;
  return (
    <Text style={styles.warning}>
      ⚠ Vous n'avez plus le droit de saisir pour cette équipe. Vos saisies restent sur cet appareil :
      pour envoyer le match, demandez au propriétaire de vous redonner ce droit.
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

export default AccessLostBanner;
