import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import DoctorSidebar from './DoctorSidebar';
import { Bell, Search, Clipboard } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useEffect, useState } from 'react';
import api from '../../services/ApiService';

const DoctorLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [pending, setPending] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const fetchPending = async () => {
    try {
      const res = await api.get('/access-grants/pending');
      setPending(res.data || []);
    } catch {
      setPending([]);
    }
  };

  useEffect(() => {
    fetchPending();
  }, [location.pathname]);

  const copyId = async (value: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(value);
    setTimeout(() => setCopied(null), 1500);
  };

  const titleMap: Record<string, string> = {
    '/doctor/patients': 'My Patients',
    '/doctor/schedule': 'Clinical Schedule',
    '/doctor/add-patient': 'Connect Patient',
    '/doctor/reports': 'Patient Reports',
    '/doctor/ml-info': 'ML Intelligence',
  };

  const getTitle = () => {
    if (location.pathname.startsWith('/doctor/patients/')) return 'Patient Detail';
    return titleMap[location.pathname] || 'Doctor Dashboard';
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans">
      <DoctorSidebar />
      
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-[68px] bg-white border-b border-border-ui sticky top-0 z-[100] flex items-center justify-between px-8 relative shadow-sm">
          <div className="flex items-center gap-4">
            <h1 className="font-display font-bold text-[24px] text-text-heading tracking-tight">
              {getTitle()}
            </h1>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
              <input 
                placeholder="Search patients..." 
                className="bg-background border border-border-ui rounded-pill py-2 pl-10 pr-4 text-[14px] font-semibold outline-none focus:border-primary w-48 transition-all focus:w-64"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    navigate(`/doctor/patients?search=${(e.target as HTMLInputElement).value}`);
                  }
                }}
              />
            </div>
            
            <button aria-label="Notifications" onClick={() => setOpen((s) => !s)} className="relative p-2 text-text-muted hover:bg-hover rounded-full transition-colors">
              <Bell size={20} strokeWidth={1.75} />
              {pending.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-coral text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                  {pending.length}
                </span>
              )}
            </button>
            {open && (
              <div className="absolute right-8 top-16 w-[360px] bg-white border border-border-ui rounded-lg shadow-lg z-30 p-4">
                <p className="text-sm font-bold text-text-heading mb-3">Patient Connection Requests</p>
                <div className="space-y-3 max-h-72 overflow-y-auto">
                  {pending.length === 0 && <p className="text-xs text-text-muted">No pending requests.</p>}
                  {pending.map((r: any) => (
                    <div key={r.requestId} className="border border-border-ui rounded-md p-4 space-y-3 bg-sidebar/30">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-bold text-text-heading">{r.patientName}</p>
                          <p className="text-[10px] font-mono text-text-muted uppercase">{r.patientCareId}</p>
                        </div>
                        <div className="relative">
                          <button aria-label="Copy patient ID" className="p-2 text-primary hover:bg-primary-light/20 rounded-md transition-colors" onClick={() => copyId(r.patientCareId)}>
                            <Clipboard size={14} />
                          </button>
                          {copied === r.patientCareId && (
                            <span className="absolute -top-6 right-0 bg-text-heading text-white text-[10px] font-bold px-2 py-0.5 rounded">
                              Copied!
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          onClick={async () => {
                            await api.post(`/access-grants/${r.requestId}/approve`);
                            fetchPending();
                          }}
                          className="flex-1 py-1.5 bg-primary text-white text-[11px] font-bold rounded-md hover:bg-primary-dark transition-colors"
                        >Approve</button>
                        <button 
                          onClick={async () => {
                            await api.post(`/access-grants/${r.requestId}/reject`);
                            fetchPending();
                          }}
                          className="flex-1 py-1.5 bg-sidebar text-text-body text-[11px] font-bold rounded-md hover:bg-hover transition-colors border border-border-ui"
                        >Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2">
              <span className="text-[15px] font-semibold text-text-body">
                Welcome, <span className="font-black text-text-heading">{user?.name}</span>
              </span>
            </div>
          </div>
        </header>
        
        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="max-w-7xl mx-auto"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default DoctorLayout;
