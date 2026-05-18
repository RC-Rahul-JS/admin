// admin/src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import { getCollectionCount } from '../firebase/firestore';
import { FiFolder, FiFileText, FiMessageSquare, FiMail, FiEye, FiTrendingUp, FiActivity, FiImage, FiUsers, FiDollarSign } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ title, value, icon: Icon, color, link, loading }) => (
  <Link to={link} className="card hover:shadow-md transition-all duration-200 group cursor-pointer hover:-translate-y-1">
    <div className="flex items-center">
      <div className={`p-3 rounded-lg ${color} text-white`}>
        <Icon size={24} />
      </div>
      <div className="ml-4">
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        <p className="text-2xl font-semibold text-gray-800">
          {loading ? <span className="inline-block w-8 h-6 bg-gray-200 rounded animate-pulse" /> : value}
        </p>
      </div>
      <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
        <FiEye className="text-gray-400" />
      </div>
    </div>
  </Link>
);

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
        const [projects, blogs, testimonials, contacts, unreadContacts, services, team, gallery] = await Promise.all([
          getCollectionCount('projects'),
          getCollectionCount('blogs'),
          getCollectionCount('testimonials'),
          getCollectionCount('contacts'),
          getCollectionCount('contacts', [{ field: 'read', op: '==', value: false }]),
          getCollectionCount('services'),
          getCollectionCount('team'),
          getCollectionCount('gallery'),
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
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500">Welcome back, <span className="font-medium text-gray-700">{admin?.name}</span> — Jabeli Construction CMS</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Projects" value={stats.projects} icon={FiFolder} color="bg-blue-500" link="/admin/projects" loading={loading} />
        <StatCard title="Published Blogs" value={stats.blogs} icon={FiFileText} color="bg-green-500" link="/admin/blogs" loading={loading} />
        <StatCard title="Testimonials" value={stats.testimonials} icon={FiMessageSquare} color="bg-purple-500" link="/admin/testimonials" loading={loading} />
        <StatCard title="Unread Messages" value={stats.unreadContacts} icon={FiMail} color={stats.unreadContacts > 0 ? "bg-red-500" : "bg-gray-500"} link="/admin/contacts" loading={loading} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="New Quotes" value={stats.pendingQuotes} icon={FiDollarSign} color={stats.pendingQuotes > 0 ? "bg-amber-600" : "bg-gray-500"} link="/admin/quotes" loading={loading} />
        <StatCard title="Services" value={stats.services} icon={FiActivity} color="bg-orange-500" link="/admin/services" loading={loading} />
        <StatCard title="Team Members" value={stats.team} icon={FiUsers} color="bg-teal-500" link="/admin/team" loading={loading} />
        <StatCard title="Gallery Images" value={stats.gallery} icon={FiImage} color="bg-pink-500" link="/admin/gallery" loading={loading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <FiActivity className="text-gold" size={20} />
            <h2 className="text-lg font-bold text-gray-900">Quick Actions</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/admin/projects" className="btn-secondary text-sm">➕ Add Project</Link>
            <Link to="/admin/blogs" className="btn-secondary text-sm">✏️ Write Blog</Link>
            <Link to="/admin/site-progress" className="btn-secondary text-sm">📊 Update Progress</Link>
            <Link to="/admin/gallery" className="btn-secondary text-sm">🖼️ Upload Gallery</Link>
            <Link to="/admin/sliders" className="btn-secondary text-sm">🎞️ Manage Sliders</Link>
            <Link to="/admin/contacts" className="btn-secondary text-sm">📬 View Messages</Link>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <FiTrendingUp className="text-gold" size={20} />
            <h2 className="text-lg font-bold text-gray-900">Content Summary</h2>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Projects', value: stats.projects, color: 'bg-blue-500' },
              { label: 'Blog Posts', value: stats.blogs, color: 'bg-green-500' },
              { label: 'Services', value: stats.services, color: 'bg-orange-500' },
              { label: 'Gallery Images', value: stats.gallery, color: 'bg-pink-500' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${item.color}`} />
                <span className="text-sm text-gray-600 flex-1">{item.label}</span>
                <span className="text-sm font-bold text-gray-800">{loading ? '...' : item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
