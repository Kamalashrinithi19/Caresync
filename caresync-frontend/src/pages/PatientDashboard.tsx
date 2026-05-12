import React from 'react';
import VitalsForm from '../components/VitalsForm';
import MedicationGrid from '../components/MedicationGrid';
import DoctorSearch from '../components/DoctorSearch';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogOut, HeartPulse } from 'lucide-react';
import ClickSpark from '../components/ClickSpark';

const PatientDashboard: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen p-8 space-y-12">
            <header className="flex justify-between items-center bg-white/40 p-6 rounded-3xl border border-white/60 backdrop-blur-md">
                <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-periwinkle rounded-2xl flex items-center justify-center text-white shadow-lg">
                        <HeartPulse size={24} />
                    </div>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-black text-slate-800">Health Hub</h1>
                            <span className="text-[10px] font-black uppercase tracking-widest bg-periwinkle/10 text-periwinkle-dark px-2 py-1 rounded-full">Patient Mode</span>
                        </div>
                        <p className="text-slate-500 font-medium">Monitoring vitals for: {user?.fullName || 'Care Participant'}</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-4">
                    <div className="hidden md:block text-right">
                        <p className="text-[10px] font-black uppercase text-slate-400">Last Assessment</p>
                        <p className="text-sm font-bold text-slate-700">{new Date().toLocaleDateString()} • {new Date().toLocaleTimeString()}</p>
                    </div>
                    <ClickSpark>
                        <button onClick={handleLogout} className="btn-secondary flex items-center gap-2">
                            <LogOut size={18} /> Logout
                        </button>
                    </ClickSpark>
                </div>
            </header>

            <main className="space-y-12">
                <section>
                    <VitalsForm />
                </section>

                <section>
                    <MedicationGrid />
                </section>

                <section>
                    <DoctorSearch />
                </section>
            </main>
        </div>
    );
};

export default PatientDashboard;
