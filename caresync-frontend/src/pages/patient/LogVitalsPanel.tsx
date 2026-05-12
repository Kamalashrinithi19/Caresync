import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, ChevronLeft, Activity, ShieldCheck, Info, Loader2 } from 'lucide-react';
import api from '../../services/ApiService';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';

const vitalsSchema = z.object({
  trestbps: z.number().min(60).max(250),
  chol: z.number().min(100).max(600),
  fbs: z.boolean(),
  thalach: z.number().min(50).max(250),
  cp: z.number().min(0).max(3), // Chest Pain
  exang: z.number().min(0).max(1), // Exercise Angina
  oldpeak: z.number().min(0).max(10),
  slope: z.number().min(0).max(2),
  ca: z.number().min(0).max(3),
  thal: z.number().min(0).max(3),
  age: z.number(),
  sex: z.number(),
  glucose: z.number().optional(),
  height: z.number().optional(),
  weight: z.number().optional(),
});

type VitalsFormValues = z.infer<typeof vitalsSchema>;

interface LogVitalsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: any;
  isEdit?: boolean;
}

const LogVitalsPanel: React.FC<LogVitalsPanelProps> = ({ isOpen, onClose, onSuccess, initialData, isEdit }) => {
  const [step, setStep] = useState(1);
  const [riskPreview, setRiskPreview] = useState<{ probability: number; level: string } | null>(null);
  const [calculating, setCalculating] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<VitalsFormValues>({
    resolver: zodResolver(vitalsSchema),
    defaultValues: {
      trestbps: 120,
      chol: 200,
      fbs: false,
      thalach: 150,
      cp: 0,
      exang: 0,
      oldpeak: 0,
      slope: 1,
      ca: 0,
      thal: 2,
      age: 45, // Placeholder, will be overriden
      sex: 1,
      glucose: 90,
      height: 170,
      weight: 70,
    },
    mode: 'onChange',
  });

  const formData = watch();

  // Pre-fill age and sex from profile if available
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        if (isEdit && initialData) {
          Object.keys(initialData).forEach(key => {
            setValue(key as any, initialData[key]);
          });
          return;
        }
        const res = await api.get('/patients/me/profile');
        const dob = res.data.dateOfBirth;
        if (dob) {
          const age = new Date().getFullYear() - new Date(dob).getFullYear();
          setValue('age', age);
        }
        setValue('sex', res.data.gender === 'MALE' ? 1 : 0);
      } catch (e) {}
    };
    if (isOpen) fetchProfile();
  }, [isOpen, setValue, isEdit, initialData]);

  // Debounced Risk Preview
  useEffect(() => {
    if (step === 2) {
      const timer = setTimeout(async () => {
        setCalculating(true);
        try {
          const res = await api.post('/vitals', { 
            ...watch(), 
            fbs: watch('fbs') ? 1 : 0,
            isPreview: true 
          });
          setRiskPreview({ probability: res.data.riskProbability, level: res.data.riskLevel });
        } catch (e) {
          console.error('Risk preview failed');
        } finally {
          setCalculating(false);
        }
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [watch(), step]);

  const onSubmit = async (data: VitalsFormValues) => {
    try {
      const payload = { ...data, fbs: data.fbs ? 1 : 0 };
      if (isEdit && initialData?.id) {
        await api.put(`/vitals/${initialData.id}`, payload);
      } else {
        await api.post('/vitals', payload);
      }
      onSuccess();
      onClose();
      setStep(1);
    } catch (error) {
      console.error('Error submitting vitals:', error);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-text-heading/20 backdrop-blur-sm z-[100]"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-[101] flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-border-ui flex items-center justify-between bg-sidebar">
              <div>
                <h3 className="font-display font-bold text-xl text-text-heading">{isEdit ? 'Update Vitals' : 'Log New Vitals'}</h3>
                <div className="flex gap-2 mt-2">
                  {[1, 2].map(i => (
                    <div key={i} className={`h-1 w-8 rounded-pill transition-colors ${step >= i ? 'bg-primary' : 'bg-border-ui'}`} />
                  ))}
                </div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white rounded-full transition-colors text-text-muted">
                <X size={20} />
              </button>
            </div>

            {/* Form Content */}
            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {step === 1 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <div className="flex items-center gap-2 text-primary">
                    <Activity size={18} />
                    <h4 className="uppercase text-[11px] font-bold tracking-wider">Step 1: Basic Readings</h4>
                  </div>
                  <Input label="Resting Blood Pressure (mmHg)" type="number" {...register('trestbps', { valueAsNumber: true })} error={errors.trestbps?.message} />
                  <Input label="Serum Cholesterol (mg/dl)" type="number" {...register('chol', { valueAsNumber: true })} error={errors.chol?.message} />
                  <Input label="Blood Glucose (mg/dl)" type="number" {...register('glucose', { valueAsNumber: true })} error={errors.glucose?.message} />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="Height (cm)" type="number" {...register('height', { valueAsNumber: true })} error={errors.height?.message} />
                    <Input label="Weight (kg)" type="number" {...register('weight', { valueAsNumber: true })} error={errors.weight?.message} />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="input-label">Fasting Blood Sugar ({'>'} 120 mg/dl?)</label>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setValue('fbs', true)} className={`flex-1 py-2.5 rounded-md text-xs font-bold border transition-all ${watch('fbs') ? 'bg-primary text-white border-primary' : 'bg-background text-text-muted border-border-ui'}`}>YES</button>
                      <button type="button" onClick={() => setValue('fbs', false)} className={`flex-1 py-2.5 rounded-md text-xs font-bold border transition-all ${!watch('fbs') ? 'bg-text-muted text-white border-text-muted' : 'bg-background text-text-muted border-border-ui'}`}>NO</button>
                    </div>
                  </div>

                  <Input label="Max Heart Rate Achieved (bpm)" type="number" {...register('thalach', { valueAsNumber: true })} error={errors.thalach?.message} />
                </motion.div>
              )}

              {step === 2 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
                  <div className="flex items-center gap-2 text-primary">
                    <ShieldCheck size={18} />
                    <h4 className="uppercase text-[11px] font-bold tracking-wider">Step 2: Clinical Details</h4>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="input-label">Chest Pain Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Typical Angina', 'Atypical', 'Non-Anginal', 'None'].map((label, idx) => (
                        <button key={idx} type="button" onClick={() => setValue('cp', idx)} className={`py-2 rounded-md text-[10px] font-bold border transition-all ${watch('cp') === idx ? 'bg-primary text-white border-primary' : 'bg-background text-text-muted border-border-ui'}`}>{label}</button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="input-label">Exercise-Induced Angina</label>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setValue('exang', 1)} className={`flex-1 py-2.5 rounded-md text-xs font-bold border transition-all ${watch('exang') === 1 ? 'bg-coral text-white border-coral' : 'bg-background text-text-muted border-border-ui'}`}>YES</button>
                      <button type="button" onClick={() => setValue('exang', 0)} className={`flex-1 py-2.5 rounded-md text-xs font-bold border transition-all ${watch('exang') === 0 ? 'bg-green text-white border-green' : 'bg-background text-text-muted border-border-ui'}`}>NO</button>
                    </div>
                  </div>

                  <Input label="ST Depression (Oldpeak)" type="number" step="0.1" {...register('oldpeak', { valueAsNumber: true })} error={errors.oldpeak?.message} />

                  <div className="space-y-2">
                    <label className="input-label">ST Slope</label>
                    <div className="flex gap-2">
                      {['Up', 'Flat', 'Down'].map((label, idx) => (
                        <button key={idx} type="button" onClick={() => setValue('slope', idx)} className={`flex-1 py-2.5 rounded-md text-xs font-bold border transition-all ${watch('slope') === idx ? 'bg-primary text-white border-primary' : 'bg-background text-text-muted border-border-ui'}`}>{label}</button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Risk Preview Card */}
              <div className="mt-10 p-5 bg-background border border-border-ui rounded-lg border-dashed">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-bold text-text-muted uppercase tracking-widest">Real-time Risk Preview</span>
                  {calculating && <Loader2 size={14} className="animate-spin text-primary" />}
                </div>
                {riskPreview ? (
                  <div className="flex flex-col items-center text-center">
                    <span className={`font-display text-3xl font-bold ${riskPreview.level === 'CRITICAL' ? 'text-coral' : riskPreview.level === 'MODERATE' ? 'text-amber' : 'text-green'}`}>
                      {Math.round(riskPreview.probability * 100)}%
                    </span>
                    <div className="mt-2 scale-90">
                      <Badge level={riskPreview.level as any} />
                    </div>
                  </div>
                ) : (
                  <p className="text-center text-[11px] text-text-muted italic py-4">Fill clinical details to calculate risk...</p>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-border-ui flex gap-3">
              {step > 1 && (
                <Button variant="secondary" icon={ChevronLeft} onClick={() => setStep(step - 1)} className="flex-1">
                  Back
                </Button>
              )}
              {step < 2 ? (
                <Button variant="primary" onClick={() => setStep(step + 1)} className="flex-1 group">
                  Next Step <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Button>
              ) : (
                <Button variant="primary" onClick={handleSubmit(onSubmit)} className="flex-1">
                  {isEdit ? 'Update Vitals' : 'Save & Analyze'}
                </Button>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default LogVitalsPanel;
