import React from 'react';
import Card from '../../components/ui/Card';

const PagePlaceholder: React.FC<{ title: string }> = ({ title }) => (
  <div className="space-y-6">
    <div className="flex flex-col gap-1">
      <h2 className="font-display font-bold text-[32px] text-text-heading">{title}</h2>
      <p className="text-text-muted">Explore your {title.toLowerCase()} and health insights.</p>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <Card key={i} delay={i * 0.1}>
          <div className="h-32 flex items-center justify-center border-2 border-dashed border-border-ui rounded-md text-text-muted">
            {title} Module {i}
          </div>
        </Card>
      ))}
    </div>
  </div>
);

export const Overview = () => <PagePlaceholder title="Overview" />;
export const Profile = () => <PagePlaceholder title="My Profile" />;
export const Vitals = () => <PagePlaceholder title="Vitals" />;
export const Medications = () => <PagePlaceholder title="Medications" />;
export const Reports = () => <PagePlaceholder title="Reports" />;
export const RiskAnalysis = () => <PagePlaceholder title="Risk Analysis" />;
export const Doctors = () => <PagePlaceholder title="My Doctors" />;
