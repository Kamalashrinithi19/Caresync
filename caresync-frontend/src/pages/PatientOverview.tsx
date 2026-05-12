import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Heart, 
  Activity, 
  Calendar, 
  Pill, 
  ClipboardList, 
  Upload, 
  ChevronRight, 
  ArrowUp, 
  CheckCircle2,
  Clock,
  AlertCircle,
  RefreshCcw
} from 'lucide-react';
import { 
  RadialBarChart, 
  RadialBar, 
  ResponsiveContainer, 
  PolarAngleAxis 
} from 'recharts';
import axios from 'axios';
import { format, formatDistanceToNow } from 'date-fns';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatIST } from '../utils/dateUtils';

interface OverviewData {
  riskProbability: number;
  riskLevel: string;
  lastAssessedAt: string;
  medicationAdherence: number;
  nextAppointment: {
    doctorName: string;
    scheduledAt: string;
  } | null;
  todayMedications: {
    total: number;
    taken: number;
    missed: number;
  };
  latestVitals: {
    trestbps: number;
    chol: number;
    thalach: number;
    recordedAt: string;
  } | null;
}

const API_BASE = 'http://localhost:8080/api';

const PatientOverview: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_BASE}/patients/me/overview`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      setData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to connect to health services. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.35 } }
  };

  if (loading) {
    return <OverviewSkeleton />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-coral/10 p-6 rounded-lg mb-6"
        >
          <AlertCircle size={48} className="text-coral" />
        </motion.div>
        <h3 className="font-display font-bold text-2xl text-text-heading mb-2">Sync Interrupted</h3>
        <p className="text-text-body mb-6 max-w-md">{error}</p>
        <button 
          onClick={fetchData}
          className="bg-primary text-white px-8 py-3 rounded-pill font-bold flex items-center gap-2 hover:scale-105 transition-transform"
        >
          <RefreshCcw size={18} /> Retry Connection
        </button>
      </div>
    );
  }

  if (!data) return null;

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'CRITICAL': return '#FF8C7A';
      case 'MODERATE': return '#FFB347';
      case 'LOW': return '#6BCB77';
      default: return '#7B6FE8';
    }
  };

  const adherenceData = [
    { name: 'adherence', value: data.medicationAdherence, fill: data.medicationAdherence > 80 ? '#6BCB77' : data.medicationAdherence > 60 ? '#FFB347' : '#FF8C7A' }
  ];

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 max-w-[1400px] mx-auto px-4 lg:px-8 py-6"
    >
      {/* Hero Section */}
      <div className="space-y-2">
        <motion.h1 
          variants={cardVariants}
          className="font-display font-bold text-4xl text-text-heading"
        >
          Good morning, {user?.fullName?.split(' ')[0] || 'Care Participant'}. 🌿
        </motion.h1>
        <motion.p variants={cardVariants} className="text-text-body text-lg">
          Here's your health snapshot for today.
        </motion.p>
      </div>

      {/* Row 1: Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Health Percentage */}
        <motion.div 
          variants={cardVariants}
          whileHover={{ scale: 1.01 }}
          className="bg-card p-6 rounded-lg border border-border shadow-sm hover:shadow-md transition-all cursor-pointer"
          onClick={() => navigate('/patient/vitals')}
        >
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Heart Health</span>
            <Activity size={20} className="text-primary" />
          </div>
          <div className="flex flex-col items-center py-2">
            <span className="font-display text-5xl font-bold text-primary">
              {(data as any).healthPercentage || 85}%
            </span>
            <div className="mt-4 px-4 py-1 rounded-pill text-[10px] font-black uppercase tracking-widest bg-primary/10 text-primary">
              Optimal Condition
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-border flex items-center justify-center gap-1 text-xs text-text-muted">
            <Clock size={12} />
            Updated: {data.lastAssessedAt ? formatIST(data.lastAssessedAt, 'MMM dd, hh:mm a') : 'N/A'} IST
          </div>
        </motion.div>

        {/* Card 2: Adherence */}
        <motion.div 
          variants={cardVariants}
          whileHover={{ scale: 1.01 }}
          className="bg-card p-6 rounded-lg border border-border shadow-sm hover:shadow-md transition-all"
        >
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Medication Adherence</span>
            <Pill size={20} className="text-coral" />
          </div>
          <div className="h-32 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" barSize={12} data={adherenceData} startAngle={90} endAngle={450}>
                <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                <RadialBar background dataKey="value" cornerRadius={10} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-display text-3xl font-bold text-text-heading">{data.medicationAdherence}%</span>
            </div>
          </div>
          <div className="text-center mt-2">
            <p className="text-sm font-semibold text-text-body">
              {data.todayMedications.taken} of {data.todayMedications.total} doses taken today
            </p>
          </div>
        </motion.div>

        {/* Card 3: Appointment Reminder */}
        <motion.div 
          variants={cardVariants}
          whileHover={{ scale: 1.01 }}
          className="bg-card p-6 rounded-lg border border-border shadow-sm hover:shadow-md transition-all flex flex-col"
        >
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Upcoming Appointment</span>
            <Calendar size={20} className="text-teal" />
          </div>
          {data.nextAppointment ? (
            <div className="flex-1 flex flex-col">
              <div className="flex items-center gap-3 mb-4">
                <img 
                  src={`https://api.dicebear.com/7.x/micah/svg?seed=${data.nextAppointment.doctorName}`} 
                  alt={data.nextAppointment.doctorName}
                  className="w-10 h-10 rounded-full bg-sidebar border border-primary/20"
                />
                <div>
                  <p className="text-sm font-bold text-text-heading">{data.nextAppointment.doctorName}</p>
                  <p className="text-xs text-text-muted">Specialist</p>
                </div>
              </div>
              <div className="bg-background/50 p-3 rounded-md mb-4">
                <p className="text-sm font-bold text-primary">{formatIST(data.nextAppointment.scheduledAt, 'MMM dd, hh:mm a')} IST</p>
                <p className="text-[10px] uppercase font-black text-text-muted tracking-wide mt-1">
                  Reminder set for this day
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <p className="text-text-muted text-sm italic mb-4">No appointments in the upcoming days.</p>
              <div className="w-12 h-12 bg-sidebar rounded-full flex items-center justify-center text-text-muted mb-2">
                <Calendar size={24} />
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Row 2: Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
        {/* Left Column (60%) */}
        <motion.div 
          variants={cardVariants}
          className="lg:col-span-6 bg-card p-6 rounded-lg border border-border shadow-sm"
        >
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary/10 rounded-md flex items-center justify-center text-primary">
                <Pill size={18} />
              </div>
              <h3 className="font-bold text-lg text-text-heading">Daily Meds</h3>
            </div>
            <Link to="/patient/medications" className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
              Manage Tracker <ChevronRight size={14} />
            </Link>
          </div>

          <div className="space-y-4">
            {['Morning', 'Afternoon', 'Evening', 'Night'].map((time) => (
              <div key={time} className="flex items-center justify-between p-3 bg-background/30 rounded-md border border-border/50">
                <div className="flex items-center gap-4">
                  <span className="w-20 text-[10px] font-black uppercase tracking-wider text-text-muted">{time}</span>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-text-heading">
                      {time === 'Morning' ? 'Atorvastatin 20mg' : time === 'Afternoon' ? 'Lisinopril 10mg' : time === 'Evening' ? 'Aspirin 81mg' : 'Multivitamin'}
                    </p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-pill text-[10px] font-black uppercase tracking-widest ${
                  time === 'Morning' ? 'bg-green/10 text-green' : 
                  time === 'Afternoon' ? 'bg-coral/10 text-coral' : 
                  'bg-background text-text-muted border border-border'
                }`}>
                  {time === 'Morning' ? 'Taken' : time === 'Afternoon' ? 'Missed' : 'Scheduled'}
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Column (40%) */}
        <motion.div 
          variants={cardVariants}
          className="lg:col-span-4 bg-card p-6 rounded-lg border border-border shadow-sm"
        >
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-teal/10 rounded-md flex items-center justify-center text-teal">
                <Activity size={18} />
              </div>
              <h3 className="font-bold text-lg text-text-heading">Last Readings</h3>
            </div>
            <Link to="/patient/vitals" className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
              Add New <ChevronRight size={14} />
            </Link>
          </div>

          <div className="space-y-3">
            {[
              { label: 'Blood Pressure', value: `${data.latestVitals?.trestbps || '--'}/80`, status: 'Normal', color: 'text-green', bg: 'bg-green/5' },
              { label: 'Glucose', value: `${(data.latestVitals as any)?.glucose || '--'} mg/dL`, status: 'OK', color: 'text-green', bg: 'bg-green/5' },
              { label: 'Max Heart Rate', value: `${data.latestVitals?.thalach || '--'} bpm`, status: 'Normal', color: 'text-green', bg: 'bg-green/5' }
            ].map((vital) => (
              <div key={vital.label} className={`p-4 rounded-md border border-border/50 flex justify-between items-center ${vital.bg}`}>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-text-muted mb-1">{vital.label}</p>
                  <p className="text-xl font-display font-bold text-text-heading">{vital.value}</p>
                </div>
                <div className={`flex items-center gap-1 text-xs font-bold ${vital.color}`}>
                   <CheckCircle2 size={14} />
                  {vital.status}
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 text-center">
            <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">
              Recorded {data.latestVitals ? formatIST(data.latestVitals.recordedAt, 'MMMM dd, yyyy') : 'Never'} IST
            </p>
          </div>
        </motion.div>
      </div>

      {/* Row 3: Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <QuickActionButton 
          icon={<ClipboardList size={20} />} 
          label="Log Today's Vitals" 
          onClick={() => navigate('/patient/vitals')}
        />
        <QuickActionButton 
          icon={<Pill size={20} />} 
          label="Mark Medications" 
          onClick={() => navigate('/patient/medications')}
        />
        <QuickActionButton 
          icon={<Upload size={20} />} 
          label="Upload a Report" 
          onClick={() => navigate('/patient/reports')}
        />
      </div>
    </motion.div>
  );
};

const QuickActionButton: React.FC<{ icon: React.ReactNode, label: string, onClick: () => void }> = ({ icon, label, onClick }) => (
  <motion.button
    whileHover={{ scale: 1.02, backgroundColor: '#F0EDFF' }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className="flex items-center justify-center gap-3 bg-primary/5 border border-primary/20 p-4 rounded-lg text-primary font-bold transition-all shadow-sm"
  >
    {icon} {label}
  </motion.button>
);

const OverviewSkeleton: React.FC = () => (
  <div className="space-y-8 max-w-[1400px] mx-auto px-4 lg:px-8 py-6 animate-pulse">
    <div className="space-y-2">
      <div className="h-10 w-64 bg-border rounded-md" />
      <div className="h-6 w-96 bg-border/50 rounded-md" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3].map(i => <div key={i} className="h-48 bg-border/40 rounded-lg" />)}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
      <div className="lg:col-span-6 h-80 bg-border/40 rounded-lg" />
      <div className="lg:col-span-4 h-80 bg-border/40 rounded-lg" />
    </div>
  </div>
);

export default PatientOverview;
