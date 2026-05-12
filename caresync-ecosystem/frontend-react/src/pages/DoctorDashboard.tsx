import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Users, Calendar, FileText, Settings, Search, SlidersHorizontal, Activity, Heart, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuthStore } from '../store/useAuthStore';
import { cn } from '../lib/utils';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

// Mock types
type PatientData = {
  patientId: string;
  careId: string;
  fullName: string;
  avatarSeed: string;
  riskProbability: number;
  riskLevel: 'CRITICAL' | 'MODERATE' | 'LOW' | 'NONE' | 'PENDING';
  lastAssessedAt: string;
};

type DashboardStats = {
  totalPatients: number;
  criticalCount: number;
  moderateCount: number;
  lowCount: number;
  patients: PatientData[];
};

export default function DoctorDashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('ALL');
  const [showNotifications, setShowNotifications] = useState(false);

  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['doctorDashboard'],
    queryFn: async () => {
      const res = await api.get('/doctor/dashboard');
      return res.data;
    }
  });

  const { data: pendingRequests = [], refetch: refetchPending } = useQuery<any[]>({
    queryKey: ['doctorPendingRequests'],
    queryFn: async () => {
      const res = await api.get('/access-grants/pending');
      return res.data;
    }
  });

  useEffect(() => {
    if (!user?.id) return;
    const source = new EventSource(`http://localhost:8080/api/notifications/subscribe/doctor/${user.id}`);
    source.addEventListener('connection-request', () => {
      refetchPending();
    });
    return () => source.close();
  }, [user?.id, refetchPending]);

  const filteredPatients = useMemo(() => (
    stats?.patients.filter(p => {
      if (riskFilter !== 'ALL' && p.riskLevel !== riskFilter) return false;
      if (
        searchQuery &&
        !p.fullName.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !p.careId.toLowerCase().includes(searchQuery.toLowerCase())
      ) return false;
      return true;
    }) || []
  ), [stats?.patients, riskFilter, searchQuery]);

  const sidebarItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'patients', label: 'My Patients', icon: Users },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleRequestAction = async (requestId: string, action: 'approve' | 'reject') => {
    await api.post(`/access-grants/${requestId}/${action}`);
    refetchPending();
  };

  const copyText = async (value: string) => {
    await navigator.clipboard.writeText(value);
  };

  return (
    <div className="flex h-screen bg-bgBase overflow-hidden font-sans text-gray-800">
      
      {/* SIDEBAR */}
      <div className="w-[240px] flex-shrink-0 border-r border-gray-100 bg-white/50 backdrop-blur-md flex flex-col z-20">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <Heart className="w-6 h-6 text-primary fill-primary/20" />
            <span className="font-display font-bold text-xl tracking-tight">CareSync</span>
          </div>

          <div className="flex items-center gap-3 mb-8 p-3 rounded-xl bg-gray-50 border border-gray-100">
            <img 
              src={`https://api.dicebear.com/7.x/notionists/svg?seed=${user?.avatarSeed || 'doc'}`} 
              alt="avatar" 
              className="w-10 h-10 rounded-full bg-white border border-gray-200"
            />
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">Dr. {user?.fullName}</p>
              <p className="text-xs text-gray-500 truncate">{user?.careId}</p>
            </div>
          </div>

          <nav className="space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative",
                    isActive ? "text-primary-dark" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active"
                      className="absolute inset-0 bg-white shadow-sm border border-gray-100 rounded-lg"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <Icon size={18} className="relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3">
              <span className="animate-pulse-dot absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-action"></span>
            </span>
            <span className="text-sm font-medium text-gray-600">ML Pipeline Active</span>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-y-auto bg-bgBase/50 pb-12">
        <header className="sticky top-0 z-10 bg-bgBase/80 backdrop-blur-xl border-b border-gray-100 px-8 py-4 flex justify-between items-center">
          <h1 className="font-display font-semibold text-2xl text-gray-900">Good morning, Dr. {user?.fullName?.split(' ')[0]}.</h1>
          <button onClick={() => setShowNotifications((s) => !s)} className="p-2 relative text-gray-500 hover:text-gray-900 hover:bg-white rounded-full transition-colors">
            <Bell size={20} />
            {pendingRequests.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-critical rounded-full border border-white"></span>}
          </button>
          {showNotifications && (
            <div className="absolute right-8 top-16 w-[360px] bg-white border border-gray-100 rounded-xl shadow-lg z-50 p-4">
              <p className="text-sm font-semibold mb-3">Connection Requests</p>
              <div className="space-y-3 max-h-72 overflow-y-auto">
                {pendingRequests.length === 0 && (
                  <p className="text-xs text-gray-500">No pending requests.</p>
                )}
                {pendingRequests.map((req: any) => (
                  <div key={req.requestId} className="border border-gray-100 rounded-lg p-3">
                    <p className="text-sm font-medium">{req.patientName}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                      <span>{req.patientCareId}</span>
                      <button className="text-primary" onClick={() => copyText(req.patientCareId)}>Copy ID</button>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <Button size="sm" variant="outline" onClick={() => handleRequestAction(req.requestId, 'approve')}>Approve</Button>
                      <Button size="sm" variant="ghost" onClick={() => handleRequestAction(req.requestId, 'reject')}>Reject</Button>
                      <button className="text-xs text-primary" onClick={() => copyText(req.requestId)}>Copy Request</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </header>

        <main className="px-8 mt-8 max-w-7xl mx-auto space-y-8">
          
          {/* STAT ROW */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Patients', value: stats?.totalPatients || 0, color: 'bg-primary', border: 'border-primary' },
              { label: 'Critical Risk', value: stats?.criticalCount || 0, color: 'bg-critical', border: 'border-critical', pulse: true },
              { label: 'Moderate Risk', value: stats?.moderateCount || 0, color: 'bg-moderate', border: 'border-moderate' },
              { label: 'Low Risk', value: stats?.lowCount || 0, color: 'bg-low', border: 'border-low' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={cn("glass-card rounded-xl p-5 border-t-4", stat.border)}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">{stat.label}</p>
                    <h3 className="font-display text-3xl font-semibold text-gray-900">{stat.value}</h3>
                  </div>
                  {stat.pulse && (
                    <span className="relative flex h-3 w-3 mt-2">
                      <span className="animate-pulse-dot absolute inline-flex h-full w-full rounded-full bg-critical opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-critical"></span>
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* FILTER BAR */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white/60 backdrop-blur p-2 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex-1 w-full relative">
              <Input 
                icon={Search} 
                placeholder="Search by name or Care ID..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none shadow-none focus-visible:ring-0"
              />
            </div>
            
            <div className="h-8 w-px bg-gray-200 hidden md:block"></div>
            
            <div className="flex items-center gap-2 px-2 overflow-x-auto w-full md:w-auto">
              {['ALL', 'CRITICAL', 'MODERATE', 'LOW'].map(level => (
                <button
                  key={level}
                  onClick={() => setRiskFilter(level)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors",
                    riskFilter === level 
                      ? "bg-gray-900 text-white" 
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  )}
                >
                  {level}
                </button>
              ))}
            </div>

            <div className="h-8 w-px bg-gray-200 hidden md:block"></div>

            <div className="px-2 flex gap-2 w-full md:w-auto justify-end">
              <Button variant="ghost" size="sm" onClick={() => setViewMode('grid')} className={viewMode === 'grid' ? 'bg-gray-100' : ''}>
                <LayoutDashboard size={16} />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setViewMode('table')} className={viewMode === 'table' ? 'bg-gray-100' : ''}>
                <SlidersHorizontal size={16} />
              </Button>
            </div>
          </div>

          {/* PATIENT LIST */}
          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {viewMode === 'grid' ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {filteredPatients.map(patient => (
                    <Card 
                      key={patient.patientId} 
                      className={cn(
                        "p-5 flex flex-col cursor-pointer transition-shadow hover:shadow-md",
                        patient.riskLevel === 'CRITICAL' && "border-l-4 border-l-critical"
                      )}
                      onClick={() => navigate(`/doctor/patients/${patient.patientId}`)}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <img 
                            src={`https://api.dicebear.com/7.x/notionists/svg?seed=${patient.avatarSeed}`}
                            alt={patient.fullName}
                            className={cn(
                              "w-12 h-12 rounded-full border-2",
                              patient.riskLevel === 'CRITICAL' ? 'border-critical' : patient.riskLevel === 'MODERATE' ? 'border-moderate' : 'border-low'
                            )}
                          />
                          <div>
                            <h4 className="font-semibold text-gray-900 leading-tight">{patient.fullName}</h4>
                            <span className="text-xs text-gray-500 font-mono bg-gray-100 px-1.5 py-0.5 rounded">{patient.careId}</span>
                            <button className="text-xs text-primary ml-2" onClick={(e) => { e.stopPropagation(); copyText(patient.careId); }}>Copy</button>
                          </div>
                        </div>
                        <Badge 
                          variant={patient.riskLevel === 'CRITICAL' ? 'critical' : patient.riskLevel === 'MODERATE' ? 'moderate' : patient.riskLevel === 'LOW' ? 'low' : 'default'}
                          pulseDot={patient.riskLevel === 'CRITICAL'}
                        >
                          {patient.riskLevel}
                        </Badge>
                      </div>

                      <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Risk Score</p>
                          <p className={cn(
                            "font-display text-2xl font-bold",
                            patient.riskLevel === 'CRITICAL' ? 'text-critical' : patient.riskLevel === 'MODERATE' ? 'text-moderate' : 'text-low'
                          )}>
                            {(patient.riskProbability * 100).toFixed(1)}%
                          </p>
                        </div>
                        <div className="text-right">
                          <Button size="sm" variant="outline" className="text-xs h-8 px-3">
                            View →
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="glass-card rounded-2xl overflow-hidden"
                >
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50/50 text-gray-500 font-semibold border-b border-gray-100">
                      <tr>
                        <th className="px-6 py-4">Patient</th>
                        <th className="px-6 py-4">Care ID</th>
                        <th className="px-6 py-4">Risk Level</th>
                        <th className="px-6 py-4">Score</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 bg-white/40">
                      {filteredPatients.map(patient => (
                        <tr key={patient.patientId} className="hover:bg-white/60 transition-colors cursor-pointer" onClick={() => navigate(`/doctor/patients/${patient.patientId}`)}>
                          <td className="px-6 py-4 flex items-center gap-3">
                            <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${patient.avatarSeed}`} className="w-8 h-8 rounded-full" alt="" />
                            <span className="font-medium text-gray-900">{patient.fullName}</span>
                          </td>
                          <td className="px-6 py-4 font-mono text-gray-500">{patient.careId}</td>
                          <td className="px-6 py-4">
                            <Badge variant={patient.riskLevel === 'CRITICAL' ? 'critical' : patient.riskLevel === 'MODERATE' ? 'moderate' : patient.riskLevel === 'LOW' ? 'low' : 'default'} pulseDot={patient.riskLevel === 'CRITICAL'}>
                              {patient.riskLevel}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 font-semibold text-gray-900">{(patient.riskProbability * 100).toFixed(1)}%</td>
                          <td className="px-6 py-4 text-right">
                            <Button size="sm" variant="ghost" className="h-8">View</Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </motion.div>
              )}
            </AnimatePresence>
          )}
          
        </main>
      </div>
    </div>
  );
}
