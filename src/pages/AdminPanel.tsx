import { useState, useEffect } from 'react';
import { Users, MessageSquare, Shield, Activity, AlertTriangle, CheckCircle, Clock, TrendingUp, Lock, Eye, EyeOff, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface SystemStats {
  totalUsers: number;
  onlineUsers: number;
  totalMessages: number;
  encryptedMessages: number;
  activeConnections: number;
  systemUptime: string;
}

interface SecurityMetrics {
  encryptionStatus: 'active' | 'warning' | 'error';
  lastSecurityScan: string;
  threatsBlocked: number;
  dataIntegrity: 'verified' | 'warning' | 'error';
}

const AdminPanel = () => {
  const [stats, setStats] = useState<SystemStats>({
    totalUsers: 1247,
    onlineUsers: 312,
    totalMessages: 45821,
    encryptedMessages: 45821,
    activeConnections: 312,
    systemUptime: '14 days, 7 hours'
  });

  const [security, setSecurity] = useState<SecurityMetrics>({
    encryptionStatus: 'active',
    lastSecurityScan: '2 minutes ago',
    threatsBlocked: 127,
    dataIntegrity: 'verified'
  });

  const [showSensitiveData, setShowSensitiveData] = useState(false);
  const navigate = useNavigate();

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = () => {
      const authTime = sessionStorage.getItem('adminAuthTime');
      const now = Date.now();
      
      // Session expires after 1 hour
      if (!authTime || (now - parseInt(authTime)) >= 3600000) {
        toast.error('Admin session expired. Please login again.');
        navigate('/admin-auth');
        return false;
      }
      return true;
    };

    if (!checkAuth()) {
      navigate('/admin-auth');
    }
  }, [navigate]);

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        onlineUsers: Math.max(300, prev.onlineUsers + Math.floor(Math.random() * 10) - 5),
        totalMessages: prev.totalMessages + Math.floor(Math.random() * 3),
        encryptedMessages: prev.encryptedMessages + Math.floor(Math.random() * 3)
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getSecurityStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'verified':
        return 'text-green-600 dark:text-green-400';
      case 'warning':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'error':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-gray-600 dark:text-gray-400';
    }
  };

  const getSecurityStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
      case 'verified':
        return <CheckCircle className="w-4 h-4" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4" />;
      case 'error':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">NoTox Admin Panel</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Secure Messaging Platform Administration</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                System Operational
              </div>
              <button
                onClick={() => setShowSensitiveData(!showSensitiveData)}
                className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                {showSensitiveData ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showSensitiveData ? 'Hide Sensitive' : 'Show Sensitive'}
              </button>
              <button
                onClick={() => {
                  sessionStorage.removeItem('adminAuth');
                  sessionStorage.removeItem('adminAuthTime');
                  toast.success('Logged out of admin panel');
                  navigate('/');
                }}
                className="flex items-center gap-2 px-3 py-1.5 bg-red-100 dark:bg-red-900/30 rounded-lg text-sm hover:bg-red-200 dark:hover:bg-red-800 transition-colors text-red-700 dark:text-red-300"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="text-sm text-green-600 dark:text-green-400">+12%</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalUsers.toLocaleString()}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Users</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <span className="text-sm text-green-600 dark:text-green-400">Live</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.onlineUsers}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Online Now</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="text-sm text-green-600 dark:text-green-400">+8%</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalMessages.toLocaleString()}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Messages Today</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center">
                <Lock className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <span className="text-sm text-green-600 dark:text-green-400">100%</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.encryptedMessages.toLocaleString()}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Encrypted Messages</p>
          </div>
        </div>

        {/* Security Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">🔐 Security Status</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={getSecurityStatusColor(security.encryptionStatus)}>
                    {getSecurityStatusIcon(security.encryptionStatus)}
                  </div>
                  <span className="text-gray-700 dark:text-gray-300">End-to-End Encryption</span>
                </div>
                <span className={`text-sm font-medium ${getSecurityStatusColor(security.encryptionStatus)}`}>
                  {security.encryptionStatus.toUpperCase()}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={getSecurityStatusColor(security.dataIntegrity)}>
                    {getSecurityStatusIcon(security.dataIntegrity)}
                  </div>
                  <span className="text-gray-700 dark:text-gray-300">Data Integrity</span>
                </div>
                <span className={`text-sm font-medium ${getSecurityStatusColor(security.dataIntegrity)}`}>
                  {security.dataIntegrity.toUpperCase()}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Last Security Scan</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">{security.lastSecurityScan}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Threats Blocked</span>
                <span className="text-sm font-medium text-green-600 dark:text-green-400">{security.threatsBlocked}</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">📊 System Health</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">System Uptime</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">{stats.systemUptime}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Active Connections</span>
                <span className="text-sm font-medium text-green-600 dark:text-green-400">{stats.activeConnections}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Message Queue</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">0 pending</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">Storage Usage</span>
                <span className="text-sm text-gray-500 dark:text-gray-400">67% of 1TB</span>
              </div>
            </div>
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
              <Lock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">Zero-Knowledge Architecture</h3>
              <p className="text-blue-800 dark:text-blue-200 mb-3">
                NoTox operates on a zero-knowledge principle. The system routes encrypted messages without the ability to decrypt or read user communications. 
                Message content is only accessible to intended recipients.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                  <span className="text-sm text-blue-800 dark:text-blue-200">End-to-end encrypted</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                  <span className="text-sm text-blue-800 dark:text-blue-200">No message content stored</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                  <span className="text-sm text-blue-800 dark:text-blue-200">Admin cannot read messages</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Activity Log */}
        <div className="mt-6 bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">📋 Recent Activity</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-700 dark:text-gray-300">User registration spike detected</span>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400">2 minutes ago</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-700 dark:text-gray-300">Security scan completed</span>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400">5 minutes ago</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-sm text-gray-700 dark:text-gray-300">Message volume increased by 15%</span>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400">12 minutes ago</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span className="text-sm text-gray-700 dark:text-gray-300">System backup completed</span>
              </div>
              <span className="text-sm text-gray-500 dark:text-gray-400">1 hour ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
