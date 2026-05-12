import React, { useEffect, useState } from 'react';
import api from '../../services/ApiService';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  RefreshCw, Edit3, Pill, 
  Activity, FolderOpen, Calendar, History,
  User, ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import Skeleton from '../../components/ui/Skeleton';

// Sub-tabs
import PatientOverviewTab from './detail-tabs/PatientOverviewTab';
import PatientVitalsTab from './detail-tabs/PatientVitalsTab';
import PatientMedicationsTab from './detail-tabs/PatientMedicationsTab';
import PatientReportsTab from './detail-tabs/PatientReportsTab';
import PatientAppointmentsTab from './detail-tabs/PatientAppointmentsTab';
import PatientAuditLogTab from './detail-tabs/PatientAuditLogTab';

const tabs = [
  { id: 'overview', label: 'Overview', icon: User },
  { id: 'vitals', label: 'Vitals & Risk', icon: Activity },
  { id: 'medications', label: 'Medications', icon: Pill },
  { id: 'reports', label: 'Reports', icon: FolderOpen },
  { id: 'appointments', label: 'Appointments', icon: Calendar },
  { id: 'audit', label: 'Audit Log', icon: History },
];

const PatientDetail: React.FC = () => {
  const { patientId } = useParams<{ patientId: string }>();
  const [patient, setPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [rescanning, setRescanning] = useState(false);
  const navigate = useNavigate();

  const fetchPatient = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/doctor/patients/${patientId}`);
      const d = response.data;
      // Normalize backend field names to what the UI expects
      setPatient({
        ...d,
        id: d.id ?? d.patientId,
        name: d.name ?? d.fullName,
        latestVitals: d.latestVitals ?? (d.vitals && d.vitals.length > 0 ? d.vitals[0] : null),
      });
    } catch (error) {
      console.error('Error fetching patient details:', error);
      navigate('/doctor/patients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatient();
  }, [patientId]);

  const handleRescan = async () => {
    setRescanning(true);
    try {
      await api.post(`/risk/rescan/${patientId}`);
      fetchPatient();
    } catch (e) {
      console.error('Rescan failed');
    } finally {
      setRescanning(false);
    }
  };

  if (loading && !patient) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-10 w-full rounded-lg" />
        <Skeleton className="h-[500px] w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Back Button & Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/doctor/patients')}
            className="p-3 bg-white border border-border-ui rounded-full hover:bg-hover transition-colors text-text-muted"
          >
            <ArrowLeft size={20} />
          </button>
          
          <div className="flex items-center gap-5">
            <Avatar name={patient?.name} riskLevel={patient?.riskLevel} size={80} className="ring-4 ring-white shadow-lg" />
            <div className="space-y-1">
              <h2 className="font-display font-bold text-[28px] text-text-heading leading-tight">{patient?.name}</h2>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-0.5 bg-sidebar border border-border-ui text-primary text-[11px] font-mono rounded-pill uppercase">
                  {patient?.careId}
                </span>
                <span className="text-[11px] font-bold text-text-muted">• {patient?.age}Y • {patient?.gender} • {patient?.bloodGroup}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <Badge level={patient?.riskLevel} className="h-fit py-2 px-4 text-sm" />
          <Button variant="secondary" icon={RefreshCw} className={rescanning ? 'animate-spin' : ''} onClick={handleRescan} isLoading={rescanning}>
            Re-scan
          </Button>
          <Button variant="primary" icon={Edit3}>Update Vitals</Button>
        </div>
      </div>

      {/* Sub-tabs Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-border-ui scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 text-sm font-bold transition-all border-b-2 whitespace-nowrap
              ${activeTab === tab.id 
                ? 'border-primary text-primary bg-primary-light/10' 
                : 'border-transparent text-text-muted hover:text-text-body hover:bg-hover'}`}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'overview' && <PatientOverviewTab patient={patient} />}
            {activeTab === 'vitals' && <PatientVitalsTab patientId={patientId!} />}
            {activeTab === 'medications' && <PatientMedicationsTab patientId={patientId!} />}
            {activeTab === 'reports' && <PatientReportsTab patientId={patientId!} />}
            {activeTab === 'appointments' && <PatientAppointmentsTab patientId={patientId!} />}
            {activeTab === 'audit' && <PatientAuditLogTab patientId={patientId!} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default PatientDetail;
