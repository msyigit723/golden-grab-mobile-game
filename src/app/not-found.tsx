import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[100dvh] w-full bg-[#111111] px-4 font-sans text-center">
      <h2 className="text-3xl font-bold text-[#e6c25a] mb-4">404 - Sayfa Bulunamadı</h2>
      <p className="text-[#fff4d0] mb-8">Aradığınız sayfa mevcut değil veya taşınmış olabilir.</p>
      <Link
        href="/"
        className="bg-gradient-to-r from-[#c99b2b] to-[#e6c25a] text-[#111111] font-bold py-3 px-8 rounded-lg"
      >
        Ana Sayfaya Dön
      </Link>
    </div>
  );
}
