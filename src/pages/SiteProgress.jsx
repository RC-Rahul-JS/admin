// admin/src/pages/SiteProgress.jsx
import { useState, useEffect } from 'react';
import { getDocuments, addDocument, updateDocument, deleteDocument } from '../firebase/firestore';
import { uploadImages, deleteImage } from '../firebase/storage';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiImage, FiX } from 'react-icons/fi';

const defaultForm = { title: '', description: '', completion: '0', date: '', phase: '', location: '', materials: '' };

export default function SiteProgress() {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [imageFiles, setImageFiles] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const fetchUpdates = async () => {
    try {
      const data = await getDocuments('siteProgress', { sortBy: 'createdAt', sortOrder: 'desc' });
      setUpdates(data);
    } catch { toast.error('Failed to load progress updates'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUpdates(); }, []);

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        title: item.title || '', description: item.description || '',
        completion: (item.completion ?? 0).toString(), date: item.date || '',
        phase: item.phase || '', location: item.location || '',
        materials: (item.materials || []).join(', '),
      });
      setImagePreview(item.images?.[0] || null);
    } else {
      setEditingItem(null);
      setFormData(defaultForm);
      setImagePreview(null);
    }
    setImageFiles(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let images = editingItem?.images || [];
      let imagePaths = editingItem?.imagePaths || [];
      if (imageFiles?.length) {
        const results = await uploadImages(imageFiles, 'progress');
        images = results.map(r => r.url);
        imagePaths = results.map(r => r.path);
      }
      const data = {
        ...formData,
        completion: parseInt(formData.completion) || 0,
        materials: formData.materials.split(',').map(m => m.trim()).filter(Boolean),
        images, imagePaths, image: images[0] || null,
      };
      if (editingItem) {
        await updateDocument('siteProgress', editingItem.id, data);
        toast.success('Progress updated!');
      } else {
        await addDocument('siteProgress', data);
        toast.success('Progress update added!');
      }
      setIsModalOpen(false);
      fetchUpdates();
    } catch (err) { toast.error('Error: ' + err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (item) => {
    if (!window.confirm('Delete this progress update?')) return;
    try {
      if (item.imagePaths?.length) await Promise.all(item.imagePaths.map(p => deleteImage(p)));
      await deleteDocument('siteProgress', item.id);
      toast.success('Deleted');
      setUpdates(prev => prev.filter(u => u.id !== item.id));
    } catch { toast.error('Failed to delete'); }
  };

  const set = (field) => (e) => setFormData(f => ({ ...f, [field]: e.target.value }));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Site Progress</h1>
        <button onClick={() => handleOpenModal()} className="btn-primary"><FiPlus /> Add Update</button>
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="card h-32 animate-pulse bg-gray-200 rounded-xl" />)}</div>
      ) : updates.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <FiImage size={48} className="mx-auto mb-3" />
          <p>No progress updates yet.</p>
          <button 
            onClick={async () => {
              const demoData = [
                { title: 'Excavation & Foundation', phase: 'Phase 1', location: 'The Royal Villas, Pune', date: 'March 2025', completion: 25, description: 'Excavation work completed. Foundation laying in progress with high-grade concrete.', materials: ['Steel', 'Concrete'], images: ['https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80'] },
                { title: 'Structural Framework', phase: 'Phase 2', location: 'TechHub Tower, Mumbai', date: 'April 2025', completion: 60, description: 'Steel framework for first 4 floors completed. Electrical conduits being installed.', materials: ['Structural Steel', 'Electrical Pipes'], images: ['https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80'] }
              ];
              setSaving(true);
              try {
                for (const item of demoData) {
                  await addDocument('siteProgress', item);
                }
                toast.success('Progress demo data imported!');
                fetchUpdates();
              } catch { toast.error('Failed to import'); }
              finally { setSaving(false); }
            }}
            className="mt-4 text-gold hover:underline font-medium"
          >
            Import Demo Progress
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {updates.map(item => (
            <div key={item.id} className="card !p-0 overflow-hidden flex">
              {item.image && (
                <div className="w-32 h-auto flex-shrink-0">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-4 flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-lg">{item.title}</h3>
                    <p className="text-xs text-gray-400">{item.phase} · {item.location} · {item.date}</p>
                    <p className="text-sm text-gray-600 mt-1 line-clamp-2">{item.description}</p>
                  </div>
                  <div className="text-right ml-4 flex-shrink-0">
                    <div className="text-2xl font-bold text-gold">{item.completion}%</div>
                    <div className="w-16 bg-gray-200 rounded-full h-1.5 mt-1">
                      <div className="bg-gold h-1.5 rounded-full" style={{ width: `${item.completion}%` }} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-1 p-3 border-l bg-gray-50">
                <button onClick={() => handleOpenModal(item)} className="text-blue-600 p-1.5 hover:bg-blue-50 rounded"><FiEdit2 size={14}/></button>
                <button onClick={() => handleDelete(item)} className="text-red-600 p-1.5 hover:bg-red-50 rounded"><FiTrash2 size={14}/></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
              <h2 className="text-xl font-bold">{editingItem ? 'Edit Progress Update' : 'Add Progress Update'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FiX size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div><label className="label">Title</label><input type="text" className="input-field" required value={formData.title} onChange={set('title')} placeholder="Foundation Complete" /></div>
              <div className="grid grid-cols-3 gap-4">
                <div><label className="label">Completion %</label><input type="number" min="0" max="100" className="input-field" required value={formData.completion} onChange={set('completion')} /></div>
                <div><label className="label">Phase</label><input type="text" className="input-field" value={formData.phase} onChange={set('phase')} placeholder="Foundation" /></div>
                <div><label className="label">Date</label><input type="text" className="input-field" value={formData.date} onChange={set('date')} placeholder="May 2025" /></div>
              </div>
              <div><label className="label">Location / Site</label><input type="text" className="input-field" value={formData.location} onChange={set('location')} /></div>
              <div><label className="label">Description</label><textarea className="input-field h-24" required value={formData.description} onChange={set('description')} /></div>
              <div><label className="label">Materials Used (comma separated)</label><input type="text" className="input-field" value={formData.materials} onChange={set('materials')} placeholder="Steel, Concrete, Bricks" /></div>
              <div>
                <label className="label">Progress Images (multiple)</label>
                <input type="file" multiple accept="image/*" onChange={e => { setImageFiles(e.target.files); setImagePreview(URL.createObjectURL(e.target.files[0])); }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-gold file:text-white hover:file:opacity-90" />
                {imagePreview && <div className="mt-3 h-32 rounded-lg overflow-hidden"><img src={imagePreview} alt="Preview" className="w-full h-full object-cover" /></div>}
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editingItem ? 'Update' : 'Add Update'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
