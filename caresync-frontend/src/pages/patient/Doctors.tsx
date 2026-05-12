import React, { useEffect, useState } from 'react';
import { 
  Stethoscope, ShieldCheck,
  UserMinus, Copy, 
  AlertCircle, Clock
} from 'lucide-react';
import { formatIST } from '../../utils/dateUtils';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/ApiService';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import Avatar from '../../components/ui/Avatar';
import Input from '../../components/ui/Input';

interface Doctor {
  id: string;
  name: string;
  licenseId: string;
  specialization: string;
  department: string;
  connectedSince: string;
  avatar?: string;
  openingTime?: string;
  closingTime?: string;
}

interface AccessGrant {
  requestId: string;
  doctorId: string;
  doctorName: string;
  doctorLicenseNumber: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

const Doctors: React.FC = () => {
  const [activeDoctors, setActiveDoctors] = useState<Doctor[]>([]);
  const [pendingRequests, setPendingRequests] = useState<AccessGrant[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [requestLicenseId, setRequestLicenseId] = useState('');
  const [requesting, setRequesting] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [doctorsRes, pendingRes, profileRes] = await Promise.all([
        api.get('/access-grants/my-doctors'),
        api.get('/access-grants/my-requests'),
        api.get('/patients/me/profile')
      ]);
      setActiveDoctors(doctorsRes.data);
      setPendingRequests(pendingRes.data);
      setProfile(profileRes.data);
    } catch (error) {
      console.error('Error fetching doctors data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSendRequest = async () => {
    if (!requestLicenseId.trim()) return;
    setRequesting(true);
    setRequestError('');
    try {
      await api.post('/access-grants/request', { doctorLicenseNumber: requestLicenseId });
      showToast('Connection request sent! 📨', 'success');
      setRequestLicenseId('');
      fetchData();
    } catch (error: any) {
      setRequestError(error.response?.data?.message || 'No doctor found with that License ID');
    } finally {
      setRequesting(false);
    }
  };

  const handleRevoke = async (grantId: string) => {
    if (!window.confirm('Are you sure you want to revoke this doctor\'s access to your health records?')) return;
    try {
      await api.delete(`/access-grants/${grantId}/revoke`);
      showToast('Access revoked successfully', 'success');
      fetchData();
    } catch (error) {
      showToast('Failed to revoke access', 'error');
    }
  };

  const handleCopyId = () => {
    if (profile?.careId) {
      navigator.clipboard.writeText(profile.careId);
      showToast('Care ID copied!', 'success');
    }
  };

  if (loading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-48 rounded-lg" />
          <Skeleton className="h-48 rounded-lg" />
        </div>
        <Skeleton className="h-64 rounded-lg" />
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
        <h2 className="font-display font-bold text-[32px] text-text-heading leading-tight">My Care Team</h2>
        <p className="text-text-muted">Doctors who have access to your health records.</p>
      </div>

      {/* SECTION 1: Connected Doctors */}
      <div className="space-y-6">
        <h3 className="text-sm font-bold text-text-heading uppercase tracking-widest flex items-center gap-2">
          <ShieldCheck size={18} className="text-primary" /> Active Connections
        </h3>
        
        {activeDoctors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeDoctors.map((doc) => (
              <DoctorCard key={doc.id} doctor={doc} onRevoke={() => handleRevoke(doc.id)} />
            ))}
          </div>
        ) : (
          <Card className="py-12 text-center bg-white border-dashed">
            <Stethoscope size={48} className="mx-auto text-text-muted opacity-20 mb-4" />
            <p className="text-text-muted font-medium">No doctors connected yet.</p>
          </Card>
        )}
      </div>

      {/* SECTION 2: Pending Requests */}
      {pendingRequests.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-4 py-3 bg-primary-light/50 border border-primary/20 rounded-lg text-primary">
            <Clock size={18} />
            <span className="text-sm font-bold">You have {pendingRequests.length} pending connection(s)</span>
          </div>
          
          <div className="space-y-4">
            {pendingRequests.map((grant) => (
              <PendingCard 
                key={grant.requestId} 
                grant={grant} 
                onCancel={() => handleRevoke(grant.requestId)} 
              />
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: Add a Doctor */}
      <div className="flex justify-center pt-10">
        <Card className="max-w-2xl w-full border-2 border-dashed border-border-ui p-10">
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="p-4 bg-primary-light rounded-full text-primary">
              <Stethoscope size={48} />
            </div>
            <div className="space-y-2">
              <h3 className="font-display font-bold text-2xl text-text-heading">Add a New Doctor</h3>
              <p className="text-sm text-text-muted max-w-sm">
                Enter your doctor's License ID to send a mutual authentication connection request.
              </p>
            </div>

            <div className="w-full max-w-sm space-y-4">
              <div className="relative">
                <Input 
                  placeholder="CS-LIC-XXXXX" 
                  label="Doctor License ID" 
                  value={requestLicenseId}
                  onChange={(e) => setRequestLicenseId(e.target.value)}
                  error={requestError}
                />
              </div>
              <Button 
                variant="primary" 
                className="w-full py-4" 
                onClick={handleSendRequest}
                isLoading={requesting}
                disabled={!requestLicenseId.trim()}
              >
                Send Connection Request
              </Button>
            </div>

            <div className="pt-6 border-t border-border-ui w-full flex flex-col items-center gap-3">
              <p className="text-[11px] text-text-muted font-bold uppercase tracking-widest">Alternatively</p>
              <p className="text-[12px] text-text-body font-medium">
                Your doctor can add you using your Care ID:
              </p>
              <button 
                onClick={handleCopyId}
                className="flex items-center gap-2 px-4 py-2 bg-sidebar rounded-pill border border-border-ui text-primary font-mono text-xs hover:bg-hover transition-colors"
              >
                {profile?.careId || 'CS-PAT-XXXX'}
                <Copy size={14} />
              </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// --- Helper Components ---

const DoctorCard: React.FC<{ doctor: Doctor; onRevoke: () => void }> = ({ doctor, onRevoke }) => (
  <Card className="flex items-start gap-5 p-6 hover:shadow-md transition-all">
    <Avatar name={doctor.name} role="doctor" size={56} className="ring-2 ring-primary/20" />
    <div className="flex-1 space-y-3">
      <div>
        <h4 className="font-bold text-text-heading text-lg leading-tight">{doctor.name}</h4>
        <div className="mt-1 flex items-center gap-2">
          <span className="px-2 py-0.5 bg-sidebar text-primary text-[10px] font-mono rounded-md border border-border-ui">
            {doctor.licenseId}
          </span>
          <span className="text-[10px] font-bold text-green-dark flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green" /> Active Connection
          </span>
        </div>
      </div>
      
      <div className="space-y-1">
        <p className="text-[12px] font-bold text-text-body">{doctor.specialization}</p>
        <p className="text-[11px] text-text-muted">{doctor.department}</p>
        {doctor.openingTime && (
          <p className="text-[11px] font-bold text-primary mt-1 flex items-center gap-1">
            <Clock size={12} /> Hours: {doctor.openingTime} - {doctor.closingTime}
          </p>
        )}
      </div>

      <div className="pt-4 flex items-center justify-between border-t border-border-ui/50">
        <span className="text-[10px] text-text-muted font-medium italic">
          Connected {formatIST(doctor.connectedSince, 'MMM d, yyyy')}
        </span>
        <button 
          onClick={onRevoke}
          className="flex items-center gap-1.5 text-[11px] font-bold text-coral hover:text-coral-dark transition-colors"
        >
          <UserMinus size={14} /> Remove Access
        </button>
      </div>
    </div>
  </Card>
);

const PendingCard: React.FC<{ grant: AccessGrant; onCancel: () => void }> = ({ grant, onCancel }) => {

  return (
    <Card className="p-4 border-l-4 border-amber flex items-center justify-between gap-6">
      <div className="flex items-center gap-4">
        <Avatar name={grant.doctorName} role="doctor" size={44} />
        <div>
          <h5 className="font-bold text-text-heading text-sm">{grant.doctorName}</h5>
          <p className="text-[11px] text-text-muted font-medium">
            License: {grant.doctorLicenseNumber}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="text-right">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber">
            Waiting for doctor
          </p>
          <p className="text-[10px] text-text-muted font-medium">
            Sent {formatIST(grant.createdAt, 'MMM d, h:mm a')} IST
          </p>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" className="px-4 py-2 text-xs" onClick={onCancel}>
            Cancel Request
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default Doctors;
