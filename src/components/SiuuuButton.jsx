import { useEffect, useRef } from "react";

/**
 * Как в начале: один файл, клик — SIUUU.
 * Серию перезапусков и Web Audio на телефоне Safari ломает — не трогаем.
 */
export default function SiuuuButton() {
  const audioRef = useRef(null);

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
  }

  return (
    <button
      type="button"
      onClick={yell}
      aria-label="Воспроизвести крик Роналду"
      className="siuuu-btn block w-20 border-0 bg-transparent p-0 sm:w-24"
    >
      <img
        src="/ronaldo-siuuu.png"
        alt=""
        width="320"
        height="328"
        draggable="false"
        className="block h-auto w-full"
      />
    </button>
  );
}
