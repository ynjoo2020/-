import { BubbleKind } from '../types';

let audioContext: AudioContext | null = null;

const getAudioContext = (): AudioContext | null => {
  if (typeof window !== 'undefined') {
    if (!audioContext || audioContext.state === 'closed') {
      try {
        audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      } catch (e) {
        console.error("Web Audio API is not supported in this browser");
        return null;
      }
    }
    return audioContext;
  }
  return null;
};

export const playPopSound = (kind: BubbleKind) => {
  const ctx = getAudioContext();
  if (!ctx) return;

  // If context is suspended, resume it. This is often required after a user gesture.
  if (ctx.state === 'suspended') {
    ctx.resume();
  }

  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();
  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);
  
  const now = ctx.currentTime;
  gainNode.gain.setValueAtTime(0.2, now);

  switch (kind) {
    case BubbleKind.Normal:
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, now); // A5 note
      oscillator.frequency.exponentialRampToValueAtTime(440, now + 0.1);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
      break;
    case BubbleKind.Bomb:
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(110, now); // A2 note
      oscillator.frequency.exponentialRampToValueAtTime(55, now + 0.2);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      break;
    case BubbleKind.Poison:
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(155, now); // D#3
      oscillator.frequency.linearRampToValueAtTime(140, now + 0.2);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      break;
    case BubbleKind.TimeSlow:
    case BubbleKind.ScoreDoubler:
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(660, now); // E5
      oscillator.frequency.exponentialRampToValueAtTime(1320, now + 0.2);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      break;
  }
  
  oscillator.start(now);
  oscillator.stop(now + 0.5);
};
