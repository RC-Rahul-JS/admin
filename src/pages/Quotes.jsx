// admin/src/pages/Quotes.jsx
import { useState, useEffect } from 'react';
import { getDocuments, updateDocument, deleteDocument } from '../firebase/firestore';
import toast from 'react-hot-toast';
import { FiFileText, FiTrash2, FiCheck, FiPhone, FiMail, FiUser, FiHome, FiMapPin, FiCalendar, FiDollarSign } from 'react-icons/fi';

export default function Quotes() {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedQuote, setSelectedQuote] = useState(null);

  const fetchQuotes = async () => {
    try {
      const data = await getDocuments('quotes', { sortBy: 'createdAt', sortOrder: 'desc' });
      setQuotes(data);
    } catch { toast.error('Failed to load quotes'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchQuotes(); }, []);

  const markStatus = async (quote, status) => {
    try {
      await updateDocument('quotes', quote.id, { status });
      setQuotes(prev => prev.map(q => q.id === quote.id ? { ...q, status } : q));
      if (selectedQuote?.id === quote.id) setSelectedQuote({ ...quote, status });
      toast.success(`Quote marked as ${status}`);
    } catch { toast.error('Failed to update status'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this quote request?')) return;
    try {
      await deleteDocument('quotes', id);
      toast.success('Quote deleted');
      setQuotes(prev => prev.filter(q => q.id !== id));
      if (selectedQuote?.id === id) setSelectedQuote(null);
    } catch { toast.error('Failed to delete'); }
  };

  const filtered = filter === 'pending' ? quotes.filter(q => q.status === 'Pending') : filter === 'contacted' ? quotes.filter(q => q.status === 'Contacted') : quotes;
  const pendingCount = quotes.filter(q => q.status === 'Pending').length;

  const formatDate = (ts) => {
    if (!ts) return 'N/A';
    const d = new Date(ts);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const fmt = v => v >= 10000000 ? `₹${(v / 10000000).toFixed(1)} Cr` : `₹${(v / 100000).toFixed(0)} L`;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Project Quote Requests</h1>
          {pendingCount > 0 && <p className="text-sm text-red-500 mt-0.5">{pendingCount} new request{pendingCount > 1 ? 's' : ''}</p>}
        </div>
        <div className="flex gap-2">
          {['all', 'pending', 'contacted'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize ${filter === f ? 'bg-gold text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="card h-24 animate-pulse bg-gray-200 rounded-xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16 text-gray-400"><FiFileText size={48} className="mx-auto mb-3" /><p>No quotes {filter !== 'all' ? `(${filter})` : ''}</p></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* List */}
          <div className="space-y-2">
            {filtered.map(quote => (
              <div key={quote.id}
                onClick={() => setSelectedQuote(quote)}
                className={`card !p-4 cursor-pointer hover:shadow-md transition-all border-l-4 ${selectedQuote?.id === quote.id ? 'border-gold bg-amber-50' : quote.status === 'Pending' ? 'border-red-400 bg-red-50/30' : 'border-gray-200'}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-sm text-gray-900 truncate">{quote.name}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase ${quote.status === 'Pending' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {quote.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mb-1">
                      <FiHome size={10} className="text-gold" />
                      <span className="capitalize">{quote.type}</span> · {quote.area} sqft · {quote.quality}
                    </p>
                    <p className="text-xs font-bold text-gold">{quote.estimateRange}</p>
                    <p className="text-[10px] text-gray-400 mt-2">{formatDate(quote.createdAt)}</p>
                  </div>
                  <button onClick={e => { e.stopPropagation(); handleDelete(quote.id); }} className="text-red-500 p-1.5 hover:bg-red-50 rounded">
                    <FiTrash2 size={14}/>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Detail Panel */}
          <div className="card">
            {selectedQuote ? (
              <div>
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 capitalize">{selectedQuote.type} Quote</h2>
                    <p className="text-xs text-gray-500 mt-1">Ref: {selectedQuote.id}</p>
                  </div>
                  <div className="flex gap-2">
                    {selectedQuote.status === 'Pending' && (
                      <button onClick={() => markStatus(selectedQuote, 'Contacted')} className="flex items-center gap-1.5 text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700">
                        <FiCheck size={14}/> Mark Contacted
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-8">
                  <div className="space-y-4">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Client Info</p>
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2.5 text-sm"><FiUser className="text-gold" size={16}/><span>{selectedQuote.name}</span></div>
                      <div className="flex items-center gap-2.5 text-sm"><FiMail className="text-gold" size={16}/><a href={`mailto:${selectedQuote.email}`} className="text-blue-600 hover:underline">{selectedQuote.email}</a></div>
                      <div className="flex items-center gap-2.5 text-sm"><FiPhone className="text-gold" size={16}/><a href={`tel:${selectedQuote.phone}`}>{selectedQuote.phone}</a></div>
                      <div className="flex items-center gap-2.5 text-sm"><FiMapPin className="text-gold" size={16}/><span>{selectedQuote.city || 'N/A'}</span></div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Project Info</p>
                    <div className="space-y-2.5 text-sm">
                      <p><span className="text-gray-500">Area:</span> <span className="font-bold">{selectedQuote.area} sq.ft</span></p>
                      <p><span className="text-gray-500">Quality:</span> <span className="font-bold capitalize">{selectedQuote.quality}</span></p>
                      <p><span className="text-gray-500">Timeline:</span> <span className="font-bold">{selectedQuote.timeline || 'Not specified'}</span></p>
                      <p><span className="text-gray-500">Budget:</span> <span className="font-bold">{selectedQuote.budget || 'Not specified'}</span></p>
                    </div>
                  </div>
                </div>

                <div className="bg-amber-50 rounded-xl p-6 border border-amber-200 mb-6">
                  <div className="flex items-center gap-2 text-amber-800 font-bold mb-2">
                    <FiDollarSign size={18} />
                    <span>Estimated Quotation</span>
                  </div>
                  <p className="text-3xl font-bold text-amber-900">{selectedQuote.estimateRange}</p>
                  <p className="text-xs text-amber-700/70 mt-1">Based on {selectedQuote.area} sq.ft at {selectedQuote.quality} rates.</p>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-400 mb-6">
                  <FiCalendar size={12}/> Received on {formatDate(selectedQuote.createdAt)}
                </div>

                <div className="flex gap-3 pt-4 border-t">
                  <a href={`tel:${selectedQuote.phone}`} className="btn-primary flex-1 justify-center py-2.5">Call Client</a>
                  <button onClick={() => handleDelete(selectedQuote.id)} className="px-4 py-2.5 rounded-lg text-sm border border-red-300 text-red-600 hover:bg-red-50">Delete</button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                <FiFileText size={48} className="mb-3 opacity-20" />
                <p className="text-sm">Select a quote request to view details</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
