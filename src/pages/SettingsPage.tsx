import { useState } from "react";
import { ArrowLeft, User, Bell, Shield, Palette, Globe, HelpCircle, LogOut, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useApp } from "@/contexts/AppContext";

const SettingsPage = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("account");
  const { userProfile, updateUserProfile, settings, updateSettings, resetApp } = useApp();

  const settingsSections = [
    {
      id: "account",
      name: "Account",
      icon: User,
      description: "Manage your account information",
    },
    {
      id: "notifications",
      name: "Notifications",
      icon: Bell,
      description: "Configure notification preferences",
    },
    {
      id: "privacy",
      name: "Privacy & Security",
      icon: Shield,
      description: "Control your privacy and security settings",
    },
    {
      id: "appearance",
      name: "Appearance",
      icon: Palette,
      description: "Customize the look and feel",
    },
    {
      id: "language",
      name: "Language & Region",
      icon: Globe,
      description: "Set your language and regional preferences",
    },
    {
      id: "help",
      name: "Help & Support",
      icon: HelpCircle,
      description: "Get help and contact support",
    },
    {
      id: "admin",
      name: "Admin Access",
      icon: Settings,
      description: "Access system administration",
    },
  ];

  const handleLogout = () => {
    resetApp();
    toast.success("Logged out successfully");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="max-w-6xl mx-auto flex items-center justify-between h-14 px-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/feed")}
              className="p-2 rounded-full hover:bg-accent transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
            <h1 className="text-xl font-bold font-display text-foreground">Settings</h1>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto flex py-6 px-4">
        {/* Sidebar */}
        <aside className="w-80 pr-6">
          <nav className="space-y-1">
            {settingsSections.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                    activeSection === section.id
                      ? "bg-accent text-primary font-medium"
                      : "text-foreground hover:bg-accent/50"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <div>
                    <div className="font-medium">{section.name}</div>
                    <div className="text-xs text-muted-foreground">{section.description}</div>
                  </div>
                </button>
              );
            })}
          </nav>

          <div className="mt-8 pt-8 border-t border-border">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-destructive hover:bg-destructive/10 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <div>
                <div className="font-medium">Log Out</div>
                <div className="text-xs text-muted-foreground">Sign out of your account</div>
              </div>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 bg-card rounded-lg border border-border p-6">
          {activeSection === "account" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground">Account Settings</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Username</label>
                  <input
                    type="text"
                    value={userProfile.username}
                    onChange={(e) => updateUserProfile({ username: e.target.value })}
                    className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Email</label>
                  <input
                    type="email"
                    value={userProfile.email}
                    onChange={(e) => updateUserProfile({ email: e.target.value })}
                    className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Bio</label>
                  <textarea
                    rows={4}
                    value={userProfile.bio}
                    onChange={(e) => updateUserProfile({ bio: e.target.value })}
                    className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  />
                </div>
                
                <button
                  onClick={() => toast.success("Account settings saved")}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition-opacity"
                >
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {activeSection === "notifications" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground">Notification Preferences</h2>
              
              <div className="space-y-4">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-foreground">Push notifications</span>
                  <input
                    type="checkbox"
                    checked={settings.notifications.push}
                    onChange={(e) => updateSettings({ 
                      notifications: { ...settings.notifications, push: e.target.checked }
                    })}
                    className="w-4 h-4 text-primary bg-input border-border rounded focus:ring-primary"
                  />
                </label>
                
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-foreground">Email notifications</span>
                  <input
                    type="checkbox"
                    checked={settings.notifications.email}
                    onChange={(e) => updateSettings({ 
                      notifications: { ...settings.notifications, email: e.target.checked }
                    })}
                    className="w-4 h-4 text-primary bg-input border-border rounded focus:ring-primary"
                  />
                </label>
                
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-foreground">Message notifications</span>
                  <input
                    type="checkbox"
                    checked={settings.notifications.messages}
                    onChange={(e) => updateSettings({ 
                      notifications: { ...settings.notifications, messages: e.target.checked }
                    })}
                    className="w-4 h-4 text-primary bg-input border-border rounded focus:ring-primary"
                  />
                </label>
                
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-foreground">Connection requests</span>
                  <input
                    type="checkbox"
                    checked={settings.notifications.connectionRequests}
                    onChange={(e) => updateSettings({ 
                      notifications: { ...settings.notifications, connectionRequests: e.target.checked }
                    })}
                    className="w-4 h-4 text-primary bg-input border-border rounded focus:ring-primary"
                  />
                </label>
                
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-foreground">Post likes and comments</span>
                  <input
                    type="checkbox"
                    checked={settings.notifications.likesAndComments}
                    onChange={(e) => updateSettings({ 
                      notifications: { ...settings.notifications, likesAndComments: e.target.checked }
                    })}
                    className="w-4 h-4 text-primary bg-input border-border rounded focus:ring-primary"
                  />
                </label>
              </div>
            </div>
          )}

          {activeSection === "privacy" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground">Privacy & Security</h2>
              
              <div className="space-y-4">
                <div className="p-4 bg-accent rounded-lg">
                  <h3 className="font-medium text-foreground mb-2">Privacy Level</h3>
                  <select className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                    <option>Public</option>
                    <option>Friends Only</option>
                    <option>Private</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  {[
                    "Show profile to search engines",
                    "Allow direct messages from anyone",
                    "Show online status",
                    "Read receipts",
                  ].map((setting) => (
                    <label key={setting} className="flex items-center justify-between cursor-pointer">
                      <span className="text-foreground">{setting}</span>
                      <input
                        type="checkbox"
                        defaultChecked={setting === "Show online status"}
                        className="w-4 h-4 text-primary bg-input border-border rounded focus:ring-primary"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeSection === "appearance" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground">Appearance</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Theme</label>
                  <select 
                    value={settings.theme}
                    onChange={(e) => updateSettings({ theme: e.target.value as 'light' | 'dark' | 'system' })}
                    className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                    <option value="system">System</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Font Size</label>
                  <select 
                    value={settings.fontSize}
                    onChange={(e) => updateSettings({ fontSize: e.target.value as 'small' | 'medium' | 'large' })}
                    className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeSection === "language" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground">Language & Region</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Language</label>
                  <select className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                    <option>English</option>
                    <option>Spanish</option>
                    <option>French</option>
                    <option>German</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Timezone</label>
                  <select className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                    <option>UTC-5 (Eastern Time)</option>
                    <option>UTC-8 (Pacific Time)</option>
                    <option>UTC+0 (GMT)</option>
                    <option>UTC+1 (Central European Time)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeSection === "help" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground">Help & Support</h2>
              
              <div className="space-y-4">
                <div className="p-4 bg-accent rounded-lg">
                  <h3 className="font-medium text-foreground mb-2">FAQ</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Find answers to commonly asked questions.
                  </p>
                  <button className="text-sm text-primary hover:underline">View FAQ →</button>
                </div>
                
                <div className="p-4 bg-accent rounded-lg">
                  <h3 className="font-medium text-foreground mb-2">Contact Support</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Get help from our support team.
                  </p>
                  <button className="text-sm text-primary hover:underline">Contact Support →</button>
                </div>
                
                <div className="p-4 bg-accent rounded-lg">
                  <h3 className="font-medium text-foreground mb-2">Report a Bug</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Help us improve by reporting issues.
                  </p>
                  <button className="text-sm text-primary hover:underline">Report Bug →</button>
                </div>
              </div>
            </div>
          )}

          {activeSection === "admin" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-foreground">Admin Access</h2>
              
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg dark:bg-blue-900/20 dark:border-blue-800">
                  <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">🔐 System Administration</h3>
                  <p className="text-sm text-blue-800 dark:text-blue-200 mb-4">
                    Access professional admin dashboard to monitor system performance, user activity, and security metrics.
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      Password protected access
                    </div>
                    <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      Real-time monitoring
                    </div>
                    <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      Zero-knowledge architecture
                    </div>
                  </div>
                  <button 
                    onClick={() => navigate("/admin-auth")}
                    className="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Admin Login →
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default SettingsPage;
