import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Types for global state
interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  fontSize: 'small' | 'medium' | 'large';
  language: string;
  timezone: string;
  notifications: {
    push: boolean;
    email: boolean;
    messages: boolean;
    connectionRequests: boolean;
    likesAndComments: boolean;
  };
  privacy: {
    level: 'public' | 'friends' | 'private';
    showToSearchEngines: boolean;
    allowDirectMessages: boolean;
    showOnlineStatus: boolean;
    readReceipts: boolean;
  };
}

interface UserProfile {
  username: string;
  email: string;
  bio: string;
  avatar: string;
  level: number;
  password: string;
}

interface User extends UserProfile {
  id: string;
  createdAt: string;
  lastLogin?: string;
}

interface AppContextType {
  // Authentication
  isAuthenticated: boolean;
  currentUser: User | null;
  users: User[];
  login: (username: string, password: string) => Promise<boolean>;
  signup: (username: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  
  // User profile
  userProfile: UserProfile;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  
  // Settings
  settings: UserSettings;
  updateSettings: (settings: Partial<UserSettings>) => void;
  
  // App state
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  
  // Notifications
  notificationCount: number;
  setNotificationCount: (count: number) => void;
  
  // Theme management
  toggleTheme: () => void;
  
  // Reset
  resetApp: () => void;
}

const defaultSettings: UserSettings = {
  theme: 'system',
  fontSize: 'medium',
  language: 'English',
  timezone: 'UTC-5 (Eastern Time)',
  notifications: {
    push: true,
    email: true,
    messages: true,
    connectionRequests: true,
    likesAndComments: true,
  },
  privacy: {
    level: 'public',
    showToSearchEngines: false,
    allowDirectMessages: true,
    showOnlineStatus: true,
    readReceipts: true,
  },
};

const defaultProfile: UserProfile = {
  username: 'johndoe',
  email: 'john@example.com',
  bio: 'Privacy advocate and Web3 enthusiast',
  avatar: 'J',
  level: 2,
  password: 'password123', // Default password for demo
};

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [userProfile, setUserProfile] = useState<UserProfile>(defaultProfile);
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [notificationCount, setNotificationCount] = useState<number>(2);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);

  // Initialize users from localStorage
  useEffect(() => {
    const savedUsers = localStorage.getItem('appUsers');
    if (savedUsers) {
      try {
        setUsers(JSON.parse(savedUsers));
      } catch (error) {
        console.error('Error loading users:', error);
      }
    }
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      console.log('🔍 Attempting login for:', username);
      console.log('📡 Calling API: http://localhost:5000/api/auth/login');
      
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      console.log('📥 Response status:', response.status);
      console.log('📥 Response headers:', [...response.headers.entries()]);

      const data = await response.json();
      console.log('📊 Response data:', data);

      if (response.ok) {
        const { token, user } = data;
        setCurrentUser(user);
        setIsAuthenticated(true);
        setUserProfile({
          username: user.username,
          email: user.email,
          bio: user.bio,
          avatar: user.avatar,
          level: user.level,
          password: user.password || ''
        });
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('authToken', token);
        console.log('✅ Login successful!');
        return true;
      } else {
        console.log('❌ Login failed:', data.error);
        return false;
      }
    } catch (error) {
      console.error('💥 Login error:', error);
      return false;
    }
  };

  const signup = async (username: string, email: string, password: string): Promise<boolean> => {
    try {
      console.log('🔍 Attempting signup for:', username);
      console.log('📡 Calling API: http://localhost:5000/api/auth/register');
      
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, email, password }),
      });

      console.log('📥 Response status:', response.status);
      console.log('📥 Response headers:', [...response.headers.entries()]);

      const data = await response.json();
      console.log('📊 Response data:', data);

      if (response.ok) {
        const { user } = data;
        const updatedUsers = [...users, user];
        setUsers(updatedUsers);
        localStorage.setItem('appUsers', JSON.stringify(updatedUsers));
        console.log('✅ Signup successful!');
        return true;
      } else {
        console.log('❌ Signup failed:', data.error);
        return false;
      }
    } catch (error) {
      console.error('💥 Signup error:', error);
      return false;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
  };

  // Load settings from localStorage on mount
  useEffect(() => {
    console.log('🔍 AppContext: Initializing authentication state...');
    
    const savedSettings = localStorage.getItem('appSettings');
    const savedProfile = localStorage.getItem('userProfile');
    const savedUser = localStorage.getItem('currentUser');
    const savedToken = localStorage.getItem('authToken');
    
    console.log('📊 Found in localStorage:', {
      savedSettings: !!savedSettings,
      savedProfile: !!savedProfile,
      savedUser: !!savedUser,
      savedToken: !!savedToken
    });
    
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings(prev => ({ ...prev, ...parsedSettings }));
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    }
    
    if (savedProfile) {
      try {
        const parsedProfile = JSON.parse(savedProfile);
        setUserProfile(prev => ({ ...prev, ...parsedProfile }));
        console.log('👤 Loaded user profile:', parsedProfile);
      } catch (error) {
        console.error('Error loading profile:', error);
      }
    }

    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setCurrentUser(parsedUser);
        setIsAuthenticated(true);
        console.log('🔐 Loaded user from localStorage:', parsedUser);
      } catch (error) {
        console.error('Error loading user:', error);
      }
    }

    if (savedToken) {
      // Token exists, consider user authenticated
      setIsAuthenticated(true);
      console.log('🔑 Found auth token, setting authenticated to true');
    }
    
    console.log('✅ AppContext initialization complete. Auth state:', {
      isAuthenticated,
      currentUser: null,
      userProfile: null
    });
  }, []);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('appSettings', JSON.stringify(settings));
  }, [settings]);

  // Save profile to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
  }, [userProfile]);

  // Apply theme to document
  useEffect(() => {
    const applyTheme = () => {
      const root = document.documentElement;
      if (settings.theme === 'dark') {
        root.classList.add('dark');
      } else if (settings.theme === 'light') {
        root.classList.remove('dark');
      } else {
        // system theme
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      }
    };

    applyTheme();
    
    // Listen for system theme changes
    if (settings.theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', applyTheme);
      return () => mediaQuery.removeEventListener('change', applyTheme);
    }
  }, [settings.theme]);

  const updateUserProfile = (profile: Partial<UserProfile>) => {
    setUserProfile(prev => ({ ...prev, ...profile }));
  };

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const toggleTheme = () => {
    const themes: ('light' | 'dark' | 'system')[] = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(settings.theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    updateSettings({ theme: nextTheme });
  };

  const resetApp = () => {
    setUserProfile(defaultProfile);
    setSettings(defaultSettings);
    setNotificationCount(0);
    setCurrentUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('appSettings');
    localStorage.removeItem('userProfile');
    localStorage.removeItem('currentUser');
  };

  const value: AppContextType = {
    // Authentication
    isAuthenticated,
    currentUser,
    users,
    login,
    signup,
    logout,
    
    // User profile
    userProfile,
    updateUserProfile,
    
    // Settings
    settings,
    updateSettings,
    
    // App state
    isLoading,
    setIsLoading,
    
    // Notifications
    notificationCount,
    setNotificationCount,
    
    // Theme management
    toggleTheme,
    
    // Reset
    resetApp,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
