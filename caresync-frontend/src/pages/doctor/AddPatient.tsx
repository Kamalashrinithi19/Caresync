import React, { useEffect, useState } from 'react';
import { 
  UserPlus, Clock, 
  Copy, AlertCircle
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/ApiService';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import Input from '../../components/ui/Input';
import Skeleton from '../../components/ui/Skeleton';

interface AccessGrant {
  id: string;
  patientId: string;
  patientName: string;
  patientCareId: string;
  patientAge: number;
  patientGender: string;
  status: 'PENDING' | 'ACTIVE' | 'REVOKED';
  initiatedBy: 'PATIENT' | 'DOCTOR';
  createdAt: string;
}

const AddPatient: React.FC = () => {
  const [pendingRequests, setPendingRequests] = useState<AccessGrant[]>([]);
  const [doctor, setDoctor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [patientCareId, setPatientCareId] = useState('');
  const [requesting, setRequesting] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pendingRes, doctorRes] = await Promise.all([
        api.get('/access-grants/pending'),
        api.get('/doctor/me')
      ]);
      setPendingRequests(pendingRes.data);
      setDoctor(doctorRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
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
    if (!patientCareId.trim()) return;
    setRequesting(true);
    setRequestError('');
    try {
      await api.post('/access-grants/request-by-doctor', { careId: patientCareId });
      showToast('Connection request sent to patient! 📨', 'success');
      setPatientCareId('');
      fetchData();
    } catch (error: any) {
      setRequestError(error.response?.data?.message || 'No patient found with that Care ID');
    } finally {
      setRequesting(false);
    }
  };

  const handleAction = async (grantId: string, action: 'accept' | 'revoke') => {
    try {
      if (action === 'accept') {
        await api.put(`/access-grants/${grantId}/accept`);
        showToast('Connection established! 🤝', 'success');
      } else {
        await api.delete(`/access-grants/${grantId}/revoke`);
        showToast('Request cancelled/revoked', 'success');
      }
      fetchData();
    } catch (error) {
      showToast(`Failed to ${action} request`, 'error');
    }
  };

  const handleCopyId = () => {
    if (doctor?.licenseId) {
      navigator.clipboard.writeText(doctor.licenseId);
      showToast('License ID copied!', 'success');
    }
  };

  if (loading && !doctor) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-[400px] w-full rounded-lg" />
        <Skeleton className="h-[200px] w-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-10 relative">
      {/* Toast */}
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

      {/* Main Request Card */}
      <div className="flex justify-center">
        <Card className="max-w-2xl w-full border-2 border-dashed border-border-ui p-10">
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="p-4 bg-primary-light rounded-full text-primary">
              <UserPlus size={48} />
            </div>
            <div className="space-y-2">
              <h3 className="font-display font-bold text-2xl text-text-heading">Connect with a Patient</h3>
              <p className="text-sm text-text-muted max-w-sm">
                Enter the patient's Care ID to send a secure connection request and access their health records.
              </p>
            </div>

            <div className="w-full max-w-sm space-y-4">
              <Input 
                placeholder="CS-PAT-XXXX" 
                label="Patient Care ID" 
                value={patientCareId}
                onChange={(e) => setPatientCareId(e.target.value)}
                error={requestError}
              />
              <Button 
                variant="primary" 
                className="w-full py-4" 
                onClick={handleSendRequest}
                isLoading={requesting}
                disabled={!patientCareId.trim()}
              >
                Send Connection Request
              </Button>
            </div>

            <div className="pt-6 border-t border-border-ui w-full flex flex-col items-center gap-3">
              <p className="text-[11px] text-text-muted font-bold uppercase tracking-widest">Alternatively</p>
              <p className="text-[12px] text-text-body font-medium">
                Patients can add you using your License ID:
              </p>
              <button 
                onClick={handleCopyId}
                className="flex items-center gap-2 px-4 py-2 bg-sidebar rounded-pill border border-border-ui text-primary font-mono text-xs hover:bg-hover transition-colors"
              >
                {doctor?.licenseId || 'CS-LIC-XXXXX'}
                <Copy size={14} />
              </button>
            </div>
          </div>
        </Card>
      </div>

      {/* Pending Connections Section */}
      {pendingRequests.length > 0 && (
        <div className="space-y-6">
          <h3 className="text-sm font-bold text-text-heading uppercase tracking-widest flex items-center gap-2">
            <Clock size={18} className="text-primary" /> Pending Connections
          </h3>
          
          <div className="space-y-4">
            {pendingRequests.map((grant) => (
              <PendingPatientCard 
                key={grant.id} 
                grant={grant} 
                onAccept={() => handleAction(grant.id, 'accept')}
                onRevoke={() => handleAction(grant.id, 'revoke')}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const PendingPatientCard: React.FC<{ grant: AccessGrant; onAccept: () => void; onRevoke: () => void }> = ({ grant, onAccept, onRevoke }) => {
  const isIncoming = grant.initiatedBy === 'PATIENT';

  return (
    <Card className={`p-4 border-l-4 ${isIncoming ? 'border-primary' : 'border-amber'} flex items-center justify-between gap-6`}>
      <div className="flex items-center gap-4">
        <Avatar name={grant.patientName} role="patient" size={44} />
        <div>
          <h5 className="font-bold text-text-heading text-sm">{grant.patientName}</h5>
          <p className="text-[11px] text-text-muted font-medium uppercase tracking-wider">
            {grant.patientCareId} • {grant.patientAge}Y • {grant.patientGender}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="text-right">
          <p className={`text-[11px] font-bold uppercase tracking-wider ${isIncoming ? 'text-primary' : 'text-amber'}`}>
            {isIncoming ? 'Requested by patient' : 'Waiting for patient'}
          </p>
          <p className="text-[10px] text-text-muted font-medium">
            Sent {format(parseISO(grant.createdAt), 'MMM d, h:mm a')}
          </p>
        </div>

        <div className="flex gap-2">
          {isIncoming ? (
            <>
              <Button variant="secondary" className="px-4 py-2 text-xs bg-green/10 text-green-dark hover:bg-green hover:text-white" onClick={onAccept}>
                Accept
              </Button>
              <Button variant="secondary" className="px-4 py-2 text-xs" onClick={onRevoke}>
                Decline
              </Button>
            </>
          ) : (
            <Button variant="secondary" className="px-4 py-2 text-xs" onClick={onRevoke}>
              Cancel Request
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};

export default AddPatient;
