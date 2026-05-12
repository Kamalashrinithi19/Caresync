import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Heart, Users, Calendar, UserPlus, 
  FolderOpen, Brain, LogOut
} from 'lucide-react';
import api, { flaskApi } from '../../services/ApiService';
import { useAuthStore } from '../../store/useAuthStore';
import Avatar from '../ui/Avatar';
import Skeleton from '../ui/Skeleton';

const navItems = [
  { id: 'patients', label: 'My Patients', path: '/doctor/patients', icon: Users },
  { id: 'schedule', label: 'My Schedule', path: '/doctor/schedule', icon: Calendar },
  { id: 'add-patient', label: 'Add Patient', path: '/doctor/add-patient', icon: UserPlus },
  { id: 'reports', label: 'Reports Access', path: '/doctor/reports', icon: FolderOpen },
  { id: 'ml-info', label: 'ML Model Info', path: '/doctor/ml-info', icon: Brain },
];

const DoctorSidebar: React.FC = () => {
  const [doctor, setDoctor] = useState<any>(null);
  const [mlStatus, setMlStatus] = useState<'Active' | 'Offline'>('Active');
  const [loading, setLoading] = useState(true);
  const { logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const response = await api.get('/doctor/me');
        setDoctor(response.data);
      } catch (error) {
        console.error('Error fetching doctor data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();

    // Check ML status
    const checkMl = async () => {
      try {
        const res = await flaskApi.get('/api/health');
        setMlStatus(res.data.status === 'healthy' ? 'Active' : 'Offline');
      } catch (e) {
        setMlStatus('Offline');
      }
    };
    checkMl();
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
          Doctor Portal
        </span>
      </div>

      {/* Doctor Info Card */}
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
              name={doctor?.name || 'Dr. User'} 
              role="doctor" 
              size={56} 
            />
            <div>
              <h3 className="font-black text-[16px] text-text-heading leading-tight">{doctor?.name}</h3>
              <div className="mt-1.5 flex flex-col gap-1.5">
                <span className="inline-block px-3 py-0.5 bg-primary-light text-primary text-[10px] font-mono rounded-pill w-fit uppercase">
                  {doctor?.licenseId || 'CS-LIC-XXXXX'}
                </span>
                <span className="text-[11px] text-text-muted font-bold">
                  {doctor?.specialization || 'Cardiologist'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname.startsWith(item.path);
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
                  layoutId="activeTabDoc"
                  className="absolute inset-0 bg-white shadow-sm rounded-md"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <item.icon 
                size={22} 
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
        <div className="flex items-center gap-2 px-4 py-2 bg-white/50 rounded-lg border border-border-ui/50">
          <div className={`w-2 h-2 rounded-full ${mlStatus === 'Active' ? 'bg-green animate-pulse' : 'bg-coral'}`} />
          <span className="text-[11px] font-bold text-text-body">
            ML Service {mlStatus}
          </span>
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

export default DoctorSidebar;
