// admin/src/pages/FAQ.jsx
import { useState, useEffect } from 'react';
import { getDocuments, addDocument, updateDocument, deleteDocument } from '../firebase/firestore';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiChevronDown, FiChevronUp } from 'react-icons/fi';

const defaultForm = { question: '', answer: '', category: 'general', order: '0' };

export default function FAQ() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [expandedId, setExpandedId] = useState(null);

  const fetchFaqs = async () => {
    try {
      const data = await getDocuments('faq', { sortBy: 'order', sortOrder: 'asc' });
      setFaqs(data);
    } catch { toast.error('Failed to load FAQs'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchFaqs(); }, []);

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({ question: item.question || '', answer: item.answer || '', category: item.category || 'general', order: (item.order ?? 0).toString() });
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
      const data = { ...formData, order: parseInt(formData.order) || 0 };
      if (editingItem) {
        await updateDocument('faq', editingItem.id, data);
        toast.success('FAQ updated!');
      } else {
        await addDocument('faq', data);
        toast.success('FAQ added!');
      }
      setIsModalOpen(false);
      fetchFaqs();
    } catch (err) { toast.error('Error: ' + err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this FAQ?')) return;
    try {
      await deleteDocument('faq', id);
      toast.success('FAQ deleted');
      setFaqs(prev => prev.filter(f => f.id !== id));
    } catch { toast.error('Failed to delete'); }
  };

  const set = (field) => (e) => setFormData(f => ({ ...f, [field]: e.target.value }));

  const categories = [...new Set(faqs.map(f => f.category))];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">FAQ Management</h1>
        <button onClick={() => handleOpenModal()} className="btn-primary"><FiPlus /> Add FAQ</button>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="card h-16 animate-pulse bg-gray-200 rounded-xl" />)}</div>
      ) : faqs.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <p className="text-4xl mb-3">❓</p>
          <p>No FAQs yet.</p>
          <button 
            onClick={async () => {
              const demoData = [
                { question: 'How much does home construction cost in Maharashtra?', answer: 'Construction cost varies based on design, materials, and location. Typically, residential construction ranges from ₹1,800 to ₹3,500 per sq.ft. Premium construction with luxury finishes can go up to ₹5,000+ per sq.ft. We provide a detailed, transparent quote after an initial site visit and consultation.', category: 'pricing', order: 1 },
                { question: 'How long does it take to build a house?', answer: 'A standard 2,000-3,000 sq.ft residential home typically takes 12-18 months from design approval to handover. Larger bungalows may take 18-24 months. We provide a detailed project timeline before starting and keep you updated throughout the construction process.', category: 'process', order: 2 },
                { question: 'Do you provide Vastu-compliant designs?', answer: 'Absolutely! All our residential designs are Vastu-compliant by default. Our dedicated Vastu consultant works alongside architects from the planning stage to ensure optimal room placement, entry points, and spatial arrangements for positive energy flow.', category: 'general', order: 3 },
                { question: 'What materials do you use for construction?', answer: 'We use only ISI-certified, high-quality materials including premium TMT steel, AAC blocks or Fly-ash bricks, OPC/PPC cement from reputed brands, and branded plumbing/electrical fittings. We provide full material transparency and can customize material choices to match your budget and preferences.', category: 'general', order: 4 },
                { question: 'Do you handle government approvals and permits?', answer: 'Yes, we manage the complete approval process including building plan sanction, RERA registration (if applicable), environmental clearances, and completion certificates. Our documentation team is well-versed with local municipal corporation requirements.', category: 'process', order: 5 },
                { question: 'Can you renovate an old house without demolishing it?', answer: 'Yes! We specialize in renovation projects that preserve the original structure while adding modern elements. Our structural engineers first assess the existing foundation and structure, then recommend the best renovation approach.', category: 'general', order: 6 },
                { question: 'Do you offer interior design as part of the construction package?', answer: 'Yes, we offer complete turnkey packages that include construction + interior design. You can also opt for interior design as a standalone service. Our designers coordinate closely with the construction team for seamless integration.', category: 'general', order: 7 },
                { question: 'What is a turnkey project?', answer: 'A turnkey project means we handle everything — from architectural design and structural work to interior finishing, plumbing, electrical, painting, and furniture — delivering a fully move-in-ready property. You just need to "turn the key" and walk in!', category: 'general', order: 8 }
              ];
              setSaving(true);
              try {
                for (const item of demoData) {
                  await addDocument('faq', item);
                }
                toast.success('All FAQ demo data imported!');
                fetchFaqs();
              } catch { toast.error('Failed to import'); }
              finally { setSaving(false); }
            }}
            className="mt-4 text-gold hover:underline font-medium"
          >
            Import Demo FAQs
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {faqs.map(faq => (
            <div key={faq.id} className="card !p-0 overflow-hidden">
              <div className="flex items-center p-4 gap-3 cursor-pointer hover:bg-gray-50"
                onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}>
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full capitalize flex-shrink-0">{faq.category}</span>
                <span className="font-medium text-gray-900 flex-1">{faq.question}</span>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button onClick={e => { e.stopPropagation(); handleOpenModal(faq); }} className="text-blue-600 p-1.5 hover:bg-blue-50 rounded"><FiEdit2 size={14}/></button>
                  <button onClick={e => { e.stopPropagation(); handleDelete(faq.id); }} className="text-red-600 p-1.5 hover:bg-red-50 rounded"><FiTrash2 size={14}/></button>
                  {expandedId === faq.id ? <FiChevronUp className="text-gray-400" /> : <FiChevronDown className="text-gray-400" />}
                </div>
              </div>
              {expandedId === faq.id && (
                <div className="px-4 pb-4 pt-0 text-sm text-gray-600 border-t bg-gray-50">
                  <p className="pt-3">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold">{editingItem ? 'Edit FAQ' : 'Add FAQ'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FiX size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Category</label>
                  <input type="text" className="input-field" value={formData.category} onChange={set('category')} placeholder="general, pricing, process" list="categories-list" />
                  <datalist id="categories-list">{categories.map(c => <option key={c} value={c} />)}</datalist>
                </div>
                <div><label className="label">Order</label><input type="number" className="input-field" value={formData.order} onChange={set('order')} /></div>
              </div>
              <div><label className="label">Question</label><input type="text" className="input-field" required value={formData.question} onChange={set('question')} /></div>
              <div><label className="label">Answer</label><textarea className="input-field h-32" required value={formData.answer} onChange={set('answer')} /></div>
              <div className="pt-4 flex justify-end gap-3 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editingItem ? 'Update' : 'Add FAQ'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
