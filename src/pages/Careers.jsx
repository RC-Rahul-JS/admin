// admin/src/pages/Careers.jsx
import { useState, useEffect } from 'react';
import { getDocuments, addDocument, updateDocument, deleteDocument } from '../firebase/firestore';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiBriefcase, FiX, FiEye, FiEyeOff } from 'react-icons/fi';

const defaultForm = {
  title: '', dept: '', location: '', type: 'Full-time',
  experience: '', desc: '', active: true,
};

export default function Careers() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(defaultForm);

  const fetchJobs = async () => {
    try {
      const data = await getDocuments('careers', { sortBy: 'createdAt', sortOrder: 'desc' });
      setJobs(data);
    } catch { toast.error('Failed to load job listings'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleOpenModal = (job = null) => {
    if (job) {
      setEditingItem(job);
      setFormData({
        title: job.title || '', dept: job.dept || '',
        location: job.location || '', type: job.type || 'Full-time',
        experience: job.experience || '', desc: job.desc || '',
        active: job.active !== false,
      });
    } else {
      setEditingItem(null);
      setFormData(defaultForm);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingItem) {
        await updateDocument('careers', editingItem.id, formData);
        toast.success('Job updated!');
      } else {
        await addDocument('careers', formData);
        toast.success('Job listing created!');
      }
      setIsModalOpen(false);
      fetchJobs();
    } catch (err) { toast.error('Error: ' + err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (job) => {
    if (!window.confirm('Delete this job listing?')) return;
    try {
      await deleteDocument('careers', job.id);
      toast.success('Deleted');
      setJobs(prev => prev.filter(j => j.id !== job.id));
    } catch { toast.error('Failed to delete'); }
  };

  const toggleActive = async (job) => {
    try {
      await updateDocument('careers', job.id, { active: !job.active });
      setJobs(prev => prev.map(j => j.id === job.id ? { ...j, active: !j.active } : j));
      toast.success(job.active ? 'Job hidden' : 'Job activated');
    } catch { toast.error('Failed to update'); }
  };

  const set = (field) => (e) => setFormData(f => ({ ...f, [field]: e.target.value }));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Career Listings</h1>
        <button onClick={() => handleOpenModal()} className="btn-primary"><FiPlus /> Add Job</button>
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="card h-20 animate-pulse bg-gray-200 rounded-xl" />)}</div>
      ) : jobs.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <FiBriefcase size={48} className="mx-auto mb-3" />
          <p>No job listings yet.</p>
          <button
            onClick={async () => {
              const demoData = [
                { title: 'Senior Architect', dept: 'Architecture', location: 'Pune', type: 'Full-time', experience: '5+ Years', desc: 'Lead architectural projects from concept to completion. Proficiency in AutoCAD, Revit, and SketchUp required.', active: true },
                { title: 'Civil Site Engineer', dept: 'Construction', location: 'Pune / Nashik', type: 'Full-time', experience: '3+ Years', desc: 'Oversee on-site construction activities, quality control, and coordination with contractors and vendors.', active: true },
                { title: 'Interior Designer', dept: 'Interior', location: 'Pune', type: 'Full-time', experience: '2+ Years', desc: 'Create stunning interior concepts and manage execution for residential and commercial projects.', active: true },
                { title: '3D Visualization Artist', dept: 'Design', location: 'Remote', type: 'Full-time', experience: '2+ Years', desc: 'Produce high-quality 3D renders and walkthroughs using 3ds Max, V-Ray, and Lumion.', active: true },
                { title: 'Project Manager', dept: 'Management', location: 'Pune', type: 'Full-time', experience: '6+ Years', desc: 'End-to-end project management for large-scale construction projects. PMP certification preferred.', active: true },
                { title: 'Vastu Consultant (Junior)', dept: 'Vastu', location: 'Pune', type: 'Part-time', experience: '1+ Years', desc: 'Assist senior Vastu consultant in residential and commercial projects. Knowledge of Vastu Shastra required.', active: true },
              ];
              setSaving(true);
              try {
                for (const item of demoData) {
                  await addDocument('careers', item);
                }
                toast.success('All Career demo data imported!');
                fetchJobs();
              } catch { toast.error('Failed to import'); }
              finally { setSaving(false); }
            }}
            className="mt-4 text-gold hover:underline font-medium"
          >
            Import Demo Jobs
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map(job => (
            <div key={job.id} className="card !p-4 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                  <h3 className="font-bold text-gray-900">{job.title}</h3>
                  <span className="text-xs bg-gold/10 text-gold px-2 py-0.5 rounded-full">{job.dept}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${job.type === 'Full-time' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{job.type}</span>
                  {!job.active && <span className="text-xs bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full">Hidden</span>}
                </div>
                <p className="text-xs text-gray-400">{job.location} · {job.experience}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => toggleActive(job)} title={job.active ? 'Hide' : 'Show'}
                  className={`p-1.5 rounded ${job.active ? 'text-orange-500 hover:bg-orange-50' : 'text-green-600 hover:bg-green-50'}`}>
                  {job.active ? <FiEyeOff size={16}/> : <FiEye size={16}/>}
                </button>
                <button onClick={() => handleOpenModal(job)} className="text-blue-600 p-1.5 hover:bg-blue-50 rounded"><FiEdit2 size={16}/></button>
                <button onClick={() => handleDelete(job)} className="text-red-600 p-1.5 hover:bg-red-50 rounded"><FiTrash2 size={16}/></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
              <h2 className="text-xl font-bold">{editingItem ? 'Edit Job' : 'Add Job Listing'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FiX size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div><label className="label">Job Title</label><input type="text" className="input-field" required value={formData.title} onChange={set('title')} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Department</label><input type="text" className="input-field" required value={formData.dept} onChange={set('dept')} placeholder="Architecture" /></div>
                <div><label className="label">Location</label><input type="text" className="input-field" required value={formData.location} onChange={set('location')} placeholder="Pune" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Type</label>
                  <select className="input-field" value={formData.type} onChange={set('type')}>
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Contract</option>
                    <option>Internship</option>
                  </select>
                </div>
                <div><label className="label">Experience Required</label><input type="text" className="input-field" value={formData.experience} onChange={set('experience')} placeholder="3+ Years" /></div>
              </div>
              <div><label className="label">Job Description</label><textarea className="input-field h-24" required value={formData.desc} onChange={set('desc')} /></div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="job-active" checked={formData.active} onChange={e => setFormData(f => ({...f, active: e.target.checked}))} className="w-4 h-4" />
                <label htmlFor="job-active" className="text-sm font-medium text-gray-700">Show on website</label>
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editingItem ? 'Update' : 'Add Job'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
