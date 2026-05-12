import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Stethoscope, User, Settings, Mail, Eye, EyeOff, Heart, AlertCircle, Activity, CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { api } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { cn } from '../lib/utils';

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

type Role = 'PATIENT' | 'DOCTOR' | 'ADMIN';

export default function LoginPage() {
  const [role, setRole] = useState<Role>('DOCTOR');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      setError(null);
      const response = await api.post('/auth/signin', { ...data });
      // The backend should return { token, careId, fullName, role, avatarSeed }
      const authData = response.data;
      
      // Enforce the selected role check if necessary, or let backend dictate
      if (authData.role !== role) {
         setError(`This account is registered as a ${authData.role}, not ${role}.`);
         return;
      }

      login(authData.token, {
        id: authData.id,
        careId: authData.careId,
        fullName: authData.fullName,
        role: authData.role,
        avatarSeed: authData.avatarSeed
      });

      if (authData.role === 'DOCTOR') navigate('/doctor/dashboard');
      else if (authData.role === 'PATIENT') navigate('/patient/dashboard');
      else navigate('/admin/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    }
  };

  const roleConfig = [
    { id: 'DOCTOR', label: 'Doctor', icon: Stethoscope },
    { id: 'PATIENT', label: 'Patient', icon: User },
    { id: 'ADMIN', label: 'Admin', icon: Settings },
  ] as const;

  return (
    <div className="flex min-h-screen w-full bg-bgBase">
      {/* Left Visual Panel - 55% */}
      <div className="hidden lg:flex w-[55%] relative overflow-hidden flex-col justify-between p-12 text-white" 
           style={{ background: 'linear-gradient(135deg, #4A90E2 0%, #4ECDC4 100%)' }}>
        
        {/* Abstract Background Elements */}
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-white/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full bg-[#50C878]/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-xl mt-12">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-5xl xl:text-6xl font-display font-semibold leading-tight mb-6"
          >
            Your health,<br />beautifully managed.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-white/80 text-lg xl:text-xl font-medium"
          >
            Experience the future of intelligent electronic health records powered by predictive ML.
          </motion.p>
        </div>

        {/* Floating Parallax Cards */}
        <div className="relative z-10 flex-1 flex items-center justify-center min-h-[400px]">
          <motion.div 
            animate={{ y: [0, -10, 0] }} 
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[10%] left-[10%] w-64 glass-card rounded-2xl p-4 flex items-center gap-4 text-gray-800"
          >
            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center relative">
               <span className="absolute w-3 h-3 bg-critical rounded-full animate-pulse-dot" />
               <AlertCircle className="text-critical w-5 h-5 z-10" />
            </div>
            <div>
              <p className="font-semibold text-sm">CRITICAL Risk</p>
              <p className="text-xs text-gray-500">Patient flagged by ML</p>
            </div>
          </motion.div>

          <motion.div 
            animate={{ y: [0, 15, 0] }} 
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute top-[40%] right-[5%] w-72 glass-card rounded-2xl p-5 text-gray-800 shadow-xl"
          >
            <div className="flex items-center justify-between mb-2">
               <span className="font-medium text-sm">Heart Disease Probability</span>
               <Activity className="w-4 h-4 text-primary" />
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2 mb-1">
              <div className="bg-gradient-to-r from-green-400 to-action h-2 rounded-full w-[24%]" />
            </div>
            <p className="text-right text-xs font-semibold text-action">24% Low Risk</p>
          </motion.div>

          <motion.div 
            animate={{ y: [0, -15, 0] }} 
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute bottom-[20%] left-[20%] glass-card rounded-xl p-3 flex items-center gap-3 text-gray-800"
          >
            <CheckCircle2 className="text-action w-5 h-5" />
            <p className="text-sm font-medium">ML Model Active ✓</p>
          </motion.div>
        </div>

        <div className="relative z-10">
          <p className="text-white/70 text-sm font-medium">Trusted by 500+ clinicians globally</p>
        </div>
      </div>

      {/* Right Form Panel - 45% */}
      <div className="flex-1 flex flex-col justify-center items-center p-8 lg:p-16 relative">
        <div className="w-full max-w-md">
          
          <div className="flex items-center gap-2 mb-12">
            <Heart className="w-8 h-8 text-primary fill-primary/20" />
            <span className="font-display font-bold text-2xl tracking-tight text-gray-900">CareSync</span>
          </div>

          <div className="mb-8">
            <h2 className="font-display font-semibold text-3xl text-gray-900 mb-2">Welcome back.</h2>
            <p className="text-gray-500 font-medium">Sign in to your portal</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            {/* Role Selector Pills */}
            <div className="flex p-1 bg-gray-100 rounded-xl relative">
              {roleConfig.map((r) => {
                const Icon = r.icon;
                const isSelected = role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-semibold transition-colors relative z-10 rounded-lg",
                      isSelected ? "text-primary-dark" : "text-gray-500 hover:text-gray-700"
                    )}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="role-pill-bg"
                        className="absolute inset-0 bg-white rounded-lg shadow-sm border border-gray-200"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                    <Icon size={16} className="relative z-10" />
                    <span className="relative z-10">{r.label}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0 }}
                  className="p-3 rounded-lg bg-red-50 text-critical text-sm font-medium flex items-start gap-2"
                >
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-4">
              <Input
                icon={Mail}
                type="email"
                placeholder="Email address"
                {...register('email')}
                error={errors.email?.message}
              />
              
              <div className="relative">
                <Input
                  icon={showPassword ? EyeOff : Eye}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  {...register('password')}
                  error={errors.password?.message}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-3 w-5 h-5 z-20 cursor-pointer opacity-0"
                  aria-label="Toggle password visibility"
                />
              </div>

              <div className="flex justify-end">
                <a href="#" className="text-sm font-semibold text-primary hover:text-primary-dark transition-colors">
                  Forgot password?
                </a>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in...' : 'Sign In →'}
            </Button>
          </form>

          <div className="mt-8 flex items-center justify-center gap-4">
            <div className="h-px bg-gray-200 flex-1" />
            <span className="text-sm text-gray-400 font-medium">New to CareSync?</span>
            <div className="h-px bg-gray-200 flex-1" />
          </div>

          <Button variant="outline" className="w-full mt-6" onClick={() => navigate('/register')}>
            Create an account
          </Button>

          <div className="mt-12 p-4 rounded-xl bg-gray-50 border border-gray-100 text-center">
            <p className="text-xs text-gray-500 font-medium">
              Demo ID Formats: <span className="font-mono bg-white px-1.5 py-0.5 rounded border">CS-DOC-0001</span> | <span className="font-mono bg-white px-1.5 py-0.5 rounded border">CS-PAT-0001</span>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
