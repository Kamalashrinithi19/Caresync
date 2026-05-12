import React, { useState } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Calendar as CalendarIcon, Clock, Plus, ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays } from 'date-fns';

const Schedule: React.FC = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isSettingOpen, setIsSettingOpen] = useState(false);
  const [workingHours, setWorkingHours] = useState({ open: '09:00', close: '17:00' });

  // Mock appointments
  const [appointments, setAppointments] = useState([
    { id: '1', patient: 'Theo James', time: '10:00 AM', date: new Date(), type: 'Consultation' },
    { id: '2', patient: 'Kate Winslet', time: '02:30 PM', date: new Date(), type: 'Follow-up' },
  ]);

  const renderHeader = () => {
    return (
      <div className="flex items-center justify-between mb-8">
        <div className="flex flex-col gap-1">
          <h2 className="font-display font-bold text-[32px] text-text-heading">Clinical Schedule</h2>
          <p className="text-text-muted">Manage your appointments and availability.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" icon={Settings} onClick={() => setIsSettingOpen(!isSettingOpen)}>
            Hours
          </Button>
          <Button variant="primary" icon={Plus}>
            New Appointment
          </Button>
        </div>
      </div>
    );
  };

  const renderCalendar = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const dateFormat = "MMMM yyyy";
    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = "";

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, "d");
        const cloneDay = day;
        const hasAppt = appointments.some(a => isSameDay(a.date, cloneDay));
        
        days.push(
          <div
            key={day.toString()}
            className={`relative h-24 border border-border-ui/30 p-2 transition-all cursor-pointer hover:bg-hover
              ${!isSameMonth(day, monthStart) ? 'bg-sidebar/20 text-text-muted' : 'bg-white'}
              ${isSameDay(day, selectedDate) ? 'ring-2 ring-primary ring-inset' : ''}
            `}
            onClick={() => setSelectedDate(cloneDay)}
          >
            <span className={`text-xs font-bold ${isSameDay(day, new Date()) ? 'bg-primary text-white w-6 h-6 flex items-center justify-center rounded-full' : ''}`}>
              {formattedDate}
            </span>
            {hasAppt && (
              <div className="mt-2 flex flex-col gap-1">
                <div className="h-1.5 w-full bg-primary/20 rounded-pill overflow-hidden">
                  <div className="h-full w-2/3 bg-primary" />
                </div>
                <span className="text-[8px] font-bold text-primary-dark truncate">2 Appointments</span>
              </div>
            )}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }

    return (
      <Card className="overflow-hidden border-none shadow-xl">
        <div className="bg-white p-6 border-b border-border-ui flex items-center justify-between">
          <h3 className="font-bold text-text-heading">{format(currentDate, dateFormat)}</h3>
          <div className="flex gap-2">
            <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-2 hover:bg-hover rounded-full transition-colors">
              <ChevronLeft size={20} />
            </button>
            <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-2 hover:bg-hover rounded-full transition-colors">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-7 bg-sidebar/50 border-b border-border-ui">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="py-3 text-center text-[10px] font-black text-text-muted uppercase tracking-widest">{d}</div>
          ))}
        </div>
        {rows}
      </Card>
    );
  };

  return (
    <div className="space-y-8 pb-12">
      {renderHeader()}

      <AnimatePresence>
        {isSettingOpen && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <Card className="p-6 bg-primary-light/10 border-primary/20 flex flex-wrap gap-8 items-center">
              <div className="flex items-center gap-3">
                <Clock size={20} className="text-primary" />
                <span className="font-bold text-text-heading">Working Hours:</span>
              </div>
              <div className="flex items-center gap-4">
                <input 
                  type="time" 
                  value={workingHours.open} 
                  onChange={e => setWorkingHours(s => ({ ...s, open: e.target.value }))}
                  className="bg-white border border-border-ui rounded-md px-3 py-1.5 text-sm font-bold"
                />
                <span className="text-text-muted">to</span>
                <input 
                  type="time" 
                  value={workingHours.close} 
                  onChange={e => setWorkingHours(s => ({ ...s, close: e.target.value }))}
                  className="bg-white border border-border-ui rounded-md px-3 py-1.5 text-sm font-bold"
                />
              </div>
              <Button variant="primary" size="sm" onClick={() => setIsSettingOpen(false)}>Save Settings</Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {renderCalendar()}
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="font-bold text-text-heading mb-6 flex items-center gap-2">
              <Clock size={18} className="text-primary" /> 
              {isSameDay(selectedDate, new Date()) ? 'Today' : format(selectedDate, 'MMM d, yyyy')}
            </h3>
            
            <div className="space-y-4">
              {appointments.filter(a => isSameDay(a.date, selectedDate)).length > 0 ? (
                appointments.filter(a => isSameDay(a.date, selectedDate)).map(appt => (
                  <div key={appt.id} className="p-4 rounded-xl bg-sidebar/50 border border-border-ui hover:border-primary transition-colors cursor-pointer group">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-black text-primary uppercase tracking-widest">{appt.time}</span>
                      <span className="text-[10px] font-bold text-text-muted px-2 py-0.5 bg-white rounded-pill border border-border-ui">{appt.type}</span>
                    </div>
                    <h4 className="font-bold text-text-heading group-hover:text-primary transition-colors">{appt.patient}</h4>
                    <div className="mt-3 flex gap-2">
                      <button className="text-[10px] font-bold text-text-muted hover:text-primary">Edit Time</button>
                      <button className="text-[10px] font-bold text-text-muted hover:text-coral">Cancel</button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center">
                  <CalendarIcon size={32} className="mx-auto text-text-muted opacity-20 mb-3" />
                  <p className="text-sm text-text-muted font-medium">No appointments scheduled.</p>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-6 bg-text-heading text-white">
            <h4 className="font-bold text-sm mb-4">Availability Summary</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-white/60 font-bold uppercase tracking-wider">Opening Time</span>
                <span className="font-mono">{workingHours.open} AM</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-white/60 font-bold uppercase tracking-wider">Closing Time</span>
                <span className="font-mono">{workingHours.close} PM</span>
              </div>
              <div className="pt-3 border-t border-white/10 mt-2">
                <p className="text-[10px] text-white/40 italic">Note: These hours are visible to your connected patients.</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Schedule;
