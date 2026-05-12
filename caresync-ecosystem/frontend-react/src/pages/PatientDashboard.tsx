import React from 'react';
import { motion } from 'framer-motion';
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { Heart, Activity, Pill, Calendar, Shield, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export default function PatientDashboard() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const { data: overview } = useQuery({
    queryKey: ['patientOverview'],
    queryFn: async () => (await api.get('/patients/me/overview')).data
  });

  const { data: latestVitals } = useQuery({
    queryKey: ['patientLatestVitals'],
    queryFn: async () => (await api.get('/patients/me/vitals/latest')).data
  });

  const { data: profile } = useQuery({
    queryKey: ['patientProfile'],
    queryFn: async () => (await api.get('/patients/me/profile')).data
  });

  const toIst = (date?: string) => {
    if (!date) return 'Not scheduled';
    return new Date(date).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-gray-800 font-sans pb-20">
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-8 py-6 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <Heart className="w-6 h-6 text-primary fill-primary/20" />
          <span className="font-display font-bold text-xl tracking-tight">CareSync</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
             <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${user?.avatarSeed}`} alt="avatar" className="w-10 h-10 rounded-full border border-gray-200" />
             <span className="font-semibold text-sm hidden sm:block">{user?.fullName}</span>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
             <LogOut size={18} />
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-8 mt-12 space-y-8">
        <div>
          <h1 className="font-display text-4xl font-bold text-gray-900 mb-2">Hello, {user?.fullName?.split(' ')[0]} 👋</h1>
          <p className="text-lg text-gray-500 font-medium">Here's your health summary for today.</p>
        </div>

        {/* Row 1: 3 Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Card className="p-6 h-full flex flex-col items-center justify-center text-center">
              <h3 className="font-semibold text-gray-700 mb-4">Your Health Percentage</h3>
              <div className="h-32 w-32 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" barSize={10} data={[{ value: Number(((overview?.riskProbability ?? 0.24) * 100).toFixed(0)), fill: '#50C878' }]} startAngle={180} endAngle={0}>
                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                    <RadialBar background dataKey="value" cornerRadius={10} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center mt-4">
                  <span className="text-2xl font-display font-bold text-green-500">{Number(((overview?.riskProbability ?? 0.24) * 100).toFixed(0))}%</span>
                  <span className="text-xs text-gray-400">Risk</span>
                </div>
              </div>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
            <Card className="p-6 h-full flex flex-col items-center justify-center text-center">
              <h3 className="font-semibold text-gray-700 mb-4">Medication Adherence</h3>
              <div className="h-32 w-32 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart cx="50%" cy="50%" innerRadius="80%" outerRadius="100%" barSize={8} data={[{ value: 85, fill: '#4A90E2' }]} startAngle={90} endAngle={-270}>
                    <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                    <RadialBar background dataKey="value" cornerRadius={10} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-display font-bold text-primary">85%</span>
                </div>
              </div>
              <p className="mt-2 text-sm text-gray-500 font-medium">Great job! Keep it up.</p>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
            <Card className="p-6 h-full flex flex-col items-center justify-center text-center bg-gradient-to-br from-primary-light/50 to-white">
              <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center text-primary mb-4">
                <Calendar size={24} />
              </div>
              <h3 className="font-semibold text-gray-700 mb-1">Upcoming Appointment Reminder</h3>
              <p className="text-sm text-gray-500 mb-1">{overview?.nextAppointment?.doctorName || 'No doctor assigned'}</p>
              <p className="text-sm text-gray-500 mb-4">{toIst(overview?.nextAppointment?.scheduledAt)}</p>
              <p className="text-xs text-gray-400">IST</p>
            </Card>
          </motion.div>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-6">
              <Activity className="text-primary" size={20} />
              <h3 className="font-semibold text-lg">Last Readings</h3>
            </div>
            <div className="space-y-4">
               {[{ l: 'Blood Pressure', v: latestVitals?.trestbps ? `${latestVitals.trestbps} mmHg` : '--' }, { l: 'Heart Rate', v: latestVitals?.thalach ? `${latestVitals.thalach} bpm` : '--' }, { l: 'Cholesterol', v: latestVitals?.chol ? `${latestVitals.chol} mg/dl` : '--' }].map((v, i) => (
                  <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-gray-50 border border-gray-100">
                    <span className="text-sm font-medium text-gray-600">{v.l}</span>
                    <span className="text-sm font-bold text-gray-900">{v.v}</span>
                  </div>
               ))}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2 mb-6">
              <Pill className="text-action" size={20} />
              <h3 className="font-semibold text-lg">Medication Tracker</h3>
            </div>
            <div className="space-y-3">
               {[{ slot: 'FN (Morning)', name: 'Aspirin 75mg', taken: true }, { slot: 'AN (Afternoon)', name: 'Atorvastatin 20mg', taken: false }].map((med, i) => (
                  <div key={i} className="flex justify-between items-center p-3 rounded-lg border border-gray-100">
                    <div>
                      <p className="text-xs text-gray-500 font-semibold mb-0.5">{med.slot}</p>
                      <p className="text-sm font-bold text-gray-900">{med.name}</p>
                    </div>
                    <Button size="sm" variant={med.taken ? 'ghost' : 'secondary'} className={med.taken ? 'text-green-600 bg-green-50' : ''}>
                      {med.taken ? 'Taken ✓' : 'Mark Taken'}
                    </Button>
                  </div>
               ))}
            </div>
          </Card>
        </div>

        <Card className="p-6 bg-white">
           <div className="flex items-center gap-2 mb-4">
             <Shield className="text-primary" size={20} />
             <h3 className="font-semibold text-lg">Data Access Management</h3>
           </div>
           <p className="text-sm text-gray-500 mb-6">Control which doctors have access to your health records. Timezone: IST ({new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })})</p>
           
           <div className="flex items-center justify-between p-4 rounded-xl border border-gray-200 mb-4">
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 bg-primary-light rounded-full flex items-center justify-center text-primary font-bold">C</div>
                 <div>
                   <p className="font-bold text-sm">{overview?.nextAppointment?.doctorName || 'Assigned Doctor'}</p>
                   <p className="text-xs text-gray-500">{profile?.careId || user?.careId}</p>
                 </div>
              </div>
              <Button size="sm" variant="outline" className="text-critical border-critical hover:bg-red-50">Revoke</Button>
           </div>

           <Button className="w-full mt-2 border-dashed" variant="outline">
             + Grant Access via License ID
           </Button>
        </Card>
      </main>
    </div>
  );
}
