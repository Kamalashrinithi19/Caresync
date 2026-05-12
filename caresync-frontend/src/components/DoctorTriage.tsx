import React, { useEffect, useState } from 'react';
import GlassCard from './GlassCard';
import api from '../services/ApiService';
import { User, Activity, AlertTriangle, CheckCircle } from 'lucide-react';

interface PatientRecord {
    id: number;
    userId: number;
    glucose: number;
    bmi: number;
    riskScore: number;
    riskLevel: number;
    isDoctorVerified: boolean;
}

const DoctorTriage: React.FC = () => {
    const [patients, setPatients] = useState<PatientRecord[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTriage = async () => {
            try {
                const res = await api.get('/doctor/triage');
                setPatients(res.data);
            } catch (err) {
                console.error("Failed to fetch triage", err);
            } finally {
                setLoading(false);
            }
        };
        fetchTriage();
    }, []);

    const handleVerify = async (id: number) => {
        try {
            await api.post(`/doctor/verify/${id}`);
            setPatients(patients.map(p => p.id === id ? { ...p, isDoctorVerified: true } : p));
        } catch (err) {
            console.error("Verification failed", err);
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500 font-medium">Analyzing population risk...</div>;

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Activity className="text-periwinkle" /> Critical Triage Queue
            </h2>

            <div className="grid grid-cols-1 gap-4">
                {patients.map((patient) => (
                    <GlassCard 
                        key={patient.id} 
                        className={`flex items-center justify-between p-7 border-l-8 ${
                            patient.riskLevel === 2 
                            ? 'border-coral animate-pulse-coral' 
                            : patient.riskLevel === 1 
                                ? 'border-orange-400' 
                                : 'border-secondary'
                        }`}
                    >
                        <div className="flex items-center gap-6">
                            <div className={`p-4 rounded-2xl ${patient.riskLevel === 2 ? 'bg-coral/10' : 'bg-slate-100'}`}>
                                <User className={patient.riskLevel === 2 ? 'text-coral' : 'text-slate-400'} />
                            </div>
                            
                            <div>
                                <div className="flex items-center gap-3">
                                    <h3 className="font-bold text-lg text-slate-800">Patient ID: #{patient.userId}</h3>
                                    {patient.riskLevel === 2 && (
                                        <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-coral text-white px-2 py-0.5 rounded-md">
                                            <AlertTriangle size={10} /> Critical
                                        </span>
                                    )}
                                </div>
                                <p className="text-slate-500 text-sm">
                                    Glucose: <span className="font-bold text-slate-700">{patient.glucose}mg/dL</span> • 
                                    BMI: <span className="font-bold text-slate-700">{patient.bmi.toFixed(1)}</span>
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-12">
                            <div className="text-right">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Risk Assessment</p>
                                <p className={`text-2xl font-black ${patient.riskLevel === 2 ? 'text-coral' : 'text-slate-700'}`}>
                                    {(patient.riskScore * 100).toFixed(1)}%
                                </p>
                            </div>

                            <button 
                                onClick={() => handleVerify(patient.id)}
                                disabled={patient.isDoctorVerified}
                                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${
                                    patient.isDoctorVerified 
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                                    : 'bg-white border-2 border-slate-200 text-slate-700 hover:border-periwinkle hover:text-periwinkle'
                                }`}
                            >
                                {patient.isDoctorVerified ? <CheckCircle size={18} /> : null}
                                {patient.isDoctorVerified ? 'Verified' : 'Verify Entry'}
                            </button>
                        </div>
                    </GlassCard>
                ))}

                {patients.length === 0 && (
                    <GlassCard className="text-center py-12 text-slate-400">
                        No pending triage cases. All patients are currently stable.
                    </GlassCard>
                )}
            </div>
        </div>
    );
};

export default DoctorTriage;
