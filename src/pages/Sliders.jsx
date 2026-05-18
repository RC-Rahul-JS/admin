// admin/src/pages/Sliders.jsx
import { useState, useEffect } from 'react';
import { getDocuments, addDocument, updateDocument, deleteDocument } from '../firebase/firestore';
import { uploadImage, deleteImage } from '../firebase/storage';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiImage, FiX } from 'react-icons/fi';

const defaultForm = {
  tag: '', title: '', titleAlt: '', subtitle: '',
  btn1Label: 'Explore Projects', btn1To: '/portfolio',
  btn2Label: 'Contact Us', btn2To: '/contact',
  order: '0',
};

export default function Sliders() {
  const [sliders, setSliders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const fetchSliders = async () => {
    try {
      const data = await getDocuments('sliders', { sortBy: 'order', sortOrder: 'asc' });
      setSliders(data);
    } catch { toast.error('Failed to load sliders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSliders(); }, []);

  const handleOpenModal = (slider = null) => {
    if (slider) {
      setEditingItem(slider);
      setFormData({
        tag: slider.tag || '', title: slider.title || '', titleAlt: slider.titleAlt || '',
        subtitle: slider.subtitle || '',
        btn1Label: slider.btn1?.label || 'Explore Projects',
        btn1To: slider.btn1?.to || '/portfolio',
        btn2Label: slider.btn2?.label || 'Contact Us',
        btn2To: slider.btn2?.to || '/contact',
        order: (slider.order ?? 0).toString(),
      });
      setImagePreview(slider.image || null);
    } else {
      setEditingItem(null);
      setFormData(defaultForm);
      setImagePreview(null);
    }
    setImageFile(null);
    setIsModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let imageUrl = editingItem?.image || null;
      let imagePath = editingItem?.imagePath || null;

      if (imageFile) {
        if (imagePath) await deleteImage(imagePath);
        const result = await uploadImage(imageFile, 'sliders');
        imageUrl = result.url;
        imagePath = result.path;
        toast.loading('Uploading image...', { id: 'upload' });
      }

      const data = {
        tag: formData.tag,
        title: formData.title,
        titleAlt: formData.titleAlt,
        subtitle: formData.subtitle,
        btn1: { label: formData.btn1Label, to: formData.btn1To },
        btn2: { label: formData.btn2Label, to: formData.btn2To },
        order: parseInt(formData.order) || 0,
        image: imageUrl,
        imagePath,
      };

      if (editingItem) {
        await updateDocument('sliders', editingItem.id, data);
        toast.success('Slider updated!', { id: 'upload' });
      } else {
        await addDocument('sliders', data);
        toast.success('Slider created!', { id: 'upload' });
      }
      setIsModalOpen(false);
      fetchSliders();
    } catch (err) {
      toast.error('Error saving slider: ' + err.message, { id: 'upload' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slider) => {
    if (!window.confirm('Delete this slide?')) return;
    try {
      if (slider.imagePath) await deleteImage(slider.imagePath);
      await deleteDocument('sliders', slider.id);
      toast.success('Slide deleted');
      setSliders(prev => prev.filter(s => s.id !== slider.id));
    } catch { toast.error('Failed to delete slide'); }
  };

  const set = (field) => (e) => setFormData(f => ({ ...f, [field]: e.target.value }));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Hero Sliders</h1>
        <button onClick={() => handleOpenModal()} className="btn-primary">
          <FiPlus /> Add Slide
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="card h-64 animate-pulse bg-gray-200 rounded-xl" />)}
        </div>
      ) : sliders.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <FiImage size={48} className="mx-auto mb-3" />
          <p>No sliders yet.</p>
          <button 
            onClick={async () => {
              const demoData = [
                { tag: 'Luxury Residences', title: 'Building Your', titleAlt: 'Dream Home', subtitle: 'From foundation to finishing, we craft homes that define elegance and comfort for the discerning client.', order: 1, btn1: { label: 'Explore Projects', to: '/portfolio' }, btn2: { label: 'Contact Us', to: '/contact' }, image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920&q=90' },
                { tag: 'Commercial Excellence', title: 'Modern Construction', titleAlt: 'For Modern Living', subtitle: 'Residential • Commercial • Renovation — All Under One Roof', order: 2, btn1: { label: 'Our Services', to: '/services' }, btn2: { label: 'Get Quote', to: '/quote' }, image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1920&q=90' },
                { tag: 'Interior Design', title: 'Luxury Bungalow &', titleAlt: 'Interior Designs', subtitle: 'Creative Spaces With Smart Planning & Vastu Expertise', order: 3, btn1: { label: 'View Portfolio', to: '/portfolio' }, btn2: { label: 'Free Consultation', to: '/contact' }, image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1920&q=90' }
              ];
              setSaving(true);
              try {
                for (const item of demoData) {
                  await addDocument('sliders', item);
                }
                toast.success('Slider demo data imported!');
                fetchSliders();
              } catch { toast.error('Failed to import'); }
              finally { setSaving(false); }
            }}
            className="mt-4 text-gold hover:underline font-medium"
          >
            Import Demo Sliders
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sliders.map((slide) => (
            <div key={slide.id} className="card overflow-hidden !p-0 flex flex-col">
              <div className="h-48 bg-gray-200 relative group">
                {slide.image ? (
                  <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-400"><FiImage size={48} /></div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <button onClick={() => handleOpenModal(slide)} className="bg-white p-2 rounded-full text-blue-600 hover:scale-110 transition-transform"><FiEdit2 /></button>
                  <button onClick={() => handleDelete(slide)} className="bg-white p-2 rounded-full text-red-600 hover:scale-110 transition-transform"><FiTrash2 /></button>
                </div>
              </div>
              <div className="p-4 flex-1">
                <div className="text-xs text-gold font-bold mb-1 uppercase tracking-wider">{slide.tag}</div>
                <h3 className="font-bold text-lg leading-tight mb-1">{slide.title} <span className="text-gold">{slide.titleAlt}</span></h3>
                <p className="text-sm text-gray-500 line-clamp-2">{slide.subtitle}</p>
                <div className="mt-3 text-xs text-gray-400">Order: {slide.order}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold">{editingItem ? 'Edit Slide' : 'Add New Slide'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FiX size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tag</label>
                  <input type="text" className="input-field" required value={formData.tag} onChange={set('tag')} placeholder="e.g. Luxury Residences" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Order</label>
                  <input type="number" className="input-field" required value={formData.order} onChange={set('order')} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input type="text" className="input-field" required value={formData.title} onChange={set('title')} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title Alt (Gold colored)</label>
                  <input type="text" className="input-field" required value={formData.titleAlt} onChange={set('titleAlt')} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
                <textarea className="input-field h-24" required value={formData.subtitle} onChange={set('subtitle')} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="border p-4 rounded-md space-y-2">
                  <h4 className="text-sm font-bold">Button 1 (Primary)</h4>
                  <input type="text" placeholder="Label" className="input-field" value={formData.btn1Label} onChange={set('btn1Label')} />
                  <input type="text" placeholder="/portfolio" className="input-field" value={formData.btn1To} onChange={set('btn1To')} />
                </div>
                <div className="border p-4 rounded-md space-y-2">
                  <h4 className="text-sm font-bold">Button 2 (Outline)</h4>
                  <input type="text" placeholder="Label" className="input-field" value={formData.btn2Label} onChange={set('btn2Label')} />
                  <input type="text" placeholder="/contact" className="input-field" value={formData.btn2To} onChange={set('btn2To')} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Background Image</label>
                <input type="file" accept="image/*" onChange={handleImageChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-gold file:text-white hover:file:opacity-90" />
                {imagePreview && (
                  <div className="mt-3 h-40 rounded-lg overflow-hidden">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editingItem ? 'Update Slide' : 'Save Slide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
