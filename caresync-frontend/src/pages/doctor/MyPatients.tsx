import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Users, Search, LayoutGrid, List, 
  RefreshCw, ChevronRight, 
  AlertCircle, TrendingUp, TrendingDown, Clipboard
} from 'lucide-react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar 
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { parseISO, formatDistanceToNow } from 'date-fns';
import api from '../../services/ApiService';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Avatar from '../../components/ui/Avatar';
import Skeleton from '../../components/ui/Skeleton';
import { filterPatients as baseFilter } from './filter';
import type { PatientLike } from './filter';

interface PatientSummary {
  id: string;
  name: string;
  careId: string;
  age: number;
  gender: string;
  riskProbability: number;
  riskLevel: 'CRITICAL' | 'MODERATE' | 'LOW';
  lastAssessedAt: string;
  topFactor: string;
}

const normalizeDashboard = (payload: any): { patients: PatientSummary[]; stats: DashboardStats } => {
  const patients = (payload?.patients || []).map((patient: any) => ({
    id: patient.id || patient.patientId || patient.careId,
    name: patient.name || patient.fullName || 'Unnamed patient',
    careId: patient.careId || 'N/A',
    age: patient.age ?? 0,
    gender: patient.gender || 'UNKNOWN',
    riskProbability: Number(patient.riskProbability ?? 0),
    riskLevel: patient.riskLevel === 'NONE' ? 'LOW' : (patient.riskLevel || 'LOW'),
    lastAssessedAt: patient.lastAssessedAt || new Date().toISOString(),
    topFactor: patient.topFactor || 'Latest vitals',
  }));

  return {
    patients,
    stats: payload?.stats || {
      total: payload?.totalPatients ?? patients.length,
      critical: payload?.criticalCount ?? patients.filter((p: PatientSummary) => p.riskLevel === 'CRITICAL').length,
      moderate: payload?.moderateCount ?? patients.filter((p: PatientSummary) => p.riskLevel === 'MODERATE').length,
      low: payload?.lowCount ?? patients.filter((p: PatientSummary) => p.riskLevel === 'LOW').length,
    },
  };
};

interface DashboardStats {
  total: number;
  critical: number;
  moderate: number;
  low: number;
}

const MyPatients: React.FC = () => {
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'table' | 'card'>('card');
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [riskFilter, setRiskFilter] = useState('All');
  const [ageRange, setAgeRange] = useState({ min: '', max: '' });
  const [sortBy] = useState('risk');
  const [rescanning, setRescanning] = useState<string | null>(null);
  const navigate = useNavigate();
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const s = searchParams.get('search');
    if (s !== null) setSearch(s);
  }, [searchParams]);
  const filteredPatients = useMemo(() => {
    const min = ageRange.min ? Number(ageRange.min) : null;
    const max = ageRange.max ? Number(ageRange.max) : null;
    return baseFilter(patients as unknown as PatientLike[], search, riskFilter as any, min, max) as unknown as PatientSummary[];
  }, [patients, search, riskFilter, ageRange.min, ageRange.max]);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search,
        riskLevel: riskFilter === 'All' ? '' : riskFilter,
        ageMin: ageRange.min,
        ageMax: ageRange.max,
        sortBy
      });
      const response = await api.get(`/doctor/dashboard?${params.toString()}`);
      const normalized = normalizeDashboard(response.data);
      setPatients(normalized.patients);
      setStats(normalized.stats);
    } catch (error) {
      console.error('Error fetching doctor dashboard:', error);
    } finally {
      setLoading(false);
    }
  }, [search, riskFilter, ageRange, sortBy]);

  useEffect(() => {
    const timer = setTimeout(fetchDashboardData, 300);
    return () => clearTimeout(timer);
  }, [fetchDashboardData]);

  const handleRescan = async (e: React.MouseEvent, patientId: string) => {
    e.stopPropagation();
    setRescanning(patientId);
    try {
      await api.post(`/risk/rescan/${patientId}`);
      fetchDashboardData();
    } catch (e) {
      console.error('Rescan failed');
    } finally {
      setRescanning(null);
    }
  };
  const handleCopy = async (e: React.MouseEvent, value: string) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(value);
    setCopied(value);
    setTimeout(() => setCopied(null), 1500);
  };

  if (loading && !stats) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-lg" />)}
        </div>
        <Skeleton className="h-16 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-64 rounded-lg" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Patients" value={stats?.total || 0} icon={Users} color="primary" />
        <StatCard title="Critical Risk" value={stats?.critical || 0} icon={AlertCircle} color="coral" />
        <StatCard title="Moderate Risk" value={stats?.moderate || 0} icon={TrendingUp} color="amber" />
        <StatCard title="Low Risk" value={stats?.low || 0} icon={TrendingDown} color="green" />
      </div>

      {/* Filter Bar */}
      <Card className="p-4 space-y-4 md:space-y-0 md:flex md:items-center md:gap-6 bg-white sticky top-[64px] z-20">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={18} />
          <input 
            placeholder="Search by name or Care ID..." 
            className="w-full bg-background border border-border-ui rounded-pill py-2 pl-10 pr-4 text-sm outline-none focus:border-primary"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-text-muted uppercase">Age</span>
          <div className="flex items-center gap-2">
            <input 
              placeholder="Min" 
              className="w-16 bg-background border border-border-ui rounded-md py-1.5 px-2 text-xs outline-none focus:border-primary text-center"
              value={ageRange.min}
              onChange={(e) => setAgeRange(prev => ({ ...prev, min: e.target.value }))}
            />
            <span className="text-text-muted">-</span>
            <input 
              placeholder="Max" 
              className="w-16 bg-background border border-border-ui rounded-md py-1.5 px-2 text-xs outline-none focus:border-primary text-center"
              value={ageRange.max}
              onChange={(e) => setAgeRange(prev => ({ ...prev, max: e.target.value }))}
            />
          </div>
        </div>

        <div className="flex gap-1">
          {['All', 'CRITICAL', 'MODERATE', 'LOW'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setRiskFilter(lvl)}
              className={`px-4 py-1.5 rounded-pill text-[11px] font-bold transition-all border
                ${riskFilter === lvl 
                  ? 'bg-primary text-white border-primary shadow-sm' 
                  : 'bg-white text-text-muted border-border-ui hover:border-primary/50'}`}
            >
              {lvl === 'All' ? 'All' : lvl.charAt(0) + lvl.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <div className="h-8 w-px bg-border-ui hidden md:block" />

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setView('table')}
            className={`p-2 rounded-md transition-all ${view === 'table' ? 'bg-primary-light text-primary' : 'text-text-muted hover:bg-hover'}`}
          >
            <List size={20} />
          </button>
          <button 
            onClick={() => setView('card')}
            className={`p-2 rounded-md transition-all ${view === 'card' ? 'bg-primary-light text-primary' : 'text-text-muted hover:bg-hover'}`}
          >
            <LayoutGrid size={20} />
          </button>
          {loading && <span className="ml-2 text-[11px] text-text-muted">Searching...</span>}
        </div>
      </Card>

      {/* Patient List */}
      <AnimatePresence mode="wait">
        {view === 'card' ? (
          <motion.div 
            key="card-view"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredPatients.map((p) => (
              <PatientCard 
                key={p.id} 
                patient={p} 
                onClick={() => navigate(`/doctor/patients/${p.id}`)}
                onRescan={(e) => handleRescan(e, p.id)}
                isRescanning={rescanning === p.id}
                onCopy={(e) => handleCopy(e, p.careId)}
                copied={copied === p.careId}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div 
            key="table-view"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-lg border border-border-ui overflow-hidden"
          >
            <table className="w-full text-left">
              <thead>
                <tr className="bg-sidebar/50 border-b border-border-ui">
                  <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Patient</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Age/Gender</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Risk Level</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Risk Score</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Last Assessed</th>
                  <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-ui/50">
                {filteredPatients.map((p) => (
                  <tr 
                    key={p.id} 
                    className="hover:bg-hover transition-colors cursor-pointer group"
                    onClick={() => navigate(`/doctor/patients/${p.id}`)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={p.name} riskLevel={p.riskLevel} size={40} />
                        <div>
                          <p className="text-sm font-bold text-text-heading group-hover:text-primary transition-colors">{p.name}</p>
                          <div className="flex items-center gap-1">
                            <p className="text-[10px] font-mono text-text-muted uppercase">{p.careId}</p>
                            <button aria-label="Copy patient ID" onClick={(e) => handleCopy(e, p.careId)} className="p-1 rounded hover:bg-sidebar text-text-muted hover:text-primary">
                              <Clipboard size={12} />
                            </button>
                            {copied === p.careId && <span className="text-[10px] text-primary font-bold">Copied!</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-text-body">{p.age}y / {p.gender.charAt(0)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge level={p.riskLevel} />
                    </td>
                    <td className="px-6 py-4 w-48">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] font-bold">
                          <span className={p.riskLevel === 'CRITICAL' ? 'text-coral' : 'text-text-muted'}>
                            {Math.round(p.riskProbability * 100)}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-sidebar rounded-pill overflow-hidden">
                          <div 
                            className={`h-full rounded-pill ${p.riskLevel === 'CRITICAL' ? 'bg-coral' : p.riskLevel === 'MODERATE' ? 'bg-amber' : 'bg-green'}`} 
                            style={{ width: `${p.riskProbability * 100}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-[11px] text-text-muted font-medium">
                        {formatDistanceToNow(parseISO(p.lastAssessedAt))} ago
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button 
                          onClick={(e) => handleRescan(e, p.id)}
                          className="p-2 text-text-muted hover:text-primary transition-colors"
                        >
                          <RefreshCw size={16} className={rescanning === p.id ? 'animate-spin' : ''} />
                        </button>
                        <ChevronRight size={18} className="text-text-muted group-hover:translate-x-1 transition-transform" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Aggregate Stats Graph */}
      <Card className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="font-bold text-text-heading text-lg">Population Health Distribution</h3>
            <p className="text-sm text-text-muted">Real-time breakdown of all connected patients by risk category.</p>
          </div>
          <div className="flex gap-4">
             <div className="flex items-center gap-2">
               <div className="w-3 h-3 bg-coral rounded-full" />
               <span className="text-[11px] font-bold text-text-muted uppercase">Critical</span>
             </div>
             <div className="flex items-center gap-2">
               <div className="w-3 h-3 bg-amber rounded-full" />
               <span className="text-[11px] font-bold text-text-muted uppercase">Moderate</span>
             </div>
             <div className="flex items-center gap-2">
               <div className="w-3 h-3 bg-green rounded-full" />
               <span className="text-[11px] font-bold text-text-muted uppercase">Low</span>
             </div>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[
              { name: 'Critical', value: stats?.critical || 0, fill: '#FF8C7A' },
              { name: 'Moderate', value: stats?.moderate || 0, fill: '#FFB84D' },
              { name: 'Low', value: stats?.low || 0, fill: '#6BCB77' }
            ]}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8E5F5" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 700, fill: '#64748b' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip 
                cursor={{ fill: 'rgba(123,111,232,0.05)' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={60} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};

// --- Helper Components ---

const StatCard: React.FC<{ title: string; value: number; icon: any; color: string }> = ({ title, value, icon: Icon, color }) => (
  <Card className="flex items-center gap-5 p-6 hover:shadow-md transition-all border-b-4 border-b-transparent hover:border-b-primary/50">
    <div className={`p-4 rounded-xl bg-${color}-light/20 text-${color}`}>
      <Icon size={24} />
    </div>
    <div>
      <p className="text-[11px] font-bold text-text-muted uppercase tracking-wider">{title}</p>
      <p className="text-3xl font-display font-bold text-text-heading">{value}</p>
    </div>
  </Card>
);

const PatientCard: React.FC<{ 
  patient: PatientSummary; 
  onClick: () => void;
  onRescan: (e: React.MouseEvent) => void;
  isRescanning: boolean;
  onCopy: (e: React.MouseEvent) => void;
  copied: boolean;
}> = ({ patient: p, onClick, onRescan, isRescanning, onCopy, copied }) => (
  <div className="cursor-pointer" onClick={onClick}>
    <Card 
      className={`p-6 hover:shadow-md transition-all group relative overflow-hidden
        ${p.riskLevel === 'CRITICAL' ? 'border-l-[3px] border-l-coral' : ''}`}
    >
    <div className="flex justify-between items-start mb-6">
      <div className="flex items-center gap-4">
        <Avatar name={p.name} riskLevel={p.riskLevel} size={56} />
        <div>
          <h4 className="font-bold text-text-heading group-hover:text-primary transition-colors">{p.name}</h4>
          <div className="flex items-center gap-1">
            <p className="text-[10px] font-mono text-text-muted uppercase">{p.careId}</p>
            <button aria-label="Copy patient ID" onClick={onCopy} className="p-1 rounded hover:bg-sidebar text-text-muted hover:text-primary">
              <Clipboard size={12} />
            </button>
            {copied && <span className="text-[10px] text-primary font-bold">Copied!</span>}
          </div>
        </div>
      </div>
      <Badge level={p.riskLevel} />
    </div>

    <div className="flex gap-4 mb-6">
      <div className="px-3 py-1 bg-sidebar rounded-md text-[11px] font-bold text-text-body">
        {p.age} Years
      </div>
      <div className="px-3 py-1 bg-sidebar rounded-md text-[11px] font-bold text-text-body">
        {p.gender}
      </div>
    </div>

    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-text-muted uppercase">Risk Probability</span>
        <span className={`font-display text-2xl font-bold ${p.riskLevel === 'CRITICAL' ? 'text-coral' : p.riskLevel === 'MODERATE' ? 'text-amber' : 'text-green'}`}>
          {Math.round(p.riskProbability * 100)}%
        </span>
      </div>
      <div className="h-2 w-full bg-sidebar rounded-pill overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${p.riskProbability * 100}%` }}
          className={`h-full rounded-pill ${p.riskLevel === 'CRITICAL' ? 'bg-coral' : p.riskLevel === 'MODERATE' ? 'bg-amber' : 'bg-green'}`}
        />
      </div>
    </div>

    <div className="mt-6 pt-6 border-t border-border-ui/50 flex items-center justify-between">
      <div className="space-y-1">
        <p className="text-[10px] text-text-muted font-bold uppercase tracking-widest">Top Factor</p>
        <p className="text-[12px] font-semibold text-text-heading">{p.topFactor}</p>
      </div>
      <div className="flex gap-2">
        <button 
          onClick={onRescan}
          className="p-2 hover:bg-sidebar rounded-full transition-colors text-text-muted hover:text-primary"
        >
          <RefreshCw size={18} className={isRescanning ? 'animate-spin' : ''} />
        </button>
        <button className="p-2 hover:bg-primary-light rounded-full transition-colors text-primary">
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
    </Card>
  </div>
);

export default MyPatients;
