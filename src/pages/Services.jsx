// admin/src/pages/Services.jsx
import { useState, useEffect } from 'react';
import { getDocuments, addDocument, updateDocument, deleteDocument } from '../firebase/firestore';
import { uploadImage, deleteImage } from '../firebase/storage';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiImage, FiX } from 'react-icons/fi';
import DetailDrawer from '../components/DetailDrawer';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

const defaultForm = { title: '', shortDesc: '', description: '', slug: '', features: '', icon: '' };

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [viewItem, setViewItem] = useState(null);

  const fetchServices = async () => {
    try {
      const data = await getDocuments('services', { sortBy: 'order', sortOrder: 'asc' });
      setServices(data);
    } catch { toast.error('Failed to load services'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchServices(); }, []);

  const handleOpenModal = (service = null) => {
    if (service) {
      setEditingItem(service);
      setFormData({
        title: service.title || '', shortDesc: service.shortDesc || '',
        description: service.description || '', slug: service.slug || '',
        features: (service.features || []).join(', '), icon: service.icon || '',
      });
      setImagePreview(service.image || null);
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
        const result = await uploadImage(imageFile, 'services');
        imageUrl = result.url;
        imagePath = result.path;
      }
      const data = {
        title: formData.title, shortDesc: formData.shortDesc,
        description: formData.description, slug: formData.slug,
        features: formData.features.split(',').map(f => f.trim()).filter(Boolean),
        icon: formData.icon, image: imageUrl, imagePath,
      };
      if (editingItem) {
        await updateDocument('services', editingItem.id, data);
        toast.success('Service updated!');
      } else {
        await addDocument('services', data);
        toast.success('Service created!');
      }
      setIsModalOpen(false);
      fetchServices();
    } catch (err) {
      toast.error('Error: ' + err.message);
    } finally { setSaving(false); }
  };

  const handleDelete = async (service) => {
    if (!window.confirm('Delete this service?')) return;
    try {
      if (service.imagePath) await deleteImage(service.imagePath);
      await deleteDocument('services', service.id);
      toast.success('Service deleted');
      setServices(prev => prev.filter(s => s.id !== service.id));
    } catch { toast.error('Failed to delete'); }
  };

  const set = (field) => (e) => setFormData(f => ({ ...f, [field]: e.target.value }));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Services</h1>
        <button onClick={() => handleOpenModal()} className="btn-primary"><FiPlus /> Add Service</button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => <div key={i} className="card h-56 animate-pulse bg-gray-200 rounded-xl" />)}
        </div>
      ) : services.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <FiImage size={48} className="mx-auto mb-3" />
          <p>No services yet.</p>
          <button 
            onClick={async () => {
              const demoData = [
                {
                  title: 'Architecture', slug: 'architecture', icon: 'FaDraftingCompass', order: 1,
                  shortDesc: 'Innovative architectural designs that blend aesthetics with functionality for timeless spaces.',
                  description: 'Our architecture services deliver innovative, sustainable, and beautiful designs tailored to your vision. From concept to blueprint, we bring your dream space to life.',
                  features: ['3D Visualization', 'Sustainable Design', 'Space Planning', 'Blueprint Drafting'],
                  image: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&q=80'
                },
                {
                  title: 'Construction', slug: 'construction', icon: 'FaHardHat', order: 2,
                  shortDesc: 'Full-scale construction services using premium materials and expert craftsmanship.',
                  description: 'We manage end-to-end construction projects with precision. Our team ensures quality, safety, and timely delivery using the latest techniques and materials.',
                  features: ['Structural Engineering', 'Quality Materials', 'Safety Compliance', 'Project Management'],
                  image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80'
                },
                {
                  title: 'Renovation', slug: 'renovation', icon: 'FaWrench', order: 3,
                  shortDesc: 'Transform your existing spaces with our expert renovation and remodeling services.',
                  description: 'Revitalize your home or office with modern renovation solutions. We handle everything from partial upgrades to complete structural transformations.',
                  features: ['Kitchen Remodel', 'Bathroom Renovation', 'Flooring', 'Structural Changes'],
                  image: 'https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?w=800&q=80'
                },
                {
                  title: 'Vastu Consultant', slug: 'vastu', icon: 'FaYinYang', order: 4,
                  shortDesc: 'Align your space with ancient Vastu principles for harmony, prosperity, and positivity.',
                  description: 'Our certified Vastu experts analyze your plot, home, or office to ensure ideal energy flow, directional alignment, and spatial harmony per Vastu Shastra.',
                  features: ['Plot Analysis', 'Direction Guidance', 'Room Placement', 'Remedies & Corrections'],
                  image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80'
                },
                {
                  title: 'Interior Design', slug: 'interior', icon: 'FaCouch', order: 5,
                  shortDesc: 'Stunning interiors that reflect your personality — from minimalist to luxurious.',
                  description: "We create interiors that tell your story. Combining art, functionality, and premium materials, our designers craft spaces you'll love living in.",
                  features: ['3D Interior Render', 'Furniture Design', 'Lighting Design', 'Color Consultation'],
                  image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80'
                },
                {
                  title: 'Structural Design', slug: 'structural', icon: 'FaCubes', order: 6,
                  shortDesc: 'Safe, certified structural designs that form the backbone of your construction project.',
                  description: 'Our structural engineers design robust frameworks for buildings of all sizes. We ensure compliance with Indian building codes and seismic safety standards.',
                  features: ['Load Analysis', 'Foundation Design', 'Seismic Safety', 'BIS Compliance'],
                  image: 'https://images.unsplash.com/photo-1453090927415-5f45085b65c0?w=800&q=80'
                },
                {
                  title: 'Home Construction', slug: 'home-construction', icon: 'FaHome', order: 7,
                  shortDesc: 'Build your dream home from scratch with our expert home construction services.',
                  description: 'From site preparation to final finishing, we handle your home construction with meticulous care, premium materials, and skilled craftsmen.',
                  features: ['Custom Floor Plans', 'Premium Materials', 'Smart Home Ready', 'Warranty Support'],
                  image: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800&q=80'
                },
                {
                  title: 'Commercial Projects', slug: 'commercial', icon: 'FaBuilding', order: 8,
                  shortDesc: 'Large-scale commercial construction for offices, malls, hospitals, and more.',
                  description: 'We deliver commercial construction on budget and on schedule. From offices to retail spaces, our team handles projects of any scale with excellence.',
                  features: ['High-Rise Buildings', 'Office Complexes', 'Retail Spaces', 'Industrial Units'],
                  image: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80'
                },
                {
                  title: 'Bungalow Design', slug: 'bungalow', icon: 'FaHouseUser', order: 9,
                  shortDesc: 'Exclusive bungalow designs that combine luxury living with architectural excellence.',
                  description: 'Our bungalow design service creates exclusive, personalized homes. From classic colonial to ultra-modern, we design bungalows that define luxury.',
                  features: ['Custom Elevation', 'Landscape Design', 'Swimming Pool', 'Smart Home Systems'],
                  image: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80'
                },
                {
                  title: 'Turnkey Projects', slug: 'turnkey', icon: 'FaKey', order: 10,
                  shortDesc: 'Complete turnkey solutions — design to delivery, all under one roof.',
                  description: 'With our turnkey project service, you get a fully completed, move-in-ready space. We manage every aspect from design and construction to interior finishing.',
                  features: ['Single-Point Responsibility', 'Transparent Pricing', 'On-Time Delivery', 'Post-Handover Support'],
                  image: 'https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?w=800&q=80'
                }
              ];
              setSaving(true);
              try {
                for (const item of demoData) {
                  await addDocument('services', item);
                }
                toast.success('All Services demo data imported!');
                fetchServices();
              } catch { toast.error('Failed to import'); }
              finally { setSaving(false); }
            }}
            className="mt-4 text-gold hover:underline font-medium"
          >
            Import Demo Services
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {services.map(service => (
            <div
              key={service.id}
              onClick={() => setViewItem(service)}
              className="card !p-3 flex items-center gap-3 cursor-pointer hover:border-gold/40 hover:shadow-sm transition-all group"
            >
              <div className="w-14 h-10 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                {service.image
                  ? <img src={service.image} alt={service.title} className="w-full h-full object-cover" />
                  : <div className="flex items-center justify-center h-full text-gray-300"><FiImage size={16} /></div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm truncate group-hover:text-gold transition-colors">{service.title}</p>
                <p className="text-xs text-gray-400 truncate">{service.shortDesc}</p>
              </div>
              <span className="text-xs text-gray-400 font-mono flex-shrink-0">/{service.slug}</span>
              <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
                <button onClick={() => handleOpenModal(service)} className="text-blue-600 p-1.5 hover:bg-blue-50 rounded"><FiEdit2 size={14}/></button>
                <button onClick={() => handleDelete(service)} className="text-red-600 p-1.5 hover:bg-red-50 rounded"><FiTrash2 size={14}/></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
              <h2 className="text-xl font-bold">{editingItem ? 'Edit Service' : 'Add Service'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FiX size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input type="text" className="input-field" required value={formData.title} onChange={set('title')} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Slug (URL)</label>
                  <input type="text" className="input-field" required value={formData.slug} onChange={set('slug')} placeholder="e.g. residential-construction" /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
                <input type="text" className="input-field" required value={formData.shortDesc} onChange={set('shortDesc')} /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Full Description</label>
                <div className="quill-editor">
                  <ReactQuill 
                    theme="snow" 
                    value={formData.description} 
                    onChange={(val) => setFormData(f => ({ ...f, description: val }))} 
                    className="h-48 mb-12"
                  />
                </div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Features (comma separated)</label>
                <input type="text" className="input-field" value={formData.features} onChange={set('features')} placeholder="Feature 1, Feature 2, Feature 3" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Icon (react-icons name, e.g. FaHome)</label>
                <input type="text" className="input-field" value={formData.icon} onChange={set('icon')} placeholder="FaBuilding" /></div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
                <input type="file" accept="image/*" onChange={e => { setImageFile(e.target.files[0]); setImagePreview(URL.createObjectURL(e.target.files[0])); }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-gold file:text-white hover:file:opacity-90" />
                {imagePreview && <div className="mt-3 h-32 w-32 rounded-lg overflow-hidden"><img src={imagePreview} alt="Preview" className="w-full h-full object-cover" /></div>}
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editingItem ? 'Update' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Detail Drawer ── */}
      <DetailDrawer isOpen={!!viewItem} onClose={() => setViewItem(null)} title={viewItem?.title || 'Service Detail'}>
        {viewItem && (
          <div>
            {viewItem.image && <div className="h-52 overflow-hidden"><img src={viewItem.image} alt={viewItem.title} className="w-full h-full object-cover" /></div>}
            <div className="p-6 space-y-4">
              <h2 className="text-xl font-bold text-gray-900">{viewItem.title}</h2>
              <p className="text-xs text-gray-400 font-mono bg-gray-50 rounded px-3 py-1.5">/{viewItem.slug}</p>
              {viewItem.shortDesc && <p className="text-gray-600 text-sm italic border-l-4 border-gold pl-3">{viewItem.shortDesc}</p>}
              {viewItem.description && (
                <div 
                  className="text-gray-700 text-sm leading-relaxed max-h-60 overflow-y-auto pr-2 border-l-4 border-gold pl-3"
                  dangerouslySetInnerHTML={{ __html: viewItem.description }}
                />
              )}
              {viewItem.features && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Features</p>
                  <div className="flex flex-wrap gap-2">
                    {(Array.isArray(viewItem.features) ? viewItem.features : viewItem.features.split(',')).map(f => (
                      <span key={f} className="text-xs bg-gold/10 text-yellow-700 px-2.5 py-1 rounded-full font-medium">{f.trim()}</span>
                    ))}
                  </div>
                </div>
              )}
              {viewItem.icon && <p className="text-xs text-gray-400">Icon: <span className="font-mono text-gray-700">{viewItem.icon}</span></p>}
              <div className="flex gap-3 pt-2">
                <button onClick={() => { setViewItem(null); handleOpenModal(viewItem); }} className="btn-primary flex-1 justify-center text-sm"><FiEdit2 size={14} /> Edit</button>
                <button onClick={() => { handleDelete(viewItem); setViewItem(null); }} className="px-4 py-2 rounded-lg text-sm border border-red-300 text-red-600 hover:bg-red-50"><FiTrash2 size={14} /></button>
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}
