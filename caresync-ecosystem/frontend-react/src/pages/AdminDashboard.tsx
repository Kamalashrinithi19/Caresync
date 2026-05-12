import React from 'react';
import { Shield, Server, Database, Users, Activity, Plus, FileText, Pill } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useAuthStore } from '../store/useAuthStore';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-bgBase font-sans text-gray-800 pb-20">
      <header className="bg-gray-900 text-white px-8 py-4 flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-action" />
          <span className="font-display font-bold text-xl tracking-tight">CareSync Admin</span>
        </div>
        <div className="flex items-center gap-6">
           <span className="text-sm font-medium text-gray-300">Logged in as {user?.fullName}</span>
           <Button variant="outline" size="sm" onClick={() => { logout(); navigate('/login'); }} className="border-gray-700 text-gray-300 hover:bg-gray-800">
             Logout
           </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-8 mt-8 space-y-8">
         <h1 className="font-display text-3xl font-bold text-gray-900">System Overview</h1>

         {/* System Health */}
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 flex items-center gap-4 border-l-4 border-l-action" hoverLift={false}>
               <div className="p-3 bg-green-50 rounded-lg text-action"><Server size={24} /></div>
               <div>
                  <p className="text-sm text-gray-500 font-medium">Flask ML Microservice</p>
                  <div className="flex items-center gap-2 mt-1">
                     <span className="text-xl font-bold text-gray-900">Online</span>
                     <span className="text-xs text-green-600 font-mono bg-green-50 px-2 py-0.5 rounded">42ms latency</span>
                  </div>
               </div>
            </Card>

            <Card className="p-6 flex items-center gap-4 border-l-4 border-l-primary" hoverLift={false}>
               <div className="p-3 bg-blue-50 rounded-lg text-primary"><Database size={24} /></div>
               <div>
                  <p className="text-sm text-gray-500 font-medium">PostgreSQL Database</p>
                  <div className="flex items-center gap-2 mt-1">
                     <span className="text-xl font-bold text-gray-900">Healthy</span>
                     <span className="text-xs text-gray-500 font-mono bg-gray-100 px-2 py-0.5 rounded">12 active conn</span>
                  </div>
               </div>
            </Card>

            <Card className="p-6 flex items-center gap-4 border-l-4 border-l-gray-800" hoverLift={false}>
               <div className="p-3 bg-gray-100 rounded-lg text-gray-800"><Activity size={24} /></div>
               <div>
                  <p className="text-sm text-gray-500 font-medium">Today's Activity</p>
                  <div className="flex items-center gap-4 mt-1">
                     <div className="flex flex-col"><span className="text-xl font-bold text-gray-900">1,248</span><span className="text-xs text-gray-400">Assessments</span></div>
                     <div className="w-px h-6 bg-gray-200"></div>
                     <div className="flex flex-col"><span className="text-xl font-bold text-gray-900">89</span><span className="text-xs text-gray-400">Active Users</span></div>
                  </div>
               </div>
            </Card>
         </div>

         <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* User Management */}
            <Card className="p-0 overflow-hidden flex flex-col h-[500px]">
               <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                  <div className="flex items-center gap-2"><Users className="text-gray-500" size={20} /><h2 className="font-semibold text-lg">User Management</h2></div>
                  <Button size="sm" className="h-8"><Plus size={16} className="mr-1" /> Create User</Button>
               </div>
               <div className="overflow-y-auto flex-1 p-4">
                  <table className="w-full text-left text-sm">
                     <thead>
                        <tr className="text-gray-500 border-b border-gray-100">
                           <th className="pb-3 font-medium">Name / ID</th>
                           <th className="pb-3 font-medium">Role</th>
                           <th className="pb-3 font-medium text-right">Status</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-gray-50">
                        {[{ n: 'Dr. John Doe', id: 'CS-DOC-001', r: 'DOCTOR', s: true }, { n: 'Jane Smith', id: 'CS-PAT-892', r: 'PATIENT', s: true }, { n: 'Admin Bob', id: 'CS-ADM-002', r: 'ADMIN', s: false }].map((u, i) => (
                           <tr key={i}>
                              <td className="py-3">
                                 <p className="font-semibold text-gray-900">{u.n}</p>
                                 <p className="text-xs text-gray-400 font-mono">{u.id}</p>
                              </td>
                              <td className="py-3"><Badge variant="outline">{u.r}</Badge></td>
                              <td className="py-3 text-right">
                                 <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${u.s ? 'text-green-600' : 'text-gray-400'}`}>
                                    <span className={`w-2 h-2 rounded-full ${u.s ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                                    {u.s ? 'Active' : 'Inactive'}
                                 </span>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </Card>

            <div className="space-y-8">
               {/* Medications */}
               <Card className="p-0 overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                     <div className="flex items-center gap-2"><Pill className="text-gray-500" size={20} /><h2 className="font-semibold text-lg">Medication Database</h2></div>
                     <Button size="sm" variant="outline" className="h-8"><Plus size={16} className="mr-1" /> Add</Button>
                  </div>
                  <div className="p-4 space-y-3">
                     <div className="flex justify-between items-center p-3 rounded-lg border border-gray-100">
                        <div><p className="font-semibold text-gray-900">Aspirin</p><p className="text-xs text-gray-500">Anti-platelet</p></div>
                        <Button variant="ghost" size="sm">Edit</Button>
                     </div>
                     <div className="flex justify-between items-center p-3 rounded-lg border border-gray-100">
                        <div><p className="font-semibold text-gray-900">Atorvastatin</p><p className="text-xs text-gray-500">Statin</p></div>
                        <Button variant="ghost" size="sm">Edit</Button>
                     </div>
                  </div>
               </Card>

               {/* Audit Log */}
               <Card className="p-0 overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex items-center gap-2 bg-gray-50">
                     <FileText className="text-gray-500" size={20} /><h2 className="font-semibold text-lg">System Audit Log</h2>
                  </div>
                  <div className="p-4 space-y-4 max-h-[250px] overflow-y-auto text-sm">
                     <div className="flex gap-3">
                        <div className="w-2 h-2 mt-1.5 rounded-full bg-primary shrink-0"></div>
                        <div><p className="text-gray-900"><span className="font-semibold">Dr. Chidi</span> updated vitals for patient CS-PAT-4829</p><p className="text-xs text-gray-400">2 mins ago</p></div>
                     </div>
                     <div className="flex gap-3">
                        <div className="w-2 h-2 mt-1.5 rounded-full bg-action shrink-0"></div>
                        <div><p className="text-gray-900"><span className="font-semibold">System</span> completed ML inference (Risk: MODERATE)</p><p className="text-xs text-gray-400">2 mins ago</p></div>
                     </div>
                     <div className="flex gap-3">
                        <div className="w-2 h-2 mt-1.5 rounded-full bg-gray-300 shrink-0"></div>
                        <div><p className="text-gray-900"><span className="font-semibold">Admin Bob</span> created new doctor profile CS-DOC-099</p><p className="text-xs text-gray-400">1 hr ago</p></div>
                     </div>
                  </div>
               </Card>
            </div>
         </div>
      </main>
    </div>
  );
}
