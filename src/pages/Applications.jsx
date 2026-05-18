// admin/src/pages/Applications.jsx
import { useState, useEffect } from 'react';
import { getDocuments, deleteDocument, updateDocument } from '../firebase/firestore';
import toast from 'react-hot-toast';
import { FiTrash2, FiFileText, FiPhone, FiMail } from 'react-icons/fi';
import DetailDrawer from '../components/DetailDrawer';

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);

  const fetchApplications = async () => {
    try {
      const data = await getDocuments('job_applications', { sortBy: 'createdAt', sortOrder: 'desc' });
      setApplications(data);
    } catch {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleDelete = async (app) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await deleteDocument('job_applications', app.id);
      toast.success('Application deleted');
      setApplications(prev => prev.filter(a => a.id !== app.id));
      if (selectedApp?.id === app.id) setSelectedApp(null);
    } catch {
      toast.error('Failed to delete application');
    }
  };

  const toggleStatus = async (app) => {
    const newStatus = app.status === 'Reviewed' ? 'New' : 'Reviewed';
    try {
      await updateDocument('job_applications', app.id, { status: newStatus });
      setApplications(prev => prev.map(a => a.id === app.id ? { ...a, status: newStatus } : a));
      toast.success(`Marked as ${newStatus}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="flex h-[calc(100vh-80px)] -m-6">
      {/* List Panel */}
      <div className={`flex-1 p-6 overflow-y-auto ${selectedApp ? 'hidden lg:block lg:w-1/2 lg:flex-none border-r border-gray-200' : ''}`}>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Job Applications</h1>
          <p className="text-sm text-gray-500 mt-1">Review candidates who applied from the Careers page</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-gray-200 rounded-xl animate-pulse" />)}
          </div>
        ) : applications.length === 0 ? (
          <div className="text-center py-16 text-gray-400 bg-white rounded-xl border border-dashed border-gray-300">
            <FiFileText size={48} className="mx-auto mb-3 opacity-50" />
            <p>No job applications yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {applications.map(app => (
              <div 
                key={app.id} 
                onClick={() => setSelectedApp(app)}
                className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-md
                  ${selectedApp?.id === app.id ? 'bg-gold/5 border-gold ring-1 ring-gold' : 'bg-white border-gray-200 hover:border-gray-300'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-gray-900">{app.name}</h3>
                    {app.status === 'New' && <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold uppercase">New</span>}
                    {app.status === 'Reviewed' && <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 text-[10px] font-bold uppercase">Reviewed</span>}
                  </div>
                  <span className="text-xs text-gray-400 whitespace-nowrap">
                    {new Date(app.createdAt).toLocaleDateString()}
                  </span>
                </div>
                
                <div className="text-xs font-medium text-gold mb-2">
                  Applied for: {app.jobTitle} {app.jobDept ? `(${app.jobDept})` : ''}
                </div>

                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><FiMail size={12}/> {app.email}</span>
                  <span className="flex items-center gap-1"><FiPhone size={12}/> {app.phone}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Details Panel */}
      <DetailDrawer 
        isOpen={!!selectedApp}
        onClose={() => setSelectedApp(null)}
        title="Application Details"
        subtitle={`Applied on ${selectedApp ? new Date(selectedApp.createdAt).toLocaleString() : ''}`}
        actions={
          <>
            <button 
              onClick={() => toggleStatus(selectedApp)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedApp?.status === 'Reviewed' 
                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' 
                : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
              }`}
            >
              {selectedApp?.status === 'Reviewed' ? 'Mark as New' : 'Mark as Reviewed'}
            </button>
            <button 
              onClick={() => handleDelete(selectedApp)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete Application"
            >
              <FiTrash2 size={18} />
            </button>
          </>
        }
      >
        {selectedApp && (
          <div className="space-y-6">
            {/* Applicant Profile */}
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gold to-yellow-600 flex items-center justify-center text-white text-2xl font-bold">
                  {selectedApp.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedApp.name}</h3>
                  <p className="text-sm text-gold font-medium">{selectedApp.jobTitle}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 mb-1 text-xs uppercase tracking-wide">Email Address</p>
                  <a href={`mailto:${selectedApp.email}`} className="font-medium text-gray-900 hover:text-gold flex items-center gap-2">
                    <FiMail size={14}/> {selectedApp.email}
                  </a>
                </div>
                <div>
                  <p className="text-gray-500 mb-1 text-xs uppercase tracking-wide">Phone Number</p>
                  <a href={`tel:${selectedApp.phone}`} className="font-medium text-gray-900 hover:text-gold flex items-center gap-2">
                    <FiPhone size={14}/> {selectedApp.phone}
                  </a>
                </div>
                <div>
                  <p className="text-gray-500 mb-1 text-xs uppercase tracking-wide">Experience</p>
                  <p className="font-medium text-gray-900">{selectedApp.experience || 'Not specified'}</p>
                </div>
              </div>
            </div>

            {/* Cover Note */}
            <div>
              <h4 className="text-sm font-bold text-gray-900 mb-3 uppercase tracking-wide">Cover Note</h4>
              <div className="bg-white p-4 rounded-xl border border-gray-200 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed shadow-sm">
                {selectedApp.message || <span className="text-gray-400 italic">No cover note provided.</span>}
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}
