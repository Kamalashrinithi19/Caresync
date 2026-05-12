import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Heart, LayoutDashboard, User, Activity, 
  Pill, FileText, HeartPulse, Stethoscope, 
  LogOut, Clock 
} from 'lucide-react';
import api from '../../services/ApiService';
import { useAuthStore } from '../../store/useAuthStore';
import Avatar from '../ui/Avatar';
import Skeleton from '../ui/Skeleton';
import Badge from '../ui/Badge';

const navItems = [
  { id: 'overview', label: 'Overview', path: '/patient/overview', icon: LayoutDashboard },
  { id: 'profile', label: 'My Profile', path: '/patient/profile', icon: User },
  { id: 'vitals', label: 'Vitals', path: '/patient/vitals', icon: Activity },
  { id: 'medications', label: 'Medications', path: '/patient/medications', icon: Pill },
  { id: 'reports', label: 'Reports', path: '/patient/reports', icon: FileText },
  { id: 'risk', label: 'Risk Analysis', path: '/patient/risk', icon: HeartPulse },
  { id: 'doctors', label: 'My Doctors', path: '/patient/doctors', icon: Stethoscope },
  { id: 'calendar', label: 'Health Calendar', path: '/patient/calendar', icon: Clock },
];

const PatientSidebar: React.FC = () => {
  const [patient, setPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchPatient = async () => {
      try {
        const response = await api.get('/patients/me');
        setPatient(response.data);
      } catch (error) {
        console.error('Error fetching patient data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPatient();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-[260px] h-screen bg-sidebar border-r border-border-ui flex flex-col p-6 overflow-y-auto">
      {/* Top Section: Logo */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Heart className="text-primary" size={22} strokeWidth={1.75} />
          <span className="font-display font-bold text-[22px] text-text-heading">CareSync</span>
        </div>
        <span className="uppercase text-[10px] text-text-muted tracking-widest font-semibold ml-8">
          Patient Portal
        </span>
      </div>

      {/* Patient Identity Card */}
      <div className="mb-8">
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-14 w-14 rounded-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-6 w-1/2 rounded-pill" />
          </div>
        ) : (
          <div className="space-y-3">
            <Avatar 
              name={patient?.name || 'User'} 
              age={patient?.age} 
              gender={patient?.gender} 
              role="patient" 
              riskLevel={patient?.riskLevel}
              size={56} 
            />
            <div>
              <h3 className="font-black text-[16px] text-text-heading leading-tight">{patient?.name}</h3>
              <div className="mt-1.5 flex flex-col gap-2">
                <span className="inline-block px-3 py-0.5 bg-primary-light text-primary text-[11px] font-mono rounded-pill w-fit">
                  {patient?.careId || 'CS-PAT-XXXX'}
                </span>
                <Badge level={patient?.riskLevel || 'LOW'} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) => `
                relative flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-200
                ${isActive ? 'text-primary' : 'text-text-body hover:bg-hover'}
              `}
            >
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-white shadow-sm rounded-md"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <item.icon 
                size={24} 
                strokeWidth={1.75} 
                className={`relative z-10 ${isActive ? 'text-primary' : 'text-text-muted'}`} 
              />
              <span className="relative z-10 font-bold text-[15px]">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Section */}
      <div className="mt-auto pt-6 space-y-4">
        <div className="bg-white border border-border-ui rounded-lg p-4 shadow-sm">
          <div className="flex items-center gap-2 text-text-muted mb-1">
            <Clock size={14} />
            <span className="text-[10px] font-semibold uppercase tracking-wider">Last Vital Check</span>
          </div>
          <p className="text-[12px] text-text-body font-medium">
            {patient?.lastAssessed ? `Last assessed: ${patient.lastAssessed}` : 'Assessing now...'}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center justify-center gap-2 w-full py-2.5 text-coral font-semibold hover:bg-red-50 rounded-pill transition-colors"
        >
          <LogOut size={18} strokeWidth={1.75} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default PatientSidebar;
