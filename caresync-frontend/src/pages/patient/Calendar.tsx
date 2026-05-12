import React, { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { Calendar as CalendarIcon, Plus, Trash2, Clock } from 'lucide-react';
import { formatIST } from '../../utils/dateUtils';
import { motion, AnimatePresence } from 'framer-motion';

interface CalendarEntry {
  id: string;
  date: string;
  note: string;
  createdAt: string;
}

const PatientCalendar: React.FC = () => {
  const [entries, setEntries] = useState<CalendarEntry[]>([]);
  const [newNote, setNewNote] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  // Load from localStorage for now as a simple implementation of "note down any things"
  useEffect(() => {
    const saved = localStorage.getItem('patient_calendar_notes');
    if (saved) setEntries(JSON.parse(saved));
  }, []);

  const saveEntries = (newEntries: CalendarEntry[]) => {
    setEntries(newEntries);
    localStorage.setItem('patient_calendar_notes', JSON.stringify(newEntries));
  };

  const handleAddEntry = () => {
    if (!newNote.trim()) return;
    const entry: CalendarEntry = {
      id: crypto.randomUUID(),
      date: selectedDate,
      note: newNote,
      createdAt: new Date().toISOString()
    };
    saveEntries([entry, ...entries]);
    setNewNote('');
  };

  const handleDelete = (id: string) => {
    saveEntries(entries.filter(e => e.id !== id));
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-1">
        <h2 className="font-display font-bold text-[32px] text-text-heading">Personal Health Calendar</h2>
        <p className="text-text-muted">Keep track of your symptoms, mood, or any health-related notes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Card */}
        <Card className="p-6 h-fit sticky top-24">
          <h3 className="font-bold text-lg text-text-heading mb-6 flex items-center gap-2">
            <Plus size={20} className="text-primary" /> New Entry
          </h3>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-text-muted uppercase mb-1.5 block">Target Date</label>
              <input 
                type="date" 
                className="w-full bg-background border border-border-ui rounded-md px-4 py-2.5 text-sm outline-none focus:border-primary"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-text-muted uppercase mb-1.5 block">Health Note</label>
              <textarea 
                className="w-full bg-background border border-border-ui rounded-md px-4 py-2.5 text-sm outline-none focus:border-primary min-h-[120px]"
                placeholder="How are you feeling today? Any symptoms to record?"
                value={newNote}
                onChange={e => setNewNote(e.target.value)}
              />
            </div>
            <Button variant="primary" className="w-full py-3" onClick={handleAddEntry} disabled={!newNote.trim()}>
              Save Entry
            </Button>
          </div>
        </Card>

        {/* List of entries */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence mode="popLayout">
            {entries.length > 0 ? (
              entries.map((entry) => (
                <motion.div
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <Card className="p-6 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-primary-light rounded-lg text-primary">
                        <CalendarIcon size={24} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-text-heading">{formatIST(entry.date, 'MMMM d, yyyy')}</span>
                          <span className="text-[10px] font-bold text-text-muted px-2 py-0.5 bg-sidebar rounded-pill uppercase">
                            Entry
                          </span>
                        </div>
                        <p className="text-text-body text-sm leading-relaxed whitespace-pre-wrap">{entry.note}</p>
                        <div className="mt-3 flex items-center gap-2 text-[10px] text-text-muted font-bold">
                          <Clock size={12} /> Recorded at {formatIST(entry.createdAt, 'hh:mm a')} IST
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDelete(entry.id)}
                      className="text-text-muted hover:text-coral transition-colors p-2"
                    >
                      <Trash2 size={18} />
                    </button>
                  </Card>
                </motion.div>
              ))
            ) : (
              <div className="py-20 text-center bg-white border-2 border-dashed border-border-ui rounded-lg">
                <CalendarIcon size={48} className="mx-auto text-text-muted opacity-20 mb-4" />
                <p className="text-text-muted font-medium">Your health calendar is empty.</p>
                <p className="text-[12px] text-text-muted mt-1">Start by adding your first note on the left.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default PatientCalendar;
