import React, { useState, useEffect } from 'react';
import GlassCard from './GlassCard';
import RiskGauge from './RiskGauge';
import api from '../services/ApiService';
import ClickSpark from './ClickSpark';
import { Activity, Scale } from 'lucide-react';

const VitalsForm: React.FC = () => {
    const [weight, setWeight] = useState<string>('');
    const [height, setHeight] = useState<string>('');
    const [bmi, setBmi] = useState<number>(0);
    const [glucose, setGlucose] = useState<string>('');
    const [systolicBP, setSystolicBP] = useState<string>('');
    const [age, setAge] = useState<string>('');
    const [riskInfo, setRiskInfo] = useState<{ score: number, level: string } | null>(null);

    // Auto-calculating BMI
    useEffect(() => {
        const h = parseFloat(height) / 100; // cm to m
        const w = parseFloat(weight);
        if (h > 0 && w > 0) {
            setBmi(w / (h * h));
        } else {
            setBmi(0);
        }
    }, [weight, height]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.post('/patient/record', {
                bmi: bmi,
                glucose: parseInt(glucose),
                systolicBP: parseInt(systolicBP),
                age: parseInt(age)
            });
            setRiskInfo({ score: res.data.riskScore, level: res.data.riskLevel });
        } catch (err) {
            console.error("Vitals submission failed", err);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <GlassCard className="p-8">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2 mb-6">
                    <Activity className="text-periwinkle" /> Log Daily Vitals
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Weight (kg)</label>
                            <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} className="input-field" placeholder="70" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Height (cm)</label>
                            <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} className="input-field" placeholder="175" />
                        </div>
                    </div>

                    <div className="p-4 bg-periwinkle/5 rounded-2xl flex items-center justify-between border border-periwinkle/10">
                        <div className="flex items-center gap-3">
                            <Scale className="text-periwinkle" />
                            <span className="font-semibold text-slate-600">Calculated BMI</span>
                        </div>
                        <span className="text-2xl font-black text-periwinkle">{bmi > 0 ? bmi.toFixed(1) : '--'}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Glucose</label>
                            <input type="number" value={glucose} onChange={(e) => setGlucose(e.target.value)} className="input-field" placeholder="100" />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Systolic BP</label>
                            <input type="number" value={systolicBP} onChange={(e) => setSystolicBP(e.target.value)} className="input-field" placeholder="120" />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Age</label>
                        <input type="number" value={age} onChange={(e) => setAge(e.target.value)} className="input-field" placeholder="30" />
                    </div>

                    <ClickSpark>
                        <button type="submit" className="btn-primary w-full"> Run AI Risk Analysis </button>
                    </ClickSpark>
                </form>
            </GlassCard>

            <GlassCard className="p-10 flex flex-col items-center justify-center text-center space-y-6">
                <h3 className="text-xl font-bold text-slate-700">Predictive Health Status</h3>
                <RiskGauge score={riskInfo?.score || 0} />
                <div className="space-y-2">
                    <p className="text-slate-500 font-medium">Your health stability is currently:</p>
                    <span className={`text-3xl font-black ${
                        riskInfo?.score && riskInfo.score > 0.7 ? 'text-coral' : 'text-periwinkle'
                    }`}>
                        {riskInfo ? (riskInfo.score > 0.7 ? 'CRITICAL' : riskInfo.score > 0.3 ? 'ATTENTION' : 'STABLE') : 'Awaiting Data'}
                    </span>
                </div>
            </GlassCard>
        </div>
    );
};

export default VitalsForm;
