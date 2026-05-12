import React, { useState, useEffect } from 'react';
import GlassCard from '../components/GlassCard';
import DoctorTriage from '../components/DoctorTriage';
import { flaskApi } from '../services/ApiService';
import { BarChart3, PieChart, Info, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import ClickSpark from '../components/ClickSpark';

const DoctorDashboard: React.FC = () => {
    const [summary, setSummary] = useState<any>(null);
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchSummary = async () => {
            try {
                const res = await flaskApi.get('/analytics/summary');
                setSummary(res.data);
            } catch (err) {
                console.error("Failed to fetch analytics summary", err);
            }
        };
        fetchSummary();
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    }

    return (
        <div className="min-h-screen p-8 space-y-12">
            <header className="flex justify-between items-center bg-white/40 p-6 rounded-3xl border border-white/60 backdrop-blur-md">
                <div className="flex items-center gap-6">
                    <div className="w-12 h-12 bg-periwinkle rounded-2xl flex items-center justify-center text-white shadow-lg">
                        <BarChart3 size={24} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-800">Doctor Dashboard</h1>
                        <p className="text-slate-500 font-medium">Welcome, {user?.fullName || 'Dr. Practitioner'}</p>
                    </div>
                </div>
                <ClickSpark>
                    <button onClick={handleLogout} className="btn-secondary flex items-center gap-2">
                        <LogOut size={18} /> Logout
                    </button>
                </ClickSpark>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 space-y-8">
                    <DoctorTriage />
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <GlassCard className="p-8 space-y-4">
                            <h4 className="font-bold flex items-center gap-2"><PieChart className="text-periwinkle" /> Prediction Heatmap</h4>
                            <div className="aspect-video bg-slate-100 rounded-2xl overflow-hidden border border-slate-200">
                                <img src="http://localhost:5000/static/analytics/correlation_matrix.png" alt="Heatmap" className="w-full h-full object-cover" />
                            </div>
                        </GlassCard>
                        <GlassCard className="p-8 space-y-4">
                            <h4 className="font-bold flex items-center gap-2"><Info className="text-lavender-dark" /> Clinical Meta-Analysis</h4>
                            {summary && (
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center p-3 bg-periwinkle/5 rounded-xl border border-periwinkle/10">
                                        <span className="text-sm font-medium text-slate-500">Average Risk Score</span>
                                        <span className="font-black text-periwinkle">{(summary.current_stats.avg_risk_score * 100).toFixed(1)}%</span>
                                    </div>
                                    <div className="flex justify-between items-center p-3 bg-lavender/5 rounded-xl border border-lavender/10">
                                        <span className="text-sm font-medium text-slate-500">Medication Adherence</span>
                                        <span className="font-black text-lavender-dark">{(summary.current_stats.avg_medication_adherence * 100).toFixed(1)}%</span>
                                    </div>
                                    {summary.clinical_anomalies.length > 0 && (
                                        <div className="p-4 bg-coral/10 rounded-xl border border-coral/20">
                                            <p className="text-[10px] font-bold text-coral uppercase tracking-widest mb-1">Clinical Anomalies</p>
                                            <div className="flex flex-wrap gap-2">
                                                {summary.clinical_anomalies.map((a: string) => (
                                                    <span key={a} className="px-2 py-0.5 bg-coral text-white text-[10px] rounded-full font-bold">{a}</span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </GlassCard>
                    </div>
                </div>

                <div className="space-y-8">
                    <GlassCard className="p-8 space-y-6">
                        <h4 className="font-bold flex items-center gap-2"><BarChart3 className="text-periwinkle" /> XAI Insights</h4>
                        <div className="aspect-square bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 p-2">
                             <img src="http://localhost:5000/static/analytics/feature_importance.png" alt="Feature Importance" className="w-full h-full object-contain" />
                        </div>
                        <p className="text-xs text-slate-400 italic leading-relaxed text-center">
                            *This chart explains how the Random Forest model prioritized your patient data for clinical decisions.
                        </p>
                    </GlassCard>
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;
