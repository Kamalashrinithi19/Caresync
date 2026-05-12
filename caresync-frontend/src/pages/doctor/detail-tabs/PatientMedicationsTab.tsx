import React, { useState, useEffect } from 'react';
import { Pill, Plus, Clock, Trash2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import api from '../../../services/ApiService';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Skeleton from '../../../components/ui/Skeleton';

const PatientMedicationsTab: React.FC<{ patientId: string }> = ({ patientId }) => {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        const res = await api.get(`/doctor/patients/${patientId}/prescriptions`);
        setPrescriptions(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchPrescriptions();
  }, [patientId]);

  if (loading) return <Skeleton className="h-[300px] w-full" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg text-text-heading">Active Prescriptions</h3>
        <Button variant="primary" icon={Plus}>Add Prescription</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {prescriptions.length > 0 ? (
          prescriptions.map((p, i) => (
            <Card key={i} className="p-5 flex items-start justify-between gap-4">
               <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary-light rounded-lg text-primary">
                    <Pill size={24} />
                  </div>
                  <div>
                    <h5 className="font-bold text-text-heading">{p.medicationName}</h5>
                    <p className="text-sm font-semibold text-primary">{p.dosage}</p>
                    <div className="mt-2 flex items-center gap-3 text-[11px] text-text-muted font-medium">
                      <span className="flex items-center gap-1 uppercase tracking-wider"><Clock size={12} /> {p.slot}</span>
                      <span>•</span>
                      <span>Ends {format(parseISO(p.endDate), 'MMM d, yyyy')}</span>
                    </div>
                  </div>
               </div>
               <button className="text-text-muted hover:text-coral transition-colors p-2">
                 <Trash2 size={18} />
               </button>
            </Card>
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-white border border-dashed border-border-ui rounded-lg">
            <Pill size={48} className="mx-auto text-text-muted opacity-20 mb-4" />
            <p className="text-text-muted">No active prescriptions for this patient.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientMedicationsTab;
