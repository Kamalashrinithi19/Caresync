import { useEffect, useMemo, useState } from 'react';
import Card from '../../components/ui/Card';
import { Calendar, FolderOpen, Brain } from 'lucide-react';
import api from '../../services/ApiService';
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Button from '../../components/ui/Button';

export const DoctorSchedule = () => {
  const [hours, setHours] = useState({ openingTime: '09:00 AM', closingTime: '05:00 PM' });
  const [selectedDate, setSelectedDate] = useState('');
  const [note, setNote] = useState('');
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    api.get('/doctor/me').then(res => {
      if (res.data.openingTime) {
        setHours({ openingTime: res.data.openingTime, closingTime: res.data.closingTime });
      }
    });
  }, []);

  const saveAvailability = async () => {
    try {
      await api.post('/doctor/availability', hours);
      alert('Hours updated!');
    } catch (e) {
      console.error(e);
    }
  };

  const addEvent = () => {
    if (!selectedDate || !note.trim()) return;
    setEvents((prev) => [...prev, { id: crypto.randomUUID(), date: selectedDate, note }]);
    setNote('');
  };

  return (
    <div className="space-y-6">
      <Card>
        <h3 className="text-xl font-bold text-text-heading mb-4">Availability Hours</h3>
        <div className="flex gap-4 items-end">
          <div>
            <label className="text-xs font-bold text-text-muted uppercase">Opening Time</label>
            <input className="block mt-1 border border-border-ui rounded-md px-3 py-2" value={hours.openingTime} onChange={e => setHours({...hours, openingTime: e.target.value})} />
          </div>
          <div>
            <label className="text-xs font-bold text-text-muted uppercase">Closing Time</label>
            <input className="block mt-1 border border-border-ui rounded-md px-3 py-2" value={hours.closingTime} onChange={e => setHours({...hours, closingTime: e.target.value})} />
          </div>
          <Button variant="primary" onClick={saveAvailability}>Update Hours</Button>
        </div>
      </Card>

      <Card>
        <h3 className="text-xl font-bold text-text-heading mb-2">Clinical Schedule Calendar</h3>
        <p className="text-text-muted mb-4">Add or modify your schedule entries.</p>
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="text-xs font-bold text-text-muted uppercase">Date</label>
            <input className="block mt-1 border border-border-ui rounded-md px-3 py-2" type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
          </div>
          <div className="flex-1 min-w-[260px]">
            <label className="text-xs font-bold text-text-muted uppercase">Note</label>
            <textarea className="block mt-1 border border-border-ui rounded-md px-3 py-2 w-full min-h-[84px]" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add schedule note..." />
          </div>
          <Button variant="primary" onClick={addEvent}>Save Entry</Button>
        </div>
      </Card>
      
      <Card>
        <h4 className="font-bold text-text-heading mb-3">Scheduled Entries</h4>
        <div className="space-y-2">
          {events.length === 0 && <p className="text-sm text-text-muted">No schedule entries yet.</p>}
          {events.map((e) => (
            <div key={e.id} className="border border-border-ui rounded-md p-3">
              <p className="text-sm font-semibold">{e.date}</p>
              <p className="text-sm text-text-muted">{e.note}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export const DoctorReports = () => {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    api.get('/doctor/dashboard').then((r) => {
      setRows((r.data?.patients || []).map((p: any) => ({ id: p.patientId, name: p.fullName, careId: p.careId })));
    }).catch(() => setRows([]));
  }, []);
  return (
    <Card>
      <div className="flex items-center gap-2 mb-3">
        <FolderOpen size={20} className="text-primary" />
        <h3 className="text-xl font-bold text-text-heading">Patient Reports Access</h3>
      </div>
      <p className="text-text-muted mb-4">Open a patient from My Patients to view and update reports.</p>
      <div className="space-y-2">
        {rows.slice(0, 10).map((r) => (
          <div key={r.id} className="border border-border-ui rounded-md p-3 text-sm">
            <span className="font-semibold">{r.name}</span> <span className="text-text-muted">({r.careId})</span>
          </div>
        ))}
      </div>
    </Card>
  );
};

export const DoctorMLInfo = () => {
  const [patients, setPatients] = useState<any[]>([]);
  useEffect(() => {
    api.get('/doctor/dashboard').then((r) => setPatients(r.data?.patients || [])).catch(() => setPatients([]));
  }, []);
  const chartData = useMemo(
    () => patients.slice(0, 12).map((p: any) => ({ name: p.fullName?.split(' ')[0] || 'P', risk: Math.round((p.riskProbability || 0) * 100) })),
    [patients]
  );

  return (
    <Card>
      <div className="flex items-center gap-2 mb-3">
        <Brain size={20} className="text-primary" />
        <h3 className="text-xl font-bold text-text-heading">ML Model Intelligence</h3>
      </div>
      <p className="text-text-muted mb-4">Compare risk across multiple patients.</p>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="risk" stroke="#7B6FE8" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
