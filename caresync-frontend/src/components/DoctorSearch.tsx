import React, { useState } from 'react';
import GlassCard from './GlassCard';
import api from '../services/ApiService';
import ClickSpark from './ClickSpark';
import { Search, UserPlus, Users, BadgeCheck } from 'lucide-react';

const DoctorSearch: React.FC = () => {
    const [licenseId, setLicenseId] = useState('');
    const [consultedDoctors, setConsultedDoctors] = useState<any[]>([]);
    const [message, setMessage] = useState('');

    const handleAddDoctor = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');
        try {
            await api.post(`/patients/grant-access?licenseNumber=${licenseId}`);
            setConsultedDoctors([...consultedDoctors, { id: Date.now(), licenseId }]);
            setLicenseId('');
            setMessage('Doctor successfully added to your clinical circle.');
        } catch (err: any) {
            setMessage('Failed to add doctor. Please verify the License ID.');
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <GlassCard className="p-8">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2 mb-6">
                    <Search className="text-periwinkle" /> Connect with Providers
                </h2>
                
                <form onSubmit={handleAddDoctor} className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider ml-1">Doctor License ID</label>
                        <div className="flex gap-2">
                            <input 
                                type="text" 
                                value={licenseId} 
                                onChange={(e) => setLicenseId(e.target.value)} 
                                className="input-field" 
                                placeholder="DOC-12345" 
                            />
                            <ClickSpark>
                                <button type="submit" className="p-3 bg-periwinkle text-white rounded-2xl hover:opacity-90">
                                    <UserPlus />
                                </button>
                            </ClickSpark>
                        </div>
                    </div>
                    {message && <p className="text-sm font-medium text-periwinkle-dark bg-periwinkle/10 p-3 rounded-xl">{message}</p>}
                </form>
            </GlassCard>

            <GlassCard className="p-8">
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2 mb-6">
                    <Users className="text-lavender-dark" /> Consulted Doctors
                </h2>
                
                <div className="space-y-4">
                    {consultedDoctors.map(doc => (
                        <div key={doc.id} className="flex items-center justify-between p-4 bg-white/40 rounded-2xl border border-white/60">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-lavender/10 rounded-xl flex items-center justify-center text-lavender-dark">
                                    <BadgeCheck size={20} />
                                </div>
                                <span className="font-bold text-slate-700">{doc.licenseId}</span>
                            </div>
                            <span className="text-xs font-bold text-slate-400 uppercase">Consulting</span>
                        </div>
                    ))}
                    {consultedDoctors.length === 0 && (
                        <p className="text-center py-6 text-slate-400 italic">No doctors added yet.</p>
                    )}
                </div>
            </GlassCard>
        </div>
    );
};

export default DoctorSearch;
