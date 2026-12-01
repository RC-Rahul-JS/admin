// admin/src/pages/Portfolio.jsx
import { useState, useEffect } from 'react';
import { getDocuments, addDocument, updateDocument, deleteDocument } from '../firebase/firestore';
import { uploadImages, deleteImage } from '../firebase/storage';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiImage, FiX } from 'react-icons/fi';

const defaultForm = { title: '', category: 'Luxury Homes', location: '', duration: '', client: '', description: '', shortDesc: '', featured: false, budget: '', area: '', materials: '' };

export default function Portfolio() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState(defaultForm);
  
  // Main Cover Image State
  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(null);

  // Gallery Categories State
  // Shape: [ { id: string, name: string, files: File[], previews: string[], existingUrls: string[] } ]
  const [galleryCategories, setGalleryCategories] = useState([]);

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
        client: item.client || '', description: item.description || '', shortDesc: item.shortDesc || '',
        featured: item.featured || false, budget: item.budget || '',
        area: item.area || '', materials: item.materials || '',
      });
      setMainImagePreview(item.image || null);
      
      if (item.imageCategories && item.imageCategories.length > 0) {
         setGalleryCategories(item.imageCategories.map((cat, i) => ({
             id: Date.now().toString() + i,
             name: cat.category || '',
             files: [],
             previews: [],
             existingUrls: cat.images || []
         })));
      } else if (item.images && item.images.length > 0) {
         setGalleryCategories([{
             id: Date.now().toString(),
             name: 'Gallery',
             files: [],
             previews: [],
             existingUrls: item.images || []
         }]);
      } else {
         setGalleryCategories([]);
      }
    } else {
      setEditingItem(null);
      setFormData(defaultForm);
      setMainImagePreview(null);
      setGalleryCategories([]);
    }
    setMainImageFile(null);
    setIsModalOpen(true);
  };

  const addGalleryCategory = () => {
     setGalleryCategories([{ id: Date.now().toString(), name: '', files: [], previews: [], existingUrls: [] }, ...galleryCategories]);
  };

  const removeGalleryCategory = (id) => {
     setGalleryCategories(galleryCategories.filter(cat => cat.id !== id));
  };

  const updateGalleryCategory = (id, field, value) => {
     setGalleryCategories(galleryCategories.map(cat => cat.id === id ? { ...cat, [field]: value } : cat));
  };

  const handleGalleryFiles = (id, eventFiles) => {
      if (!eventFiles || eventFiles.length === 0) return;
      const fileArray = Array.from(eventFiles);
      const previews = fileArray.map(file => URL.createObjectURL(file));
      setGalleryCategories(galleryCategories.map(cat => {
          if (cat.id === id) {
              return { ...cat, files: [...cat.files, ...fileArray], previews: [...cat.previews, ...previews] };
          }
          return cat;
      }));
  };
  
  const removeNewGalleryImage = (catId, previewIndex) => {
      setGalleryCategories(galleryCategories.map(cat => {
          if (cat.id === catId) {
              const newFiles = [...cat.files];
              newFiles.splice(previewIndex, 1);
              const newPreviews = [...cat.previews];
              newPreviews.splice(previewIndex, 1);
              return { ...cat, files: newFiles, previews: newPreviews };
          }
          return cat;
      }));
  };

  const removeExistingGalleryImage = (catId, urlIndex) => {
      setGalleryCategories(galleryCategories.map(cat => {
          if (cat.id === catId) {
              const newExisting = [...cat.existingUrls];
              newExisting.splice(urlIndex, 1);
              return { ...cat, existingUrls: newExisting };
          }
          return cat;
      }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let finalMainImage = editingItem?.image || null;
      let finalMainImagePath = editingItem?.imagePath || null;
      
      // Upload Main Image
      if (mainImageFile) {
        const results = await uploadImages([mainImageFile], 'portfolio/main');
        if (results.length > 0) {
            finalMainImage = results[0].url;
            finalMainImagePath = results[0].path;
        }
      }

      // Upload Gallery Images for each Category
      const finalImageCategories = [];
      let allImagePaths = finalMainImagePath ? [finalMainImagePath] : [];

      for (const cat of galleryCategories) {
          if (!cat.name.trim()) continue; // skip empty named categories
          
          let uploadedUrls = [];
          if (cat.files.length > 0) {
              const results = await uploadImages(cat.files, 'portfolio/gallery');
              uploadedUrls = results.map(r => r.url);
              allImagePaths = [...allImagePaths, ...results.map(r => r.path)];
          }
          
          const combinedUrls = [...cat.existingUrls, ...uploadedUrls];
          if (combinedUrls.length > 0) {
             finalImageCategories.push({
                 category: cat.name.trim(),
                 images: combinedUrls
             });
          }
      }

      // Keep any existing image paths from previously uploaded gallery images
      // (This is a simplified approach; ideally we track deleted existing images to clean up storage, but for now we append new paths)
      if (editingItem?.imagePaths) {
          allImagePaths = [...new Set([...editingItem.imagePaths, ...allImagePaths])];
      }

      const data = { 
          ...formData, 
          image: finalMainImage, 
          imagePath: finalMainImagePath,
          imageCategories: finalImageCategories,
          imagePaths: allImagePaths 
      };
      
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
        <button onClick={() => handleOpenModal()} className="btn-primary flex items-center gap-2"><FiPlus /> Add New</button>
      </div>
      {loading ? (
        <div className="p-8 text-center text-gray-500">Loading...</div>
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
                  <span><strong>Galleries:</strong> {item.imageCategories?.length || 0}</span>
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
          <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b sticky top-0 bg-white z-10">
              <h2 className="text-xl font-bold">{editingItem ? 'Edit Portfolio Item' : 'Add Portfolio Item'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600"><FiX size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              
              {/* Basic Info */}
              <div className="space-y-4">
                  <h3 className="text-lg font-semibold border-b pb-2">Basic Information</h3>
                  <div><label className="label">Title</label><input type="text" className="input-field" required value={formData.title} onChange={set('title')} /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="label">Category</label><input type="text" className="input-field" value={formData.category} onChange={set('category')} placeholder="e.g. Luxury Homes" /></div>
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
                  
                  <div>
                    <label className="label flex justify-between">
                        <span>Short Description (Hero Banner)</span>
                        <span className="text-xs font-normal text-gray-400">Recommended max 30 words</span>
                    </label>
                    <textarea className="input-field h-20" value={formData.shortDesc} onChange={set('shortDesc')} placeholder="A brief, captivating summary for the top of the details page..." />
                  </div>
                  
                  <div><label className="label">Full Description (About Project)</label><textarea className="input-field h-32" value={formData.description} onChange={set('description')} /></div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="portfolio-featured" checked={formData.featured} onChange={e => setFormData(f => ({...f, featured: e.target.checked}))} className="w-4 h-4" />
                    <label htmlFor="portfolio-featured" className="text-sm font-medium text-gray-700">Mark as Featured</label>
                  </div>
              </div>

              {/* Main Cover Image */}
              <div className="space-y-4 bg-gray-50 p-4 rounded-xl border">
                  <h3 className="text-lg font-semibold">Main Cover Image</h3>
                  <p className="text-xs text-gray-500 mb-2">This is the single main image shown on the Portfolio Grid and the top Hero section.</p>
                  <input type="file" accept="image/*" onChange={e => { 
                    if (e.target.files && e.target.files[0]) {
                        setMainImageFile(e.target.files[0]);
                        setMainImagePreview(URL.createObjectURL(e.target.files[0]));
                    }
                  }} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-gold file:text-white hover:file:opacity-90" />
                  
                  {mainImagePreview && (
                      <div className="mt-3 w-48 h-32 rounded-lg overflow-hidden border border-gray-200">
                          <img src={mainImagePreview} alt="Main Cover" className="w-full h-full object-cover" />
                      </div>
                  )}
              </div>

              {/* Categorized Image Gallery */}
              <div className="space-y-4 bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-blue-900">Categorized Image Galleries</h3>
                    <button type="button" onClick={addGalleryCategory} className="text-sm bg-blue-100 text-blue-700 px-3 py-1.5 rounded-md hover:bg-blue-200 flex items-center gap-1 font-medium transition-colors">
                        <FiPlus size={14} /> Add Category
                    </button>
                  </div>
                  <p className="text-xs text-blue-600/70 mb-4">Upload extra project photos into specific categories (e.g. "Living Room", "Exterior") for the filterable gallery.</p>
                  
                  {galleryCategories.length === 0 ? (
                      <div className="text-center py-6 text-blue-300 text-sm italic">No gallery categories added yet.</div>
                  ) : (
                      <div className="space-y-6">
                          {galleryCategories.map((cat, catIndex) => (
                              <div key={cat.id} className="bg-white p-4 rounded-lg shadow-sm border border-blue-100 relative">
                                  <button type="button" onClick={() => removeGalleryCategory(cat.id)} className="absolute top-4 right-4 text-gray-400 hover:text-red-500">
                                      <FiTrash2 size={18} />
                                  </button>
                                  <div className="mb-4 pr-8">
                                      <label className="label text-sm text-gray-600">Category Name</label>
                                      <input type="text" className="input-field py-2 bg-gray-50" placeholder="e.g. Master Bedroom" required value={cat.name} onChange={e => updateGalleryCategory(cat.id, 'name', e.target.value)} />
                                  </div>
                                  <div>
                                      <label className="label text-sm text-gray-600">Upload Images</label>
                                      <input type="file" multiple accept="image/*" onChange={e => handleGalleryFiles(cat.id, e.target.files)}
                                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-blue-600 file:text-white hover:file:opacity-90" />
                                  </div>
                                  
                                  {/* Previews of Existing and New images */}
                                  {(cat.existingUrls.length > 0 || cat.previews.length > 0) && (
                                      <div className="mt-4 grid grid-cols-4 sm:grid-cols-6 gap-2">
                                          {cat.existingUrls.map((url, i) => (
                                              <div key={'existing-'+i} className="relative h-16 rounded overflow-hidden border group">
                                                  <img src={url} alt="Gallery" className="w-full h-full object-cover" />
                                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                                      <button type="button" onClick={() => removeExistingGalleryImage(cat.id, i)} className="text-white hover:text-red-400"><FiTrash2 size={14}/></button>
                                                  </div>
                                              </div>
                                          ))}
                                          {cat.previews.map((url, i) => (
                                              <div key={'new-'+i} className="relative h-16 rounded overflow-hidden border border-green-200 group">
                                                  <div className="absolute top-0 right-0 bg-green-500 text-white text-[8px] px-1 font-bold z-10">NEW</div>
                                                  <img src={url} alt="New Upload" className="w-full h-full object-cover" />
                                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity z-20">
                                                      <button type="button" onClick={() => removeNewGalleryImage(cat.id, i)} className="text-white hover:text-red-400"><FiTrash2 size={14}/></button>
                                                  </div>
                                              </div>
                                          ))}
                                      </div>
                                  )}
                              </div>
                          ))}
                      </div>
                  )}
              </div>

              <div className="pt-6 flex justify-end gap-3 border-t">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary px-8">{saving ? 'Saving...' : editingItem ? 'Update Project' : 'Save Project'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
