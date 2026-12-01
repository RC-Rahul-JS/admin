import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FiHome, FiImage, FiBriefcase, FiGrid, FiFolder, 
  FiFileText, FiUsers, FiMessageSquare, FiMail, 
  FiHelpCircle, FiActivity, FiSettings, FiShield, FiX, FiDollarSign
} from 'react-icons/fi';

import { FiUserCheck } from 'react-icons/fi';

const menuItems = [
  { path: '/admin/dashboard', icon: FiHome, label: 'Dashboard' },
  { path: '/admin/sliders', icon: FiImage, label: 'Hero Sliders' },
  { path: '/admin/services', icon: FiBriefcase, label: 'Services' },
  { path: '/admin/portfolio', icon: FiGrid, label: 'Portfolio' },
  { path: '/admin/blogs', icon: FiFileText, label: 'Blogs' },
  { path: '/admin/team', icon: FiUsers, label: 'Team' },
  { path: '/admin/testimonials', icon: FiMessageSquare, label: 'Testimonials' },
  { path: '/admin/careers', icon: FiUserCheck, label: 'Careers' },
  { path: '/admin/applications', icon: FiFolder, label: 'Applications' },
  { path: '/admin/quotes', icon: FiDollarSign, label: 'Quotes' },
  { path: '/admin/contacts', icon: FiMail, label: 'Contacts' },
  { path: '/admin/faq', icon: FiHelpCircle, label: 'FAQ' },
  { path: '/admin/site-progress', icon: FiActivity, label: 'Site Progress' },
  { path: '/admin/settings', icon: FiSettings, label: 'Settings' },
];

export default function Sidebar({ onClose }) {
  const { admin } = useAuth();

  return (
    <div className="h-full flex flex-col text-white">
      {/* Logo Area */}
      <div className="h-16 flex items-center justify-between px-6 bg-dark">
        <div className="flex items-center gap-2.5">
          <img src="/favicon.png" alt="Logo" className="w-8 h-8 rounded-lg object-contain bg-white/5 p-0.5" />
          <span className="text-lg font-bold text-gold">JabaliCircle CMS</span>
        </div>
        <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-white">
          <FiX size={24} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-3">
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    isActive 
                      ? 'bg-gold text-white font-medium' 
                      : 'text-gray-300 hover:bg-secondary hover:text-white'
                  }`
                }
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}

          {admin?.role === 'superadmin' && (
            <li className="pt-4 mt-4 border-t border-gray-700">
              <NavLink
                to="/admin/users"
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    isActive 
                      ? 'bg-gold text-white font-medium' 
                      : 'text-gray-300 hover:bg-secondary hover:text-white'
                  }`
                }
              >
                <FiShield size={20} />
                <span>Admin Users</span>
              </NavLink>
            </li>
          )}
        </ul>
      </nav>

      {/* User Area */}
      <div className="p-4 bg-dark">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-gold font-bold">
            {admin?.name?.charAt(0) || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{admin?.name}</p>
            <p className="text-xs text-gray-400 capitalize">{admin?.role}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
