import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Pill, Activity, FileText, ArrowUp, Check, 
  ChevronRight, Calendar, Clock
} from 'lucide-react';
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts';
import { format, formatDistanceToNow, isAfter, parseISO } from 'date-fns';
import api from '../../services/ApiService';
import { useAuthStore } from '../../store/useAuthStore';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Skeleton from '../../components/ui/Skeleton';

interface OverviewData {
  riskProbability: number;
  riskLevel: 'CRITICAL' | 'MODERATE' | 'LOW';
  lastAssessedAt: string;
  healthPercentage: number;
  medicationAdherence: number;
  nextAppointment: {
    doctorName: string;
    scheduledAt: string;
  } | null;
  todayMedications: {
    total: number;
    taken: number;
    missed: number;
    slots: {
      morning?: string[];
      afternoon?: string[];
      evening?: string[];
      night?: string[];
    }
  };
  latestVitals: {
    trestbps: number;
    chol: number;
    thalach: number;
    recordedAt: string;
  };
}

const Overview: React.FC = () => {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await api.get('/patients/me/overview');
      setData(response.data);
    } catch (err) {
      console.error('Error fetching overview data:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-5 w-48" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-48 rounded-lg" />
          <Skeleton className="h-48 rounded-lg" />
          <Skeleton className="h-48 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <Skeleton className="h-96 lg:col-span-3 rounded-lg" />
          <Skeleton className="h-96 lg:col-span-2 rounded-lg" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <div className="bg-coral-light/20 p-4 rounded-full text-coral">
          <Activity size={48} />
        </div>
        <h2 className="text-2xl font-display font-bold text-text-heading">Something went wrong</h2>
        <p className="text-text-body max-w-md">We couldn't load your health snapshot. Please check your connection or try again later.</p>
        <Button onClick={fetchData} variant="primary">Retry Connection</Button>
      </div>
    );
  }

  const adherenceColor = data!.medicationAdherence > 80 ? '#6BCB77' : data!.medicationAdherence > 60 ? '#FFB347' : '#FF8C7A';
  const chartData = [{ name: 'Adherence', value: data!.medicationAdherence, fill: adherenceColor }];

  const appointmentDate = data?.nextAppointment ? parseISO(data.nextAppointment.scheduledAt) : null;
  const isFutureAppointment = appointmentDate ? isAfter(appointmentDate, new Date()) : false;
  const hasVitals = data?.latestVitals != null;
  const toIst = (iso: string) => new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1">
        <h2 className="font-display font-bold text-[32px] text-text-heading leading-tight">
          Good morning, {user?.name?.split(' ')[0]}. 🌿
        </h2>
        <p className="text-text-muted text-[16px] font-semibold">Here's your health snapshot for today.</p>
      </div>

      {/* Row 1: Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Health Percentage */}
        <div className="cursor-pointer" onClick={() => navigate('/patient/risk')}>
          <Card delay={0.1}>
          <div className="flex flex-col h-full justify-between">
            <span className="text-[12px] uppercase tracking-wider font-black text-text-muted">Health Percentage</span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className={`font-display text-[42px] font-bold ${data?.riskLevel === 'CRITICAL' ? 'text-coral' : data?.riskLevel === 'MODERATE' ? 'text-amber' : 'text-green'}`}>
                {data!.healthPercentage}%
              </span>
            </div>
            <div className="mt-2">
              <Badge level={data!.riskLevel} />
            </div>
            <div className="mt-auto pt-4 flex items-center gap-1.5 text-text-muted text-[11px]">
              <Clock size={12} />
              <span>Last assessed: {formatDistanceToNow(parseISO(data!.lastAssessedAt))} ago</span>
            </div>
          </div>
          </Card>
        </div>

        {/* Medication Adherence */}
        <Card delay={0.2}>
          <div className="flex flex-col h-full items-center">
            <span className="text-[12px] uppercase tracking-wider font-black text-text-muted w-full">Medication Adherence</span>
            <div className="relative w-full h-32 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" barSize={8} data={chartData} startAngle={90} endAngle={90 - (360 * data!.medicationAdherence / 100)}>
                  <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                  <RadialBar background dataKey="value" cornerRadius={10} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-display text-[26px] font-bold text-text-heading">{data!.medicationAdherence}%</span>
              </div>
            </div>
            <p className="mt-1 text-[14px] text-text-body font-semibold">
              <span className="text-primary font-bold">{data!.todayMedications.taken} of {data!.todayMedications.total}</span> doses taken today
            </p>
          </div>
        </Card>

        {/* Next Appointment */}
        <Card delay={0.3}>
          <div className="flex flex-col h-full">
            <span className="text-[12px] uppercase tracking-wider font-black text-text-muted">Next Appointment</span>
            {data?.nextAppointment && isFutureAppointment ? (
              <div className="mt-4 space-y-4 flex-1">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                    {data.nextAppointment.doctorName.charAt(0)}
                  </div>
                  <div>
                    <p className="font-black text-text-heading text-[15px]">{data.nextAppointment.doctorName}</p>
                    <p className="text-[13px] text-text-muted font-semibold">Cardiologist</p>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                    <Calendar size={16} />
                    <span>{toIst(data.nextAppointment.scheduledAt)} IST</span>
                  </div>
                  <p className="text-[11px] text-text-muted font-medium">
                    in {formatDistanceToNow(appointmentDate!)}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex-1 flex flex-col items-center justify-center text-center">
                <p className="text-text-muted text-sm font-medium">No upcoming appointments</p>
                <p className="text-xs text-text-muted mt-4">Your calendar reminder will appear here.</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Row 2: Medication Snapshot & Vitals */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Today's Medication Snapshot (60%) */}
        <Card className="lg:col-span-3">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary-light rounded-md text-primary">
                <Pill size={18} />
              </div>
              <h3 className="font-black text-[16px] text-text-heading">Today's Doses</h3>
            </div>
          </div>

          <div className="space-y-4">
            {['Morning', 'Afternoon', 'Evening', 'Night'].map((slot, idx) => {
              const meds = data?.todayMedications?.slots?.[slot.toLowerCase() as keyof typeof data.todayMedications.slots] || [];
              return (
                <div key={slot} className="flex items-center justify-between p-3 rounded-md border border-border-ui/50 hover:bg-hover transition-colors">
                  <div className="flex items-center gap-4">
                    <span className="text-[12px] font-black text-text-muted w-16 uppercase">{slot}</span>
                    <div className="flex flex-wrap gap-2">
                      {meds.length > 0 ? (
                        meds.map((med, mIdx) => (
                          <span key={mIdx} className="text-[15px] font-bold text-text-body">{med}</span>
                        ))
                      ) : (
                        <span className="text-sm italic text-text-muted">No medications scheduled</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {meds.length > 0 && (
                      <span className={`px-2 py-0.5 rounded-pill text-[10px] font-bold ${idx < 2 ? 'bg-green-light text-green-dark' : idx === 2 ? 'bg-coral-light/20 text-coral' : 'bg-hover text-text-muted'}`}>
                        {idx < 2 ? 'TAKEN' : idx === 2 ? 'MISSED' : 'PENDING'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <Link to="/patient/medications" className="mt-6 flex items-center gap-1 text-primary text-sm font-bold hover:gap-2 transition-all">
            Go to Medications <ChevronRight size={16} />
          </Link>
        </Card>

        {/* Latest Vitals Quick View (40%) */}
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary-light rounded-md text-primary">
                <Activity size={18} />
              </div>
              <h3 className="font-black text-[16px] text-text-heading">Latest Readings</h3>
            </div>
          </div>

          {!hasVitals ? (
            <div className="flex flex-col items-center justify-center py-10 text-center space-y-3">
              <p className="text-text-muted text-sm font-medium">No vitals recorded yet.</p>
              <Link to="/patient/vitals" className="flex items-center gap-1 text-primary text-sm font-bold hover:gap-2 transition-all">
                Log Vitals <ChevronRight size={16} />
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {[
                  { label: 'Blood Pressure', value: data!.latestVitals!.trestbps, unit: 'mmHg', status: data!.latestVitals!.trestbps > 130 ? 'High' : 'OK' },
                  { label: 'Cholesterol', value: data!.latestVitals!.chol, unit: 'mg/dL', status: data!.latestVitals!.chol > 200 ? 'High' : 'OK' },
                  { label: 'Max Heart Rate', value: data!.latestVitals!.thalach, unit: 'bpm', status: 'OK' }
                ].map((vital) => (
                  <div key={vital.label} className="p-4 rounded-md bg-background border border-border-ui/50">
                    <div className="flex justify-between items-center">
                      <span className="text-[12px] font-black text-text-muted uppercase tracking-wider">{vital.label}</span>
                      <div className={`flex items-center gap-1 text-[11px] font-bold ${vital.status === 'High' ? 'text-coral' : 'text-green'}`}>
                        {vital.status === 'High' ? <ArrowUp size={12} /> : <Check size={12} />}
                        {vital.status}
                      </div>
                    </div>
                    <div className="mt-1 flex items-baseline gap-1">
                      <span className="text-[22px] font-bold text-text-heading">{vital.value}</span>
                      <span className="text-[13px] text-text-muted font-semibold">{vital.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-border-ui flex items-center justify-between">
                <span className="text-[11px] text-text-muted font-medium italic">
                  Recorded {toIst(data!.latestVitals!.recordedAt)} IST
                </span>
                <Link to="/patient/vitals" className="flex items-center gap-1 text-primary text-sm font-bold hover:gap-2 transition-all">
                  Update Vitals <ChevronRight size={16} />
                </Link>
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Row 3: Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Button 
          variant="secondary" 
          icon={Activity} 
          className="py-4 rounded-lg"
          onClick={() => navigate('/patient/vitals')}
        >
          📋 Log Today's Vitals
        </Button>
        <Button 
          variant="secondary" 
          icon={Pill} 
          className="py-4 rounded-lg"
          onClick={() => navigate('/patient/medications')}
        >
          💊 Mark Medications
        </Button>
        <Button 
          variant="secondary" 
          icon={FileText} 
          className="py-4 rounded-lg"
          onClick={() => navigate('/patient/reports')}
        >
          📁 Upload a Report
        </Button>
      </div>
    </div>
  );
};

export default Overview;
