const NOTE = { E6: 1318.51, A6: 1760 };
const MASTER_VOLUME = 0.5;
const SILENCE = 0.0001;
const RELEASE_TAIL_SECONDS = 0.05;

interface ToneOptions {
  startDelay?: number;
  duration: number;
  peakVolume: number;
  attack?: number;
}

let audioContext: AudioContext | null = null;
let output: GainNode | null = null;

export function playChirp() {
  playTone(NOTE.E6, { duration: 0.09, peakVolume: 0.2 });
  playTone(NOTE.A6, { startDelay: 0.075, duration: 0.12, peakVolume: 0.2 });
}

function playTone(
  frequency: number,
  { startDelay = 0, duration, peakVolume, attack = 0.005 }: ToneOptions,
) {
  const destination = audioOutput();
  if (!destination) {
    return;
  }
  const { context, gain } = destination;
  const startTime = context.currentTime + startDelay;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();

  oscillator.frequency.setValueAtTime(frequency, startTime);
  envelope.gain.setValueAtTime(SILENCE, startTime);
  envelope.gain.exponentialRampToValueAtTime(peakVolume, startTime + attack);
  envelope.gain.exponentialRampToValueAtTime(SILENCE, startTime + duration);

  oscillator.connect(envelope).connect(gain);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + RELEASE_TAIL_SECONDS);
}

function audioOutput() {
  if (typeof AudioContext === 'undefined') {
    return null;
  }
  if (!audioContext || !output) {
    audioContext = new AudioContext();
    output = audioContext.createGain();
    output.gain.value = MASTER_VOLUME;
    output.connect(audioContext.createDynamicsCompressor()).connect(audioContext.destination);
  }
  if (audioContext.state === 'suspended') {
    void audioContext.resume();
  }
  return { context: audioContext, gain: output };
}
