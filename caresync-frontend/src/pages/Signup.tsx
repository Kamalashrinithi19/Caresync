import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/ApiService';
import { motion, AnimatePresence } from 'framer-motion';
import ClickSpark from '../components/ClickSpark';
import { 
  ArrowRight, ArrowLeft, Mail, Lock, User, Calendar, 
  Activity, ShieldCheck, Heart
} from 'lucide-react';

const Signup: React.FC = () => {
    const [step, setStep] = useState(1);
    const [role, setRole] = useState<'PATIENT' | 'DOCTOR'>('PATIENT');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [gender, setGender] = useState('MALE');
    const [dob, setDob] = useState('');
    const [governmentId, setGovernmentId] = useState('');
    const [specialization, setSpecialization] = useState('');
    const [bloodGroup, setBloodGroup] = useState('A+');
    const [emergencyContactName, setEmergencyContactName] = useState('');
    const [emergencyContactPhone, setEmergencyContactPhone] = useState('');
    const [allergies, setAllergies] = useState('');
    const [chronicConditions, setChronicConditions] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const validateStep1 = () => {
        if (name.length < 3) { setError('Name is too short.'); return false; }
        if (!/\S+@\S+\.\S+/.test(email)) { setError('Invalid email.'); return false; }
        if (password.length < 6) { setError('Password must be 6+ characters.'); return false; }
        setError(''); return true;
    };

    const validateStep2 = () => {
        if (!dob) { setError('Date of birth is required.'); return false; }
        setError(''); return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (role === 'DOCTOR') {
            if (!specialization) { setError('Specialization is mandatory.'); return; }
        } else {
            if (!emergencyContactName || !emergencyContactPhone) {
                setError('Emergency contact details are mandatory.'); return;
            }
            if (!emergencyContactPhone) {
                setError('Emergency contact phone is required.'); return;
            }
        }
        try {
            const payload = {
                fullName: name, email, password, role, gender, dateOfBirth: dob, governmentId,
                licenseId: null,
                specialization: role === 'DOCTOR' ? specialization : null,
                department: null,
                yearsExp: null,
                bloodGroup: role === 'PATIENT' ? bloodGroup : null,
                emergencyContactName: role === 'PATIENT' ? emergencyContactName : null,
                emergencyContactPhone: role === 'PATIENT' ? emergencyContactPhone : null,
                allergies: role === 'PATIENT' ? allergies : null,
                chronicConditions: role === 'PATIENT' ? chronicConditions : null
            };
            await api.post('/auth/signup', payload);
            navigate('/login');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Registration failed. Check your data.');
        }
    };

    const nextStep = () => {
        if (step === 1 && validateStep1()) setStep(2);
        else if (step === 2 && validateStep2()) setStep(3);
    };

    const stepLabels = ['Credentials', 'Profile Info', role === 'DOCTOR' ? 'Clinical Authority' : 'Medical Context'];

    return (
        <ClickSpark>
            <div className="h-screen w-screen flex overflow-hidden" style={{ fontFamily: "'Nunito', sans-serif" }}>
                {/* Left Sidebar */}
                <div className="hidden lg:flex w-[42%] bg-gradient-to-br from-[#6C63FF] via-[#9B8FFF] to-[#C4B5FD] flex-col justify-between p-14 relative overflow-hidden">
                    <div className="absolute top-[-15%] left-[-15%] w-[500px] h-[500px] bg-white/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-white/10 rounded-full blur-3xl" />

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-12">
                            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                                <Heart size={20} className="text-white" fill="white" />
                            </div>
                            <span className="text-white font-black text-xl tracking-wide" style={{ fontFamily: "'Playfair Display', serif" }}>CareSync</span>
                        </div>

                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                            <p className="text-white/70 text-[13px] font-black uppercase tracking-[0.2em] mb-4">Enrollment Portal</p>
                            <h1 className="text-[46px] font-black text-white leading-[1.1] tracking-tight mb-6" style={{ fontFamily: "'Playfair Display', serif" }}>
                                Step {step} of 3:<br />
                                <span className="italic text-white/90">{stepLabels[step - 1]}</span>
                            </h1>
                            <p className="text-white/70 text-[16px] font-semibold leading-relaxed max-w-sm">
                                {step === 1 && "Secure your account with institutional credentials."}
                                {step === 2 && "Help us personalize your dashboard with core identity data."}
                                {step === 3 && "Finalize your profile to gain full access to CareSync."}
                            </p>
                        </motion.div>
                    </div>

                    <div className="space-y-5 relative z-10">
                        <div className="flex gap-2">
                            {[1, 2, 3].map(s => (
                                <div key={s} className={`h-2 rounded-full transition-all duration-500 ${step >= s ? 'w-14 bg-white' : 'w-5 bg-white/30'}`} />
                            ))}
                        </div>
                        <div className="glass-card-sidebar max-w-xs">
                            <p className="text-white/85 text-[13px] font-semibold leading-relaxed italic">
                                "Data integrity at registration is the first step towards clinical excellence."
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right Panel */}
                <div className="flex-1 flex items-center justify-center bg-[#F7F6FF] overflow-y-auto">
                    <div className="w-full max-w-[500px] px-10 py-8">
                        <div className="mb-8 flex justify-between items-end">
                            <div>
                                <p className="text-[12px] font-black uppercase tracking-[0.25em] text-[#6C63FF] mb-2">Registration</p>
                                <h2 className="text-[34px] font-black text-[#1A1640] leading-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
                                    {role === 'DOCTOR' ? 'Doctor Onboarding' : 'Patient Enrollment'}
                                </h2>
                            </div>
                            {step === 1 && (
                                <div className="flex p-1 bg-white border border-[#DDD9F5] rounded-xl relative w-44 shadow-sm">
                                    <button
                                        onClick={() => setRole('PATIENT')}
                                        className={`flex-1 py-2 rounded-lg text-[13px] font-black transition-all z-10 relative ${role === 'PATIENT' ? 'text-[#6C63FF]' : 'text-[#8E8AAD]'}`}
                                    >Patient</button>
                                    <button
                                        onClick={() => setRole('DOCTOR')}
                                        className={`flex-1 py-2 rounded-lg text-[13px] font-black transition-all z-10 relative ${role === 'DOCTOR' ? 'text-[#6C63FF]' : 'text-[#8E8AAD]'}`}
                                    >Doctor</button>
                                    <motion.div
                                        animate={{ x: role === 'DOCTOR' ? '100%' : '0%' }}
                                        className="absolute top-1 left-1 bottom-1 w-[calc(50%-4px)] bg-[#EAE8FF] rounded-lg"
                                    />
                                </div>
                            )}
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={step}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.3 }}
                            >
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    {step === 1 && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="md:col-span-2 space-y-2">
                                                <label className="text-[12px] font-black text-[#3D3A60] uppercase tracking-wider flex items-center gap-2"><User size={13}/> Full Name</label>
                                                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input-workspace" placeholder="Johnathan Doe" required />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[12px] font-black text-[#3D3A60] uppercase tracking-wider flex items-center gap-2"><Mail size={13}/> Email</label>
                                                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-workspace" placeholder="john@caresync.com" required />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[12px] font-black text-[#3D3A60] uppercase tracking-wider flex items-center gap-2"><Lock size={13}/> Password</label>
                                                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-workspace" placeholder="••••••••" required />
                                            </div>
                                        </div>
                                    )}

                                    {step === 2 && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[12px] font-black text-[#3D3A60] uppercase tracking-wider flex items-center gap-2"><Activity size={13}/> Gender</label>
                                                <select value={gender} onChange={(e) => setGender(e.target.value)} className="input-workspace">
                                                    <option value="MALE">Male</option>
                                                    <option value="FEMALE">Female</option>
                                                    <option value="OTHER">Other</option>
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[12px] font-black text-[#3D3A60] uppercase tracking-wider flex items-center gap-2"><Calendar size={13}/> Date of Birth</label>
                                                <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="input-workspace" required />
                                            </div>
                                            <div className="md:col-span-2 space-y-2">
                                                <label className="text-[12px] font-black text-[#3D3A60] uppercase tracking-wider flex items-center gap-2"><ShieldCheck size={13}/> Government ID (Optional)</label>
                                                <input type="text" value={governmentId} onChange={(e) => setGovernmentId(e.target.value)} className="input-workspace" placeholder="Optional reference ID" />
                                            </div>
                                        </div>
                                    )}

                                    {step === 3 && role === 'DOCTOR' && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="md:col-span-2 space-y-2">
                                                <label className="text-[12px] font-black text-[#3D3A60] uppercase tracking-wider">Specialization</label>
                                                <input type="text" value={specialization} onChange={(e) => setSpecialization(e.target.value)} className="input-workspace" placeholder="e.g. Cardiology" required />
                                            </div>
                                        </div>
                                    )}

                                    {step === 3 && role === 'PATIENT' && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[12px] font-black text-[#3D3A60] uppercase tracking-wider flex items-center gap-2"><Heart size={13}/> Blood Group</label>
                                                <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} className="input-workspace">
                                                    {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[12px] font-black text-[#3D3A60] uppercase tracking-wider">Emergency Name</label>
                                                <input type="text" value={emergencyContactName} onChange={(e) => setEmergencyContactName(e.target.value)} className="input-workspace" placeholder="Guardian Name" required />
                                            </div>
                                            <div className="md:col-span-2 space-y-2">
                                                <label className="text-[12px] font-black text-[#3D3A60] uppercase tracking-wider">Emergency Phone</label>
                                                <input type="tel" value={emergencyContactPhone} onChange={(e) => setEmergencyContactPhone(e.target.value)} className="input-workspace" placeholder="+919876543210" required />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[12px] font-black text-[#8E8AAD] uppercase tracking-wider">Allergies (Optional)</label>
                                                <input type="text" value={allergies} onChange={(e) => setAllergies(e.target.value)} className="input-workspace opacity-75" placeholder="e.g. Peanuts" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[12px] font-black text-[#8E8AAD] uppercase tracking-wider">Chronic Conditions (Opt.)</label>
                                                <input type="text" value={chronicConditions} onChange={(e) => setChronicConditions(e.target.value)} className="input-workspace opacity-75" placeholder="e.g. Asthma" />
                                            </div>
                                        </div>
                                    )}

                                    {error && (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-3 bg-red-50 border border-red-200 text-red-600 text-[13px] font-bold rounded-xl">
                                            ⚠️ {error}
                                        </motion.div>
                                    )}

                                    <div className="flex gap-3 pt-2">
                                        {step > 1 && (
                                            <button type="button" onClick={() => setStep(step - 1)} className="btn-secondary-glass flex items-center justify-center gap-2 px-6">
                                                <ArrowLeft size={18} /> Back
                                            </button>
                                        )}
                                        {step < 3 ? (
                                            <button type="button" onClick={nextStep} className="btn-primary-vibrant flex-1 flex items-center justify-center gap-3">
                                                Continue <ArrowRight size={20} />
                                            </button>
                                        ) : (
                                            <button type="submit" className="btn-primary-vibrant flex-1 flex items-center justify-center gap-3">
                                                Finish Registration <ArrowRight size={20} />
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </motion.div>
                        </AnimatePresence>

                        <div className="text-center pt-6">
                            <p className="text-[#8E8AAD] text-[15px] font-semibold">
                                Already have an account?{' '}
                                <Link to="/login" className="text-[#6C63FF] font-black hover:underline">Sign In</Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </ClickSpark>
    );
};

export default Signup;
