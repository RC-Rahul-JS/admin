// admin/src/pages/Testimonials.jsx
import { useState, useEffect } from 'react';
import { getDocuments, addDocument, updateDocument, deleteDocument } from '../firebase/firestore';
import { uploadImage, deleteImage } from '../firebase/storage';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiUser, FiX, FiStar, FiCheck, FiX as FiClose } from 'react-icons/fi';
import DetailDrawer from '../components/DetailDrawer';

const defaultForm = { clientName: '', designation: '', company: '', rating: '5', review: '', approved: false, type: 'admin' };

export default function Testimonials() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [viewItem, setViewItem] = useState(null);

  const fetchTestimonials = async () => {
    try {
      const data = await getDocuments('testimonials', { sortBy: 'createdAt', sortOrder: 'desc' });
      setTestimonials(data);
    } catch { toast.error('Failed to load testimonials'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTestimonials(); }, []);

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({ clientName: item.clientName || '', designation: item.designation || '', company: item.company || '', rating: (item.rating || 5).toString(), review: (item.review || item.message || ''), approved: item.approved || false, type: item.type || 'admin' });
      setImagePreview(item.image || null);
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
        const result = await uploadImage(imageFile, 'testimonials');
        imageUrl = result.url; imagePath = result.path;
      }
      const data = { ...formData, rating: parseInt(formData.rating) || 5, image: imageUrl, imagePath };
      if (editingItem) {
        await updateDocument('testimonials', editingItem.id, data);
        toast.success('Testimonial updated!');
      } else {
        await addDocument('testimonials', data);
        toast.success('Testimonial added!');
      }
      setIsModalOpen(false);
      fetchTestimonials();
    } catch (err) { toast.error('Error: ' + err.message); }
    finally { setSaving(false); }
  };

  const toggleApprove = async (item) => {
    try {
      await updateDocument('testimonials', item.id, { approved: !item.approved });
      setTestimonials(prev => prev.map(t => t.id === item.id ? { ...t, approved: !t.approved } : t));
      toast.success(item.approved ? 'Hidden from website' : 'Approved & visible on website');
    } catch { toast.error('Failed to update'); }
  };

  const handleDelete = async (item) => {
    if (!window.confirm('Delete this testimonial?')) return;
    try {
      if (item.imagePath) await deleteImage(item.imagePath);
      await deleteDocument('testimonials', item.id);
      toast.success('Deleted');
      setTestimonials(prev => prev.filter(t => t.id !== item.id));
    } catch { toast.error('Failed to delete'); }
  };

  const set = (field) => (e) => setFormData(f => ({ ...f, [field]: e.target.value }));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Testimonials</h1>
        <button onClick={() => handleOpenModal()} className="btn-primary"><FiPlus /> Add Testimonial</button>
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="card h-24 animate-pulse bg-gray-200 rounded-xl" />)}</div>
      ) : testimonials.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <FiStar size={48} className="mx-auto mb-3" />
          <p>No testimonials yet.</p>
          <button 
            onClick={async () => {
              const demoData = [
                { clientName: 'Rajesh Sharma', designation: 'Business Owner', company: 'The Royal Villas, Pune', rating: 5, image: 'https://randomuser.me/api/portraits/men/32.jpg', review: 'BuildCraft exceeded every expectation. They built our dream villa with flawless craftsmanship. The team was transparent, professional, and delivered on time. I highly recommend them for luxury residential projects.', approved: true, type: 'admin' },
                { clientName: 'Priya Desai', designation: 'Software Engineer', company: 'Luxe Interior Suite, Pune', rating: 5, image: 'https://randomuser.me/api/portraits/women/44.jpg', review: 'The interior design team completely transformed my apartment! Their attention to detail and understanding of my style was impeccable. Every corner reflects elegance and sophistication. Worth every rupee!', approved: true, type: 'admin' },
                { clientName: 'Dr. Vikram Patil', designation: 'Cardiologist', company: 'Sunrise Bungalow, Nashik', rating: 5, image: 'https://randomuser.me/api/portraits/men/55.jpg', review: "Our bungalow came out exactly as we envisioned — actually even better! The Vastu consultation was thorough and the construction quality is top-notch. We've received so many compliments from neighbors and guests.", approved: true, type: 'admin' },
                { clientName: 'Sunita Kulkarni', designation: 'Homemaker', company: 'Heritage Home Renovation, Aurangabad', rating: 5, image: 'https://randomuser.me/api/portraits/women/68.jpg', review: 'Our home renovation was handled with so much care and respect for our heritage. They managed to modernize the entire home while keeping the original soul intact. The project manager was always reachable and responsive.', approved: true, type: 'admin' },
                { clientName: 'Amit Joshi', designation: 'Entrepreneur', company: 'Serene Garden Home, Lonavala', rating: 5, image: 'https://randomuser.me/api/portraits/men/76.jpg', review: "The panoramic villa they built for us in Lonavala is a true masterpiece. From the infinity pool to the smart home automation system — every single detail is perfect. BuildCraft's team is truly world-class!", approved: true, type: 'admin' },
                { clientName: 'Deepak Mehra', designation: 'Corporate Director', company: 'TechHub Commercial Tower, Mumbai', rating: 5, image: 'https://randomuser.me/api/portraits/men/90.jpg', review: 'We hired BuildCraft for our office tower project and they delivered a stunning 8-storey commercial building under budget and 2 weeks ahead of schedule. Professional, reliable, and simply outstanding.', approved: true, type: 'admin' },
                { clientName: 'Ananya Reddy', designation: 'Fashion Designer', company: 'Boutique Studio Interior, Hyderabad', rating: 5, image: 'https://randomuser.me/api/portraits/women/22.jpg', review: 'I wanted a creative studio that matches my design sensibility and they nailed it completely. The use of natural light, custom shelving, and minimalist palette is exactly what I had dreamed of. Absolutely love my new workspace!', approved: true, type: 'admin' },
                { clientName: 'Sanjay Gupta', designation: 'Real Estate Developer', company: 'Grand Meridian Towers, Nagpur', rating: 5, image: 'https://randomuser.me/api/portraits/men/38.jpg', review: 'As a developer, I have high standards. BuildCraft met every single one. The structural quality, timeline adherence, and communication were exemplary. We will definitely be partnering for all future projects.', approved: true, type: 'admin' },
                { clientName: 'Meera Iyer', designation: 'School Principal', company: '4BHK Family Home, Pune', rating: 4, image: 'https://randomuser.me/api/portraits/women/50.jpg', review: 'Our family home is exactly what we always wanted — spacious, warm, and Vastu-compliant. The team listened to every requirement patiently. Minor delays aside, the final result is breathtaking and we could not be happier.', approved: true, type: 'admin' },
                { clientName: 'Harish Nair', designation: 'IT Manager', company: 'Smart Home Renovation, Kochi', rating: 5, image: 'https://randomuser.me/api/portraits/men/44.jpg', review: 'They integrated a complete smart home system into our renovation seamlessly. Voice-controlled lights, automated curtains, CCTV — everything works perfectly. The team was very knowledgeable about the latest technology.', approved: true, type: 'admin' },
                { clientName: 'Rekha Patel', designation: 'Restaurant Owner', company: 'Metro Dining Interior, Vadodara', rating: 5, image: 'https://randomuser.me/api/portraits/women/80.jpg', review: 'The interior design they created for my restaurant is getting compliments every single day from customers. The warm lighting, brick accent walls, and custom furniture pieces are just perfect. Our footfall has increased 40% since reopening!', approved: true, type: 'admin' },
                { clientName: 'Col. Arvind Thakur (Retd.)', designation: 'Defence Officer', company: 'Vastu Bungalow, Pune', rating: 5, image: 'https://randomuser.me/api/portraits/men/67.jpg', review: 'Discipline, precision, and quality — BuildCraft matches all three values that I hold dear. The construction was clean, organized, and completed exactly on schedule. The Vastu-compliant design has truly brought peace and positivity to our home.', approved: true, type: 'admin' }
              ];
              setSaving(true);
              try {
                for (const item of demoData) {
                  await addDocument('testimonials', item);
                }
                toast.success('Demo data imported!');
                fetchTestimonials();
              } catch { toast.error('Failed to import'); }
              finally { setSaving(false); }
            }}
            className="mt-4 text-gold hover:underline font-medium"
          >
            Import Demo Data
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {testimonials.map(item => (
            <div
              key={item.id}
              onClick={() => setViewItem(item)}
              className={`card !p-3 flex items-center gap-3 cursor-pointer hover:border-gold/40 hover:shadow-sm transition-all group border-l-4 ${item.approved ? 'border-l-green-400' : 'border-l-gray-200'}`}
            >
              <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                {item.image
                  ? <img src={item.image} alt={item.clientName} className="w-full h-full object-cover" />
                  : <div className="flex items-center justify-center h-full text-gray-400 font-bold text-sm">{(item.clientName || '?')[0]}</div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm truncate group-hover:text-gold transition-colors">{item.clientName || item.name}</p>
                <p className="text-xs text-gray-400 truncate">{item.designation} {item.company && `· ${item.company}`}</p>
              </div>
              <div className="flex items-center gap-0.5 flex-shrink-0">
                {[...Array(5)].map((_, i) => <FiStar key={i} size={10} className={i < item.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />)}
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${item.approved ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {item.approved ? 'Live' : 'Hidden'}
              </span>
              <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
                <button onClick={() => toggleApprove(item)} title={item.approved ? 'Hide' : 'Approve'}
                  className={`p-1.5 rounded ${item.approved ? 'text-orange-500 hover:bg-orange-50' : 'text-green-600 hover:bg-green-50'}`}>
                  {item.approved ? <FiClose size={13}/> : <FiCheck size={13}/>}
                </button>
                <button onClick={() => handleOpenModal(item)} className="text-blue-600 p-1.5 hover:bg-blue-50 rounded"><FiEdit2 size={13}/></button>
                <button onClick={() => handleDelete(item)} className="text-red-600 p-1.5 hover:bg-red-50 rounded"><FiTrash2 size={13}/></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
              <h2 className="text-xl font-bold">{editingItem ? 'Edit Testimonial' : 'Add Testimonial'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FiX size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Client Name</label><input type="text" className="input-field" required value={formData.clientName} onChange={set('clientName')} /></div>
                <div><label className="label">Rating (1-5)</label>
                  <select className="input-field" value={formData.rating} onChange={set('rating')}>
                    {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Designation</label><input type="text" className="input-field" value={formData.designation} onChange={set('designation')} placeholder="Homeowner" /></div>
                <div><label className="label">Company (optional)</label><input type="text" className="input-field" value={formData.company} onChange={set('company')} /></div>
              </div>
              <div><label className="label">Review</label><textarea className="input-field h-28" required value={formData.review} onChange={set('review')} /></div>
              <div>
                <label className="label">Client Photo</label>
                <input type="file" accept="image/*" onChange={e => { setImageFile(e.target.files[0]); setImagePreview(URL.createObjectURL(e.target.files[0])); }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-gold file:text-white hover:file:opacity-90" />
                {imagePreview && <div className="mt-3 w-20 h-20 rounded-full overflow-hidden"><img src={imagePreview} alt="Preview" className="w-full h-full object-cover" /></div>}
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="approved" checked={formData.approved} onChange={e => setFormData(f => ({...f, approved: e.target.checked}))} className="w-4 h-4" />
                <label htmlFor="approved" className="text-sm font-medium text-gray-700">Approve & show on website</label>
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editingItem ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Detail Drawer ── */}
      <DetailDrawer isOpen={!!viewItem} onClose={() => setViewItem(null)} title={viewItem?.clientName || 'Testimonial'}>
        {viewItem && (
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-100 flex-shrink-0">
                {viewItem.image
                  ? <img src={viewItem.image} alt={viewItem.clientName} className="w-full h-full object-cover" />
                  : <div className="flex items-center justify-center h-full text-gray-500 text-2xl font-bold">{(viewItem.clientName || '?')[0]}</div>}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{viewItem.clientName || viewItem.name}</h2>
                <p className="text-sm text-gray-500">{viewItem.designation} {viewItem.company && `· ${viewItem.company}`}</p>
                <div className="flex items-center gap-1 mt-1">
                  {[...Array(5)].map((_, i) => <FiStar key={i} size={14} className={i < viewItem.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />)}
                  <span className="text-xs text-gray-400 ml-1">{viewItem.rating}/5</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${viewItem.approved ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {viewItem.approved ? '● Approved & Live' : '○ Hidden'}
              </span>
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${viewItem.type === 'public' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                {viewItem.type === 'public' ? 'Public Submission' : 'Admin Added'}
              </span>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-gray-700 text-sm leading-relaxed italic">"{viewItem.review || viewItem.message}"</p>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => { setViewItem(null); handleOpenModal(viewItem); }} className="btn-primary flex-1 justify-center text-sm"><FiEdit2 size={14} /> Edit</button>
              <button onClick={() => { toggleApprove(viewItem); setViewItem(v => ({...v, approved: !v.approved})); }}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${viewItem.approved ? 'border-orange-300 text-orange-600 hover:bg-orange-50' : 'border-green-300 text-green-600 hover:bg-green-50'}`}>
                {viewItem.approved ? 'Hide' : 'Approve'}
              </button>
              <button onClick={() => { handleDelete(viewItem); setViewItem(null); }} className="px-4 py-2 rounded-lg text-sm border border-red-300 text-red-600 hover:bg-red-50"><FiTrash2 size={14} /></button>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}
