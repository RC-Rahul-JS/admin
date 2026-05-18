// admin/src/pages/Team.jsx
import { useState, useEffect } from 'react';
import { getDocuments, addDocument, updateDocument, deleteDocument } from '../firebase/firestore';
import { uploadImage, deleteImage } from '../firebase/storage';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiUser, FiX } from 'react-icons/fi';
import DetailDrawer from '../components/DetailDrawer';

const defaultForm = { name: '', designation: '', experience: '', bio: '', facebook: '', instagram: '', linkedin: '', order: '0' };

export default function Team() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [viewItem, setViewItem] = useState(null);

  const fetchMembers = async () => {
    try {
      const data = await getDocuments('team', { sortBy: 'order', sortOrder: 'asc' });
      setMembers(data);
    } catch { toast.error('Failed to load team'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchMembers(); }, []);

  const handleOpenModal = (member = null) => {
    if (member) {
      setEditingItem(member);
      setFormData({
        name: member.name || '', designation: member.designation || '', experience: member.experience || '',
        bio: member.bio || '', facebook: member.social?.facebook || '', instagram: member.social?.instagram || '',
        linkedin: member.social?.linkedin || '', order: (member.order ?? 0).toString(),
      });
      setImagePreview(member.image || null);
    } else {
      setEditingItem(null);
      setFormData(defaultForm);
      setImagePreview(null);
    }
    setImageFile(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let imageUrl = editingItem?.image || null;
      let imagePath = editingItem?.imagePath || null;
      if (imageFile) {
        if (imagePath) await deleteImage(imagePath);
        const result = await uploadImage(imageFile, 'team');
        imageUrl = result.url; imagePath = result.path;
      }
      const data = {
        name: formData.name, designation: formData.designation,
        experience: formData.experience, bio: formData.bio,
        social: { facebook: formData.facebook, instagram: formData.instagram, linkedin: formData.linkedin },
        order: parseInt(formData.order) || 0, image: imageUrl, imagePath,
      };
      if (editingItem) {
        await updateDocument('team', editingItem.id, data);
        toast.success('Team member updated!');
      } else {
        await addDocument('team', data);
        toast.success('Team member added!');
      }
      setIsModalOpen(false);
      fetchMembers();
    } catch (err) { toast.error('Error: ' + err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (member) => {
    if (!window.confirm('Delete this team member?')) return;
    try {
      if (member.imagePath) await deleteImage(member.imagePath);
      await deleteDocument('team', member.id);
      toast.success('Deleted');
      setMembers(prev => prev.filter(m => m.id !== member.id));
    } catch { toast.error('Failed to delete'); }
  };

  const set = (field) => (e) => setFormData(f => ({ ...f, [field]: e.target.value }));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Team Members</h1>
        <button onClick={() => handleOpenModal()} className="btn-primary"><FiPlus /> Add Member</button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <div key={i} className="card h-56 animate-pulse bg-gray-200 rounded-xl" />)}
        </div>
      ) : members.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <FiUser size={48} className="mx-auto mb-3" />
          <p>No team members yet.</p>
          <button 
            onClick={async () => {
              const demoData = [
                { name: 'Arjun Mehta', designation: 'Principal Architect', experience: '18 Years', bio: 'IIT Bombay graduate with 18 years of experience in luxury residential and commercial architecture.', order: 1, image: 'https://randomuser.me/api/portraits/men/41.jpg', social: { linkedin: '#', instagram: '#', twitter: '#' } },
                { name: 'Kavita Nair', designation: 'Senior Interior Designer', experience: '12 Years', bio: 'Award-winning interior designer known for creating harmonious spaces with a perfect blend of aesthetics and functionality.', order: 2, image: 'https://randomuser.me/api/portraits/women/33.jpg', social: { linkedin: '#', instagram: '#', twitter: '#' } },
                { name: 'Rohit Singh', designation: 'Chief Civil Engineer', experience: '15 Years', bio: 'Structural engineering expert with expertise in high-rise buildings, seismic design, and sustainable construction.', order: 3, image: 'https://randomuser.me/api/portraits/men/52.jpg', social: { linkedin: '#', instagram: '#', twitter: '#' } },
                { name: 'Pooja Verma', designation: 'Vastu Consultant', experience: '10 Years', bio: 'Certified Vastu Shastra practitioner helping hundreds of families achieve harmony and prosperity in their spaces.', order: 4, image: 'https://randomuser.me/api/portraits/women/56.jpg', social: { linkedin: '#', instagram: '#', twitter: '#' } },
                { name: 'Suresh Rathod', designation: 'Project Manager', experience: '14 Years', bio: 'PMP-certified project manager ensuring every project is delivered on time, on budget, and to the highest quality standards.', order: 5, image: 'https://randomuser.me/api/portraits/men/63.jpg', social: { linkedin: '#', instagram: '#', twitter: '#' } },
                { name: 'Neha Kulkarni', designation: 'Site Supervisor', experience: '8 Years', bio: 'Experienced site supervisor dedicated to maintaining construction quality, safety standards, and team coordination.', order: 6, image: 'https://randomuser.me/api/portraits/women/72.jpg', social: { linkedin: '#', instagram: '#', twitter: '#' } }
              ];
              setSaving(true);
              try {
                for (const item of demoData) {
                  await addDocument('team', item);
                }
                toast.success('All Team demo data imported!');
                fetchMembers();
              } catch { toast.error('Failed to import'); }
              finally { setSaving(false); }
            }}
            className="mt-4 text-gold hover:underline font-medium"
          >
            Import Demo Team
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {members.map(member => (
            <div
              key={member.id}
              onClick={() => setViewItem(member)}
              className="card !p-3 flex items-center gap-3 cursor-pointer hover:border-gold/40 hover:shadow-sm transition-all group"
            >
              <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                {member.image
                  ? <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
                  : <div className="flex items-center justify-center h-full text-gray-400"><FiUser size={16} /></div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm truncate group-hover:text-gold transition-colors">{member.name}</p>
                <p className="text-xs text-gray-400 truncate">{member.designation} · {member.experience}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
                <button onClick={() => handleOpenModal(member)} className="text-blue-600 p-1.5 hover:bg-blue-50 rounded"><FiEdit2 size={14}/></button>
                <button onClick={() => handleDelete(member)} className="text-red-600 p-1.5 hover:bg-red-50 rounded"><FiTrash2 size={14}/></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
              <h2 className="text-xl font-bold">{editingItem ? 'Edit Member' : 'Add Team Member'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FiX size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Name</label><input type="text" className="input-field" required value={formData.name} onChange={set('name')} /></div>
                <div><label className="label">Designation</label><input type="text" className="input-field" required value={formData.designation} onChange={set('designation')} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Experience</label><input type="text" className="input-field" value={formData.experience} onChange={set('experience')} placeholder="10+ Years" /></div>
                <div><label className="label">Order</label><input type="number" className="input-field" value={formData.order} onChange={set('order')} /></div>
              </div>
              <div><label className="label">Short Bio</label><textarea className="input-field h-20" value={formData.bio} onChange={set('bio')} /></div>
              <div className="border rounded-lg p-4 space-y-3">
                <h4 className="text-sm font-bold text-gray-700">Social Links</h4>
                <div><label className="label">Facebook URL</label><input type="url" className="input-field" value={formData.facebook} onChange={set('facebook')} /></div>
                <div><label className="label">Instagram URL</label><input type="url" className="input-field" value={formData.instagram} onChange={set('instagram')} /></div>
                <div><label className="label">LinkedIn URL</label><input type="url" className="input-field" value={formData.linkedin} onChange={set('linkedin')} /></div>
              </div>
              <div>
                <label className="label">Profile Photo</label>
                <input type="file" accept="image/*" onChange={e => { setImageFile(e.target.files[0]); setImagePreview(URL.createObjectURL(e.target.files[0])); }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-gold file:text-white hover:file:opacity-90" />
                {imagePreview && <div className="mt-3 w-24 h-24 rounded-full overflow-hidden mx-auto"><img src={imagePreview} alt="Preview" className="w-full h-full object-cover" /></div>}
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editingItem ? 'Update' : 'Add Member'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Detail Drawer ── */}
      <DetailDrawer isOpen={!!viewItem} onClose={() => setViewItem(null)} title={viewItem?.name || 'Team Member'}>
        {viewItem && (
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                {viewItem.image
                  ? <img src={viewItem.image} alt={viewItem.name} className="w-full h-full object-cover" />
                  : <div className="flex items-center justify-center h-full text-gray-400 text-3xl font-bold">{(viewItem.name || 'A')[0]}</div>}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{viewItem.name}</h2>
                <p className="text-gold font-medium text-sm">{viewItem.designation}</p>
                {viewItem.experience && <p className="text-xs text-gray-400 mt-0.5">{viewItem.experience} Experience</p>}
              </div>
            </div>
            {viewItem.bio && (
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-sm text-gray-700 leading-relaxed">{viewItem.bio}</p>
              </div>
            )}
            {(viewItem.social || viewItem.linkedin) && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Social Links</p>
                <div className="flex gap-2 flex-wrap">
                  {(viewItem.social?.linkedin || viewItem.linkedin) && <a href={viewItem.social?.linkedin || viewItem.linkedin} target="_blank" rel="noreferrer" className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-full hover:bg-blue-100">LinkedIn</a>}
                  {(viewItem.social?.instagram || viewItem.instagram) && <a href={viewItem.social?.instagram || viewItem.instagram} target="_blank" rel="noreferrer" className="text-xs bg-pink-50 text-pink-600 px-3 py-1 rounded-full hover:bg-pink-100">Instagram</a>}
                  {(viewItem.social?.twitter || viewItem.twitter) && <a href={viewItem.social?.twitter || viewItem.twitter} target="_blank" rel="noreferrer" className="text-xs bg-sky-50 text-sky-600 px-3 py-1 rounded-full hover:bg-sky-100">Twitter</a>}
                </div>
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button onClick={() => { setViewItem(null); handleOpenModal(viewItem); }} className="btn-primary flex-1 justify-center text-sm"><FiEdit2 size={14} /> Edit</button>
              <button onClick={() => { handleDelete(viewItem); setViewItem(null); }} className="px-4 py-2 rounded-lg text-sm border border-red-300 text-red-600 hover:bg-red-50"><FiTrash2 size={14} /></button>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}
