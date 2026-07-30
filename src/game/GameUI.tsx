'use client';

import { useEffect, useState } from 'react';
import Confetti from 'react-confetti';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface GameUIProps {
  // Can pass any initial props if needed
}

export default function GameUI({}: GameUIProps) {
  const [gameOverResult, setGameOverResult] = useState<{ title: string } | null>(null);
  const [windowDimensions, setWindowDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    // Capture window size for confetti
    const updateDimensions = () => {
      setWindowDimensions({ width: window.innerWidth, height: window.innerHeight });
    };
    updateDimensions();
    window.addEventListener('resize', updateDimensions);

    const handleGameOver = (e: Event) => {
      const customEvent = e as CustomEvent;
      const result = customEvent.detail;
      setGameOverResult({ title: result.prizeTitle });
    };

    window.addEventListener('game_over_celebration', handleGameOver);
    return () => {
      window.removeEventListener('resize', updateDimensions);
      window.removeEventListener('game_over_celebration', handleGameOver);
    };
  }, []);

  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        zIndex: 50,
        paddingTop: 'env(safe-area-inset-top, 0px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        paddingLeft: 'env(safe-area-inset-left, 0px)',
        paddingRight: 'env(safe-area-inset-right, 0px)',
      }}
    >
      {/* ── Premium Header (Pointer Events None) ── */}
      <div className="w-full flex justify-center mt-4">
        <div className="relative w-[280px] max-w-[62%] h-[50px] rounded-xl overflow-visible isolate">
          {/* Subtle gold glow behind card */}
          <div className="absolute -inset-1.5 bg-[#c99b2b] rounded-xl opacity-[0.035] -z-10 blur-sm"></div>
          {/* Card shadow */}
          <div className="absolute top-[2px] left-[1px] right-[-1px] bottom-[-2px] bg-black/25 rounded-xl -z-10"></div>
          
          {/* Card background */}
          <div className="absolute inset-0 bg-[#151515] opacity-85 rounded-xl border border-[#c99b2b]/35 flex flex-col items-center justify-center pt-1.5">
            {/* Inner highlight */}
            <div className="absolute inset-[1px] border border-[#fff4d0]/10 rounded-[9px] pointer-events-none"></div>
            
            <h1 className="text-[#e6c25a] font-bold text-[19px] leading-tight" style={{ fontFamily: '"Playfair Display", "Georgia", serif' }}>
              Golden Güzellik
            </h1>
            
            <div className="w-1/2 h-[1px] bg-[#c99b2b]/25 my-1"></div>
            
            <p className="text-[#a68520] text-[9px] uppercase tracking-[4px]" style={{ fontFamily: '"Inter", "Helvetica Neue", sans-serif' }}>
              Altın Hediye Oyunu
            </p>
          </div>
        </div>
      </div>

      {/* ── Celebration Overlay (Pointer Events Auto) ── */}
      {gameOverResult && (
        <div className="absolute inset-0 bg-[#111111]/85 flex flex-col items-center justify-center pointer-events-auto" style={{ zIndex: 100 }}>
          <Confetti
            width={windowDimensions.width}
            height={windowDimensions.height}
            recycle={false}
            numberOfPieces={150}
            gravity={0.3}
            colors={['#e6c25a', '#fff4d0', '#c99b2b', '#ffffff', '#efc0c4']}
          />
          
          <h2 className="text-[#e6c25a] font-bold text-[43px] mb-2 drop-shadow-lg" style={{ fontFamily: '"Playfair Display", "Georgia", serif' }}>
            TEBRİKLER!
          </h2>
          <p className="text-[#fff4d0] text-[16px] opacity-90 mb-4" style={{ fontFamily: '"Inter", "Helvetica Neue", sans-serif' }}>
            Kazandığınız ödül:
          </p>
          <div className="text-[#e6c25a] font-bold text-[24px] mb-8 px-6 text-center drop-shadow-md" style={{ fontFamily: '"Inter", "Helvetica Neue", sans-serif' }}>
            {gameOverResult.title}
          </div>
          <p className="text-[#fff4d0] text-[13px] opacity-80 text-center px-8" style={{ fontFamily: '"Inter", "Helvetica Neue", sans-serif' }}>
            Ekibimiz en kısa sürede sizinle iletişime geçecektir.
          </p>
          
          {/* Example of interactive element in modal */}
          <button 
            className="mt-10 px-8 py-3 bg-gradient-to-r from-[#c99b2b] to-[#e6c25a] text-[#111111] font-bold rounded-lg active:scale-95 transition-transform"
            onClick={() => window.location.reload()}
          >
            Ödülümü Gör
          </button>
        </div>
      )}
    </div>
  );
}
