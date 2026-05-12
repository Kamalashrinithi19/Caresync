import React, { useEffect, useState } from 'react';
import { 
  Activity, Plus, Droplets, Heart, 
  Thermometer, Weight, Scale, History,
  TrendingUp, AlertCircle
} from 'lucide-react';
import { 
  XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, ReferenceLine, AreaChart, Area 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import api from '../../services/ApiService';
import { formatIST } from '../../utils/dateUtils';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Skeleton from '../../components/ui/Skeleton';
import LogVitalsPanel from './LogVitalsPanel';

interface VitalEntry {
  id: string;
  trestbps: number;
  chol: number;
  thalach: number;
  oldpeak: number;
  fbs: number;
  recordedAt: string;
  riskProbability: number;
  riskLevel: string;
  loggedBy: string;
  height?: number;
  weight?: number;
}

const Vitals: React.FC = () => {
  const [history, setHistory] = useState<VitalEntry[]>([]);
  const [latest, setLatest] = useState<VitalEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<VitalEntry | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const fetchVitals = async () => {
    setLoading(true);
    try {
      const [historyRes, latestRes] = await Promise.all([
        api.get('/patients/me/vitals'),
        api.get('/patients/me/vitals/latest')
      ]);
      setHistory(historyRes.data);
      setLatest(latestRes.data);
    } catch (error) {
      console.error('Error fetching vitals:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVitals();
  }, []);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-12 w-40 rounded-pill" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-32 rounded-lg" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-lg" />
          <Skeleton className="h-80 rounded-lg" />
        </div>
      </div>
    );
  }

  const computeBMI = (height?: number, weight?: number) => {
    if (!height || !weight) return null;
    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);
    return {
      value: bmi.toFixed(1),
      status: bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese'
    };
  };

  const bmiData = computeBMI(latest?.height, latest?.weight);

  const getStatusColor = (value: number, normal: [number, number], high: number) => {
    if (value <= normal[1]) return 'bg-green';
    if (value < high) return 'bg-amber';
    return 'bg-coral';
  };

  return (
    <div className="space-y-10 relative">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-20 right-8 z-[60] flex items-center gap-2 px-6 py-3 rounded-pill shadow-lg
              ${toast.type === 'success' ? 'bg-green text-white' : 'bg-coral text-white'}`}
          >
            <AlertCircle size={18} />
            <span className="font-semibold text-sm">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-[32px] text-text-heading">My Vitals</h2>
          <p className="text-text-muted">Track your clinical readings over time.</p>
        </div>
        <Button 
          variant="primary" 
          icon={Plus} 
          onClick={() => {
            setEditingEntry(null);
            setIsPanelOpen(true);
          }}
          className="shadow-md shadow-primary/20"
        >
          Log New Vitals
        </Button>
      </div>

      {/* SECTION 1: Last Readings */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 text-primary">
          <TrendingUp size={20} />
          <h3 className="font-bold text-text-heading uppercase text-[12px] tracking-wider">Last Readings</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <VitalCard 
            icon={Droplets} 
            label="Resting BP" 
            value={latest?.trestbps} 
            unit="mmHg" 
            range="90 - 120"
            color={getStatusColor(latest?.trestbps || 0, [90, 120], 140)}
          />
          <VitalCard 
            icon={Thermometer} 
            label="Cholesterol" 
            value={latest?.chol} 
            unit="mg/dl" 
            range="< 200"
            color={getStatusColor(latest?.chol || 0, [0, 200], 240)}
          />
          <VitalCard 
            icon={Heart} 
            label="Max Heart Rate" 
            value={latest?.thalach} 
            unit="bpm" 
            range="100 - 170"
            color={getStatusColor(latest?.thalach || 0, [100, 170], 180)}
          />
          <VitalCard 
            icon={Activity} 
            label="ST Depression" 
            value={latest?.oldpeak} 
            unit="points" 
            range="0 - 1"
            color={getStatusColor(latest?.oldpeak || 0, [0, 1], 2)}
          />
          <VitalCard 
            icon={Scale} 
            label="Glucose" 
            value={latest?.glucose} 
            unit="mg/dl" 
            range="70 - 100"
            color={getStatusColor(latest?.glucose || 0, [70, 100], 126)}
          />
          <VitalCard 
            icon={Weight} 
            label="BMI Index" 
            value={bmiData?.value || 'N/A'} 
            unit={bmiData?.status || ''} 
            range="18.5 - 24.9"
            color={bmiData?.status === 'Normal' ? 'bg-green' : 'bg-amber'}
          />
        </div>
      </div>

      {/* SECTION 2: Trend Charts */}
      <div className="space-y-6 pt-6">
        <div className="flex items-center gap-2 text-primary">
          <History size={20} />
          <h3 className="font-bold text-text-heading uppercase text-[12px] tracking-wider">Health Trends</h3>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="h-96">
            <h4 className="font-bold text-text-heading mb-6 text-sm">Blood Pressure Over Time</h4>
            <ResponsiveContainer width="100%" height="85%">
              <AreaChart data={history.slice().reverse()}>
                <defs>
                  <linearGradient id="colorBps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7B6FE8" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#7B6FE8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E5F5" />
                <XAxis 
                  dataKey="recordedAt" 
                  tickFormatter={(val) => formatIST(val, 'MMM d')}
                  tick={{ fontSize: 10, fill: '#9B97B2' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  domain={['dataMin - 10', 'dataMax + 10']}
                  tick={{ fontSize: 10, fill: '#9B97B2' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 4px 24px rgba(123,111,232,0.10)',
                    fontSize: '12px'
                  }}
                  labelFormatter={(val) => formatIST(val as string, 'MMM d, yyyy')}
                />
                <ReferenceLine y={130} stroke="#FF8C7A" strokeDasharray="3 3" label={{ position: 'right', value: 'Normal', fill: '#FF8C7A', fontSize: 10 }} />
                <Area type="monotone" dataKey="trestbps" stroke="#7B6FE8" strokeWidth={3} fillOpacity={1} fill="url(#colorBps)" dot={{ r: 4, fill: '#7B6FE8', strokeWidth: 2, stroke: '#FFF' }} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          <Card className="h-96">
            <h4 className="font-bold text-text-heading mb-6 text-sm">Cholesterol Over Time</h4>
            <ResponsiveContainer width="100%" height="85%">
              <AreaChart data={history.slice().reverse()}>
                <defs>
                  <linearGradient id="colorChol" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4ECDC4" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4ECDC4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E5F5" />
                <XAxis 
                  dataKey="recordedAt" 
                  tickFormatter={(val) => formatIST(val, 'MMM d')}
                  tick={{ fontSize: 10, fill: '#9B97B2' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  domain={['dataMin - 20', 'dataMax + 20']}
                  tick={{ fontSize: 10, fill: '#9B97B2' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 4px 24px rgba(123,111,232,0.10)',
                    fontSize: '12px'
                  }}
                  labelFormatter={(val) => formatIST(val as string, 'MMM d, yyyy')}
                />
                <ReferenceLine y={200} stroke="#6BCB77" strokeDasharray="3 3" label={{ position: 'right', value: 'Goal', fill: '#6BCB77', fontSize: 10 }} />
                <Area type="monotone" dataKey="chol" stroke="#4ECDC4" strokeWidth={3} fillOpacity={1} fill="url(#colorChol)" dot={{ r: 4, fill: '#4ECDC4', strokeWidth: 2, stroke: '#FFF' }} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* History Table */}
        <Card className="overflow-hidden p-0">
          <div className="p-6 border-b border-border-ui">
            <h4 className="font-bold text-text-heading text-sm">Full Vitals History</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-background border-b border-border-ui">
                  <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">BP</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Chol</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Max HR</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Oldpeak</th>
                   <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Risk Level</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Logged By</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-ui/50">
                {history.map((entry) => (
                  <tr key={entry.id} className="hover:bg-hover transition-colors">
                    <td className="px-6 py-4 text-sm font-semibold text-text-heading">
                      {formatIST(entry.recordedAt, 'MMM d, yyyy')}
                    </td>
                    <td className="px-6 py-4 text-sm text-text-body">{entry.trestbps}</td>
                    <td className="px-6 py-4 text-sm text-text-body">{entry.chol}</td>
                    <td className="px-6 py-4 text-sm text-text-body">{entry.thalach}</td>
                    <td className="px-6 py-4 text-sm text-text-body">{entry.oldpeak}</td>
                    <td className="px-6 py-4">
                      <Badge level={entry.riskLevel as any} className="scale-90 origin-left" />
                    </td>
                    <td className="px-6 py-4 text-sm text-text-muted">{entry.loggedBy}</td>
                    <td className="px-6 py-4 text-sm">
                      <button 
                        onClick={() => {
                          setEditingEntry(entry);
                          setIsPanelOpen(true);
                        }}
                        className="text-primary hover:underline font-bold"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Slide-over Panel */}
      <LogVitalsPanel 
        isOpen={isPanelOpen} 
        onClose={() => {
          setIsPanelOpen(false);
          setEditingEntry(null);
        }} 
        initialData={editingEntry}
        isEdit={!!editingEntry}
        onSuccess={() => {
          fetchVitals();
          showToast(editingEntry ? 'Vitals updated!' : 'Vitals logged!', 'success');
        }}
      />
    </div>
  );
};

const VitalCard: React.FC<{ icon: any, label: string, value: any, unit?: string, range: string, color: string }> = ({ icon: Icon, label, value, unit, range, color }) => (
  <Card className="relative overflow-hidden group">
    <div className="flex justify-between items-start mb-4">
      <div className="p-2 bg-sidebar rounded-md text-primary group-hover:bg-primary-light transition-colors">
        <Icon size={20} strokeWidth={1.75} />
      </div>
      <div className="flex flex-col items-end">
        <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider">{label}</span>
      </div>
    </div>
    <div className="flex items-baseline gap-1">
      <span className="text-2xl font-display font-bold text-text-heading">{value || '--'}</span>
      <span className="text-[11px] font-semibold text-text-muted">{unit}</span>
    </div>
    <p className="mt-2 text-[10px] text-text-muted">Normal range: {range}</p>
    <div className={`absolute bottom-0 left-0 w-full h-1 ${color}`} />
  </Card>
);

export default Vitals;
