import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import {
  SONIC_FEEDBACK_CUE_ASSETS,
  SONIC_FEEDBACK_CUE_VOLUMES,
  SONIC_FEEDBACK_GLOBAL_VOLUME_MULTIPLIER,
  SONIC_FEEDBACK_REQUIRED_FIRST_PASS_CUES,
  type SonicFeedbackCueId,
} from '../sonicFeedback/sonicFeedbackCues';

let isSonicFeedbackEnabled = true;
let didConfigureAudioMode = false;
let configureAudioModePromise: Promise<void> | null = null;

const cuePlayers = new Map<SonicFeedbackCueId, AudioPlayer>();

async function ensureAudioModeConfigured(): Promise<void> {
  if (didConfigureAudioMode) {
    return;
  }

  if (configureAudioModePromise) {
    return configureAudioModePromise;
  }

  configureAudioModePromise = setAudioModeAsync({
    playsInSilentMode: false,
    interruptionMode: 'mixWithOthers',
    allowsRecording: false,
    shouldPlayInBackground: false,
    shouldRouteThroughEarpiece: false,
  })
    .then(() => {
      didConfigureAudioMode = true;
    })
    .finally(() => {
      configureAudioModePromise = null;
    });

  return configureAudioModePromise;
}

function getOrCreateCuePlayer(cue: SonicFeedbackCueId): AudioPlayer {
  const existingPlayer = cuePlayers.get(cue);
  if (existingPlayer) {
    return existingPlayer;
  }

  const nextPlayer = createAudioPlayer(SONIC_FEEDBACK_CUE_ASSETS[cue]);
  const cueVolume = SONIC_FEEDBACK_CUE_VOLUMES[cue] ?? 1;
  nextPlayer.volume = cueVolume * SONIC_FEEDBACK_GLOBAL_VOLUME_MULTIPLIER;
  cuePlayers.set(cue, nextPlayer);
  return nextPlayer;
}

async function playCue(cue: SonicFeedbackCueId): Promise<void> {
  if (!isSonicFeedbackEnabled) {
    return;
  }

  await ensureAudioModeConfigured();

  const player = getOrCreateCuePlayer(cue);
  if (player.playing) {
    player.pause();
  }

  await player.seekTo(0);
  player.play();
}

export function setSonicFeedbackPlaybackEnabled(isEnabled: boolean): void {
  isSonicFeedbackEnabled = isEnabled;
}

export function configureSonicFeedbackAudioMode(): void {
  void ensureAudioModeConfigured().catch(() => {
    // Sonic feedback is optional. Never block app flow on audio mode failures.
  });
}

export function prewarmSonicFeedbackPlayers(): void {
  void ensureAudioModeConfigured()
    .then(() => {
      SONIC_FEEDBACK_REQUIRED_FIRST_PASS_CUES.forEach((cue) => {
        getOrCreateCuePlayer(cue);
      });
    })
    .catch(() => {
      // Sonic feedback is optional. Never block app flow on prewarm failures.
    });
}

export function triggerSonicFeedback(cue: SonicFeedbackCueId): void {
  if (!isSonicFeedbackEnabled) {
    return;
  }

  void playCue(cue).catch(() => {
    // Sonic feedback is optional. Never block app flow on playback failures.
  });
}

export function __resetSonicFeedbackForTests(): void {
  didConfigureAudioMode = false;
  configureAudioModePromise = null;
  isSonicFeedbackEnabled = true;

  cuePlayers.forEach((player) => {
    try {
      player.remove();
    } catch {
      // Ignore cleanup failures in tests.
    }
  });
  cuePlayers.clear();
}
