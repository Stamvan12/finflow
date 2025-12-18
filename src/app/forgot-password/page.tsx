'use client';

import { useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { Mail, KeyRound, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuthStore();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (!email) {
      toast.error('Email harus diisi');
      setLoading(false);
      return;
    }

    const result = await resetPassword(email);

    if (result.success) {
      setSubmitted(true);
      toast.success('Instruksi reset telah dikirim ke email Anda');
    } else {
      toast.error(result.message);
    }

    setLoading(false);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-xl border-4 border-black bg-[var(--neo-accent)] text-white shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <KeyRound size={40} strokeWidth={2.5} />
            </div>
          </div>
          <h1 className="mb-2 text-3xl font-black text-black uppercase tracking-tight">Lupa Password</h1>
          <p className="font-bold text-black border-2 border-black inline-block px-3 py-1 bg-white uppercase text-sm">Kembalikan akses akun Anda</p>
        </div>

        {/* Form Container */}
        <div className="neo-card p-8 bg-white">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <p className="font-bold text-black leading-tight">
                Masukkan email Anda dan kami akan mengirimkan link untuk meriset password.
              </p>

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-black text-black uppercase">
                  Email
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-black">
                    <Mail size={20} strokeWidth={2.5} />
                  </div>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border-2 border-black bg-white py-3 pl-12 pr-4 font-bold text-black placeholder-gray-500 focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
                    placeholder="nama@email.com"
                    required
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg border-2 border-black bg-[var(--neo-primary)] py-4 font-black text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-[2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide"
              >
                {loading ? 'Mengirim...' : 'Kirim Link Reset'}
              </button>
            </form>
          ) : (
            <div className="space-y-6 text-center">
              <div className="p-4 bg-[var(--neo-success)] border-2 border-black rounded-lg">
                <p className="font-black text-black uppercase">Email Terkirim!</p>
              </div>
              <p className="font-bold text-black">
                Silakan periksa kotak masuk email <span className="underline">{email}</span> untuk instruksi selanjutnya.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="text-sm font-black text-black hover:underline uppercase"
              >
                Coba email lain
              </button>
            </div>
          )}

          {/* Back to Login Link */}
          <div className="mt-8 text-center border-t-2 border-black pt-6">
            <Link href="/login" className="inline-flex items-center gap-2 text-sm font-black text-black hover:underline decoration-2 uppercase">
              <ArrowLeft size={16} strokeWidth={3} />
              Kembali ke Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
