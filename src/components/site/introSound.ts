import exhaust from "@/assets/intro-exhaust.mp3.asset.json";
let audio: HTMLAudioElement | undefined;
/** Uses the supplied recording; playback still respects browser autoplay permission. */
export async function playIntroEngine() {
  audio ??= new Audio(exhaust.url);
  audio.volume = 0.65;
  audio.currentTime = 0;
  await audio.play();
}