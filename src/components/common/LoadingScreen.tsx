import { useEffect, useState } from "react";
import type { FC } from "react";

interface LoadingScreenProps {
  onLoadingComplete: () => void;
}

const LoadingScreen: FC<LoadingScreenProps> = ({ onLoadingComplete }) => {
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const logoTimer = setTimeout(() => {
      setFadeOut(true);
    }, 2500);

    const completeTimer = setTimeout(() => {
      onLoadingComplete();
    }, 3500);

    return () => {
      clearTimeout(logoTimer);
      clearTimeout(completeTimer);
    };
  }, [onLoadingComplete]);

  return (
    <div
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-black transition-opacity duration-1000 ${
        fadeOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="relative">
        <h1
          className={`text-6xl xl:text-8xl font-bold neon-glow tracking-wider animate-fade-in-scale`}
          style={{ fontFamily: 'Lacquer, cursive' }}
        >
          Flickzy
        </h1>
      </div>
    </div>
  );
};

export default LoadingScreen;
