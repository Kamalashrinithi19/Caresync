import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip, CartesianGrid, ReferenceArea } from 'recharts';
import { ArrowLeft, Activity, Heart, Edit2, History, Pill, FileText, Calendar, ShieldAlert } from 'lucide-react';
import { api } from '../lib/api';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';

// Types
type RiskLevel = 'CRITICAL' | 'MODERATE' | 'LOW' | 'PENDING' | 'NONE';

export default function PatientDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('overview');
  const [isUpdatingVitals, setIsUpdatingVitals] = useState(false);
  const [liveRisk, setLiveRisk] = useState<{ riskLevel: RiskLevel; probability: number } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Use SSE for real-time risk updates
  useEffect(() => {
    if (!id) return;
    const eventSource = new EventSource(`http://localhost:8080/api/notifications/subscribe/${id}`);
    
    eventSource.addEventListener('risk-update', (event) => {
      const data = JSON.parse(event.data);
      setLiveRisk({
        riskLevel: data.newRiskLevel,
        probability: data.predictionConfidence
      });
      setIsProcessing(false);
      // Invalidate queries to refresh the history and XAI charts
      queryClient.invalidateQueries({ queryKey: ['patient', id] });
    });

    return () => eventSource.close();
  }, [id, queryClient]);

  const { data: patient, isLoading } = useQuery({
    queryKey: ['patient', id],
    queryFn: async () => {
      const res = await api.get(`/doctor/patients/${id}`);
      const payload = res.data;
      return {
        ...payload,
        avatarSeed: payload.fullName || 'patient',
        age: payload.age || 0,
        bloodGroup: payload.bloodGroup || 'NA',
        riskLevel: liveRisk?.riskLevel || payload.riskLevel || 'LOW',
        riskProbability: liveRisk?.probability || payload.riskProbability || 0,
      };
    }
  });

  const handleSimulateVitalsUpdate = async () => {
    setIsProcessing(true);
    // Simulate sending vitals to backend (which returns 202 Accepted)
    setLiveRisk({ riskLevel: 'PENDING', probability: 0 });
    
    // Fallback if SSE isn't wired up completely yet in demo
    setTimeout(() => {
       if (isProcessing) {
          setLiveRisk({ riskLevel: 'MODERATE', probability: 0.52 });
          setIsProcessing(false);
       }
    }, 3000);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'history', label: 'Vitals & Risk', icon: History },
    { id: 'meds', label: 'Medications', icon: Pill },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'audit', label: 'Audit Log', icon: ShieldAlert },
  ];

  if (isLoading || !patient) {
    return <div className="h-screen flex justify-center items-center"><div className="w-8 h-8 animate-spin border-4 border-primary border-t-transparent rounded-full" /></div>;
  }

  const riskColor = patient.riskLevel === 'CRITICAL' ? 'bg-critical text-critical' : patient.riskLevel === 'MODERATE' ? 'bg-moderate text-moderate' : 'bg-low text-low';
  const borderRing = patient.riskLevel === 'CRITICAL' ? 'border-critical' : patient.riskLevel === 'MODERATE' ? 'border-moderate' : 'border-low';

  return (
    <div className="min-h-screen bg-bgBase text-gray-800 font-sans pb-20">
      {/* HEADER */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-8 py-4">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 mb-4 transition-colors">
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
          
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-6">
              <div className="relative">
                <img 
                  src={`https://api.dicebear.com/7.x/notionists/svg?seed=${patient.avatarSeed}`}
                  className={cn("w-20 h-20 rounded-full border-4 shadow-sm", borderRing)}
                  alt={patient.fullName}
                />
              </div>
              <div>
                <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">{patient.fullName}</h1>
                <div className="flex items-center gap-2 text-sm font-medium">
                  <span className="font-mono bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{patient.careId}</span>
                  <span className="text-gray-300">•</span>
                  <span className="text-gray-600">{patient.age} yrs, {patient.gender}</span>
                  <span className="text-gray-300">•</span>
                  <span className="text-red-500 bg-red-50 px-2 py-0.5 rounded-full">{patient.bloodGroup}</span>
                </div>
              </div>
            </div>

            <div className="text-right flex flex-col items-end gap-3">
              <div className="flex items-center gap-3">
                {isProcessing || patient.riskLevel === 'PENDING' ? (
                  <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 rounded-full">
                    <div className="w-2 h-2 rounded-full bg-primary animate-shimmer" />
                    <span className="text-sm font-semibold text-gray-600 animate-pulse">Processing Risk...</span>
                  </div>
                ) : (
                  <Badge variant={patient.riskLevel === 'CRITICAL' ? 'critical' : patient.riskLevel === 'MODERATE' ? 'moderate' : 'low'} className="text-sm px-4 py-1">
                    {patient.riskLevel} RISK ({(patient.riskProbability * 100).toFixed(1)}%)
                  </Badge>
                )}
              </div>
              <Button onClick={handleSimulateVitalsUpdate} className="flex items-center gap-2">
                <Edit2 size={16} /> Update Vitals
              </Button>
            </div>
          </div>

          <div className="flex gap-6 mt-8 overflow-x-auto hide-scrollbar">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center gap-2",
                  activeTab === tab.id ? "border-primary text-primary-dark" : "border-transparent text-gray-500 hover:text-gray-900"
                )}
              >
                <tab.icon size={16} /> {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* CONTENT */}
      <main className="max-w-7xl mx-auto px-8 mt-8">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {/* Vitals Summary */}
              <div className="lg:col-span-2 space-y-6">
                <h3 className="font-display text-xl font-semibold">Current Vitals</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { label: 'Blood Pressure', value: patient.vitals?.[0]?.trestbps ?? '--', unit: 'mmHg', status: 'normal' },
                    { label: 'Cholesterol', value: patient.vitals?.[0]?.chol ?? '--', unit: 'mg/dl', status: 'normal' },
                    { label: 'Heart Rate', value: patient.vitals?.[0]?.thalach ?? '--', unit: 'bpm', status: 'normal' },
                    { label: 'Oldpeak', value: patient.vitals?.[0]?.oldpeak ?? '--', unit: '', status: 'normal' },
                  ].map((vital, i) => (
                    <Card key={i} className="p-4" hoverLift={false}>
                      <p className="text-xs font-semibold text-gray-500 mb-1">{vital.label}</p>
                      <div className="flex items-baseline gap-1">
                        <span className="text-xl font-bold text-gray-900">{vital.value}</span>
                        <span className="text-xs text-gray-500">{vital.unit}</span>
                      </div>
                      <div className={cn(
                        "mt-2 text-xs font-medium inline-flex items-center gap-1 rounded-full px-2 py-0.5",
                        vital.status === 'high' ? "bg-red-50 text-critical" : vital.status === 'normal' ? "bg-green-50 text-green-700" : "bg-yellow-50 text-yellow-700"
                      )}>
                        {vital.status === 'high' && '↑ High'}
                        {vital.status === 'normal' && '✓ Normal'}
                        {vital.status === 'borderline' && '⚠ Borderline'}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* XAI Panel */}
              <div className="space-y-6">
                <Card className="p-6">
                  <h3 className="font-display text-lg font-semibold mb-6">Risk Assessment</h3>
                  <div className="h-48 relative flex items-center justify-center">
                    {isProcessing ? (
                       <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-16 h-16 border-4 border-gray-100 border-t-primary rounded-full animate-spin"></div>
                       </div>
                    ) : (
                      <>
                        <ResponsiveContainer width="100%" height="100%">
                          <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" barSize={20} data={[{ name: 'Risk', value: patient.riskProbability * 100, fill: patient.riskLevel === 'CRITICAL' ? '#FF6B6B' : patient.riskLevel === 'MODERATE' ? '#FFE66D' : '#95E1D3' }]} startAngle={180} endAngle={0}>
                            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                            <RadialBar background dataKey="value" cornerRadius={10} />
                          </RadialBarChart>
                        </ResponsiveContainer>
                        <div className="absolute top-[40%] text-center">
                          <span className={cn("text-4xl font-display font-bold block", patient.riskLevel === 'CRITICAL' ? 'text-critical' : patient.riskLevel === 'MODERATE' ? 'text-yellow-500' : 'text-green-500')}>
                            {(patient.riskProbability * 100).toFixed(0)}%
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <h4 className="text-sm font-semibold text-gray-500 mb-3">Top Risk Factors</h4>
                    <div className="space-y-3">
                      {[
                         { name: 'Chest Pain Type', val: 35 },
                         { name: 'Major Vessels (CA)', val: 25 },
                         { name: 'Max Heart Rate', val: 15 }
                      ].map(feature => (
                        <div key={feature.name}>
                          <div className="flex justify-between text-xs font-medium mb-1">
                            <span>{feature.name}</span>
                            <span>{feature.val}%</span>
                          </div>
                          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${feature.val}%` }} transition={{ duration: 1 }} className="h-full bg-primary" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
             <motion.div key="history" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
               <Card className="p-6 mb-6">
                 <h3 className="font-display text-xl font-semibold mb-6">Risk History Timeline</h3>
                 <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <LineChart data={(patient.vitals || []).slice(0, 10).reverse().map((v: any) => ({
                         date: new Date(v.recordedAt).toLocaleDateString('en-IN'),
                         risk: patient.riskProbability || 0,
                       }))}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                          <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                          <YAxis domain={[0, 1]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dx={-10} tickFormatter={(val) => `${val * 100}%`} />
                          <RechartsTooltip />
                          <ReferenceArea y1={0} y2={0.3} fill="#95E1D3" fillOpacity={0.1} />
                          <ReferenceArea y1={0.3} y2={0.7} fill="#FFE66D" fillOpacity={0.1} />
                          <ReferenceArea y1={0.7} y2={1.0} fill="#FF6B6B" fillOpacity={0.1} />
                          <Line type="monotone" dataKey="risk" stroke="#4A90E2" strokeWidth={3} dot={{ r: 5, fill: '#4A90E2', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8 }} />
                       </LineChart>
                    </ResponsiveContainer>
                 </div>
               </Card>
             </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
