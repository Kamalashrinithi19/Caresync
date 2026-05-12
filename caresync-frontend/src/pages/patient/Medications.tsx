import React, { useEffect, useState } from 'react';
import { 
  Sun, SunDim, Moon, 
  ChevronLeft, ChevronRight, Check, X, 
  Minus, Calendar as CalendarIcon,
  CheckCircle2, XCircle, AlertCircle, Plus, Trash2
} from 'lucide-react';
import { 
  format, addDays, subDays, startOfMonth, 
  endOfMonth, startOfWeek, endOfWeek, 
  eachDayOfInterval, isSameMonth, isSameDay, 
  addMonths, subMonths, isToday, parseISO,
  startOfToday
} from 'date-fns';
import { motion } from 'framer-motion';
import api from '../../services/ApiService';
import { formatIST } from '../../utils/dateUtils';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';

interface Prescription {
  id: string;
  medicationName: string;
  dosage: string;
  doctorName: string;
  slot: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'NIGHT';
  color?: string;
}

interface MedicationLog {
  prescriptionId: string;
  status: 'TAKEN' | 'MISSED' | 'SKIPPED';
  loggedAt: string;
}

interface Appointment {
  id: string;
  title: string;
  type: 'APPOINTMENT' | 'NOTE';
  doctorName?: string;
  scheduledAt: string;
}

const slotIcons = {
  MORNING: Sun,
  AFTERNOON: SunDim,
  EVENING: Moon,
  NIGHT: Moon,
};

const Medications: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(startOfToday());
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [logs, setLogs] = useState<MedicationLog[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);

  const fetchMedicationData = async () => {
    setLoading(true);
    try {
      const [presRes, logsRes, apptsRes] = await Promise.all([
        api.get('/patients/me/prescriptions'),
        api.get(`/patients/me/medication-logs?date=${formatIST(selectedDate, 'yyyy-MM-dd')}`),
        api.get('/patients/me/appointments')
      ]);
      setPrescriptions(presRes.data);
      setLogs(logsRes.data);
      setAppointments(apptsRes.data);
    } catch (error) {
      console.error('Error fetching medication data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Remove this medication?')) {
      try {
        await api.delete(`/patients/me/prescriptions/${id}`);
        fetchMedicationData();
      } catch (e) {
        console.error(e);
      }
    }
  };

  useEffect(() => {
    fetchMedicationData();
  }, [selectedDate]);

  const handleLogAction = async (prescriptionId: string, status: 'TAKEN' | 'MISSED' | 'SKIPPED') => {
    setSubmitting(prescriptionId);
    try {
      await api.post('/medication-logs', {
        prescriptionId,
        status,
        date: formatIST(selectedDate, 'yyyy-MM-dd')
      });
      // Refresh logs
      const logsRes = await api.get(`/patients/me/medication-logs?date=${formatIST(selectedDate, 'yyyy-MM-dd')}`);
      setLogs(logsRes.data);
    } catch (error) {
      console.error('Error logging medication:', error);
    } finally {
      setSubmitting(null);
    }
  };

  if (loading && prescriptions.length === 0) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-[600px] w-full rounded-lg" />
        </div>
        <div className="lg:col-span-5">
          <Skeleton className="h-[500px] w-full rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Column: Medication Tracker (58%) */}
      <div className="lg:col-span-7 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-[32px] text-text-heading">Medication Tracker</h2>
            <p className="text-text-muted">Manage your daily prescriptions and adherence.</p>
          </div>
          <Button 
            variant="primary" 
            icon={Plus} 
            onClick={() => {
              const medName = prompt("Enter medication name:");
              const dosage = prompt("Enter dosage (e.g. 10mg):");
              const slot = prompt("Enter slot (MORNING, AFTERNOON, EVENING, NIGHT):")?.toUpperCase();
              if (medName && slot) {
                api.post('/patients/me/prescriptions', { medicationName: medName, dosage, slot })
                  .then(() => fetchMedicationData());
              }
            }}
          >
            Add Medication
          </Button>
        </div>

        {/* Date Selector */}
        <div className="flex items-center justify-between bg-white p-4 rounded-lg border border-border-ui shadow-sm">
          <Button 
            variant="secondary" 
            className="px-3 py-2" 
            onClick={() => setSelectedDate(subDays(selectedDate, 1))}
          >
            <ChevronLeft size={20} />
          </Button>
          
          <div className="flex flex-col items-center">
            <span className="text-sm font-bold text-text-heading">
              {isToday(selectedDate) ? 'Today' : formatIST(selectedDate, 'EEEE, MMM do')}
            </span>
            {isToday(selectedDate) && (
              <span className="text-[10px] text-primary font-bold uppercase tracking-widest">
                Current Schedule
              </span>
            )}
          </div>

          <Button 
            variant="secondary" 
            className="px-3 py-2"
            onClick={() => setSelectedDate(addDays(selectedDate, 1))}
          >
            <ChevronRight size={20} />
          </Button>
        </div>

        {/* Time Slots */}
        <div className="space-y-10">
          {(['MORNING', 'AFTERNOON', 'EVENING', 'NIGHT'] as const).map((slot) => {
            const slotMeds = prescriptions.filter(p => p.slot === slot);
            const Icon = slotIcons[slot];
            
            return (
              <div key={slot} className="space-y-4">
                <div className="flex items-center gap-3 text-text-muted">
                  <Icon size={18} strokeWidth={2.5} />
                  <h4 className="uppercase text-[11px] font-bold tracking-[0.1em]">{slot}</h4>
                  <div className="flex-1 h-px bg-border-ui/50" />
                </div>

                <div className="space-y-3">
                  {slotMeds.length > 0 ? (
                    slotMeds.map((med) => (
                      <MedicationCard 
                        key={med.id} 
                        med={med} 
                        log={logs.find(l => l.prescriptionId === med.id)}
                        onAction={handleLogAction}
                        onDelete={handleDelete}
                        isLoading={submitting === med.id}
                      />
                    ))
                  ) : (
                    <p className="text-[12px] text-text-muted italic ml-8">No medications scheduled for this time.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Weekly Adherence Summary */}
        <Card className="bg-sidebar/50 border-dashed">
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-sm font-bold text-text-heading uppercase tracking-wider">Weekly Adherence Summary</h4>
            <span className="text-sm font-bold text-primary">This week: 82% adherence</span>
          </div>
          <div className="flex justify-between items-center px-2">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => {
              const status = i < 3 ? 'green' : i === 3 ? 'amber' : i === 4 ? 'coral' : 'grey';
              const colors = {
                green: 'bg-green shadow-green/20',
                amber: 'bg-amber shadow-amber/20',
                coral: 'bg-coral shadow-coral/20',
                grey: 'bg-border-ui shadow-none'
              };
              return (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className={`w-8 h-8 rounded-full shadow-lg ${colors[status as keyof typeof colors]} flex items-center justify-center`}>
                    {status === 'green' && <Check size={16} className="text-white" />}
                  </div>
                  <span className="text-[10px] font-bold text-text-muted">{day}</span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Right Column: Calendar (42%) */}
      <div className="lg:col-span-5 sticky top-24">
        <CustomCalendar appointments={appointments} />
        
        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between px-2">
            <h4 className="text-sm font-bold text-text-heading">Upcoming Schedule</h4>
            <CalendarIcon size={16} className="text-text-muted" />
          </div>
          <div className="space-y-3">
            {appointments.filter(a => isAfter(parseISO(a.scheduledAt), startOfToday())).slice(0, 3).map((appt) => (
              <div key={appt.id} className="flex items-start gap-4 p-4 bg-white rounded-lg border border-border-ui hover:border-primary/50 transition-colors group cursor-pointer">
                <div className={`w-2 h-2 rounded-full mt-2 ${appt.type === 'APPOINTMENT' ? 'bg-[#7B6FE8]' : 'bg-[#4ECDC4]'}`} />
                <div className="flex-1">
                  <p className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1">
                    {formatIST(appt.scheduledAt, 'MMM d, h:mm a')}
                  </p>
                  <p className="text-sm font-bold text-text-heading group-hover:text-primary transition-colors">
                    {appt.title} {appt.doctorName ? `with ${appt.doctorName}` : ''}
                  </p>
                </div>
                <ChevronRight size={16} className="text-text-muted group-hover:translate-x-1 transition-transform" />
              </div>
            ))}
            {appointments.length === 0 && (
              <p className="text-sm text-text-muted italic text-center py-6">No upcoming events</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Sub-components ---

const MedicationCard: React.FC<{ 
  med: Prescription, 
  log?: MedicationLog, 
  onAction: (id: string, status: any) => void,
  onDelete: (id: string) => void,
  isLoading: boolean
}> = ({ med, log, onAction, onDelete, isLoading }) => {
  return (
    <motion.div 
      whileHover={{ scale: 1.01 }}
      className="bg-white p-4 rounded-lg border border-border-ui shadow-sm flex items-center justify-between gap-4"
    >
      <div className="flex items-center gap-4">
        <div className="w-2 h-10 rounded-full" style={{ backgroundColor: med.color || '#7B6FE8' }} />
        <div>
          <div className="flex items-center gap-2">
            <h5 className="font-bold text-text-heading">{med.medicationName}</h5>
            <button 
              onClick={() => onDelete(med.id)}
              className="p-1 text-text-muted hover:text-coral transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
          <div className="flex items-center gap-2 text-[12px] text-text-muted mt-0.5">
            <span className="font-semibold text-primary">{med.dosage}</span>
            <span className="text-border-ui">•</span>
            <span>Dr. {med.doctorName}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {log ? (
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-pill text-[11px] font-bold
            ${log.status === 'TAKEN' ? 'bg-green/10 text-green-dark' : 
              log.status === 'MISSED' ? 'bg-coral/10 text-coral-dark' : 'bg-sidebar text-text-muted'}`}>
            {log.status === 'TAKEN' ? <CheckCircle2 size={14} /> : 
             log.status === 'MISSED' ? <XCircle size={14} /> : <AlertCircle size={14} />}
            {log.status}
          </div>
        ) : (
          <>
            <button 
              disabled={isLoading}
              onClick={() => onAction(med.id, 'TAKEN')}
              className="p-2 bg-[#EEFBF0] text-green-dark rounded-full hover:bg-green hover:text-white transition-all disabled:opacity-50"
            >
              <Check size={18} />
            </button>
            <button 
              disabled={isLoading}
              onClick={() => onAction(med.id, 'MISSED')}
              className="p-2 bg-[#FFF0EE] text-coral-dark rounded-full hover:bg-coral hover:text-white transition-all disabled:opacity-50"
            >
              <X size={18} />
            </button>
            <button 
              disabled={isLoading}
              onClick={() => onAction(med.id, 'SKIPPED')}
              className="p-2 bg-sidebar text-text-muted rounded-full hover:bg-text-muted hover:text-white transition-all disabled:opacity-50"
            >
              <Minus size={18} />
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
};

const CustomCalendar: React.FC<{ appointments: Appointment[] }> = ({ appointments }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedCell, setSelectedCell] = useState<Date | null>(null);
  const [note, setNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const handleAddNote = async (date: Date) => {
    if (!note.trim()) return;
    setSavingNote(true);
    try {
      await api.post('/appointments', {
        title: note,
        type: 'NOTE',
        scheduledAt: date.toISOString()
      });
      setNote('');
      setSelectedCell(null);
      // Ideally refresh parent data
    } catch (e) {
      console.error(e);
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <Card className="p-0 overflow-hidden select-none">
      <div className="p-5 flex items-center justify-between border-b border-border-ui bg-sidebar/50">
        <h3 className="font-display font-bold text-lg text-text-heading">
          {formatIST(currentMonth, 'MMMM yyyy')}
        </h3>
        <div className="flex gap-1">
          <Button variant="secondary" className="p-1 h-8 w-8" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
            <ChevronLeft size={16} />
          </Button>
          <Button variant="secondary" className="p-1 h-8 w-8" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
            <ChevronRight size={16} />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 border-b border-border-ui bg-background/50">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className="py-2 text-[10px] font-bold text-text-muted text-center uppercase tracking-widest">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {calendarDays.map((day, idx) => {
          const appts = appointments.filter(a => isSameDay(parseISO(a.scheduledAt), day));
          const hasAppointment = appts.some(a => a.type === 'APPOINTMENT');
          const hasNote = appts.some(a => a.type === 'NOTE');
          const isSelected = selectedCell && isSameDay(day, selectedCell);

          return (
            <div 
              key={idx} 
              onClick={() => setSelectedCell(isSelected ? null : day)}
              className={`relative h-16 border-r border-b border-border-ui/30 p-2 cursor-pointer hover:bg-hover transition-colors
                ${!isSameMonth(day, monthStart) ? 'bg-background/20 opacity-30' : ''}
                ${isSelected ? 'bg-primary-light/30' : ''}`}
            >
              <div className={`w-7 h-7 flex items-center justify-center text-xs font-bold rounded-full transition-all
                ${isToday(day) ? 'bg-primary text-white shadow-md' : 'text-text-heading'}`}>
                {formatIST(day, 'd')}
              </div>
              
              <div className="mt-1.5 flex gap-1 justify-center">
                {hasAppointment && <div className="w-1.5 h-1.5 rounded-full bg-[#7B6FE8]" />}
                {hasNote && <div className="w-1.5 h-1.5 rounded-full bg-[#4ECDC4]" />}
                {/* Adherence dots logic can be added here */}
                {idx % 7 === 2 && <div className="w-1.5 h-1.5 rounded-full bg-[#6BCB77]" />}
              </div>

              {isSelected && (
                <div 
                  className="absolute left-0 top-full mt-2 w-48 bg-white shadow-xl rounded-lg border border-border-ui z-20 p-3 animate-in fade-in zoom-in-95 duration-200"
                  onClick={e => e.stopPropagation()}
                >
                  {appts.length > 0 ? (
                    <div className="space-y-2">
                      {appts.map(a => (
                        <div key={a.id} className="text-[11px] font-semibold text-text-heading border-l-2 border-primary pl-2 py-0.5">
                          {a.title}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold text-text-muted uppercase">Add Note</p>
                      <input 
                        className="w-full text-xs p-2 bg-background border border-border-ui rounded outline-none focus:border-primary"
                        placeholder="E.g. Feeling dizzy"
                        value={note}
                        onChange={e => setNote(e.target.value)}
                        autoFocus
                      />
                      <Button 
                        variant="primary" 
                        className="w-full text-[10px] py-1.5"
                        onClick={() => handleAddNote(day)}
                        isLoading={savingNote}
                      >
                        Save Note
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
};

const isAfter = (d1: Date, d2: Date) => d1.getTime() > d2.getTime();

export default Medications;
