import React from 'react';
import { Activity, Edit3, ShieldCheck } from 'lucide-react';
import Card from '../../../components/ui/Card';

const PatientAuditLogTab: React.FC<{ patientId: string }> = () => {
  const activities = [
    { type: 'Update', text: 'Dr. Meera updated vitals', time: '2 hours ago', icon: Activity, color: 'text-primary' },
    { type: 'Medication', text: 'Patient marked Morning Meds as Taken', time: '4 hours ago', icon: ShieldCheck, color: 'text-green' },
    { type: 'Report', text: 'New Lab Results uploaded by Patient', time: 'Yesterday', icon: Edit3, color: 'text-amber' },
  ];

  return (
    <div className="space-y-6">
      <h3 className="font-bold text-lg text-text-heading">Patient Activity Log</h3>
      
      <div className="space-y-4 relative before:absolute before:left-6 before:top-2 before:bottom-2 before:w-0.5 before:bg-border-ui">
        {activities.map((act, i) => (
          <div key={i} className="flex gap-6 relative z-10">
            <div className={`w-12 h-12 rounded-full bg-white border-2 border-border-ui flex items-center justify-center ${act.color}`}>
              <act.icon size={20} />
            </div>
            <Card className="flex-1 p-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-text-heading">{act.text}</p>
                <p className="text-[11px] text-text-muted mt-1 uppercase tracking-widest font-bold">{act.type}</p>
              </div>
              <span className="text-[11px] text-text-muted font-medium">{act.time}</span>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PatientAuditLogTab;
