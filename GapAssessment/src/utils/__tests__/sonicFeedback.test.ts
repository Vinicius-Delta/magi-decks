jest.mock('expo-audio', () => {
  const players: Array<{
    play: jest.Mock;
    pause: jest.Mock;
    seekTo: jest.Mock<Promise<void>, [number]>;
    remove: jest.Mock;
    playing: boolean;
    volume: number;
  }> = [];

  const createAudioPlayer = jest.fn(() => {
    const player = {
      play: jest.fn(),
      pause: jest.fn(),
      seekTo: jest.fn(async (_seconds: number) => {}),
      remove: jest.fn(),
      playing: false,
      volume: 1,
    };
    players.push(player);
    return player;
  });

  const setAudioModeAsync = jest.fn(async () => {});

  return {
    __esModule: true,
    __players: players,
    createAudioPlayer,
    setAudioModeAsync,
  };
});

import {
  __resetSonicFeedbackForTests,
  configureSonicFeedbackAudioMode,
  prewarmSonicFeedbackPlayers,
  setSonicFeedbackPlaybackEnabled,
  triggerSonicFeedback,
} from '../sonicFeedback';
import {
  SONIC_FEEDBACK_ANSWER_CUE_VOLUME_MULTIPLIER,
  SONIC_FEEDBACK_CUE_VOLUMES,
  SONIC_FEEDBACK_GLOBAL_VOLUME_MULTIPLIER,
  SONIC_FEEDBACK_REQUIRED_FIRST_PASS_CUES,
} from '../../sonicFeedback/sonicFeedbackCues';

const expoAudioMock = jest.requireMock('expo-audio') as {
  __players: Array<{ play: jest.Mock; seekTo: jest.Mock; volume: number }>;
  createAudioPlayer: jest.Mock;
  setAudioModeAsync: jest.Mock;
};

async function flushAsyncWork() {
  await Promise.resolve();
  await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe('sonicFeedback utility', () => {
  beforeEach(() => {
    expoAudioMock.__players.length = 0;
    expoAudioMock.createAudioPlayer.mockClear();
    expoAudioMock.setAudioModeAsync.mockClear();
    __resetSonicFeedbackForTests();
  });

  it('skips playback when Sonic Feedback is disabled', async () => {
    setSonicFeedbackPlaybackEnabled(false);
    triggerSonicFeedback('deck-start');
    await flushAsyncWork();

    expect(expoAudioMock.createAudioPlayer).not.toHaveBeenCalled();
  });

  it('configures audio mode and plays cues when enabled', async () => {
    configureSonicFeedbackAudioMode();
    triggerSonicFeedback('answer-confirm');
    await flushAsyncWork();

    expect(expoAudioMock.setAudioModeAsync).toHaveBeenCalledTimes(1);
    expect(expoAudioMock.createAudioPlayer).toHaveBeenCalledTimes(1);
    expect(expoAudioMock.__players[0].seekTo).toHaveBeenCalledWith(0);
    expect(expoAudioMock.__players[0].play).toHaveBeenCalledTimes(1);
  });

  it('reuses an existing player for repeated cue playback', async () => {
    triggerSonicFeedback('answer-flag');
    await flushAsyncWork();
    triggerSonicFeedback('answer-flag');
    await flushAsyncWork();

    expect(expoAudioMock.createAudioPlayer).toHaveBeenCalledTimes(1);
    expect(expoAudioMock.__players[0].play).toHaveBeenCalledTimes(2);
  });

  it('prewarms required first-pass cues once and reuses players on repeated prewarm', async () => {
    prewarmSonicFeedbackPlayers();
    await flushAsyncWork();
    prewarmSonicFeedbackPlayers();
    await flushAsyncWork();

    expect(expoAudioMock.createAudioPlayer).toHaveBeenCalledTimes(SONIC_FEEDBACK_REQUIRED_FIRST_PASS_CUES.length);
  });

  it('applies the global attenuation together with per-cue volume overrides', async () => {
    triggerSonicFeedback('answer-confirm');
    await flushAsyncWork();
    triggerSonicFeedback('answer-flag');
    await flushAsyncWork();
    triggerSonicFeedback('focus-complete');
    await flushAsyncWork();

    expect(expoAudioMock.__players[0].volume).toBeCloseTo(
      SONIC_FEEDBACK_GLOBAL_VOLUME_MULTIPLIER * SONIC_FEEDBACK_ANSWER_CUE_VOLUME_MULTIPLIER,
      6
    );
    expect(expoAudioMock.__players[1].volume).toBeCloseTo(
      SONIC_FEEDBACK_GLOBAL_VOLUME_MULTIPLIER * SONIC_FEEDBACK_ANSWER_CUE_VOLUME_MULTIPLIER,
      6
    );
    expect(expoAudioMock.__players[2].volume).toBeCloseTo(
      SONIC_FEEDBACK_GLOBAL_VOLUME_MULTIPLIER * (SONIC_FEEDBACK_CUE_VOLUMES['focus-complete'] ?? 1),
      6
    );
  });
});
