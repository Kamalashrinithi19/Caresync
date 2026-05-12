import React, { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceArea
} from 'recharts';
import { format, parseISO } from 'date-fns';
import { History } from 'lucide-react';
import api from '../../../services/ApiService';
import { formatIST } from '../../../utils/dateUtils';
import Card from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import Skeleton from '../../../components/ui/Skeleton';

const PatientVitalsTab: React.FC<{ patientId: string }> = ({ patientId }) => {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get(`/doctor/patients/${patientId}/vitals-history`);
        setHistory(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [patientId]);

  if (loading) return <Skeleton className="h-[400px] w-full" />;

  return (
    <div className="space-y-8">
      {/* Risk History Chart */}
      <Card className="p-8">
        <h3 className="font-bold text-lg text-text-heading mb-8">Risk Progression</h3>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history.slice().reverse()}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E5F5" />
              <XAxis dataKey="assessedAt" tickFormatter={(val) => formatIST(val, 'MMM d')} tick={{ fontSize: 10 }} />
              <YAxis domain={[0, 1]} tickFormatter={(val) => `${Math.round(val * 100)}%`} tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.1)' }} />
              <ReferenceArea y1={0} y2={0.45} fill="#EEFBF0" fillOpacity={0.5} />
              <ReferenceArea y1={0.45} y2={0.7} fill="#FFF8EE" fillOpacity={0.5} />
              <ReferenceArea y1={0.7} y2={1} fill="#FFF0EE" fillOpacity={0.5} />
              <Line type="monotone" dataKey="riskProbability" stroke="#7B6FE8" strokeWidth={3} dot={{ r: 6, fill: '#7B6FE8', stroke: '#FFF', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-8">
          <h3 className="font-bold text-lg text-text-heading mb-8">Blood Pressure (mmHg)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history.slice().reverse()}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E5F5" />
                <XAxis dataKey="assessedAt" tickFormatter={(val) => formatIST(val, 'MMM d')} tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="trestbps" name="Systolic" stroke="#FF8C7A" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-8">
          <h3 className="font-bold text-lg text-text-heading mb-8">Glucose Levels (mg/dL)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history.slice().reverse()}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E5F5" />
                <XAxis dataKey="assessedAt" tickFormatter={(val) => formatIST(val, 'MMM d')} tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} domain={['auto', 'auto']} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.1)' }} />
                <Line type="monotone" dataKey="glucose" name="Glucose" stroke="#4ECDC4" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Vitals History Table */}
      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-border-ui flex items-center justify-between">
          <h4 className="text-sm font-bold text-text-heading uppercase tracking-widest flex items-center gap-2">
            <History size={16} /> Historical Readings
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-sidebar/50 border-b border-border-ui text-[10px] font-bold text-text-muted uppercase tracking-wider">
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">BP</th>
                <th className="px-6 py-4">Glucose</th>
                <th className="px-6 py-4">Chol</th>
                <th className="px-6 py-4">HR</th>
                <th className="px-6 py-4">ST Dep</th>
                <th className="px-6 py-4">Risk Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-ui/50">
              {history.map((v, i) => (
                <tr key={i} className="hover:bg-hover transition-colors">
                  <td className="px-6 py-4 text-sm font-medium">{formatIST(v.assessedAt, 'MMM d, h:mm a')}</td>
                  <td className="px-6 py-4 text-sm">{v.trestbps}</td>
                  <td className="px-6 py-4 text-sm">{v.glucose || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm">{v.chol}</td>
                  <td className="px-6 py-4 text-sm">{v.thalach}</td>
                  <td className="px-6 py-4 text-sm">{v.oldpeak}</td>
                  <td className="px-6 py-4">
                    <Badge level={v.riskLevel} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default PatientVitalsTab;
