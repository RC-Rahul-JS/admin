// admin/src/pages/Blogs.jsx
import { useState, useEffect } from 'react';
import { getDocuments, addDocument, updateDocument, deleteDocument } from '../firebase/firestore';
import { uploadImage, deleteImage } from '../firebase/storage';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiImage, FiX, FiEye, FiEyeOff, FiExternalLink, FiTag, FiClock, FiUser } from 'react-icons/fi';
import DetailDrawer from '../components/DetailDrawer';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

const defaultForm = { title: '', slug: '', shortDesc: '', content: '', category: '', tags: '', published: false, seoTitle: '', seoDesc: '', author: 'Admin', readTime: '5 min' };

const slugify = (text) => text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

export default function Blogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [authorImageFile, setAuthorImageFile] = useState(null);
  const [authorImagePreview, setAuthorImagePreview] = useState(null);
  const [viewItem, setViewItem] = useState(null);

  const fetchBlogs = async () => {
    try {
      const data = await getDocuments('blogs', { sortBy: 'createdAt', sortOrder: 'desc' });
      setBlogs(data);
    } catch { toast.error('Failed to load blogs'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBlogs(); }, []);

  const handleOpenModal = (blog = null) => {
    if (blog) {
      setEditingItem(blog);
      setFormData({
        title: blog.title || '', slug: blog.slug || '', shortDesc: blog.shortDesc || '',
        content: blog.content || '', category: blog.category || '',
        tags: (blog.tags || []).join(', '), published: blog.published || false,
        seoTitle: blog.seoTitle || '', seoDesc: blog.seoDesc || '',
        author: blog.author || 'Admin', readTime: blog.readTime || '5 min',
      });
      setImagePreview(blog.image || null);
      setAuthorImagePreview(blog.authorImage || null);
    } else {
      setEditingItem(null);
      setFormData(defaultForm);
      setImagePreview(null);
      setAuthorImagePreview(null);
    }
    setImageFile(null);
    setAuthorImageFile(null);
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
        const result = await uploadImage(imageFile, 'blogs');
        imageUrl = result.url; imagePath = result.path;
      }

      let authorImageUrl = editingItem?.authorImage || null;
      let authorImagePath = editingItem?.authorImagePath || null;
      if (authorImageFile) {
        if (authorImagePath) await deleteImage(authorImagePath);
        const result = await uploadImage(authorImageFile, 'authors');
        authorImageUrl = result.url; authorImagePath = result.path;
      }

      const data = {
        ...formData,
        slug: formData.slug || slugify(formData.title),
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        image: imageUrl, imagePath,
        authorImage: authorImageUrl, authorImagePath,
      };
      if (editingItem) {
        await updateDocument('blogs', editingItem.id, data);
        toast.success('Blog updated!');
      } else {
        await addDocument('blogs', data);
        toast.success('Blog created!');
      }
      setIsModalOpen(false);
      fetchBlogs();
    } catch (err) { toast.error('Error: ' + err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (blog) => {
    if (!window.confirm('Delete this blog post?')) return;
    try {
      if (blog.imagePath) await deleteImage(blog.imagePath);
      await deleteDocument('blogs', blog.id);
      toast.success('Blog deleted');
      setBlogs(prev => prev.filter(b => b.id !== blog.id));
    } catch { toast.error('Failed to delete'); }
  };

  const togglePublish = async (blog) => {
    try {
      await updateDocument('blogs', blog.id, { published: !blog.published });
      setBlogs(prev => prev.map(b => b.id === blog.id ? { ...b, published: !b.published } : b));
      toast.success(blog.published ? 'Unpublished' : 'Published');
    } catch { toast.error('Failed to update'); }
  };

  const set = (field) => (e) => setFormData(f => ({ ...f, [field]: e.target.value }));

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Blog Posts</h1>
                <button onClick={() => handleOpenModal()} className="btn-primary flex items-center gap-2"><FiPlus /> Add New</button>
      </div>
      {loading ? (
        <div className="p-8 text-center text-gray-500">Loading...</div>
      ) : (
        <div className="space-y-2">
          {blogs.map(blog => (
            <div
              key={blog.id}
              onClick={() => setViewItem(blog)}
              className="card !p-3 flex items-center gap-3 cursor-pointer hover:border-gold/40 hover:shadow-sm transition-all group"
            >
              {/* Thumbnail */}
              <div className="w-14 h-10 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                {blog.image
                  ? <img src={blog.image} alt={blog.title} className="w-full h-full object-cover" />
                  : <div className="flex items-center justify-center h-full text-gray-300"><FiImage size={16} /></div>}
              </div>
              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-900 text-sm truncate group-hover:text-gold transition-colors">{blog.title}</p>
                <p className="text-xs text-gray-400 truncate">{blog.category} · {blog.author} · {blog.readTime || '5 min'}</p>
              </div>
              {/* Status badge */}
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${
                blog.published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
              }`}>{blog.published ? 'Live' : 'Draft'}</span>
              {/* Actions - stop propagation so row click doesn't fire */}
              <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
                <button onClick={() => togglePublish(blog)} title={blog.published ? 'Unpublish' : 'Publish'}
                  className={`p-1.5 rounded text-xs ${ blog.published ? 'text-orange-500 hover:bg-orange-50' : 'text-green-600 hover:bg-green-50'}`}>
                  {blog.published ? <FiEyeOff size={14}/> : <FiEye size={14}/>}
                </button>
                <button onClick={() => handleOpenModal(blog)} className="text-blue-600 p-1.5 hover:bg-blue-50 rounded"><FiEdit2 size={14}/></button>
                <button onClick={() => handleDelete(blog)} className="text-red-600 p-1.5 hover:bg-red-50 rounded"><FiTrash2 size={14}/></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
              <h2 className="text-xl font-bold">{editingItem ? 'Edit Blog Post' : 'New Blog Post'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FiX size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div><label className="label">Title</label>
                <input type="text" className="input-field" required value={formData.title}
                  onChange={e => setFormData(f => ({ ...f, title: e.target.value, slug: slugify(e.target.value) }))} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Slug</label><input type="text" className="input-field" required value={formData.slug} onChange={set('slug')} /></div>
                <div><label className="label">Category</label><input type="text" className="input-field" value={formData.category} onChange={set('category')} placeholder="Construction, Design, etc." /></div>
              </div>
              <div><label className="label">Short Description</label><textarea className="input-field h-20" value={formData.shortDesc} onChange={set('shortDesc')} /></div>
              <div><label className="label">Full Content</label>
                <div className="quill-editor">
                  <ReactQuill 
                    theme="snow" 
                    value={formData.content} 
                    onChange={(val) => setFormData(f => ({ ...f, content: val }))} 
                    className="h-64 mb-12"
                  />
                </div>
              </div>
              <div><label className="label">Tags (comma separated)</label><input type="text" className="input-field" value={formData.tags} onChange={set('tags')} placeholder="construction, tips, design" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">SEO Title</label><input type="text" className="input-field" value={formData.seoTitle} onChange={set('seoTitle')} /></div>
                <div><label className="label">SEO Description</label><input type="text" className="input-field" value={formData.seoDesc} onChange={set('seoDesc')} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="label">Author Name</label><input type="text" className="input-field" value={formData.author} onChange={set('author')} /></div>
                <div><label className="label">Read Time (e.g. 5 min)</label><input type="text" className="input-field" value={formData.readTime} onChange={set('readTime')} /></div>
              </div>
              <div>
                <label className="label">
                  Thumbnail Image <span className="text-red-500 font-normal ml-1">(Note: Upload Landscape Image Only)</span>
                </label>
                <input type="file" accept="image/*" onChange={e => { setImageFile(e.target.files[0]); setImagePreview(URL.createObjectURL(e.target.files[0])); }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-gold file:text-white hover:file:opacity-90" />
                {imagePreview && <div className="mt-3 h-32 rounded-lg overflow-hidden"><img src={imagePreview} alt="Preview" className="w-full h-full object-cover" /></div>}
              </div>
              <div>
                <label className="label">Author Photo</label>
                <input type="file" accept="image/*" onChange={e => { setAuthorImageFile(e.target.files[0]); setAuthorImagePreview(URL.createObjectURL(e.target.files[0])); }}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-gold file:text-white hover:file:opacity-90" />
                {authorImagePreview && <div className="mt-3 w-16 h-16 rounded-full overflow-hidden"><img src={authorImagePreview} alt="Author Preview" className="w-full h-full object-cover" /></div>}
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="published" checked={formData.published} onChange={e => setFormData(f => ({...f, published: e.target.checked}))} className="w-4 h-4" />
                <label htmlFor="published" className="text-sm font-medium text-gray-700">Publish immediately</label>
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : editingItem ? 'Update' : 'Publish'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Detail Drawer ── */}
      <DetailDrawer
        isOpen={!!viewItem}
        onClose={() => setViewItem(null)}
        title={viewItem?.title || 'Blog Detail'}
      >
        {viewItem && (
          <div>
            {/* Cover Image */}
            {viewItem.image && (
              <div className="h-52 overflow-hidden">
                <img src={viewItem.image} alt={viewItem.title} className="w-full h-full object-cover" />
              </div>
            )}
            <div className="p-6 space-y-4">
              {/* Badges */}
              <div className="flex flex-wrap gap-2">
                <span className={`text-xs px-3 py-1 rounded-full font-medium ${viewItem.published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {viewItem.published ? '● Live' : '○ Draft'}
                </span>
                {viewItem.category && <span className="text-xs px-3 py-1 rounded-full bg-gold/10 text-yellow-700 font-medium">{viewItem.category}</span>}
                {viewItem.readTime && <span className="text-xs px-3 py-1 rounded-full bg-blue-50 text-blue-600">{viewItem.readTime}</span>}
              </div>

              {/* Title */}
              <h2 className="text-xl font-bold text-gray-900 leading-snug">{viewItem.title}</h2>

              {/* Author */}
              <div className="flex items-center gap-3 pb-3 border-b">
                {viewItem.authorImage
                  ? <img src={viewItem.authorImage} alt={viewItem.author} className="w-9 h-9 rounded-full object-cover border-2 border-gold/30" />
                  : <div className="w-9 h-9 rounded-full bg-gold/20 flex items-center justify-center text-yellow-700 font-bold">{(viewItem.author || 'A')[0]}</div>
                }
                <div>
                  <p className="text-sm font-semibold text-gray-800">{viewItem.author}</p>
                  <p className="text-xs text-gray-400">{viewItem.date || 'Author'}</p>
                </div>
              </div>

              {/* Short Desc */}
              {viewItem.shortDesc && (
                <p className="text-gray-600 text-sm italic border-l-4 border-gold pl-3">{viewItem.shortDesc}</p>
              )}

              {/* Tags */}
              {viewItem.tags && (
                <div className="flex flex-wrap gap-1.5">
                  {(Array.isArray(viewItem.tags) ? viewItem.tags : viewItem.tags.split(',')).map(t => (
                    <span key={t} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">#{t.trim()}</span>
                  ))}
                </div>
              )}

              {viewItem.content && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Content Preview</p>
                  <div 
                    className="text-sm text-gray-700 max-h-60 overflow-y-auto pr-2"
                    dangerouslySetInnerHTML={{ __html: viewItem.content }}
                  />
                </div>
              )}

              {/* Slug */}
              <div className="text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2 font-mono">
                /blog/{viewItem.slug}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => { setViewItem(null); handleOpenModal(viewItem); }}
                  className="btn-primary flex-1 justify-center text-sm"
                >
                  <FiEdit2 size={14} /> Edit Post
                </button>
                <button
                  onClick={() => { togglePublish(viewItem); setViewItem(v => ({...v, published: !v.published})); }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${viewItem.published ? 'border-orange-300 text-orange-600 hover:bg-orange-50' : 'border-green-300 text-green-600 hover:bg-green-50'}`}
                >
                  {viewItem.published ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  onClick={() => { handleDelete(viewItem); setViewItem(null); }}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-red-300 text-red-600 hover:bg-red-50 transition-colors"
                >
                  <FiTrash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );

}
