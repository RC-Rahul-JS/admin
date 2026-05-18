// admin/src/pages/Contacts.jsx
import { useState, useEffect } from 'react';
import { getDocuments, updateDocument, deleteDocument } from '../firebase/firestore';
import toast from 'react-hot-toast';
import { FiMail, FiTrash2, FiCheck, FiPhone, FiUser, FiMessageSquare } from 'react-icons/fi';

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedContact, setSelectedContact] = useState(null);

  const fetchContacts = async () => {
    try {
      const data = await getDocuments('contacts', { sortBy: 'createdAt', sortOrder: 'desc' });
      setContacts(data);
    } catch { toast.error('Failed to load contacts'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchContacts(); }, []);

  const markRead = async (contact) => {
    try {
      await updateDocument('contacts', contact.id, { read: true });
      setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, read: true } : c));
    } catch { toast.error('Failed to mark as read'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await deleteDocument('contacts', id);
      toast.success('Message deleted');
      setContacts(prev => prev.filter(c => c.id !== id));
      if (selectedContact?.id === id) setSelectedContact(null);
    } catch { toast.error('Failed to delete'); }
  };

  const filtered = filter === 'unread' ? contacts.filter(c => !c.read) : filter === 'read' ? contacts.filter(c => c.read) : contacts;
  const unreadCount = contacts.filter(c => !c.read).length;

  const formatDate = (ts) => {
    if (!ts) return 'N/A';
    const d = ts.seconds ? new Date(ts.seconds * 1000) : new Date(ts);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contact Messages</h1>
          {unreadCount > 0 && <p className="text-sm text-red-500 mt-0.5">{unreadCount} unread message{unreadCount > 1 ? 's' : ''}</p>}
        </div>
        <div className="flex gap-2">
          {['all', 'unread', 'read'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium capitalize ${filter === f ? 'bg-gold text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="card h-20 animate-pulse bg-gray-200 rounded-xl" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="card text-center py-16 text-gray-400"><FiMail size={48} className="mx-auto mb-3" /><p>No messages {filter !== 'all' ? `(${filter})` : ''}</p></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* List */}
          <div className="space-y-2">
            {filtered.map(contact => (
              <div key={contact.id}
                onClick={() => { setSelectedContact(contact); if (!contact.read) markRead(contact); }}
                className={`card !p-4 cursor-pointer hover:shadow-md transition-all border-l-4 ${selectedContact?.id === contact.id ? 'border-gold bg-amber-50' : contact.read ? 'border-gray-200' : 'border-red-400 bg-red-50/30'}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      {!contact.read && <div className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />}
                      <span className="font-bold text-sm text-gray-900 truncate">{contact.name}</span>
                    </div>
                    <p className="text-xs text-gray-500 truncate">{contact.subject || contact.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatDate(contact.createdAt)}</p>
                  </div>
                  <button onClick={e => { e.stopPropagation(); handleDelete(contact.id); }} className="text-red-500 p-1 hover:bg-red-50 rounded ml-2">
                    <FiTrash2 size={14}/>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Detail Panel */}
          <div className="card">
            {selectedContact ? (
              <div>
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-lg font-bold text-gray-900">{selectedContact.subject || 'Message'}</h2>
                  {!selectedContact.read && (
                    <button onClick={() => markRead(selectedContact)} className="flex items-center gap-1 text-xs text-green-600 hover:bg-green-50 px-2 py-1 rounded">
                      <FiCheck size={12}/> Mark Read
                    </button>
                  )}
                </div>
                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-2 text-sm"><FiUser className="text-gray-400" size={14}/><span>{selectedContact.name}</span></div>
                  <div className="flex items-center gap-2 text-sm"><FiMail className="text-gray-400" size={14}/><a href={`mailto:${selectedContact.email}`} className="text-blue-600 hover:underline">{selectedContact.email}</a></div>
                  {selectedContact.phone && <div className="flex items-center gap-2 text-sm"><FiPhone className="text-gray-400" size={14}/><a href={`tel:${selectedContact.phone}`}>{selectedContact.phone}</a></div>}
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center gap-1 text-xs text-gray-500 mb-2"><FiMessageSquare size={12}/> Message</div>
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">{selectedContact.message}</p>
                </div>
                <div className="mt-4 text-xs text-gray-400">{formatDate(selectedContact.createdAt)}</div>
                <div className="mt-4 flex gap-2">
                  <a href={`mailto:${selectedContact.email}`} className="btn-primary text-sm">Reply via Email</a>
                  <button onClick={() => handleDelete(selectedContact.id)} className="btn-danger text-sm">Delete</button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                <FiMail size={32} className="mb-2" />
                <p className="text-sm">Select a message to view</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
