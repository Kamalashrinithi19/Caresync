import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PatientSidebar from './PatientSidebar';
import PatientTopBar from './PatientTopBar';

const PatientLayout: React.FC = () => {
  const location = useLocation();

  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans">
      <PatientSidebar />
      
      <main className="flex-1 flex flex-col min-w-0">
        <PatientTopBar />
        
        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="max-w-7xl mx-auto"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default PatientLayout;
