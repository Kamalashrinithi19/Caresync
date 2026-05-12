import React, { useEffect, useState, useRef } from 'react';
import { 
  FileText, Image as ImageIcon,
  Plus, Pin, Download, 
  Eye, Trash2, X, Upload,
  AlertCircle, PinOff
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import api, { API_BASE_URL } from '../../services/ApiService';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';

interface Report {
  id: string;
  fileName: string;
  fileType: 'PDF' | 'JPG' | 'PNG';
  fileUrl: string;
  specialty: string;
  uploadedAt: string;
  uploadedBy: string;
  isPinned: boolean;
  notes?: string;
}

const toAbsoluteFileUrl = (fileUrl: string) => (
  fileUrl?.startsWith('http') ? fileUrl : `${API_BASE_URL.replace(/\/api$/, '')}${fileUrl}`
);

const specialties = ['All', 'Cardiology', 'Neurology', 'Radiology', 'Lab Results', 'Other'];

const Reports: React.FC = () => {
  const [reports, setReports] = useState<Report[]>([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [previewReport, setPreviewReport] = useState<Report | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await api.get('/patients/me/reports');
      setReports(response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleTogglePin = async (id: string) => {
    try {
      await api.put(`/reports/${id}/pin`);
      setReports(reports.map(r => r.id === id ? { ...r, isPinned: !r.isPinned } : r));
      showToast('Report pin status updated', 'success');
    } catch (error) {
      showToast('Failed to update pin status', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return;
    try {
      await api.delete(`/reports/${id}`);
      setReports(reports.filter(r => r.id !== id));
      showToast('Report deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete report', 'error');
    }
  };

  const filteredReports = reports.filter(r => filter === 'All' || r.specialty === filter);
  const pinnedReports = reports.filter(r => r.isPinned);

  if (loading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-48" />
        <div className="flex gap-2">
          {specialties.map(s => <Skeleton key={s} className="h-10 w-24 rounded-pill" />)}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-48 rounded-lg" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 relative">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className={`fixed top-20 right-8 z-[100] flex items-center gap-2 px-6 py-3 rounded-pill shadow-lg
              ${toast.type === 'success' ? 'bg-green text-white' : 'bg-coral text-white'}`}
          >
            <AlertCircle size={18} />
            <span className="font-semibold text-sm">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="font-display font-bold text-[32px] text-text-heading">My Medical Reports</h2>
          <p className="text-text-muted">All your lab results, scans, and clinical documents in one place.</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setIsUploadModalOpen(true)}>
          Upload Report
        </Button>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-2 px-2 scrollbar-hide">
        {specialties.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-6 py-2 rounded-pill text-sm font-bold transition-all whitespace-nowrap
              ${filter === s ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-white border border-border-ui text-text-muted hover:border-primary/50'}`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Pinned Section */}
      {pinnedReports.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-text-heading uppercase tracking-widest flex items-center gap-2">
            <Pin size={16} className="text-primary" /> Pinned Reports
          </h3>
          <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
            {pinnedReports.map((report) => (
              <ReportCard 
                key={report.id} 
                report={report} 
                onPin={() => handleTogglePin(report.id)}
                onDelete={() => handleDelete(report.id)}
                onPreview={() => setPreviewReport(report)}
                className="min-w-[320px]"
              />
            ))}
          </div>
        </div>
      )}

      {/* All Reports Grid */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-text-heading uppercase tracking-widest">
          All Reports {filter !== 'All' && `— ${filter}`}
        </h3>
        {filteredReports.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.map((report) => (
              <ReportCard 
                key={report.id} 
                report={report} 
                onPin={() => handleTogglePin(report.id)}
                onDelete={() => handleDelete(report.id)}
                onPreview={() => setPreviewReport(report)}
              />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center bg-white rounded-lg border border-dashed border-border-ui">
            <FileText size={48} className="mx-auto text-text-muted opacity-20 mb-4" />
            <p className="text-text-muted font-medium">No reports found in this category.</p>
          </div>
        )}
      </div>

      {/* Modals */}
      <UploadModal 
        isOpen={isUploadModalOpen} 
        onClose={() => setIsUploadModalOpen(false)} 
        onSuccess={() => { fetchReports(); showToast('Report uploaded successfully! 📄', 'success'); }} 
      />
      
      <PreviewModal 
        report={previewReport} 
        onClose={() => setPreviewReport(null)} 
      />
    </div>
  );
};

// --- Report Card Component ---
const ReportCard: React.FC<{ 
  report: Report; 
  onPin: () => void; 
  onDelete: () => void; 
  onPreview: () => void;
  className?: string;
}> = ({ report, onPin, onDelete, onPreview, className = '' }) => {
  const Icon = report.fileType === 'PDF' ? FileText : ImageIcon;
  const iconColor = report.fileType === 'PDF' ? 'text-coral' : report.fileType === 'JPG' ? 'text-primary' : 'text-teal';

  return (
    <Card className={`relative group h-full flex flex-col ${className}`}>
      {report.isPinned && (
        <div className="absolute top-4 right-4 text-amber shadow-sm">
          <Pin size={18} fill="currentColor" />
        </div>
      )}

      <div className="flex-1 flex flex-col items-center pt-4">
        <div className={`p-6 bg-sidebar rounded-lg ${iconColor} mb-4 group-hover:scale-110 transition-transform duration-300`}>
          <Icon size={48} strokeWidth={1.5} />
        </div>
        
        <h4 className="font-bold text-text-heading text-center line-clamp-1 px-4" title={report.fileName}>
          {report.fileName}
        </h4>
        
        <div className="mt-3 flex flex-col items-center gap-2">
          <span className="px-3 py-0.5 bg-primary-light text-primary text-[10px] font-bold rounded-pill uppercase tracking-wider">
            {report.specialty}
          </span>
          <div className="text-[11px] text-text-muted font-medium">
            {format(parseISO(report.uploadedAt), 'MMM d, yyyy')} • By {report.uploadedBy}
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-border-ui/50 grid grid-cols-4 gap-2">
        <button onClick={onPreview} className="flex flex-col items-center gap-1 text-[10px] font-bold text-text-muted hover:text-primary transition-colors">
          <Eye size={16} /> <span>Preview</span>
        </button>
        <button onClick={onPin} className={`flex flex-col items-center gap-1 text-[10px] font-bold ${report.isPinned ? 'text-amber' : 'text-text-muted hover:text-amber'} transition-colors`}>
          {report.isPinned ? <PinOff size={16} /> : <Pin size={16} />} <span>{report.isPinned ? 'Unpin' : 'Pin'}</span>
        </button>
        <a href={toAbsoluteFileUrl(report.fileUrl)} download className="flex flex-col items-center gap-1 text-[10px] font-bold text-text-muted hover:text-green transition-colors text-center">
          <Download size={16} /> <span>Save</span>
        </a>
        <button onClick={onDelete} className="flex flex-col items-center gap-1 text-[10px] font-bold text-text-muted hover:text-coral transition-colors">
          <Trash2 size={16} /> <span>Delete</span>
        </button>
      </div>
    </Card>
  );
};

// --- Upload Modal Component ---
const UploadModal: React.FC<{ isOpen: boolean; onClose: () => void; onSuccess: () => void }> = ({ isOpen, onClose, onSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('Cardiology');
  const [notes, setNotes] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setName(selected.name.split('.')[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setProgress(10);
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', name);
    formData.append('specialty', specialty);
    formData.append('notes', notes);

    try {
      // Simulating progress since standard axios needs config for onUploadProgress
      const interval = setInterval(() => setProgress(p => p < 90 ? p + 10 : p), 200);
      await api.post('/reports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => {
        onSuccess();
        onClose();
        reset();
      }, 500);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setName('');
    setSpecialty('Cardiology');
    setNotes('');
    setProgress(0);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-text-heading/40 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-lg w-full max-w-xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-border-ui flex items-center justify-between bg-sidebar">
          <h3 className="font-display font-bold text-xl text-text-heading">Upload New Report</h3>
          <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors text-text-muted"><X size={20} /></button>
        </div>

        <div className="p-8 space-y-6">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-all
              ${file ? 'border-green bg-green/5' : 'border-border-ui hover:border-primary hover:bg-hover'}`}
          >
            <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileSelect} accept=".pdf,.jpg,.jpeg,.png" />
            <div className="flex flex-col items-center">
              <div className={`p-4 rounded-full mb-4 ${file ? 'bg-green/20 text-green' : 'bg-sidebar text-primary'}`}>
                <Upload size={32} />
              </div>
              <p className="font-bold text-text-heading">{file ? file.name : 'Drop your file here or click to browse'}</p>
              <p className="text-[11px] text-text-muted mt-1 uppercase tracking-widest font-bold">PDF, JPG, PNG (Max 10MB)</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="input-label">Report Name</label>
              <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-background border-[1.5px] border-border-ui rounded-md py-2.5 px-4 outline-none focus:border-primary" />
            </div>
            <div className="space-y-1.5">
              <label className="input-label">Specialty</label>
              <select value={specialty} onChange={e => setSpecialty(e.target.value)} className="w-full bg-background border-[1.5px] border-border-ui rounded-md py-2.5 px-4 outline-none focus:border-primary">
                {specialties.slice(1).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="input-label">Notes (Optional)</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} className="w-full bg-background border-[1.5px] border-border-ui rounded-md py-2.5 px-4 outline-none focus:border-primary h-24" />
          </div>

          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-bold text-text-muted">
                <span>Uploading...</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 w-full bg-sidebar rounded-pill overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className="h-full bg-primary" />
              </div>
            </div>
          )}

          <Button variant="primary" className="w-full py-4" onClick={handleUpload} disabled={!file || uploading} isLoading={uploading}>
            Upload Report
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

// --- Preview Modal Component ---
const PreviewModal: React.FC<{ report: Report | null; onClose: () => void }> = ({ report, onClose }) => {
  if (!report) return null;

  return (
    <div className="fixed inset-0 bg-text-heading/90 backdrop-blur-md z-[120] flex flex-col">
      <div className="p-4 flex items-center justify-between text-white border-b border-white/10">
        <div className="flex items-center gap-3">
          <FileText size={20} className="text-primary-light" />
          <span className="font-bold">{report.fileName}</span>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={24} /></button>
      </div>
      <div className="flex-1 flex items-center justify-center p-8 overflow-hidden">
        {report.fileType === 'PDF' ? (
          <iframe src={toAbsoluteFileUrl(report.fileUrl)} className="w-full h-full max-w-5xl bg-white rounded-lg" title="Report Preview" />
        ) : (
          <img src={toAbsoluteFileUrl(report.fileUrl)} alt="Report Preview" className="max-w-full max-h-full object-contain shadow-2xl rounded-lg" />
        )}
      </div>
    </div>
  );
};

export default Reports;
