import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Briefcase, 
  Users, 
  Settings, 
  LogOut,
  Bell,
  Search,
  Menu,
  X
} from 'lucide-react';

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { name: 'Funds', icon: Briefcase, path: '/admin/funds' },
    { name: 'Users', icon: Users, path: '/admin/users' },
    { name: 'Settings', icon: Settings, path: '/admin/settings' },
  ];

  const handleLogout = () => {
    // TODO: Clear auth tokens or user state here
    navigate('/admin/login');
  };

  return (
    <div className="flex h-screen w-full bg-custom-background overflow-hidden relative font-['Inter'] text-custom-primary">
      
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {!sidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(true)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ 
          width: sidebarOpen ? '280px' : '0px',
          opacity: sidebarOpen ? 1 : 0,
        }}
        className={`fixed lg:relative z-50 h-full flex-shrink-0 glass border-r border-[#1A3668]/10 dark:border-white/10 ${sidebarOpen ? 'block' : 'hidden lg:block'}`}
        style={{
            overflow: 'hidden'
        }}
      >
        <div className="flex flex-col h-full w-[280px]">
          {/* Logo Area */}
          <div className="p-6 flex items-center justify-between">
            <h1 className="text-2xl font-bold text-brand-blue font-['Outfit']">
              Alphavest<span className="text-xs ml-1 dark:text-gray-300 text-gray-500 font-medium">Admin</span>
            </h1>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-custom-primary transition-colors">
              <X size={24} />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300
                  ${isActive 
                    ? 'bg-[#00AEEF]/10 text-[#00AEEF] border border-[#00AEEF]/20 shadow-[0_0_15px_rgba(0,174,239,0.1)]' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-gray-100'}
                `}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.name}</span>
              </NavLink>
            ))}
          </nav>

          {/* Bottom Actions */}
          <div className="p-4 border-t border-[#1A3668]/10 dark:border-white/10">
            <button 
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-500/10 transition-colors"
            >
              <LogOut size={20} />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Container */}
      <div className="flex-1 flex flex-col h-full overflow-hidden w-full transition-all">
        
        {/* Top Header */}
        <header className="h-[76px] glass-nav flex-shrink-0 flex items-center justify-between px-6 z-30">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <Menu size={24} />
            </button>
            <div className="hidden md:flex items-center gap-2 bg-gray-100 dark:bg-white/5 px-4 py-2.5 rounded-full border border-transparent focus-within:border-[#00AEEF]/50 focus-within:ring-1 focus-within:ring-[#00AEEF]/50 transition-all">
              <Search size={18} className="text-gray-400" />
              <input 
                type="text" 
                placeholder="Search..." 
                className="bg-transparent border-none outline-none text-sm text-custom-primary w-64 placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-5">
            <button className="relative p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 transition-colors text-gray-500 dark:text-gray-400">
              <Bell size={20} />
              <span className="absolute top-1 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="flex items-center gap-3 pl-5 border-l border-gray-200 dark:border-white/10 cursor-pointer hover:opacity-80 transition-opacity">
              <div className="hidden md:block text-right">
                <p className="text-sm font-semibold text-custom-primary">Admin User</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Superadmin</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#1A3668] to-[#00AEEF] flex items-center justify-center text-white font-bold shadow-md">
                AU
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50/50 dark:bg-transparent p-6 relative">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="h-full max-w-7xl mx-auto"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;