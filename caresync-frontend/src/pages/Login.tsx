import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import api from '../services/ApiService';
import { ArrowRight, Eye, EyeOff, Heart, Loader2, Sparkles } from 'lucide-react';

const Login: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rememberMe, setRememberMe] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuthStore();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await api.post('/auth/signin', { email: email.trim(), password });
            if (!res.data?.token || !res.data?.role) {
                throw new Error('Login response did not include a session token.');
            }
            login(res.data);
            if (!rememberMe) {
                sessionStorage.setItem('caresync-session-only', 'true');
            } else {
                sessionStorage.removeItem('caresync-session-only');
            }
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Unauthorized: Invalid credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-screen w-screen flex overflow-hidden" style={{ fontFamily: "'Nunito', sans-serif" }}>
            <div className="hidden lg:flex w-[46%] bg-gradient-to-br from-[#6C63FF] via-[#9B8FFF] to-[#C4B5FD] flex-col justify-between p-14 relative overflow-hidden">
                <div className="absolute top-[-15%] left-[-15%] w-[500px] h-[500px] bg-white/10 rounded-full blur-3xl" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-white/10 rounded-full blur-3xl" />

                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-14">
                        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                            <Heart size={20} className="text-white" fill="white" />
                        </div>
                        <span className="text-white font-black text-xl tracking-wide" style={{ fontFamily: "'Playfair Display', serif" }}>CareSync</span>
                    </div>

                    <h1 className="text-[52px] font-black text-white leading-[1.1] tracking-tight mb-6" style={{ fontFamily: "'Playfair Display', serif" }}>
                        Healthcare that feels <span className="italic text-white/90">calm</span> &amp; <span className="text-white/80">clear.</span>
                    </h1>
                    <p className="text-white/75 text-[17px] leading-relaxed max-w-md font-semibold">
                        Intelligent clinical workflows for real-time risk assessment, patient monitoring, and provider collaboration.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4 relative z-10">
                    <div className="glass-card-sidebar">
                        <div className="flex items-center gap-2 mb-2">
                            <Sparkles size={16} className="text-white/80" />
                            <h4 className="font-black text-white text-[15px]">Real-time Triage</h4>
                        </div>
                        <p className="text-white/65 text-[13px] font-semibold leading-relaxed">ML-powered alerts for critical patients.</p>
                    </div>
                    <div className="glass-card-sidebar">
                        <div className="flex items-center gap-2 mb-2">
                            <Sparkles size={16} className="text-white/80" />
                            <h4 className="font-black text-white text-[15px]">Clinical Insights</h4>
                        </div>
                        <p className="text-white/65 text-[13px] font-semibold leading-relaxed">Advanced XAI charts and analytics.</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex items-center justify-center bg-[#F7F6FF] p-10 overflow-y-auto">
                <div className="w-full max-w-[420px]">
                    <div className="flex lg:hidden items-center gap-2 mb-10 justify-center">
                        <Heart size={22} className="text-[#6C63FF]" fill="#6C63FF" />
                        <span className="font-black text-[22px] text-[#1A1640]" style={{ fontFamily: "'Playfair Display', serif" }}>CareSync</span>
                    </div>

                    <div className="mb-10">
                        <p className="text-[12px] font-black uppercase tracking-[0.25em] text-[#6C63FF] mb-3">Welcome Back</p>
                        <h2 className="text-[38px] font-black text-[#1A1640] leading-tight mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
                            Sign in to your workspace
                        </h2>
                        <p className="text-[#8E8AAD] text-[16px] font-semibold">Use your institutional credentials to continue.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[13px] font-black text-[#3D3A60] uppercase tracking-wider">Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-workspace"
                                placeholder="doctor@caresync.edu"
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[13px] font-black text-[#3D3A60] uppercase tracking-wider">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="input-workspace pr-12"
                                    placeholder="Enter your password"
                                    required
                                />
                                <button
                                    type="button"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    onClick={() => setShowPassword((value) => !value)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6C63FF] hover:text-[#1A1640]"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <label className="flex items-center gap-3 text-[14px] font-bold text-[#3D3A60]">
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="h-4 w-4 accent-[#6C63FF]"
                            />
                            Remember me on this device
                        </label>

                        {error && (
                            <div className="p-4 bg-red-50 border border-red-200 text-red-600 text-[14px] font-bold rounded-xl">
                                {error}
                            </div>
                        )}

                        <button type="submit" disabled={loading} className="btn-primary-vibrant w-full flex items-center justify-center gap-3 mt-2 disabled:opacity-70">
                            {loading ? <Loader2 size={20} className="animate-spin" /> : <>Login to Portal <ArrowRight size={20} /></>}
                        </button>
                    </form>

                    <div className="text-center mt-8">
                        <p className="text-[#8E8AAD] text-[15px] font-semibold">
                            New to the portal?{' '}
                            <Link to="/signup" className="text-[#6C63FF] font-black hover:underline">
                                Create an Account
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
