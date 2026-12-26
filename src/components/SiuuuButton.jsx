import { useEffect, useRef, useState } from "react";

/**
 * Как в начале: один файл, клик — SIUUU.
 * Серию перезапусков и Web Audio на телефоне Safari ломает — не трогаем.
 */
export default function SiuuuButton() {
  const audioRef = useRef(null);
  const [yelling, setYelling] = useState(false);

  useEffect(() => {
    const audio = new Audio("/sfx/siuuu.mp3");
    audio.preload = "none";
    audioRef.current = audio;
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  async function yell() {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.currentTime = 0;
      await audio.play();
    } catch {
      /* без жеста браузер может зажать звук — повторный тап пройдёт. */
    }
    setYelling(true);
    window.setTimeout(() => setYelling(false), 700);
  }

  return (
    <button
      type="button"
      onClick={yell}
      aria-label="Воспроизвести звук"
      className={`siuuu-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 ${
        yelling ? "siuuu-yell" : ""
      }`}
    >
      <img
        src="/ronaldo-siuuu.png"
        alt=""
        width="96"
        height="98"
        draggable="false"
        className="h-full w-full object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.65)]"
      />
    </button>
  );
}
