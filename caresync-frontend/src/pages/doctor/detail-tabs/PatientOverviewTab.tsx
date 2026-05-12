import React, { useState } from 'react';
import { 
  Activity, Droplets, Heart, Thermometer, 
  Wind, ShieldCheck, Info, MessageSquare,
  Clock
} from 'lucide-react';
import { 
  RadialBarChart, RadialBar, ResponsiveContainer, 
  PolarAngleAxis, BarChart, Bar, XAxis, YAxis, 
  Cell 
} from 'recharts';
import { formatIST } from '../../../utils/dateUtils';
import { motion } from 'framer-motion';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';

interface PatientOverviewTabProps {
  patient: any;
}

const PatientOverviewTab: React.FC<PatientOverviewTabProps> = ({ patient }) => {
  const [note, setNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  const vitalSpecs = [
    { label: 'Resting BP', value: patient?.latestVitals?.trestbps, unit: 'mmHg', icon: Activity, range: [90, 120] },
    { label: 'Cholesterol', value: patient?.latestVitals?.chol, unit: 'mg/dl', icon: Droplets, range: [150, 200] },
    { label: 'Max HR', value: patient?.latestVitals?.thalach, unit: 'bpm', icon: Heart, range: [60, 100] },
    { label: 'Blood Glucose', value: patient?.latestVitals?.glucose, unit: 'mg/dl', icon: Droplets, range: [70, 120] },
    { label: 'Height', value: patient?.latestVitals?.height, unit: 'cm', icon: Info, range: [150, 200] },
    { label: 'Weight', value: patient?.latestVitals?.weight, unit: 'kg', icon: Info, range: [50, 100] },
    { label: 'Temperature', value: 98.6, unit: '°F', icon: Thermometer, range: [97, 99] },
    { label: 'BMI', value: (patient?.latestVitals?.weight && patient?.latestVitals?.height) ? (patient.latestVitals.weight / Math.pow(patient.latestVitals.height/100, 2)).toFixed(1) : '--', unit: 'kg/m²', icon: Activity, range: [18, 25] },
    { label: 'Thalassemia', value: patient?.latestVitals?.thal === 3 ? 'Fixed' : 'Normal', unit: '', icon: Info, range: [] },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left 60%: Vitals Grid */}
      <div className="lg:col-span-7 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vitalSpecs.map((vital, idx) => (
            <VitalCard key={idx} {...vital} />
          ))}
        </div>
      </div>

      {/* Right 40%: Risk & Notes */}
      <div className="lg:col-span-5 space-y-8">
        {/* XAI Risk Gauge */}
        <Card className="p-6">
          <h4 className="text-sm font-bold text-text-heading uppercase tracking-widest mb-6">AI Risk Assessment</h4>
          <div className="h-64 relative">
             <RiskGauge probability={patient?.riskProbability || 0} level={patient?.riskLevel || 'LOW'} />
             <div className="absolute inset-0 flex flex-col items-center justify-center pt-12">
               <span className="font-display text-4xl font-bold text-text-heading">
                 {Math.round((patient?.riskProbability || 0) * 100)}%
               </span>
               <Badge level={patient?.riskLevel} className="mt-2" />
             </div>
          </div>
          
          <div className="mt-6 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                layout="vertical" 
                data={Object.entries(patient?.featureImportance || {}).map(([key, val]) => ({
                  name: key,
                  value: val
                })).sort((a, b) => (b.value as number) - (a.value as number)).slice(0, 5)}
                margin={{ left: -20 }}
              >
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 600 }} width={80} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12}>
                  {Object.entries(patient?.featureImportance || {}).map((_, index) => (
                    <Cell key={index} fill={patient?.riskLevel === 'CRITICAL' ? '#FF8C7A' : '#7B6FE8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Doctor's Notes */}
        <Card className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-text-heading uppercase tracking-widest flex items-center gap-2">
              <MessageSquare size={16} /> Clinical Notes
            </h4>
            <Button variant="secondary" className="h-8 py-1 px-3 text-[10px]" onClick={() => setAddingNote(true)}>+ Add Note</Button>
          </div>

          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
            {patient?.notes?.length > 0 ? (
              patient.notes.map((n: any, i: number) => (
                <div key={i} className="p-4 bg-sidebar rounded-lg border border-border-ui/50 space-y-2">
                  <p className="text-sm text-text-body italic">"{n.text}"</p>
                  <div className="flex items-center justify-between text-[10px] text-text-muted font-bold">
                    <span>Dr. {n.doctorName}</span>
                    <span className="flex items-center gap-1"><Clock size={10} /> {formatIST(n.createdAt, 'MMM d, h:mm a')}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center py-10 text-xs text-text-muted italic">No clinical notes recorded for this patient.</p>
            )}
          </div>

          {addingNote && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3 pt-4 border-t border-border-ui">
              <textarea 
                className="w-full bg-background border border-border-ui rounded-md p-3 text-sm outline-none focus:border-primary h-24"
                placeholder="Enter clinical observations..."
                value={note}
                onChange={e => setNote(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <Button variant="secondary" className="h-8 py-1" onClick={() => setAddingNote(false)}>Cancel</Button>
                <Button variant="primary" className="h-8 py-1">Save Note</Button>
              </div>
            </motion.div>
          )}
        </Card>
      </div>
    </div>
  );
};

const VitalCard: React.FC<{ label: string; value: any; unit: string; icon: any; range?: number[] }> = ({ label, value, unit, icon: Icon, range }) => {
  const isHealthy = range && value !== undefined && (value >= range[0] && value <= range[1]);
  const statusColor = isHealthy ? 'bg-green' : 'bg-coral';

  return (
    <div className="bg-white p-4 rounded-lg border border-border-ui shadow-sm flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="p-2 bg-sidebar rounded-md text-primary">
          <Icon size={18} />
        </div>
        <div className={`w-2 h-2 rounded-full ${statusColor}`} />
      </div>
      <div>
        <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{label}</p>
        <p className="text-xl font-bold text-text-heading mt-1">
          {value || '--'} <span className="text-[11px] font-medium text-text-muted">{unit}</span>
        </p>
      </div>
    </div>
  );
};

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

export default PatientOverviewTab;
