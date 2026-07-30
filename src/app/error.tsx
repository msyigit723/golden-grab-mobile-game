'use client';
import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[100dvh] w-full bg-[#111111] px-4 font-sans text-center">
      <h2 className="text-2xl font-bold text-[#e6c25a] mb-4">Bir şeyler ters gitti!</h2>
      <p className="text-[#fff4d0] mb-8">Uygulamada beklenmeyen bir hata oluştu.</p>
      <button
        onClick={() => reset()}
        className="bg-gradient-to-r from-[#c99b2b] to-[#e6c25a] text-[#111111] font-bold py-3 px-8 rounded-lg"
      >
        Tekrar Dene
      </button>
    </div>
  );
}
