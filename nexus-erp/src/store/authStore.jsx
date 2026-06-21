import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ADMIN_CREDENTIALS, USER_CREDENTIALS } from '../lib/permissions';
import { loadAuth, saveAuth } from '../lib/storage';
import { api, isApiAvailable, setToken } from '../lib/api';

const AuthContext = createContext(null);

const ADMIN_PROFILE = {
  name: 'Sam Chen', title: 'System Admin', initials: 'SC',
  avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCDa8wbuiRDLmGI-zS4hFgP4BYTVlpjqGuyebSngOJwRQbyOXHVhIcXrkQJze6bY2k-PtNc-Jmug98mplqbKch9CkymiZh3KuC5nNtxO4NFfkYPWjR1OwEqmDVt9i2L0WUHWVOrLT-5Hk7DPA60B7PrmBE8LFos8_80iGTzjumvgnfdoZUFXSooQB7uKgjmUzALC7dF97ATIgBolj-AQ812ln8M51WajlArPqqQoAcxwLuCNPFM24TdrJTe3byLMGza4BreYcQk788',
};

const USER_PROFILE = {
  name: 'Alex Rivera', title: 'Plant Manager', initials: 'AR',
  avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCEYDTnznmozeGI6mNrpqMdBkzNCPqZZaY1OQQ5w4pAiYIW5Oab3oapbByHY4H6dFmiCKIDbeeS04GM69Gwd_KHSjEwaGCZkKBxE3G2debmmHP_P_9ZVSzzMjxKZaFcrIymxdYQ1gsHzCoBv5WmNrpdmpRxGLticoYPk-KDnMc_y_g_WWLXiMcmDX2cbMtmNHWYY3eFnHQb4BtFdH6VnaOBTIac-L3RK36-XbIbXcefRGzNIyFSNiFQKXJwlgJNK9ulp1L-dutzuN0',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadAuth());
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    saveAuth(user);
  }, [user]);

  const login = useCallback(async (email, password, expectedRole) => {
    setLoginError('');

    const apiUp = await isApiAvailable();
    if (apiUp) {
      try {
        const { token, user: apiUser } = await api.login(email, password);
        setToken(token);
        const profile = apiUser.role === 'admin' ? ADMIN_PROFILE : USER_PROFILE;
        setUser({ ...apiUser, ...profile, token });
        return true;
      } catch (err) {
        setLoginError(err.message || 'Invalid email or password');
        return false;
      }
    }

    // Offline fallback
    const creds = expectedRole === 'admin' ? ADMIN_CREDENTIALS : USER_CREDENTIALS;
    if (email === creds.email && password === creds.password) {
      const profile = expectedRole === 'admin' ? ADMIN_PROFILE : USER_PROFILE;
      setUser({ email, role: creds.role, ...profile });
      return true;
    }
    setLoginError('Invalid email or password. Try admin@nexus.com / admin123 or user@nexus.com / user123');
    return false;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    saveAuth(null);
    // Clear token from localStorage so api.js stops sending it
    localStorage.removeItem('nexus_erp_auth');
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, loginError, isAuthenticated: !!user, role: user?.role }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
