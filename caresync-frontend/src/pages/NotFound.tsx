import React from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse } from 'lucide-react';

const NotFound: React.FC = () => (
  <div className="min-h-screen bg-background flex items-center justify-center p-6">
    <div className="max-w-md w-full bg-white border border-border-ui rounded-lg p-8 text-center shadow-sm">
      <div className="mx-auto w-14 h-14 rounded-full bg-primary-light flex items-center justify-center text-primary mb-5">
        <HeartPulse size={28} />
      </div>
      <h1 className="font-display text-3xl font-bold text-text-heading">Page not found</h1>
      <p className="mt-3 text-text-muted font-medium">
        This CareSync page does not exist or you do not have access to it.
      </p>
      <Link to="/dashboard" className="btn-primary-vibrant inline-flex mt-6">
        Back to Dashboard
      </Link>
    </div>
  </div>
);

export default NotFound;
