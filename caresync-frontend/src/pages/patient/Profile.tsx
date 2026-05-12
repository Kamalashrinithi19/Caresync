import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  User, Heart, Droplets, Shield, Edit3, Save, 
  Copy, CheckCircle2, AlertCircle, MapPin
} from 'lucide-react';
import { format, differenceInYears, parseISO } from 'date-fns';
import { formatIST } from '../../utils/dateUtils';
import api from '../../services/ApiService';
import { useAuthStore } from '../../store/useAuthStore';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import Skeleton from '../../components/ui/Skeleton';
import Avatar from '../../components/ui/Avatar';

const profileSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  dateOfBirth: z.string().refine((val) => isBefore(parseISO(val), new Date()), {
    message: "Date of birth must be in the past",
  }),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']),
  phone: z.string().regex(/^\+?\d{10,15}$/, "Invalid phone number"),
  city: z.string().min(2, "City must be at least 2 characters"),
  isBloodDonor: z.boolean(),
  isOrganDonor: z.boolean(),
  emergencyName: z.string().min(1, "Emergency contact name is required"),
  emergencyRelationship: z.string().min(1, "Relationship is required"),
  emergencyPhone: z.string().regex(/^\+?\d{10,15}$/, "Invalid phone number"),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const isBefore = (date: Date, reference: Date) => date.getTime() < reference.getTime();

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const { user: authUser } = useAuthStore();

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  });

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await api.get('/patients/me/profile');
      setProfile(response.data);
      reset(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
      showToast('Failed to load profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const onSubmit = async (values: ProfileFormValues) => {
    setSaving(true);
    try {
      await api.put('/patients/me/profile', values);
      setProfile({ ...profile, ...values });
      setIsEditing(false);
      showToast('Profile updated successfully! ✨', 'success');
    } catch (error) {
      console.error('Error updating profile:', error);
      showToast('Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyId = () => {
    if (profile?.careId) {
      navigator.clipboard.writeText(profile.careId);
      showToast('Care ID copied to clipboard!', 'success');
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Skeleton className="h-[500px] rounded-lg" />
        <Skeleton className="lg:col-span-2 h-[800px] rounded-lg" />
      </div>
    );
  }

  const age = profile?.dateOfBirth ? differenceInYears(new Date(), parseISO(profile.dateOfBirth)) : 'N/A';

  return (
    <div className="relative">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-20 right-8 z-50 flex items-center gap-2 px-6 py-3 rounded-pill shadow-lg animate-in fade-in slide-in-from-right-4 duration-300
          ${toast.type === 'success' ? 'bg-green text-white' : 'bg-coral text-white'}`}>
          {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          <span className="font-semibold text-sm">{toast.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left: Identity Card */}
        <div className="space-y-6">
          <Card className="flex flex-col items-center text-center p-8">
            <Avatar 
              name={profile?.fullName} 
              age={age as number} 
              gender={profile?.gender?.toLowerCase()} 
              role="patient" 
              riskLevel={profile?.riskLevel} 
              size={96} 
            />
            <h2 className="mt-6 font-display font-bold text-2xl text-text-heading">{profile?.fullName}</h2>
            
            <button 
              onClick={handleCopyId}
              className="mt-3 flex items-center gap-2 px-4 py-1.5 bg-primary-light text-primary rounded-pill font-mono text-[13px] hover:bg-hover transition-colors group"
            >
              <span>{profile?.careId || 'CS-PAT-XXXX'}</span>
              <Copy size={14} className="opacity-50 group-hover:opacity-100 transition-opacity" />
            </button>

            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <span className="px-3 py-1 bg-teal/10 text-teal-700 text-[11px] font-bold rounded-pill uppercase tracking-wider">
                {profile?.bloodGroup} Group
              </span>
              <Badge level={profile?.riskLevel || 'LOW'} />
            </div>

            <div className="mt-8 w-full space-y-4 pt-6 border-t border-border-ui/50">
              <div className="flex justify-between items-center text-sm">
                <span className="text-text-muted font-medium">Age</span>
                <span className="text-text-heading font-bold">{age} years</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-text-muted font-medium">Joined</span>
                <span className="text-text-heading font-bold">
                  {profile?.createdAt ? formatIST(profile.createdAt, 'MMM yyyy') : 'May 2026'}
                </span>
              </div>
            </div>
          </Card>
          
          <Card className="bg-primary/5 border-primary/20">
            <div className="flex items-center gap-3 text-primary">
              <Shield size={20} />
              <p className="text-sm font-semibold">Verified Patient Record</p>
            </div>
            <p className="mt-2 text-[12px] text-text-body leading-relaxed">
              Your profile is synced with the CareSync national healthcare registry for seamless hospital transfers and emergency care.
            </p>
          </Card>
        </div>

        {/* Right: Editable Form Card */}
        <Card className="lg:col-span-2 p-0 overflow-hidden">
          <div className="p-6 border-b border-border-ui flex items-center justify-between bg-white sticky top-0 z-10">
            <h3 className="font-display font-bold text-xl text-text-heading">Personal Details</h3>
            {!isEditing ? (
              <Button 
                variant="secondary" 
                icon={Edit3} 
                className="text-xs px-4 py-2"
                onClick={() => setIsEditing(true)}
              >
                Edit Profile
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button 
                  variant="secondary" 
                  className="text-xs px-4 py-2"
                  onClick={() => {
                    setIsEditing(false);
                    reset(profile);
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  variant="primary" 
                  icon={Save} 
                  className="text-xs px-4 py-2"
                  onClick={handleSubmit(onSubmit)}
                  isLoading={saving}
                >
                  Save Changes
                </Button>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-10">
            {/* SECTION 1: Basic Info */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-primary">
                <User size={18} />
                <h4 className="uppercase text-[11px] font-bold tracking-wider">Section 1: Basic Information</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {isEditing ? (
                  <>
                    <Input label="Full Name" {...register('fullName')} error={errors.fullName?.message} />
                    <Input label="Date of Birth" type="date" {...register('dateOfBirth')} error={errors.dateOfBirth?.message} />
                    
                    <div className="space-y-1.5">
                      <label className="input-label">Gender</label>
                      <div className="flex gap-2">
                        {['MALE', 'FEMALE', 'OTHER'].map((g) => (
                          <button
                            key={g}
                            type="button"
                            onClick={() => setValue('gender', g as any)}
                            className={`flex-1 py-2.5 rounded-md text-[13px] font-semibold transition-all border
                              ${watch('gender') === g 
                                ? 'bg-primary text-white border-primary shadow-sm' 
                                : 'bg-background text-text-muted border-border-ui hover:border-primary/50'}`}
                          >
                            {g}
                          </button>
                        ))}
                      </div>
                      {errors.gender && <p className="text-[12px] text-coral font-medium">{errors.gender.message}</p>}
                    </div>

                    <div className="space-y-1.5">
                      <label className="input-label">Blood Group</label>
                      <select 
                        {...register('bloodGroup')} 
                        className="w-full bg-background border-[1.5px] border-border-ui rounded-md py-2.5 px-4 outline-none focus:border-primary"
                      >
                        {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                          <option key={bg} value={bg}>{bg}</option>
                        ))}
                      </select>
                      {errors.bloodGroup && <p className="text-[12px] text-coral font-medium">{errors.bloodGroup.message}</p>}
                    </div>

                    <Input label="Phone Number" {...register('phone')} error={errors.phone?.message} />
                    <Input label="Email Address" value={authUser?.email || ''} readOnly className="bg-hover opacity-70" />
                  </>
                ) : (
                  <>
                    <DetailItem label="Full Name" value={profile?.fullName} />
                    <DetailItem label="Date of Birth" value={profile?.dateOfBirth ? formatIST(profile.dateOfBirth, 'MMMM d, yyyy') : 'N/A'} />
                    <DetailItem label="Gender" value={profile?.gender} />
                    <DetailItem label="Blood Group" value={profile?.bloodGroup} />
                    <DetailItem label="Phone Number" value={profile?.phone} />
                    <DetailItem label="Email Address" value={authUser?.email} />
                  </>
                )}
              </div>
            </div>

            {/* SECTION 2: Location */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-primary">
                <MapPin size={18} />
                <h4 className="uppercase text-[11px] font-bold tracking-wider">Section 2: Location</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {isEditing ? (
                  <Input label="City" {...register('city')} error={errors.city?.message} />
                ) : (
                  <DetailItem label="City" value={profile?.city} />
                )}
              </div>
            </div>

            {/* SECTION 3: Donor Status */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-primary">
                <Heart size={18} />
                <h4 className="uppercase text-[11px] font-bold tracking-wider">Section 3: Organ & Blood Donation</h4>
              </div>
              <p className="text-text-muted text-[13px]">Help save lives 💙</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <span className="input-label">Blood Donor Status</span>
                  {isEditing ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setValue('isBloodDonor', true)}
                        className={`flex-1 py-2 rounded-md text-xs font-bold border transition-all
                          ${watch('isBloodDonor') ? 'bg-green text-white border-green' : 'bg-background text-text-muted border-border-ui'}`}
                      >
                        YES
                      </button>
                      <button
                        type="button"
                        onClick={() => setValue('isBloodDonor', false)}
                        className={`flex-1 py-2 rounded-md text-xs font-bold border transition-all
                          ${!watch('isBloodDonor') ? 'bg-text-muted text-white border-text-muted' : 'bg-background text-text-muted border-border-ui'}`}
                      >
                        NO
                      </button>
                    </div>
                  ) : (
                    profile?.isBloodDonor ? (
                      <span className="inline-flex items-center gap-2 px-3 py-1 bg-green/10 text-green-dark rounded-pill text-[12px] font-bold">
                        <Droplets size={14} /> 🩸 Blood Donor
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-hover text-text-muted rounded-pill text-[12px] font-bold">Not registered</span>
                    )
                  )}
                </div>

                <div className="space-y-3">
                  <span className="input-label">Organ Donor Status</span>
                  {isEditing ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setValue('isOrganDonor', true)}
                        className={`flex-1 py-2 rounded-md text-xs font-bold border transition-all
                          ${watch('isOrganDonor') ? 'bg-teal text-white border-teal' : 'bg-background text-text-muted border-border-ui'}`}
                      >
                        YES
                      </button>
                      <button
                        type="button"
                        onClick={() => setValue('isOrganDonor', false)}
                        className={`flex-1 py-2 rounded-md text-xs font-bold border transition-all
                          ${!watch('isOrganDonor') ? 'bg-text-muted text-white border-text-muted' : 'bg-background text-text-muted border-border-ui'}`}
                      >
                        NO
                      </button>
                    </div>
                  ) : (
                    profile?.isOrganDonor ? (
                      <span className="inline-flex items-center gap-2 px-3 py-1 bg-teal/10 text-teal-700 rounded-pill text-[12px] font-bold">
                        <Heart size={14} /> ❤️ Organ Donor
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-hover text-text-muted rounded-pill text-[12px] font-bold">Not registered</span>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* SECTION 4: Emergency Contact */}
            <div className="space-y-6 pt-6 border-t border-border-ui/50">
              <div className="flex items-center gap-2 text-coral">
                <AlertCircle size={18} />
                <h4 className="uppercase text-[11px] font-bold tracking-wider">Section 4: Emergency Contact</h4>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {isEditing ? (
                  <>
                    <Input label="Contact Name" {...register('emergencyName')} error={errors.emergencyName?.message} />
                    <Input label="Relationship" {...register('emergencyRelationship')} error={errors.emergencyRelationship?.message} />
                    <Input label="Emergency Phone" {...register('emergencyPhone')} error={errors.emergencyPhone?.message} />
                  </>
                ) : (
                  <>
                    <DetailItem label="Contact Name" value={profile?.emergencyName} />
                    <DetailItem label="Relationship" value={profile?.emergencyRelationship} />
                    <DetailItem label="Emergency Phone" value={profile?.emergencyPhone} />
                  </>
                )}
              </div>
            </div>

            {isEditing && (
              <Button 
                variant="primary" 
                type="submit" 
                className="w-full py-4 text-sm" 
                isLoading={saving}
              >
                Save Changes
              </Button>
            )}
          </form>
        </Card>
      </div>
    </div>
  );
};

const DetailItem: React.FC<{ label: string; value?: string }> = ({ label, value }) => (
  <div className="space-y-1">
    <span className="input-label">{label}</span>
    <p className="text-[15px] font-bold text-text-heading">{value || 'Not provided'}</p>
  </div>
);

export default Profile;
