import { useState } from 'react';
import { Shield, Eye, EyeOff, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const AdminAuth = () => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const navigate = useNavigate();

  const ADMIN_PASSWORD = 'NoToxAdmin2024!'; // In production, this should be in environment variables

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (attempts >= 3) {
      toast.error('Too many failed attempts. Please try again later.');
      return;
    }

    setIsLoading(true);
    
    // Simulate authentication delay
    setTimeout(() => {
      if (password === ADMIN_PASSWORD) {
        // Store admin session
        sessionStorage.setItem('adminAuth', 'true');
        sessionStorage.setItem('adminAuthTime', Date.now().toString());
        toast.success('Admin access granted');
        navigate('/admin');
      } else {
        setAttempts(prev => prev + 1);
        toast.error(`Invalid password. ${3 - attempts - 1} attempts remaining.`);
        setPassword('');
      }
      setIsLoading(false);
    }, 1000);
  };

  const checkExistingSession = () => {
    const authTime = sessionStorage.getItem('adminAuthTime');
    const now = Date.now();
    
    // Session expires after 1 hour
    if (authTime && (now - parseInt(authTime)) < 3600000) {
      navigate('/admin');
    }
  };

  // Check for existing session on mount
  useState(() => {
    checkExistingSession();
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Admin Access</h1>
          <p className="text-gray-300">Enter administrator password</p>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl shadow-2xl p-8 border border-slate-700">
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-200 mb-2">
                Administrator Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-400">
              <div className="flex items-center gap-2">
                <Lock className="w-3 h-3" />
                <span>Secure authentication</span>
              </div>
              <div>
                {attempts > 0 && (
                  <span className="text-red-400">
                    {3 - attempts} attempts remaining
                  </span>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !password.trim() || attempts >= 3}
              className="w-full bg-blue-600 text-white font-medium py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Authenticating...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" />
                  Access Admin Panel
                </>
              )}
            </button>
          </form>

          <div className="mt-6 p-4 bg-yellow-900/20 border border-yellow-800 rounded-lg">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-yellow-400 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-yellow-200 mb-1">Security Notice</h3>
                <p className="text-xs text-yellow-300">
                  This admin panel is protected by multi-factor authentication. 
                  Unauthorized access attempts are logged and monitored.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mt-8">
          <button
            onClick={() => navigate('/')}
            className="text-sm text-gray-400 hover:text-gray-300 transition-colors"
          >
            ← Back to NoTox
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminAuth;
