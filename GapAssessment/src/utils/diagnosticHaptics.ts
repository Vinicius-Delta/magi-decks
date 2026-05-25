import { Platform } from 'react-native';

type DiagnosticHapticCue = 'deck-start' | 'answer-confirm' | 'answer-flag' | 'deck-complete';

const CUE_TO_IMPACT_STYLE = {
  'deck-start': 'Light',
  'answer-confirm': 'Light',
  'answer-flag': 'Medium',
  'deck-complete': 'Medium',
} as const;

function isNativePlatform() {
  return Platform.OS === 'ios' || Platform.OS === 'android';
}

export async function triggerDiagnosticHaptic(cue: DiagnosticHapticCue): Promise<void> {
  if (!isNativePlatform()) {
    return;
  }

  try {
    const Haptics = await import('expo-haptics');
    const styleName = CUE_TO_IMPACT_STYLE[cue];
    const style = Haptics.ImpactFeedbackStyle[styleName];
    await Haptics.impactAsync(style);
  } catch {
    // Haptics are optional feedback. Never block flow on haptic failures.
  }
}
