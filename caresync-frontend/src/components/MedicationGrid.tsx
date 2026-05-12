import React, { useState } from 'react';
import GlassCard from './GlassCard';
import ClickSpark from './ClickSpark';
import { Pill, Clock, CheckCircle2 } from 'lucide-react';

interface Medication {
    id: string;
    name: string;
    dosage: string;
    instruction: 'Before Food' | 'After Food';
    timing: 'F.N' | 'A.N' | 'EVE' | 'Night';
}

const MedicationGrid: React.FC = () => {
    const [meds] = useState<Medication[]>([
        { id: '1', name: 'Metformin', dosage: '500mg', instruction: 'After Food', timing: 'F.N' },
        { id: '2', name: 'Atorvastatin', dosage: '10mg', instruction: 'Before Food', timing: 'Night' },
        { id: '3', name: 'Lisinopril', dosage: '5mg', instruction: 'After Food', timing: 'A.N' },
        { id: '4', name: 'Vitamin D3', dosage: '1000IU', instruction: 'Before Food', timing: 'F.N' },
    ]);

    const timings = ['F.N', 'A.N', 'EVE', 'Night'];

    return (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Pill className="text-periwinkle" /> Medication Schedule
            </h2>

            <div className="space-y-8">
                {timings.map(t => {
                    const group = meds.filter(m => m.timing === t);
                    if (group.length === 0) return null;

                    return (
                        <div key={t} className="space-y-4">
                            <div className="flex items-center gap-2 text-sm font-black text-periwinkle-dark uppercase tracking-widest pl-1">
                                <Clock size={16} /> {t === 'F.N' ? 'Forenoon' : t === 'A.N' ? 'Afternoon' : t === 'EVE' ? 'Evening' : 'Night'}
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {group.map(med => (
                                    <GlassCard key={med.id} className="p-5 flex items-center justify-between group">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center text-periwinkle">
                                                <Pill size={24} />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-slate-800">{med.name}</h4>
                                                <p className="text-xs text-slate-500">{med.dosage} • {med.instruction}</p>
                                            </div>
                                        </div>
                                        
                                        <ClickSpark>
                                            <button className="p-2 rounded-lg bg-slate-50 text-slate-400 group-hover:bg-periwinkle group-hover:text-white transition-all">
                                                <CheckCircle2 size={20} />
                                            </button>
                                        </ClickSpark>
                                    </GlassCard>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="flex justify-end pt-4">
                <ClickSpark>
                    <button className="btn-primary flex items-center gap-2">
                        <CheckCircle2 size={20} /> Save Daily Progress
                    </button>
                </ClickSpark>
            </div>
        </div>
    );
};

export default MedicationGrid;
