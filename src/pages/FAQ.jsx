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
                <button onClick={() => handleOpenModal()} className="btn-primary flex items-center gap-2"><FiPlus /> Add New</button>
      </div>
      {loading ? (
        <div className="p-8 text-center text-gray-500">Loading...</div>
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
