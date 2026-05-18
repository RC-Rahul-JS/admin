// admin/src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/config';
import { getDocumentById, getDocumentByField } from '../firebase/firestore';
import { loginAdmin, logoutAdmin } from '../firebase/auth';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for Firebase Auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Fetch role and profile from Firestore 'admins' collection
          const adminDoc = await getDocumentByField('admins', 'email', firebaseUser.email);
          if (adminDoc && adminDoc.active !== false) {
            setAdmin({
              id: adminDoc.id || firebaseUser.uid,
              email: firebaseUser.email,
              name: adminDoc.name || firebaseUser.email,
              role: adminDoc.role || 'admin',
              ...adminDoc,
            });

          } else {
            // User exists in Firebase Auth but not in Firestore admins collection
            // or deactivated — treat as not logged in
            await logoutAdmin();
            setAdmin(null);
            toast.error('Account not authorized or deactivated.');
          }
        } catch (err) {
          // Error handled silently for security
          setAdmin(null);
        }
      } else {
        setAdmin(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email, password) => {
    try {
      await loginAdmin(email, password);
      toast.success('Logged in successfully');
      return true;
    } catch (error) {
      const msg =
        error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password'
          ? 'Invalid email or password'
          : error.code === 'auth/user-not-found'
          ? 'No account found with this email'
          : error.code === 'auth/too-many-requests'
          ? 'Too many failed attempts. Try again later.'
          : error.message || 'Login failed';
      toast.error(msg);
      return false;
    }
  };

  const logout = async () => {
    await logoutAdmin();
    setAdmin(null);
    toast.success('Logged out successfully');
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
