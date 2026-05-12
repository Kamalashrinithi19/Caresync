import React, { useEffect, useState } from 'react';
import { 
  ShieldCheck, AlertCircle, RefreshCw, 
  Phone, Info, TrendingDown, TrendingUp,
  Activity, Droplets, Heart
} from 'lucide-react';
import { 
  RadialBarChart, RadialBar, ResponsiveContainer, 
  PolarAngleAxis, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Cell, LineChart, 
  Line, ReferenceArea 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import api from '../../services/ApiService';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Skeleton from '../../components/ui/Skeleton';

interface RiskAssessment {
  id: string;
  probability: number;
  level: 'CRITICAL' | 'MODERATE' | 'LOW';
  assessedAt: string;
  featureImportance: Record<string, number>;
  vitals: Record<string, any>;
}

const featureLabels: Record<string, string> = {
  ca: "Major Vessels",
  thal: "Thalassemia Type",
  cp: "Chest Pain Type",
  thalach: "Max Heart Rate",
  oldpeak: "ST Depression",
  trestbps: "Resting BP",
  chol: "Cholesterol",
  age: "Age",
};

const RiskAnalysis: React.FC = () => {
  const [latest, setLatest] = useState<RiskAssessment | null>(null);
  const [history, setHistory] = useState<RiskAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [rescanning, setRescanning] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [latestRes, historyRes] = await Promise.all([
        api.get('/patients/me/risk/latest'),
        api.get('/patients/me/risk/history')
      ]);
      setLatest(latestRes.data);
      setHistory(historyRes.data);
    } catch (error) {
      console.error('Error fetching risk data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRescan = async () => {
    setRescanning(true);
    try {
      await api.post('/risk/rescan/me');
      await fetchData();
      showToast('Risk assessment updated with latest vitals!', 'success');
    } catch (error) {
      showToast('Failed to re-scan. Please check your vitals log.', 'error');
    } finally {
      setRescanning(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Skeleton className="h-96 rounded-lg" />
          <Skeleton className="h-96 rounded-lg" />
        </div>
        <Skeleton className="h-96 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-10 relative">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className={`fixed top-20 right-8 z-[100] flex items-center gap-2 px-6 py-3 rounded-pill shadow-lg
              ${toast.type === 'success' ? 'bg-green text-white' : 'bg-coral text-white'}`}
          >
            <AlertCircle size={18} />
            <span className="font-semibold text-sm">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="space-y-1">
        <h2 className="font-display font-bold text-[32px] text-text-heading leading-tight">
          Heart Disease Risk Analysis
        </h2>
        <p className="text-text-muted">AI-powered assessment of your cardiovascular health.</p>
      </div>

      {/* ROW 1: Risk Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* LEFT: Risk Gauge */}
        <Card className="flex flex-col items-center justify-center pt-10 relative overflow-hidden">
          <div className="relative w-full h-64">
            <RiskGauge probability={latest?.probability || 0} level={latest?.level || 'LOW'} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-16">
              <span className="font-display text-5xl font-bold text-text-heading">
                {Math.round((latest?.probability || 0) * 100)}%
              </span>
              <div className="mt-2">
                <Badge level={latest?.level || 'LOW'} />
              </div>
            </div>
          </div>
          
          <div className="mt-4 text-center space-y-4 w-full">
            <p className="text-[11px] text-text-muted font-medium">
              Last assessed: {latest?.assessedAt ? format(parseISO(latest.assessedAt), 'MMM d, yyyy • h:mm a') : 'Never'}
            </p>
            <div className="px-8 w-full pb-6">
              <Button 
                variant="secondary" 
                icon={RefreshCw} 
                className={`w-full py-3 ${rescanning ? 'animate-pulse' : ''}`}
                onClick={handleRescan}
                isLoading={rescanning}
              >
                Request Re-assessment
              </Button>
            </div>
          </div>
        </Card>

        {/* RIGHT: What This Means */}
        <div className="flex flex-col gap-4">
          <RiskExplanationCard level={latest?.level || 'LOW'} />
          
          <Card className="bg-sidebar/30 border-dashed flex-1">
            <h4 className="font-bold text-text-heading text-sm mb-4">Quick Health Tips</h4>
            <div className="space-y-4">
              <TipItem icon={Heart} text="Aim for 30 mins of moderate cardio daily." />
              <TipItem icon={Droplets} text="Monitor your sodium and saturated fat intake." />
              <TipItem icon={Activity} text="Consistency in medication is key for management." />
            </div>
          </Card>
        </div>
      </div>

      {/* ROW 2: Why This Score? (XAI Panel) */}
      <Card className="p-8">
        <div className="space-y-1 mb-8">
          <h3 className="font-bold text-xl text-text-heading">What's Influencing Your Score</h3>
          <p className="text-sm text-text-muted">These are the factors the AI considered in your assessment.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                layout="vertical" 
                data={Object.entries(latest?.featureImportance || {}).map(([key, val]) => ({
                  name: featureLabels[key] || key,
                  value: val
                })).sort((a, b) => b.value - a.value).slice(0, 6)}
                margin={{ left: 40 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E8E5F5" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fontWeight: 600, fill: '#4A4560' }} 
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(123, 111, 232, 0.05)' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 24px rgba(123,111,232,0.1)' }}
                />
                <Bar dataKey="value" radius={[0, 10, 10, 0]} barSize={20}>
                  {Object.entries(latest?.featureImportance || {}).map((_, index) => (
                    <Cell key={index} fill={latest?.level === 'CRITICAL' ? '#FF8C7A' : '#7B6FE8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h5 className="text-[11px] font-bold text-coral uppercase tracking-widest flex items-center gap-2">
                <TrendingUp size={14} /> Risk Factors
              </h5>
              <div className="space-y-3">
                <FactorItem label="Major Vessels" value={latest?.vitals?.ca} note="Presence of blockage" color="coral" />
                <FactorItem label="Thalassemia" value={latest?.vitals?.thal === 3 ? 'Fixed Defect' : 'Reversible'} note="Blood flow pattern" color="coral" />
                <FactorItem label="Resting BP" value={`${latest?.vitals?.trestbps} mmHg`} note="Above target range" color="coral" />
              </div>
            </div>
            <div className="space-y-4">
              <h5 className="text-[11px] font-bold text-green uppercase tracking-widest flex items-center gap-2">
                <TrendingDown size={14} /> Protective Factors
              </h5>
              <div className="space-y-3">
                <FactorItem label="Max Heart Rate" value={`${latest?.vitals?.thalach} bpm`} note="Good exercise response" color="green" />
                <FactorItem label="ST Depression" value={latest?.vitals?.oldpeak} note="Normal electrical activity" color="green" />
                <FactorItem label="FBS" value="< 120 mg/dl" note="Healthy sugar level" color="green" />
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* ROW 3: Risk History Timeline */}
      <Card className="p-8">
        <h3 className="font-bold text-lg text-text-heading mb-8">Risk History Timeline</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history.slice().reverse()}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E5F5" />
              <XAxis 
                dataKey="assessedAt" 
                tickFormatter={(val) => format(parseISO(val), 'MMM d')}
                tick={{ fontSize: 10, fill: '#9B97B2' }}
                axisLine={false}
              />
              <YAxis 
                domain={[0, 1]} 
                tickFormatter={(val) => `${Math.round(val * 100)}%`}
                tick={{ fontSize: 10, fill: '#9B97B2' }}
                axisLine={false}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 24px rgba(123,111,232,0.1)' }}
                labelFormatter={(val) => format(parseISO(val as string), 'MMM d, yyyy • h:mm a')}
              />
              
              {/* Colored Zones */}
              <ReferenceArea y1={0} y2={0.45} fill="#EEFBF0" fillOpacity={0.5} />
              <ReferenceArea y1={0.45} y2={0.7} fill="#FFF8EE" fillOpacity={0.5} />
              <ReferenceArea y1={0.7} y2={1} fill="#FFF0EE" fillOpacity={0.5} />

              <Line 
                type="monotone" 
                dataKey="probability" 
                stroke="#7B6FE8" 
                strokeWidth={3} 
                dot={{ r: 6, fill: '#7B6FE8', strokeWidth: 3, stroke: '#FFF' }}
                activeDot={{ r: 8, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 flex items-center justify-center gap-8">
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green/20 border border-green" /><span className="text-[10px] font-bold text-text-muted uppercase">Low Risk</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-amber/20 border border-amber" /><span className="text-[10px] font-bold text-text-muted uppercase">Moderate Risk</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-coral/20 border border-coral" /><span className="text-[10px] font-bold text-text-muted uppercase">Critical Risk</span></div>
        </div>
      </Card>
    </div>
  );
};

// --- Helper Components ---

const RiskGauge: React.FC<{ probability: number; level: string }> = ({ probability, level }) => {
  const data = [{ value: probability * 100 }];
  const color = level === 'CRITICAL' ? '#FF8C7A' : level === 'MODERATE' ? '#FFB347' : '#6BCB77';

  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadialBarChart 
        cx="50%" cy="100%" 
        innerRadius="80%" outerRadius="120%" 
        barSize={20} 
        data={data} 
        startAngle={180} endAngle={0}
      >
        <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
        <RadialBar background dataKey="value" cornerRadius={10} fill={color} />
      </RadialBarChart>
    </ResponsiveContainer>
  );
};

const RiskExplanationCard: React.FC<{ level: string }> = ({ level }) => {
  const configs = {
    CRITICAL: {
      title: "Your risk level needs attention.",
      text: "Your current vitals suggest a higher probability of cardiovascular risk. Please consult your assigned doctor soon.",
      border: "border-l-4 border-coral",
      icon: AlertCircle,
      iconColor: "text-coral",
      button: <Button variant="secondary" icon={Phone} className="mt-4">Contact Doctor</Button>
    },
    MODERATE: {
      title: "Moderate risk level observed.",
      text: "Your vitals are currently in the borderline range. Consider adjusting your lifestyle habits and monitoring readings closely.",
      border: "border-l-4 border-amber",
      icon: Info,
      iconColor: "text-amber",
      button: <Button variant="secondary" className="mt-4">View Lifestyle Tips</Button>
    },
    LOW: {
      title: "You're in the healthy zone!",
      text: "Great job! Your current heart health metrics look stable and show low risk. Keep up the healthy lifestyle.",
      border: "border-l-4 border-green",
      icon: ShieldCheck,
      iconColor: "text-green",
      button: <Button variant="secondary" className="mt-4">Download Summary</Button>
    }
  };

  const config = configs[level as keyof typeof configs] || configs.LOW;
  const Icon = config.icon;

  return (
    <Card className={`${config.border} p-6`}>
      <div className="flex gap-4">
        <div className={`p-3 bg-sidebar rounded-lg ${config.iconColor}`}>
          <Icon size={24} />
        </div>
        <div>
          <h4 className="font-bold text-text-heading text-lg">{config.title}</h4>
          <p className="mt-2 text-sm text-text-body leading-relaxed">{config.text}</p>
          {config.button}
        </div>
      </div>
    </Card>
  );
};

const FactorItem: React.FC<{ label: string; value: any; note: string; color: 'coral' | 'green' }> = ({ label, value, note, color }) => (
  <div className="flex gap-3 items-start">
    <div className={`w-1.5 h-1.5 rounded-full mt-2 ${color === 'coral' ? 'bg-coral' : 'bg-green'}`} />
    <div>
      <div className="flex items-baseline gap-2">
        <span className="text-sm font-bold text-text-heading">{label}:</span>
        <span className="text-sm font-semibold text-text-body">{value}</span>
      </div>
      <p className="text-[11px] text-text-muted mt-0.5">{note}</p>
    </div>
  </div>
);

const TipItem: React.FC<{ icon: any; text: string }> = ({ icon: Icon, text }) => (
  <div className="flex items-center gap-3">
    <div className="p-1.5 bg-white rounded shadow-sm text-primary">
      <Icon size={14} />
    </div>
    <p className="text-[12px] font-medium text-text-body">{text}</p>
  </div>
);

export default RiskAnalysis;
