// admin/src/pages/Settings.jsx
import { useState, useEffect } from 'react';
import { getDocumentById, setDocument } from '../firebase/firestore';
import { uploadImage } from '../firebase/storage';
import toast from 'react-hot-toast';
import { FiSave, FiGlobe, FiPhone, FiMapPin, FiMail, FiInstagram, FiFacebook, FiYoutube, FiTrash2, FiX } from 'react-icons/fi';

const defaultSettings = {
  siteName: 'JabaliCircle Construction', tagline: '', logo: null,
  logoTextWhite: 'Build', logoTextGold: 'Craft', logoIcon: 'B', logoSubText: 'Construction',
  email: '', emailProjects: '', emailCareers: '',
  phone: '', whatsapp: '', address: '',
  whatsappMessage: "Hello! I'm interested in your construction services.",
  facebook: '', instagram: '', youtube: '', linkedin: '',
  footerText: '', googleMapsEmbed: '',
  metaTitle: '', metaDescription: '', metaKeywords: '',
  allowPublicTestimonials: true,
  emailjsServiceId: '',
  emailjsTemplateId: '',
  emailjsPublicKey: '',
};

export default function Settings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await getDocumentById('settings', 'global');
        if (data) {
          setSettings({ ...defaultSettings, ...data });
          setLogoPreview(data.logo || null);
        }
      } catch { toast.error('Failed to load settings'); }
      finally { setLoading(false); }
    };
    fetchSettings();
  }, []);

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      let logoUrl = settings.logo;
      if (logoFile) {
        const result = await uploadImage(logoFile, 'settings');
        logoUrl = result.url;
      }
      await setDocument('settings', 'global', { ...settings, logo: logoUrl });
      toast.success('Settings saved successfully!');
      setLogoFile(null);
    } catch (err) { toast.error('Error saving settings: ' + err.message); }
    finally { setSaving(false); }
  };

  const removeLogo = () => {
    setSettings(prev => ({ ...prev, logo: null }));
    setLogoPreview(null);
    setLogoFile(null);
  };

  const resetSettings = async () => {
    if (!window.confirm('Are you sure you want to reset all settings to defaults? This cannot be undone.')) return;
    setSettings(defaultSettings);
    setLogoPreview(null);
    setLogoFile(null);
    await setDocument('settings', 'global', defaultSettings);
    toast.success('Settings reset to defaults');
  };

  const set = (field) => (e) => setSettings(s => ({ ...s, [field]: e.target.value }));

  if (loading) return (
    <div className="space-y-4">
      {[1,2,3,4].map(i => <div key={i} className="card h-24 animate-pulse bg-gray-200 rounded-xl" />)}
    </div>
  );

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Website Settings</h1>
        <div className="flex gap-3">
          <button onClick={resetSettings} className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2 border border-red-200">
            <FiTrash2 size={16} /> Reset All
          </button>
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            <FiSave /> {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* General */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><FiGlobe className="text-gold" /> General</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="label">Site Name</label><input type="text" className="input-field" value={settings.siteName} onChange={set('siteName')} /></div>
            <div><label className="label">Tagline</label><input type="text" className="input-field" value={settings.tagline} onChange={set('tagline')} /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div><label className="label">Logo Text (White Part)</label><input type="text" className="input-field" value={settings.logoTextWhite} onChange={set('logoTextWhite')} placeholder="Build" /></div>
            <div><label className="label">Logo Text (Gold Part)</label><input type="text" className="input-field" value={settings.logoTextGold} onChange={set('logoTextGold')} placeholder="Craft" /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div><label className="label">Logo Icon (Letter)</label><input type="text" className="input-field" value={settings.logoIcon} onChange={set('logoIcon')} placeholder="B" maxLength={2} /></div>
            <div><label className="label">Logo Subtext</label><input type="text" className="input-field" value={settings.logoSubText} onChange={set('logoSubText')} placeholder="Construction" /></div>
          </div>
          <div className="mt-4">
            <label className="label">Logo</label>
            <input type="file" accept="image/*" onChange={e => { 
              const file = e.target.files[0];
              if (file) {
                setLogoFile(file); 
                setLogoPreview(URL.createObjectURL(file)); 
              }
            }}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-gold file:text-white hover:file:opacity-90" />
            
            {logoPreview && (
              <div className="mt-3 relative inline-block group">
                <div className="h-16 w-40 rounded overflow-hidden bg-gray-100 border border-gray-200">
                  <img src={logoPreview} alt="Logo" className="h-full w-full object-contain" />
                </div>
                <button 
                  type="button"
                  onClick={removeLogo}
                  className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                  title="Remove Logo"
                >
                  <FiX size={12} />
                </button>
              </div>
            )}
          </div>
          <div className="mt-4"><label className="label">Footer Text</label><input type="text" className="input-field" value={settings.footerText} onChange={set('footerText')} placeholder="© 2025 JabaliCircle Construction. All rights reserved." /></div>
          <div className="mt-4 flex items-center gap-2">
            <input type="checkbox" id="allowPublicTestimonials" checked={settings.allowPublicTestimonials} onChange={e => setSettings(s => ({...s, allowPublicTestimonials: e.target.checked}))} className="w-4 h-4" />
            <label htmlFor="allowPublicTestimonials" className="text-sm font-medium text-gray-700">Allow users to submit testimonials from website</label>
          </div>
        </div>

        {/* Contact Info */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><FiPhone className="text-gold" /> Contact Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="label flex items-center gap-1"><FiMail size={12}/> Main Email</label><input type="email" className="input-field" value={settings.email} onChange={set('email')} placeholder="info@jabalicircle.in" /></div>
            <div><label className="label flex items-center gap-1"><FiMail size={12}/> Projects Email</label><input type="email" className="input-field" value={settings.emailProjects} onChange={set('emailProjects')} placeholder="projects@jabalicircle.in" /></div>
            <div><label className="label flex items-center gap-1"><FiMail size={12}/> Careers Email</label><input type="email" className="input-field" value={settings.emailCareers} onChange={set('emailCareers')} placeholder="careers@jabalicircle.in" /></div>
            <div><label className="label flex items-center gap-1"><FiPhone size={12}/> Phone</label><input type="tel" className="input-field" value={settings.phone} onChange={set('phone')} placeholder="+91 98765 43210" /></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div><label className="label">WhatsApp Number <span className="text-xs text-gray-400 font-normal">(10 digits only, e.g. 7089449249)</span></label><input type="tel" className="input-field" value={settings.whatsapp} onChange={set('whatsapp')} placeholder="7089449249" /></div>
            <div><label className="label">WhatsApp Pre-filled Message</label><input type="text" className="input-field" value={settings.whatsappMessage} onChange={set('whatsappMessage')} placeholder="Hello! I'm interested in your services." /></div>
          </div>
          <div className="mt-4"><label className="label flex items-center gap-1"><FiMapPin size={12}/> Address</label><textarea className="input-field h-20" value={settings.address} onChange={set('address')} /></div>
          <div className="mt-4">
            <label className="label font-bold text-gray-700">Google Maps Embed URL / HTML</label>
            <input 
              type="text" 
              className="input-field" 
              value={settings.googleMapsEmbed} 
              onChange={(e) => {
                let val = e.target.value;
                if (val.includes('<iframe')) {
                  const match = val.match(/src="([^"]+)"/);
                  if (match && match[1]) val = match[1];
                }
                setSettings(s => ({ ...s, googleMapsEmbed: val }));
              }} 
              placeholder="Paste the 'Embed a map' HTML or URL here" 
            />
            <p className="text-[10px] text-amber-600 mt-1 font-medium italic">
              ✨ Tip: You can now paste the entire &lt;iframe&gt; code from Google Maps here!
            </p>
          </div>
        </div>

        {/* Social Media */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><FiInstagram className="text-gold" /> Social Media Links</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="label flex items-center gap-1"><FiFacebook size={12}/> Facebook URL</label><input type="url" className="input-field" value={settings.facebook} onChange={set('facebook')} /></div>
            <div><label className="label flex items-center gap-1"><FiInstagram size={12}/> Instagram URL</label><input type="url" className="input-field" value={settings.instagram} onChange={set('instagram')} /></div>
            <div><label className="label flex items-center gap-1"><FiYoutube size={12}/> YouTube URL</label><input type="url" className="input-field" value={settings.youtube} onChange={set('youtube')} /></div>
            <div><label className="label">LinkedIn URL</label><input type="url" className="input-field" value={settings.linkedin} onChange={set('linkedin')} /></div>
          </div>
        </div>

        {/* Notifications */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">📧 Email Notifications (EmailJS)</h2>
          <p className="text-xs text-gray-500 mb-4">Set up your free account at <a href="https://www.emailjs.com" target="_blank" className="text-gold underline">emailjs.com</a> to receive contact form inquiries directly in your inbox.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="label">Service ID</label><input type="text" className="input-field" value={settings.emailjsServiceId} onChange={set('emailjsServiceId')} placeholder="service_xxxx" /></div>
            <div><label className="label">Template ID</label><input type="text" className="input-field" value={settings.emailjsTemplateId} onChange={set('emailjsTemplateId')} placeholder="template_xxxx" /></div>
            <div><label className="label">Public Key</label><input type="text" className="input-field" value={settings.emailjsPublicKey} onChange={set('emailjsPublicKey')} placeholder="xxxxx-xxxx-xxxx" /></div>
          </div>
        </div>

        {/* SEO */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4">🔍 SEO Settings</h2>
          <div className="space-y-4">
            <div><label className="label">Meta Title</label><input type="text" className="input-field" value={settings.metaTitle} onChange={set('metaTitle')} /></div>
            <div><label className="label">Meta Description</label><textarea className="input-field h-20" value={settings.metaDescription} onChange={set('metaDescription')} /></div>
            <div><label className="label">Meta Keywords</label><input type="text" className="input-field" value={settings.metaKeywords} onChange={set('metaKeywords')} placeholder="construction, building, architecture, JabaliCircle" /></div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary px-8">
            <FiSave /> {saving ? 'Saving...' : 'Save All Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
