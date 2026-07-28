'use client';

interface ResultScreenProps {
  prizeTitle: string;
}

export default function ResultScreen({ prizeTitle }: ResultScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[100dvh] w-full bg-[#111111] px-4 sm:px-6 font-sans relative overflow-hidden">
      {/* Background depth improvements */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#1b1b1b] to-[#111111]"></div>
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[120%] max-w-[600px] aspect-square bg-[#c99b2b] rounded-full blur-[120px] opacity-15 pointer-events-none"></div>

      <div className="max-w-sm w-full bg-[#1b1b1b]/80 p-8 sm:p-12 rounded-3xl border border-[#c99b2b]/40 shadow-[0_15px_50px_rgba(0,0,0,0.8)] relative overflow-hidden text-center backdrop-blur-xl">
        {/* Subtle inner glow for glass effect */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-[#c99b2b] rounded-full blur-[90px] opacity-25 pointer-events-none"></div>
        
        {/* Top edge highlight */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#fff4d0]/30 to-transparent"></div>

        <h1 className="text-[2rem] sm:text-[2.25rem] font-bold text-[#e6c25a] mb-5 tracking-wide" style={{ fontFamily: '"Playfair Display", serif' }}>
          Tebrikler!
        </h1>
        <p className="text-[#fff4d0] text-base mb-8 opacity-90 leading-relaxed font-light">
          Kazandığınız ödül:
        </p>
        
        <div className="bg-[#111111]/90 border border-[#c99b2b]/60 rounded-2xl py-6 px-4 mb-8 shadow-inner relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#e6c25a]/30 to-transparent"></div>
          <p className="text-[#e6c25a] font-semibold text-[1.4rem] tracking-wide leading-snug">{prizeTitle}</p>
        </div>

        <p className="text-[#fff4d0] text-[0.95rem] opacity-80 font-light tracking-wide leading-relaxed px-2">
          Ekibimiz en kısa sürede sizinle iletişime geçecektir.
        </p>
      </div>
    </div>
  );
}
