import React, { useState, useEffect } from 'react';
import { FolderOpen, Download, Eye, Pin, Plus, FileText, ImageIcon } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import api from '../../../services/ApiService';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Skeleton from '../../../components/ui/Skeleton';

const PatientReportsTab: React.FC<{ patientId: string }> = ({ patientId }) => {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await api.get(`/doctor/patients/${patientId}/reports`);
        setReports(res.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, [patientId]);

  if (loading) return <Skeleton className="h-[300px] w-full" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg text-text-heading">Patient Medical Vault</h3>
        <Button variant="primary" icon={Plus}>Upload Report</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.length > 0 ? (
          reports.map((r, i) => (
            <Card key={i} className="flex flex-col h-full relative group">
              {r.isPinned && <Pin size={16} className="absolute top-4 right-4 text-amber fill-amber" />}
              <div className="flex-1 flex flex-col items-center pt-4">
                <div className={`p-5 bg-sidebar rounded-lg mb-4 ${r.fileType === 'PDF' ? 'text-coral' : 'text-primary'}`}>
                  {r.fileType === 'PDF' ? <FileText size={40} /> : <ImageIcon size={40} />}
                </div>
                <h5 className="font-bold text-text-heading text-sm text-center px-4 line-clamp-1">{r.fileName}</h5>
                <p className="text-[10px] font-bold text-primary uppercase mt-1">{r.specialty}</p>
                <p className="text-[10px] text-text-muted mt-2">{format(parseISO(r.uploadedAt), 'MMM d, yyyy')}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-border-ui/50 flex justify-around">
                <button className="p-2 text-text-muted hover:text-primary transition-colors"><Eye size={18} /></button>
                <button className="p-2 text-text-muted hover:text-green transition-colors"><Download size={18} /></button>
              </div>
            </Card>
          ))
        ) : (
          <div className="col-span-full py-20 text-center bg-white border border-dashed border-border-ui rounded-lg">
            <FolderOpen size={48} className="mx-auto text-text-muted opacity-20 mb-4" />
            <p className="text-text-muted">No reports found for this patient.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientReportsTab;
