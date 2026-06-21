import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/common/Icon';
import { useAuth } from '../../store/authStore';

export default function LoginPage() {
  const [role, setRole] = useState('admin');
  const [email, setEmail] = useState('admin@nexus.com');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const { login, loginError } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await login(email, password, role);
    if (ok) navigate('/dashboard');
  };

  return (
    <div className="font-body-md text-body-md flex items-center justify-center min-h-screen relative bg-background">
      <main className="relative z-10 w-full max-w-[440px] px-md">
        <div className="text-center mb-xl">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary mb-md text-on-primary">
            <Icon name="factory" className="!text-3xl" />
          </div>
          <h1 className="font-display-lg text-display-lg text-on-background">Enterprise ERP</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mt-xs">Sign in to access your operational suite.</p>
        </div>
        <div className="login-card bg-surface-container-lowest rounded-xl p-xl">
          <div className="segmented-control-bg p-1 rounded-lg flex mb-lg relative">
            <button
              type="button"
              onClick={() => { setRole('admin'); setEmail('admin@nexus.com'); setPassword('admin123'); }}
              className={`flex-1 py-sm rounded-md text-label-md font-label-md transition-all duration-200 z-10 ${role === 'admin' ? 'active-segment text-primary' : 'text-on-surface-variant'}`}
            >
              Admin Login
            </button>
            <button
              type="button"
              onClick={() => { setRole('user'); setEmail('user@nexus.com'); setPassword('user123'); }}
              className={`flex-1 py-sm rounded-md text-label-md font-label-md transition-all duration-200 z-10 ${role === 'user' ? 'active-segment text-primary' : 'text-on-surface-variant'}`}
            >
              User Login
            </button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-md">
            {loginError && (
              <div className="p-3 bg-error-container text-on-error-container rounded-lg text-body-md text-sm">{loginError}</div>
            )}
            <div>
              <label className="block font-label-md text-label-md text-on-surface mb-xs" htmlFor="email">Email Address</label>
              <div className="relative">
                <Icon name="mail" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]" />
                <input
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-outline-variant text-body-md"
                  placeholder={role === 'admin' ? 'admin@nexus.com' : 'user@nexus.com'}
                  type="email"
                  required
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-xs">
                <label className="block font-label-md text-label-md text-on-surface" htmlFor="password">Password</label>
                <button type="button" className="text-primary hover:text-on-primary-fixed-variant font-label-md text-label-md transition-colors">Forgot Password?</button>
              </div>
              <div className="relative">
                <Icon name="lock" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px]" />
                <input
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type={showPassword ? 'text' : 'password'}
                  className="w-full pl-10 pr-12 py-2.5 bg-white border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-outline-variant text-body-md"
                  placeholder="••••••••"
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition-colors">
                  <Icon name={showPassword ? 'visibility_off' : 'visibility'} className="text-[20px]" />
                </button>
              </div>
            </div>
            <div className="flex items-center">
              <input className="w-4 h-4 text-primary border-outline-variant rounded focus:ring-primary" id="remember" type="checkbox" />
              <label className="ml-2 text-label-md font-label-md text-on-surface-variant" htmlFor="remember">Keep me signed in</label>
            </div>
            <div className="pt-2 space-y-sm">
              <button type="submit" className="w-full py-3 bg-primary text-on-primary font-label-md text-label-md rounded-lg hover:bg-on-primary-fixed-variant transition-all transform active:scale-[0.98] shadow-sm">
                Login to Dashboard
              </button>
              <button type="button" className="w-full py-3 bg-transparent border border-outline-variant text-on-surface font-label-md text-label-md rounded-lg hover:bg-surface-container-low transition-all">
                Create New Account
              </button>
            </div>
          </form>
        </div>
        <footer className="mt-lg text-center">
          <p className="text-label-md font-label-md text-outline">© 2024 FURNICORE Industries. All rights reserved.</p>
        </footer>
      </main>
    </div>
  );
}
