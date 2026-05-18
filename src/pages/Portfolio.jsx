// admin/src/pages/Portfolio.jsx
import { useState, useEffect } from 'react';
import { getDocuments, addDocument, updateDocument, deleteDocument } from '../firebase/firestore';
import { uploadImages, deleteImage } from '../firebase/storage';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiImage, FiX } from 'react-icons/fi';

const defaultForm = { title: '', category: 'Luxury Homes', location: '', duration: '', client: '', description: '', featured: false, budget: '', area: '', materials: '' };

export default function Portfolio() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [imageFiles, setImageFiles] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchItems = async () => {
    try {
      const data = await getDocuments('portfolio', { sortBy: 'createdAt', sortOrder: 'desc' });
      setItems(data);
    } catch { toast.error('Failed to load portfolio'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchItems(); }, []);

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        title: item.title || '', category: item.category || 'Luxury Homes',
        location: item.location || '', duration: item.duration || '',
        client: item.client || '', description: item.description || '',
        featured: item.featured || false, budget: item.budget || '',
        area: item.area || '', materials: item.materials || '',
      });
      setImagePreview(item.images || null);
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
        const results = await uploadImages(imageFiles, 'portfolio');
        images = results.map(r => r.url);
        imagePaths = results.map(r => r.path);
      }
      const data = { ...formData, images, imagePaths, image: images[0] || null };
      if (editingItem) {
        await updateDocument('portfolio', editingItem.id, data);
        toast.success('Portfolio updated!');
      } else {
        await addDocument('portfolio', data);
        toast.success('Portfolio item added!');
      }
      setIsModalOpen(false);
      fetchItems();
    } catch (err) { toast.error('Error: ' + err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (item) => {
    if (!window.confirm('Delete this portfolio item?')) return;
    try {
      if (item.imagePaths?.length) await Promise.all(item.imagePaths.map(p => deleteImage(p)));
      await deleteDocument('portfolio', item.id);
      toast.success('Deleted');
      setItems(prev => prev.filter(i => i.id !== item.id));
    } catch { toast.error('Failed to delete'); }
  };

  const set = (field) => (e) => setFormData(f => ({ ...f, [field]: e.target.value }));
  const categories = ['all', ...new Set(items.map(i => i.category))];
  const filtered = items.filter(i => {
    const matchCat = filterCategory === 'all' || i.category === filterCategory;
    const q = searchQuery.toLowerCase();
    const matchSearch = (i.title || '').toLowerCase().includes(q) || (i.client || '').toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Portfolio</h1>
        <button onClick={() => handleOpenModal()} className="btn-primary"><FiPlus /> Add Portfolio Item</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6 justify-between">
        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <button key={cat} onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-sm capitalize ${filterCategory === cat ? 'bg-gold text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{cat}</button>
          ))}
        </div>
        <div className="w-full sm:w-64">
          <input 
            type="text" 
            placeholder="Search project or owner name..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field py-1.5"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="card h-24 animate-pulse bg-gray-200 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <FiImage size={48} className="mx-auto mb-3" />
          <p>No portfolio items found.</p>
          <button 
            onClick={async () => {
              const demoData = [
                { title: 'The Royal Villas', category: 'Luxury Homes', location: 'Pune, Maharashtra', duration: '18 months', client: 'Mr. Rajesh Sharma', description: 'A stunning luxury villa featuring 5BHK layout with private pool.', featured: true, budget: '₹2.8 Crore', area: '4,200 sq.ft', materials: 'RCC Frame, Premium Marble', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80', images: ['https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80'] },
                { title: 'Sunrise Bungalow', category: 'Bungalows', location: 'Nashik, Maharashtra', duration: '14 months', client: 'Mr. Vikram Patil', description: 'A beautiful double-storey bungalow with open terrace.', featured: true, budget: '₹1.9 Crore', area: '3,800 sq.ft', materials: 'Brick Masonry, Italian Tiles', image: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80', images: ['https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80'] },
                { title: 'TechHub Commercial Tower', category: 'Commercial', location: 'Mumbai, Maharashtra', duration: '24 months', client: 'TechHub Pvt. Ltd.', description: '8-storey commercial office tower.', featured: true, budget: '₹12 Crore', area: '28,000 sq.ft', materials: 'Steel Frame, Structural Glass', image: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80', images: ['https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80'] },
                { title: 'Heritage Home Renovation', category: 'Renovation', location: 'Aurangabad, Maharashtra', duration: '8 months', client: 'Mr. & Mrs. Kulkarni', description: 'Complete renovation of a 30-year-old heritage bungalow.', featured: false, budget: '₹65 Lakh', area: '2,200 sq.ft', materials: 'Reclaimed Wood, Granite', image: 'https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?w=800&q=80', images: ['https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?w=800&q=80'] },
                { title: 'Luxe Interior Suite', category: 'Interior Design', location: 'Pune, Maharashtra', duration: '5 months', client: 'Ms. Priya Desai', description: 'High-end 3BHK apartment interior.', featured: false, budget: '₹45 Lakh', area: '1,800 sq.ft', materials: 'Italian Marble, Velvet Upholstery', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80', images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80'] },
                { title: 'Grand Meridian Towers', category: 'Multi-Storey', location: 'Nagpur, Maharashtra', duration: '36 months', client: 'Meridian Builders', description: 'A 24-storey residential tower.', featured: true, budget: '₹45 Crore', area: '1,20,000 sq.ft', materials: 'Structural Steel', image: 'https://images.unsplash.com/photo-1453090927415-5f45085b65c0?w=800&q=80', images: ['https://images.unsplash.com/photo-1453090927415-5f45085b65c0?w=800&q=80'] },
                { title: 'Serene Garden Home', category: 'Luxury Homes', location: 'Lonavala, Maharashtra', duration: '20 months', client: 'Mr. Amit Joshi', description: 'Hillside luxury home with panoramic views.', featured: false, budget: '₹3.5 Crore', area: '5,500 sq.ft', materials: 'Natural Stone', image: 'https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?w=800&q=80', images: ['https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?w=800&q=80'] },
                { title: 'Metro Mall Complex', category: 'Commercial', location: 'Pune, Maharashtra', duration: '30 months', client: 'Metro Retail', description: '4-level retail and entertainment complex.', featured: false, budget: '₹32 Crore', area: '85,000 sq.ft', materials: 'Pre-cast Concrete', image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80', images: ['https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80'] }
              ];
              setSaving(true);
              try {
                for (const item of demoData) {
                  await addDocument('portfolio', item);
                }
                toast.success('All Portfolio demo data imported!');
                fetchItems();
              } catch { toast.error('Failed to import'); }
              finally { setSaving(false); }
            }}
            className="mt-4 text-gold hover:underline font-medium"
          >
            Import Demo Portfolio
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(item => (
            <div key={item.id} className="card flex flex-col sm:flex-row items-center gap-4 p-4 hover:shadow-md transition-shadow">
              <div className="w-full sm:w-32 h-24 bg-gray-100 rounded-lg overflow-hidden shrink-0 relative">
                {item.image ? <img src={item.image} alt={item.title} className="w-full h-full object-cover" /> :
                  <div className="flex items-center justify-center h-full text-gray-400"><FiImage size={24} /></div>}
                {item.featured && <div className="absolute top-1 left-1 bg-gold text-white text-[10px] px-1.5 py-0.5 rounded-sm">Featured</div>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs capitalize bg-gray-100 px-2 py-0.5 rounded-full text-gray-600">{item.category}</span>
                </div>
                <h3 className="font-bold text-lg text-gray-900 truncate">{item.title}</h3>
                <div className="text-sm text-gray-500 mt-1 flex flex-wrap gap-4">
                  <span><strong>Owner:</strong> {item.client || 'N/A'}</span>
                  <span><strong>Location:</strong> {item.location || 'N/A'}</span>
                  <span><strong>Duration:</strong> {item.duration || 'N/A'}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:ml-4">
                <button onClick={() => handleOpenModal(item)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"><FiEdit2/></button>
                <button onClick={() => handleDelete(item)} className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"><FiTrash2/></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
              <h2 className="text-xl font-bold">{editingItem ? 'Edit Portfolio Item' : 'Add Portfolio Item'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FiX size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div><label className="label">Title</label><input type="text" className="input-field" required value={formData.title} onChange={set('title')} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Category</label>
                  <input type="text" className="input-field" value={formData.category} onChange={set('category')} placeholder="e.g. Luxury Homes" />
                </div>
                <div><label className="label">Location</label><input type="text" className="input-field" value={formData.location} onChange={set('location')} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Duration</label><input type="text" className="input-field" value={formData.duration} onChange={set('duration')} placeholder="e.g. 10 months" /></div>
                <div><label className="label">Budget</label><input type="text" className="input-field" value={formData.budget} onChange={set('budget')} placeholder="e.g. ₹2.5 Crore" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Area</label><input type="text" className="input-field" value={formData.area} onChange={set('area')} placeholder="e.g. 4,200 sq.ft" /></div>
                <div><label className="label">Client Name</label><input type="text" className="input-field" value={formData.client} onChange={set('client')} /></div>
              </div>
              <div><label className="label">Materials Used</label><input type="text" className="input-field" value={formData.materials} onChange={set('materials')} placeholder="e.g. Premium Marble, Teak Wood" /></div>
              <div><label className="label">Description</label><textarea className="input-field h-24" value={formData.description} onChange={set('description')} /></div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="portfolio-featured" checked={formData.featured} onChange={e => setFormData(f => ({...f, featured: e.target.checked}))} className="w-4 h-4" />
                <label htmlFor="portfolio-featured" className="text-sm font-medium text-gray-700">Mark as Featured</label>
              </div>
              <div>
                <label className="label">Images (multiple)</label>
                <input type="file" multiple accept="image/*" onChange={e => { 
                  if (e.target.files && e.target.files.length > 0) {
                    setImageFiles(e.target.files); 
                    // Create an array of object URLs for preview
                    const previews = Array.from(e.target.files).map(file => URL.createObjectURL(file));
                    setImagePreview(previews); 
                  }
                }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-gold file:text-white hover:file:opacity-90" />
                {imagePreview && (
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {Array.isArray(imagePreview) 
                      ? imagePreview.map((url, idx) => (
                          <div key={idx} className="h-20 rounded-lg overflow-hidden border border-gray-200">
                            <img src={url} alt={`Preview ${idx}`} className="w-full h-full object-cover" />
                          </div>
                        ))
                      : <div className="h-20 rounded-lg overflow-hidden border border-gray-200"><img src={imagePreview} alt="Preview" className="w-full h-full object-cover" /></div>
                    }
                  </div>
                )}
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editingItem ? 'Update' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
