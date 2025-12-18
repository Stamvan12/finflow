'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { Eye, EyeOff, Lock, Mail, User, UserPlus } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuthStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Validate inputs
    if (!name || !email || !password || !confirmPassword) {
      toast.error('Semua field harus diisi');
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Password dan konfirmasi password tidak sama');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      toast.error('Password minimal 6 karakter');
      setLoading(false);
      return;
    }

    // Attempt signup
    const result = await signup(name, email, password);

    if (result.success) {
      toast.success(result.message);
      // Optional: redirect to login or show verify instructions
      router.push('/login');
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
              <UserPlus size={40} strokeWidth={2.5} />
            </div>
          </div>
          <h1 className="mb-2 text-3xl font-black text-black uppercase tracking-tight">Daftar Akun</h1>
          <p className="font-bold text-black border-2 border-black inline-block px-3 py-1 bg-white uppercase text-sm">Buat akun FinFlow baru</p>
        </div>

        {/* Signup Form */}
        <div className="neo-card p-8 bg-white">
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Name Field */}
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-black text-black uppercase">
                Nama Lengkap
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-black">
                  <User size={20} strokeWidth={2.5} />
                </div>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border-2 border-black bg-white py-3 pl-12 pr-4 font-bold text-black placeholder-gray-500 focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>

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

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-black text-black uppercase">
                Password
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-black">
                  <Lock size={20} strokeWidth={2.5} />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border-2 border-black bg-white py-3 pl-12 pr-12 font-bold text-black placeholder-gray-500 focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
                  placeholder="Minimal 6 karakter"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-4 text-black hover:scale-110 transition-transform"
                >
                  {showPassword ? <EyeOff size={20} strokeWidth={2.5} /> : <Eye size={20} strokeWidth={2.5} />}
                </button>
              </div>
            </div>

            {/* Confirm Password Field */}
            <div>
              <label htmlFor="confirmPassword" className="mb-2 block text-sm font-black text-black uppercase">
                Konfirmasi Password
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-black">
                  <Lock size={20} strokeWidth={2.5} />
                </div>
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-lg border-2 border-black bg-white py-3 pl-12 pr-12 font-bold text-black placeholder-gray-500 focus:outline-none focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all"
                  placeholder="Ulangi password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-4 text-black hover:scale-110 transition-transform"
                >
                  {showConfirmPassword ? <EyeOff size={20} strokeWidth={2.5} /> : <Eye size={20} strokeWidth={2.5} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg border-2 border-black bg-[var(--neo-success)] py-4 font-black text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-[2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide"
            >
              {loading ? 'Loading...' : 'Daftar'}
            </button>
          </form>

          {/* Login Link */}
          <div className="mt-8 text-center border-t-2 border-black pt-6">
            <p className="text-sm font-bold text-black">
              Sudah punya akun?{' '}
              <Link href="/login" className="text-[var(--neo-secondary)] hover:underline decoration-2">
                Login Sekarang
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
