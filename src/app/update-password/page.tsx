'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function UpdatePasswordPage() {
    const router = useRouter();
    const { updatePassword } = useAuthStore();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        if (!password || !confirmPassword) {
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

        const result = await updatePassword(password);

        if (result.success) {
            toast.success('Password berhasil diperbarui! Silakan login.');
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
                        <div className="flex h-20 w-20 items-center justify-center rounded-xl border-4 border-black bg-[var(--neo-success)] text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                            <ShieldCheck size={40} strokeWidth={2.5} />
                        </div>
                    </div>
                    <h1 className="mb-2 text-3xl font-black text-black uppercase tracking-tight">Update Password</h1>
                    <p className="font-bold text-black border-2 border-black inline-block px-3 py-1 bg-white uppercase text-sm">Buat password baru Anda</p>
                </div>

                {/* Form Container */}
                <div className="neo-card p-8 bg-white">
                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Password Field */}
                        <div>
                            <label htmlFor="password" className="mb-2 block text-sm font-black text-black uppercase">
                                Password Baru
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
                                    placeholder="Password minimal 6 karakter"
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
                            className="w-full rounded-lg border-2 border-black bg-[var(--neo-primary)] py-4 font-black text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all hover:-translate-y-[2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide"
                        >
                            {loading ? 'Memperbarui...' : 'Update Password'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
