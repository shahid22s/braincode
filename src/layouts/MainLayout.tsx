import { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { BookOpen, FileText, Upload, Brain, CheckSquare, LayoutDashboard, Menu, X, LogOut, Folder } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MainLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'My Library', path: '/library', icon: <Folder size={20} /> },
    { name: 'Material Upload', path: '/material', icon: <Upload size={20} /> },
    { name: 'Smart Notes', path: '/notes', icon: <FileText size={20} /> },
    { name: 'Question Gen', path: '/questions', icon: <BookOpen size={20} /> },
    { name: 'AI Tutor', path: '/tutor', icon: <Brain size={20} /> },
    { name: 'Todo Manager', path: '/todos', icon: <CheckSquare size={20} /> },
  ];

  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="app-container">
      {/* Mobile Header Menu Button */}
      <div className="mobile-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <img src="/logo.png" alt="Braincode" style={{ width: 28, height: 28 }} />
          <h2 className="text-gradient" style={{ fontSize: '1.25rem', margin: 0 }}>Braincode</h2>
        </div>
        <button onClick={() => setIsSidebarOpen(true)} className="mobile-menu-btn">
          <Menu size={24} />
        </button>
      </div>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={closeSidebar}></div>
      )}

      {/* Sidebar */}
      <aside className={`sidebar glass-panel ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <img src="/logo.png" alt="Braincode Logo" style={{ width: 36, height: 36, objectFit: 'contain' }} />
            <div>
              <h2 className="text-gradient" style={{ fontSize: '1.5rem', margin: 0 }}>Braincode</h2>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>Study Automation</p>
            </div>
          </div>
          <button className="mobile-close-btn" onClick={closeSidebar}>
            <X size={24} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeSidebar}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'active' : ''}`
              }
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.875rem 1rem',
                borderRadius: '8px',
                color: isActive ? 'white' : 'var(--text-secondary)',
                background: isActive ? 'var(--accent-gradient)' : 'transparent',
                fontWeight: isActive ? 600 : 400,
                transition: 'all 0.2s',
              })}
            >
              {item.icon}
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
          <button onClick={logout} className="nav-item" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', width: '100%', color: '#ef4444', transition: 'all 0.2s', borderRadius: '8px' }}>
            <LogOut size={20} />
            <span style={{ fontWeight: 500 }}>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <div className="page-container">
          <Outlet />
        </div>

        {/* Global Footer */}
        <footer className="global-footer">
          Powered By Shahid Chandio
        </footer>
      </main>
    </div>
  );
};

export default MainLayout;
