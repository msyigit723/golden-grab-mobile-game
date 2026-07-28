'use client';

import { useState } from 'react';
import { loginWithPhone } from '@/app/actions';

export default function LoginForm() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phone, setPhone] = useState('');

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Sadece rakamlara izin ver
    const numericValue = e.target.value.replace(/\D/g, '');
    if (numericValue.length <= 10) {
      setPhone(numericValue);
    }
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (phone.length !== 10) {
      setError('Lütfen 10 haneli geçerli bir telefon numarası girin. (Örn: 5XX XXX XX XX)');
      return;
    }
    
    if (!phone.startsWith('5')) {
      setError('Telefon numarası 5 ile başlamalıdır.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('phone', phone);
      
      const res = await loginWithPhone(formData);

      if (res?.error) {
        setError(res.error);
      } else if (res?.success) {
        window.location.reload();
      } else {
        setError('Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.');
      }
    } catch (err: any) {
      console.error('Login error:', err);
      setError('Sunucu ile iletişim kurulamadı. Lütfen daha sonra tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full bg-[#111111] px-4 font-sans">
      <div className="max-w-sm w-full bg-[#1b1b1b] p-8 rounded-xl border border-[#c99b2b]/30 shadow-2xl relative overflow-hidden">
        {/* Subtle glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-[#c99b2b] rounded-full blur-[80px] opacity-20 pointer-events-none"></div>
        
        <h1 className="text-2xl font-bold text-[#e6c25a] mb-2 text-center" style={{ fontFamily: '"Playfair Display", serif' }}>
          Golden Güzellik
        </h1>
        <p className="text-[#fff4d0] text-sm text-center mb-8 opacity-80">
          Altın Hediye Oyunu'na katılmak için telefon numaranızı girin.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 relative z-10">
          <div>
            <input
              type="tel"
              name="phone"
              required
              value={phone}
              onChange={handlePhoneChange}
              maxLength={10}
              placeholder="5XX XXX XX XX"
              className="w-full bg-[#111111] border border-[#c99b2b]/50 text-[#fff4d0] rounded-lg px-4 py-3 outline-none focus:border-[#e6c25a] transition-colors"
            />
          </div>
          
          {error && <p className="text-red-400 text-sm text-center">{error}</p>}

          <button
            type="submit"
            disabled={loading || phone.length !== 10}
            className="w-full bg-gradient-to-r from-[#c99b2b] to-[#e6c25a] text-[#111111] font-bold py-3 rounded-lg hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {loading ? 'Giriş Yapılıyor...' : 'Oyuna Başla'}
          </button>
        </form>
      </div>
    </div>
  );
}
