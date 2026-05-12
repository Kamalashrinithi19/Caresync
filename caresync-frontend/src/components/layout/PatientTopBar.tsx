import React from 'react';
import { useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

const titleMap: Record<string, string> = {
  '/patient/overview': 'Overview',
  '/patient/profile': 'My Profile',
  '/patient/vitals': 'Health Vitals',
  '/patient/medications': 'Medications',
  '/patient/reports': 'Medical Reports',
  '/patient/risk': 'Risk Analysis',
  '/patient/doctors': 'My Doctors',
};

const PatientTopBar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuthStore();
  const title = titleMap[location.pathname] || 'Dashboard';
  const firstName = user?.name?.split(' ')[0] || 'User';

  return (
    <header className="h-[68px] bg-white border-b border-border-ui sticky top-0 z-[100] flex items-center justify-between px-8 shadow-sm">
      <h1 className="font-display font-bold text-[24px] text-text-heading tracking-tight">
        {title}
      </h1>

      <div className="flex items-center gap-6">
        <button className="relative p-2 text-text-muted hover:bg-hover rounded-full transition-colors">
          <Bell size={20} strokeWidth={1.75} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-coral rounded-full border-2 border-white" />
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[15px] font-semibold text-text-body">
            Hi, <span className="font-black text-text-heading">{firstName}</span> 👋
          </span>
        </div>
      </div>
    </header>
  );
};

export default PatientTopBar;
