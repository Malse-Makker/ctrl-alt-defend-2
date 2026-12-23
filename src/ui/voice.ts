// Reads the notes out loud with the voice of the device itself. Nothing leaves the computer.

const synth = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;

/** An English voice, the one that lives on this device first. */
function pick(): SpeechSynthesisVoice | null {
  const all = (synth?.getVoices() ?? []).filter((v) => /^en\b/i.test(v.lang));
  return all.find((v) => v.localService && v.default) ?? all.find((v) => v.localService) ?? all[0] ?? null;
}

export const voice = {
  /** Say everything that comes up, without being asked. */
  auto: false,

  /** Is there a voice at all? Some browsers only know a second after the page has loaded. */
  ok(): boolean {
    return pick() !== null;
  },

  say(words: string): void {
    const v = pick();
    if (!synth || !v || !words) return;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(words);
    u.voice = v;
    u.lang = v.lang;
    // A little slower than somebody in a hurry.
    u.rate = 0.88;
    synth.speak(u);
  },

  hush(): void {
    synth?.cancel();
  },
};
synth?.getVoices();
