// admin/src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import { getCollectionCount } from '../firebase/firestore';
import { FiFolder, FiFileText, FiMessageSquare, FiMail, FiEye, FiTrendingUp, FiActivity, FiImage, FiUsers, FiDollarSign, FiPlus, FiEdit2, FiBarChart2, FiSliders, FiInbox } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ title, value, icon: Icon, color, link, loading }) => {
  const [textColor, bgColor] = color.split(' ');
  return (
    <Link to={link} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all duration-200 group cursor-pointer flex items-center justify-between">
      <div>
        <h3 className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-1">{title}</h3>
        <p className="text-2xl font-bold text-gray-900 font-heading tracking-tight">
          {loading ? <span className="inline-block w-8 h-6 bg-gray-200 rounded animate-pulse" /> : value}
        </p>
      </div>
      <div className={`w-10 h-10 rounded-lg ${bgColor} flex items-center justify-center border border-white/50`}>
        <Icon size={18} className={`${textColor} group-hover:scale-110 transition-transform duration-200`} />
      </div>
    </Link>
  );
};

export default function Dashboard() {
  const { admin } = useAuth();
  const [stats, setStats] = useState({
    projects: 0, blogs: 0, testimonials: 0, contacts: 0,
    unreadContacts: 0, services: 0, team: 0, gallery: 0,
    quotes: 0, pendingQuotes: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [projects, blogs, testimonials, contacts, unreadContacts, services, team, gallery, quotes, pendingQuotes] = await Promise.all([
          getCollectionCount('portfolio'),
          getCollectionCount('blogs'),
          getCollectionCount('testimonials'),
          getCollectionCount('contacts'),
          getCollectionCount('contacts', [{ field: 'read', op: '==', value: false }]),
          getCollectionCount('services'),
          getCollectionCount('team'),
          getCollectionCount('portfolio'),
          getCollectionCount('quotes'),
          getCollectionCount('quotes', [{ field: 'status', op: '==', value: 'Pending' }]),
        ]);
        setStats({ projects, blogs, testimonials, contacts, unreadContacts, services, team, gallery, quotes, pendingQuotes });
      } catch (error) {
      // Error handled silently in production
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="max-w-7xl mx-auto pb-10">
      {/* Compact Welcome Banner */}
      <div className="mb-6 bg-dark rounded-xl p-5 sm:p-6 text-white relative overflow-hidden shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-gold to-yellow-500"></div>
        <div>
          <h1 className="text-xl font-bold font-heading text-white flex items-center gap-2">
            Welcome back, <span className="text-gold">{admin?.name}</span>
          </h1>
          <p className="text-gray-400 text-xs mt-1">
            Dashboard Overview — Monitor your quotes, manage projects, and oversee your site.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-md border border-white/10">
          <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></div>
          <span className="text-[10px] font-bold text-gray-300 tracking-wider uppercase">System Online</span>
        </div>
      </div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <StatCard title="Total Projects" value={stats.projects} icon={FiFolder} color="text-blue-600 bg-blue-50" link="/admin/projects" loading={loading} />
        <StatCard title="New Quotes" value={stats.pendingQuotes} icon={FiDollarSign} color={stats.pendingQuotes > 0 ? "text-amber-600 bg-amber-50" : "text-gray-500 bg-gray-50"} link="/admin/quotes" loading={loading} />
        <StatCard title="Unread Messages" value={stats.unreadContacts} icon={FiMail} color={stats.unreadContacts > 0 ? "text-red-500 bg-red-50" : "text-gray-500 bg-gray-50"} link="/admin/contacts" loading={loading} />
        <StatCard title="Published Blogs" value={stats.blogs} icon={FiFileText} color="text-green-600 bg-green-50" link="/admin/blogs" loading={loading} />
      </div>

      {/* Secondary Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Testimonials" value={stats.testimonials} icon={FiMessageSquare} color="text-purple-600 bg-purple-50" link="/admin/testimonials" loading={loading} />
        <StatCard title="Services" value={stats.services} icon={FiActivity} color="text-orange-600 bg-orange-50" link="/admin/services" loading={loading} />
        <StatCard title="Team Members" value={stats.team} icon={FiUsers} color="text-teal-600 bg-teal-50" link="/admin/team" loading={loading} />
        <StatCard title="Gallery Images" value={stats.gallery} icon={FiImage} color="text-pink-600 bg-pink-50" link="/admin/gallery" loading={loading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Quick Actions Panel */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-50">
            <FiActivity className="text-gray-400" size={16} />
            <h2 className="text-sm font-bold text-gray-800">Quick Actions</h2>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Link to="/admin/projects" className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-transparent hover:bg-white hover:border-gray-200 hover:shadow-sm transition-all group">
              <div className="p-2 bg-white rounded-md shadow-sm text-gray-500 group-hover:text-blue-600"><FiPlus size={16} /></div>
              <span className="text-xs font-semibold text-gray-700">Add Project</span>
            </Link>
            <Link to="/admin/blogs" className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-transparent hover:bg-white hover:border-gray-200 hover:shadow-sm transition-all group">
              <div className="p-2 bg-white rounded-md shadow-sm text-gray-500 group-hover:text-green-600"><FiEdit2 size={16} /></div>
              <span className="text-xs font-semibold text-gray-700">Write Blog</span>
            </Link>
            <Link to="/admin/quotes" className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-transparent hover:bg-white hover:border-gray-200 hover:shadow-sm transition-all group relative">
              <div className="p-2 bg-white rounded-md shadow-sm text-gray-500 group-hover:text-amber-600 relative">
                {stats.pendingQuotes > 0 && <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>}
                <FiInbox size={16} />
              </div>
              <span className="text-xs font-semibold text-gray-700">View Quotes</span>
            </Link>
            <Link to="/admin/site-progress" className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-transparent hover:bg-white hover:border-gray-200 hover:shadow-sm transition-all group">
              <div className="p-2 bg-white rounded-md shadow-sm text-gray-500 group-hover:text-purple-600"><FiBarChart2 size={16} /></div>
              <span className="text-xs font-semibold text-gray-700">Update Progress</span>
            </Link>
            <Link to="/admin/gallery" className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-transparent hover:bg-white hover:border-gray-200 hover:shadow-sm transition-all group">
              <div className="p-2 bg-white rounded-md shadow-sm text-gray-500 group-hover:text-pink-600"><FiImage size={16} /></div>
              <span className="text-xs font-semibold text-gray-700">Upload Gallery</span>
            </Link>
            <Link to="/admin/settings" className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-transparent hover:bg-white hover:border-gray-200 hover:shadow-sm transition-all group">
              <div className="p-2 bg-white rounded-md shadow-sm text-gray-500 group-hover:text-gray-900"><FiSliders size={16} /></div>
              <span className="text-xs font-semibold text-gray-700">Settings</span>
            </Link>
          </div>
        </div>

        {/* Content Summary Panel */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-50">
            <FiTrendingUp className="text-gray-400" size={16} />
            <h2 className="text-sm font-bold text-gray-800">Content Overview</h2>
          </div>
          
          <div className="space-y-4">
            {[
              { label: 'Projects Completed', value: stats.projects, total: 100, color: 'bg-blue-500', bg: 'bg-blue-50' },
              { label: 'Blog Posts', value: stats.blogs, total: 50, color: 'bg-green-500', bg: 'bg-green-50' },
              { label: 'Services Active', value: stats.services, total: 10, color: 'bg-orange-500', bg: 'bg-orange-50' },
              { label: 'Gallery Images', value: stats.gallery, total: 200, color: 'bg-pink-500', bg: 'bg-pink-50' },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-[11px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
                  <span>{item.label}</span>
                  <span className="text-gray-900">{loading ? '...' : item.value}</span>
                </div>
                <div className={`w-full h-1.5 ${item.bg} rounded-full overflow-hidden`}>
                  <div 
                    className={`h-full rounded-full ${item.color} transition-all duration-1000 ease-out`} 
                    style={{ width: loading ? '0%' : `${Math.min((item.value / Math.max(item.total, item.value)) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
