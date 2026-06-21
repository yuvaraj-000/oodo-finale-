import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from '../components/layout/Sidebar';
import FloatingActionButton from '../components/ui/FloatingActionButton';
import { Menu } from 'lucide-react';

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="text-on-surface min-h-screen" style={{ background: 'var(--color-background)', fontFamily: 'Inter, sans-serif' }}>
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onCollapseChange={setSidebarCollapsed}
      />
      <motion.div
        animate={{ marginLeft: sidebarCollapsed ? 68 : 268 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className="lg:block hidden min-h-screen flex flex-col"
      >
        <Outlet context={{ setMobileOpen }} />
      </motion.div>
      {/* Mobile: no margin shift */}
      <div className="lg:hidden min-h-screen flex flex-col" style={{ marginLeft: 0 }}>
        <button
          onClick={() => setMobileOpen(true)}
          className="fixed top-4 left-4 z-30 p-2 rounded-xl text-white shadow-lg lg:hidden"
          style={{ background: '#0f0e17' }}
        >
          <Menu size={20} />
        </button>
        <Outlet context={{ setMobileOpen }} />
      </div>
      {/* Floating Action Button — always visible */}
      <FloatingActionButton />
    </div>
  );
}
