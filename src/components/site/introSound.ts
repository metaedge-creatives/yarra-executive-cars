/** Browser-generated engine sweep; invoked only by an explicit sound-button gesture. */
export async function playIntroEngine() {
  const context = new AudioContext();
  await context.resume();
  const now = context.currentTime;
  const gain = context.createGain();
  const pan = context.createStereoPanner();
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(700, now);
  filter.frequency.linearRampToValueAtTime(1800, now + 2.5);
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.045, now + 0.35);
  gain.gain.linearRampToValueAtTime(0.075, now + 2.3);
  gain.gain.linearRampToValueAtTime(0, now + 3.4);
  pan.pan.setValueAtTime(-0.9, now);
  pan.pan.linearRampToValueAtTime(0, now + 1.3);
  pan.pan.linearRampToValueAtTime(0.9, now + 3.4);
  filter.connect(gain); gain.connect(pan); pan.connect(context.destination);
  for (const multiplier of [1, 2, 3]) {
    const oscillator = context.createOscillator();
    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(42 * multiplier, now);
    oscillator.frequency.linearRampToValueAtTime(70 * multiplier, now + 1.2);
    oscillator.frequency.linearRampToValueAtTime(125 * multiplier, now + 2.8);
    oscillator.connect(filter); oscillator.start(now); oscillator.stop(now + 3.5);
  }
  window.setTimeout(() => { void context.close(); }, 3800);
}