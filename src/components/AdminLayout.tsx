import React from 'react';
import { useAuth } from '../contexs/auth.contex';

interface AdminLayoutProps {
  children: React.ReactNode;
  activeTab: 'reports' | 'banned';
  setActiveTab: (tab: 'reports' | 'banned') => void;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50/40 to-white text-gray-800 font-sans antialiased">
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-blue-100/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-blue-600 text-white font-semibold text-sm shadow-md shadow-blue-600/25">
              Ad
            </div>
            <span className="text-lg font-medium tracking-tight text-gray-900">
              Admin<span className="text-blue-600">Dashboard</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 text-xs font-semibold">
              {user?.name?.substring(0, 2).toUpperCase() || 'AD'}
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <aside className="hidden lg:flex lg:col-span-3 sticky top-24 h-[calc(100vh-10rem)] flex-col space-y-4">
            <div className="bg-white rounded-2xl border border-blue-100/80 p-6 shadow-sm flex flex-col flex-1 min-h-0">
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Management</h2>
              <div className="space-y-1 flex-1">
                <button
                  onClick={() => setActiveTab('reports')}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                    activeTab === 'reports'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-blue-50/60 hover:text-blue-600'
                  }`}
                >
                  Reported Posts
                </button>
                <button
                  onClick={() => setActiveTab('banned')}
                  className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                    activeTab === 'banned'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-blue-50/60 hover:text-blue-600'
                  }`}
                >
                  Banned People
                </button>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center justify-between px-5 py-3.5 rounded-2xl text-xs font-semibold uppercase tracking-wider text-gray-400 hover:text-red-500 bg-white hover:bg-red-50/40 border border-blue-100/60 hover:border-red-100 transition-all active:scale-[0.98]"
            >
              <span>Log out session</span>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" /></svg>
            </button>
          </aside>

          <div className="lg:hidden flex gap-2 w-full mb-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab('reports')}
              className={`px-5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${activeTab === 'reports' ? 'bg-blue-600 text-white' : 'bg-white border border-blue-100 text-gray-600'}`}
            >
              Reported Posts
            </button>
            <button
              onClick={() => setActiveTab('banned')}
              className={`px-5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${activeTab === 'banned' ? 'bg-blue-600 text-white' : 'bg-white border border-blue-100 text-gray-600'}`}
            >
              Banned People
            </button>
          </div>

          <main className="col-span-1 lg:col-span-9 space-y-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;