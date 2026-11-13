import exhaust from "@/assets/intro-engine-new.mp3.asset.json";
export function prepareIntroEngine() {
  const audio = new Audio(exhaust.url);
  audio.preload = "auto";
  audio.volume = 0.65;
  audio.load();
  return audio;
}