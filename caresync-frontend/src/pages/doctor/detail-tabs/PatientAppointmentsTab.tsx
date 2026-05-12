import React from 'react';
import { Calendar, Plus } from 'lucide-react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';

const PatientAppointmentsTab: React.FC<{ patientId: string }> = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg text-text-heading">Clinical Appointments</h3>
        <Button variant="primary" icon={Plus}>Schedule New</Button>
      </div>

      <Card className="py-20 text-center bg-white border-dashed">
        <Calendar size={48} className="mx-auto text-text-muted opacity-20 mb-4" />
        <p className="text-text-muted">No upcoming appointments scheduled.</p>
      </Card>
    </div>
  );
};

export default PatientAppointmentsTab;
