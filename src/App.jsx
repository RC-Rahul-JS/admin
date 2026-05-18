import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';

// Layout
import AdminLayout from './layouts/AdminLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Sliders from './pages/Sliders';
import Services from './pages/Services';
import Portfolio from './pages/Portfolio';
import Blogs from './pages/Blogs';
import Team from './pages/Team';
import Testimonials from './pages/Testimonials';
import Contacts from './pages/Contacts';
import FAQ from './pages/FAQ';
import SiteProgress from './pages/SiteProgress';
import Settings from './pages/Settings';
import Users from './pages/Users';
import CareersAdmin from './pages/Careers';
import Applications from './pages/Applications';
import Quotes from './pages/Quotes';

const ProtectedRoute = ({ children }) => {
  const { admin } = useAuth();
  if (!admin) return <Navigate to="/admin/login" />;
  return children;
};

const SuperAdminRoute = ({ children }) => {
  const { admin } = useAuth();
  if (!admin) return <Navigate to="/admin/login" />;
  if (admin.role !== 'superadmin') return <Navigate to="/admin/dashboard" />;
  return children;
};

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<Navigate to="/admin/dashboard" />} />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" />} />
        <Route path="/admin/login" element={<Login />} />
        
        <Route path="/admin/*" element={
          <ProtectedRoute>
            <AdminLayout>
              <Routes>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="sliders" element={<Sliders />} />
                <Route path="services" element={<Services />} />
                <Route path="portfolio" element={<Portfolio />} />
                <Route path="blogs" element={<Blogs />} />
                <Route path="team" element={<Team />} />
                <Route path="testimonials" element={<Testimonials />} />
                <Route path="contacts" element={<Contacts />} />
                <Route path="faq" element={<FAQ />} />
                <Route path="site-progress" element={<SiteProgress />} />
                <Route path="careers" element={<CareersAdmin />} />
                <Route path="applications" element={<Applications />} />
                <Route path="quotes" element={<Quotes />} />
                <Route path="settings" element={<Settings />} />
                <Route path="users" element={
                  <SuperAdminRoute>
                    <Users />
                  </SuperAdminRoute>
                } />
              </Routes>
            </AdminLayout>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
