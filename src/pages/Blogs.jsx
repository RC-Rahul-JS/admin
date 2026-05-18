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
        <button onClick={() => handleOpenModal()} className="btn-primary"><FiPlus /> New Blog Post</button>
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="card h-24 animate-pulse bg-gray-200 rounded-xl" />)}</div>
      ) : blogs.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <FiImage size={48} className="mx-auto mb-3" />
          <p>No blog posts yet.</p>
          <button 
            onClick={async () => {
              const demoData = [
                { title: '10 Essential Vastu Tips Before Building Your New Home', slug: 'vastu-tips-new-home', shortDesc: 'Discover the ancient science of Vastu Shastra and how proper spatial planning can bring health, prosperity, and happiness to your family.', content: 'Vastu Shastra is an ancient Indian architectural science that guides spatial planning. Here are 10 essential tips:\n\n1. Main entrance facing North, East, or North-East invites positive energy.\n2. The master bedroom should be in the South-West for stability.\n3. Place the kitchen in the South-East (fire zone).\n4. The Pooja room belongs in the North-East corner.\n5. Avoid beams directly above sleeping or dining areas.\n6. The living room should be in the North or East.\n7. Avoid mirrors facing the bed.\n8. Plant tulsi in the North or North-East garden.\n9. Staircase should ideally be in the South or West.\n10. Septic tank should never be in the North-East.', category: 'Vastu', tags: ['Vastu', 'Home Design', 'Tips'], published: true, author: 'Pooja Verma', authorImage: 'https://randomuser.me/api/portraits/women/56.jpg', readTime: '5 min', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80' },
                { title: 'Top Interior Design Trends to Watch in 2025', slug: 'modern-interior-design-trends-2025', shortDesc: 'From japandi minimalism to biophilic design — explore the trends reshaping Indian homes in 2025.', content: 'Interior design in India is evolving rapidly in 2025. The top trends include:\n\n1. Japandi Style: The fusion of Japanese minimalism and Scandinavian warmth.\n2. Biophilic Design: Incorporating plants, natural wood, and stone indoors.\n3. Curved Furniture: Soft, organic shapes replacing sharp geometric forms.\n4. Earthy Palette: Terracotta, sage green, and warm beige dominate.\n5. Multi-functional Spaces: Living + work + dining combinations.\n6. Sustainable Materials: Bamboo, recycled wood, and low-VOC paints.\n7. Statement Ceilings: From exposed beams to decorative plaster.\n8. Smart Storage: Hidden cabinets and under-stair solutions.', category: 'Interior Design', tags: ['Interior Design', 'Trends', '2025'], published: true, author: 'Kavita Nair', authorImage: 'https://randomuser.me/api/portraits/women/33.jpg', readTime: '7 min', image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80' },
                { title: 'How Much Does It Cost to Build a House in Maharashtra in 2025?', slug: 'cost-of-building-house-maharashtra', shortDesc: 'A comprehensive breakdown of construction costs — from foundation to finishing, understand where your money goes.', content: 'Building a home in Maharashtra involves multiple cost layers:\n\nBasic Construction: ₹1,800 - ₹2,500/sqft\nStandard Construction: ₹2,500 - ₹3,500/sqft\nPremium Construction: ₹3,500 - ₹5,000/sqft\nLuxury/Ultra-Premium: ₹5,000+/sqft\n\nCost Breakdown for a 1,500 sqft Home:\n- Foundation & Structure: 30-35%\n- Brickwork & Masonry: 10-15%\n- Roofing: 8-10%\n- Plumbing: 8-12%\n- Electrical: 8-10%\n- Finishing & Paint: 10-15%\n- Doors & Windows: 8-10%\n- Flooring: 10-12%\n\nHidden Costs to Budget For:\n- Municipal approvals: ₹50,000-2,00,000\n- Architect fees: 3-5% of project cost\n- Interior design: ₹500-1,500/sqft additional', category: 'Construction', tags: ['Construction', 'Cost', 'Maharashtra', 'Budget'], published: true, author: 'Arjun Mehta', authorImage: 'https://randomuser.me/api/portraits/men/41.jpg', readTime: '8 min', image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80' },
                { title: '7 Stunning Bungalow Design Ideas for Your Dream Home', slug: 'bungalow-design-ideas', shortDesc: 'Explore 7 inspiring bungalow design concepts that blend modern architecture with traditional Indian aesthetics.', content: 'Bungalows remain the most desired housing format in India. Here are 7 stunning design concepts:\n\n1. Modern Minimalist: Clean lines, flat roofs, large glass facades.\n2. Indo-Colonial: Arched verandahs, symmetrical facade, terracotta tiles.\n3. Mediterranean Villa: White walls, terracotta roofs, arched windows.\n4. Tropical Contemporary: High ceilings, cross-ventilation, courtyard.\n5. Farmhouse Style: Exposed brick, wooden pergola, open lawn.\n6. Smart Bungalow: Automation, solar panels, rainwater harvesting.\n7. Heritage Fusion: Carved teak doors with a modern open plan interior.\n\nKey considerations for bungalow design: plot orientation, local climate, family lifestyle, and Vastu compliance.', category: 'Architecture', tags: ['Bungalow', 'Architecture', 'Design', 'Luxury'], published: true, author: 'Arjun Mehta', authorImage: 'https://randomuser.me/api/portraits/men/41.jpg', readTime: '6 min', image: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80' },
                { title: '8 Common Home Renovation Mistakes to Avoid', slug: 'home-renovation-mistakes', shortDesc: 'Planning a renovation? Avoid these costly mistakes that homeowners make — from poor planning to cutting corners.', content: 'Home renovation is exciting but full of pitfalls. Here are 8 mistakes to avoid:\n\n1. No Detailed Budget: Always add 15-20% buffer for surprises.\n2. Hiring Unverified Contractors: Always check references and past work.\n3. Ignoring Structural Assessment: Check walls and foundation before renovating.\n4. Not Getting Permits: Many renovations need municipal approval.\n5. Choosing Style Over Function: Beautiful but impractical decisions cost long-term.\n6. Poor Quality Materials: Saving on materials leads to early deterioration.\n7. No Written Contract: Verbal agreements always lead to disputes.\n8. Neglecting Ventilation: Proper airflow is often an afterthought but critical.', category: 'Renovation', tags: ['Renovation', 'Tips', 'Mistakes', 'Planning'], published: true, author: 'Rohit Singh', authorImage: 'https://randomuser.me/api/portraits/men/52.jpg', readTime: '6 min', image: 'https://images.unsplash.com/photo-1562259929-b4e1fd3aef09?w=800&q=80' },
                { title: 'Smart Home Technology: The Future of Indian Housing', slug: 'smart-home-technology-india', shortDesc: 'From automated lighting to AI-powered security — how smart home tech is changing the way Indians live.', content: 'The smart home revolution has arrived in India. Here is what is trending:\n\nLighting Automation: Control every light via app or voice.\nSmart Security: AI-powered CCTV, video doorbells, smart locks.\nClimate Control: Smart ACs that learn your preferences.\nEnergy Management: Solar integration with smart inverters.\nEntertainment: Whole-home audio and motorized projector screens.\nAppliances: Wi-Fi enabled refrigerators, washing machines, ovens.\n\nCost of Smart Home Setup in India:\n- Basic Package: ₹1.5 - 3 Lakh\n- Mid-Range: ₹3 - 8 Lakh\n- Premium Full Automation: ₹8 Lakh+\n\nTop Brands: Honeywell, Legrand, Schneider, Havells, Oakter.', category: 'Technology', tags: ['Smart Home', 'Technology', 'Automation', 'Future'], published: true, author: 'Rohit Singh', authorImage: 'https://randomuser.me/api/portraits/men/52.jpg', readTime: '5 min', image: 'https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?w=800&q=80' },
                { title: 'How to Choose the Right Flooring for Your Home', slug: 'choose-right-flooring', shortDesc: 'Vitrified tiles, marble, hardwood or epoxy? A complete guide to selecting the perfect flooring for every room.', content: 'Flooring is one of the most important design decisions in any home. Here is a room-by-room guide:\n\nLiving Room: Italian marble or large-format vitrified tiles (600x1200mm) for a premium look.\nBedrooms: Wooden flooring or light beige vitrified for warmth and comfort.\nKitchen: Anti-skid ceramic or homogeneous tiles — easy to clean.\nBathrooms: Anti-skid matte finish tiles; 300x300mm or 300x600mm.\nOutdoor/Balcony: Kota stone, porcelain outdoor tiles, or composite decking.\n\nBudget Guide:\n- Ceramic: ₹30-80/sqft\n- Vitrified: ₹60-200/sqft\n- Marble: ₹80-500/sqft\n- Hardwood: ₹200-600/sqft\n- Epoxy: ₹150-400/sqft', category: 'Interior Design', tags: ['Flooring', 'Interior Design', 'Materials'], published: true, author: 'Kavita Nair', authorImage: 'https://randomuser.me/api/portraits/women/33.jpg', readTime: '6 min', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80' },
                { title: 'Green Building: Sustainable Construction Practices in India', slug: 'green-building-sustainable-construction', shortDesc: 'Discover how eco-friendly construction practices are reducing costs and environmental impact across India.', content: 'Green building is the future of construction in India. Key practices include:\n\n1. AAC Blocks over Red Bricks: Lighter, stronger, better insulation, 30% faster.\n2. Rainwater Harvesting: Mandatory in many Maharashtra cities.\n3. Solar Panels: ROI within 5-7 years in Indian climate.\n4. Double-Glazed Windows: Reduce heat gain by 40%.\n5. Fly-Ash Bricks: Made from industrial waste, excellent strength.\n6. Low-VOC Paints: Healthier indoor air quality.\n7. Green Roofs: Reduce surface temperature by 3-4 degrees.\n8. LED Lighting throughout: 70% less energy than conventional.\n\nGreen Certifications in India: IGBC Green Homes, GRIHA, BEE Star Rating.', category: 'Construction', tags: ['Green Building', 'Sustainable', 'Eco-Friendly', 'Construction'], published: true, author: 'Arjun Mehta', authorImage: 'https://randomuser.me/api/portraits/men/41.jpg', readTime: '7 min', image: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=800&q=80' },
                { title: 'Modular Kitchen Design: Everything You Need to Know', slug: 'modular-kitchen-design-guide', shortDesc: 'L-shape, U-shape, or parallel? A complete guide to choosing and designing the perfect modular kitchen.', content: 'The kitchen is the heart of every Indian home. Here is everything you need to know about modular kitchens:\n\nKitchen Layouts:\n- L-Shape: Best for medium kitchens, great work triangle.\n- U-Shape: Maximum storage, ideal for families who love cooking.\n- Parallel: Great for narrow kitchens, efficient workflow.\n- Island: Premium choice for open plan homes.\n\nMaterials for Shutters:\n- Marine Ply with Laminate: Most durable, ₹700-1,200/sqft\n- MDF with PU Finish: Smooth look, ₹900-1,500/sqft\n- Acrylic: High-gloss premium, ₹1,200-2,000/sqft\n- Glass Shutters: Modern and elegant, ₹1,500+/sqft\n\nAppliance Essentials: Chimney, built-in hob, microwave, dishwasher, water purifier.', category: 'Interior Design', tags: ['Kitchen', 'Modular', 'Interior Design'], published: true, author: 'Kavita Nair', authorImage: 'https://randomuser.me/api/portraits/women/33.jpg', readTime: '8 min', image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80' },
                { title: 'Understanding RERA: A Homebuyer Guide for Maharashtra', slug: 'rera-homebuyer-guide-maharashtra', shortDesc: 'What is MahaRERA and how does it protect homebuyers? Everything you need to know before buying property.', content: 'MahaRERA (Maharashtra Real Estate Regulatory Authority) was established under RERA 2016 to protect homebuyers. Key points:\n\nWhat RERA Does:\n- Mandates project registration before selling\n- Requires developers to deposit 70% of funds in escrow\n- Punishes delays with interest payments to buyers\n- Creates a grievance redressal mechanism\n\nHow to Check a Project on MahaRERA:\n1. Visit maharera.mahaonline.gov.in\n2. Search by project name or registration number\n3. Verify approved plans, timelines, and promoter details\n\nBuyer Rights Under RERA:\n- Full refund with interest if project is cancelled\n- Compensation for defects within 5 years of possession\n- Right to all project documents\n\nAlways insist on a RERA-registered project and verify the registration number before booking.', category: 'Legal', tags: ['RERA', 'Legal', 'Homebuyer', 'Maharashtra'], published: true, author: 'Suresh Rathod', authorImage: 'https://randomuser.me/api/portraits/men/63.jpg', readTime: '9 min', image: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&q=80' },
                { title: 'Commercial Interior Design: Creating Inspiring Workplaces', slug: 'commercial-interior-design-workplace', shortDesc: 'Modern office design that boosts productivity, reflects brand identity, and attracts top talent.', content: 'The workplace has transformed dramatically. Here is what modern commercial interiors focus on:\n\nDesign Principles:\n- Activity-Based Working (ABW): Different zones for different tasks\n- Biophilic Elements: Plants, natural light, organic materials\n- Acoustic Management: Sound-absorbing panels, quiet zones\n- Brand Integration: Colors, logos, and messaging woven into design\n- Wellness Spaces: Meditation rooms, game zones, outdoor terraces\n\nKey Areas to Design Well:\n1. Reception/Lobby: First impression that reflects your brand.\n2. Workstations: Ergonomic, flexible, with adequate power points.\n3. Meeting Rooms: Tech-enabled, acoustic, varied sizes.\n4. Cafeteria: Social hub — make it inviting and vibrant.\n5. Collaborative Zones: Open benches, whiteboards, lounge seating.\n\nCost of Office Interiors in India: ₹800 - ₹3,000/sqft depending on finish level.', category: 'Commercial', tags: ['Commercial', 'Office Design', 'Workplace', 'Interior Design'], published: true, author: 'Kavita Nair', authorImage: 'https://randomuser.me/api/portraits/women/33.jpg', readTime: '7 min', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80' },
                { title: 'Waterproofing Your Home: The Complete Guide', slug: 'waterproofing-home-guide', shortDesc: 'Protect your home from leaks, seepage, and dampness. A complete guide to waterproofing every part of your home.', content: 'Water damage is the most common and costly home problem in India. Here is how to waterproof every part:\n\nTerrace/Roof Waterproofing:\n- Bituminous coating: Most economical, 5-7 year life\n- Crystalline waterproofing: Penetrates concrete, 15-20 year life\n- Polyurethane membrane: Premium, 10-15 year life\nCost: ₹60-200/sqft\n\nBasement Waterproofing:\n- Negative-side injection grouting\n- Crystalline admixture in concrete\n- Drainage board + membrane system\n\nBathroom Waterproofing:\n- Apply 2 coats of liquid membrane before tiling\n- Height: minimum 300mm above floor level\n- Cost: ₹40-100/sqft\n\nExternal Wall Waterproofing:\n- Elastomeric paint: Bridges micro-cracks\n- Siloxane treatment: Invisible water repellent\n- Cost: ₹25-80/sqft\n\nBest Brands: Sika, Dr. Fixit, BASF MasterSeal, Fosroc.', category: 'Construction', tags: ['Waterproofing', 'Construction', 'Maintenance', 'Tips'], published: true, author: 'Rohit Singh', authorImage: 'https://randomuser.me/api/portraits/men/52.jpg', readTime: '8 min', image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80' }
              ];
              setSaving(true);
              try {
                for (const item of demoData) {
                  await addDocument('blogs', item);
                }
                toast.success('All Blog demo data imported!');
                fetchBlogs();
              } catch { toast.error('Failed to import'); }
              finally { setSaving(false); }
            }}
            className="mt-4 text-gold hover:underline font-medium"
          >
            Import Demo Blogs
          </button>
        </div>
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
                <label className="label">Thumbnail Image</label>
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
