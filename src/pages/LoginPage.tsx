import { useState } from "react";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { toast } from "sonner";

const LoginPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login, signup, users } = useApp();

  // Test API connection on mount
  useState(() => {
    const testConnection = async () => {
      try {
        console.log('🧪 Testing API connection from frontend...');
        const response = await fetch('http://localhost:5000/api/test');
        if (response.ok) {
          const data = await response.json();
          console.log('✅ API connection working:', data);
        } else {
          console.log('❌ API connection failed');
        }
      } catch (error) {
        console.error('💥 API test error:', error);
      }
    };
    
    testConnection();
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      toast.error("Please enter username and password");
      return;
    }

    setIsLoading(true);
    const success = await login(username, password);
    setIsLoading(false);

    if (success) {
      toast.success("Login successful!");
      navigate("/feed");
    } else {
      toast.error("Invalid username or password");
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !email || !password) {
      toast.error("Please fill all fields");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);
    const success = await signup(username, email, password);
    setIsLoading(false);

    if (success) {
      toast.success("Account created successfully! Please login.");
      setIsLogin(true);
      setEmail("");
      setPassword("");
    } else {
      toast.error("Username already exists");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-purple-900/20 to-background px-4 dark:from-slate-900 dark:via-purple-900 dark:to-slate-900">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold font-display text-foreground">
            No<span className="text-primary">T</span>ox
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Privacy-First Professional Network
          </p>
        </div>

        {/* Card */}
        <div className="bg-card/50 backdrop-blur-sm rounded-xl shadow-2xl p-8 border border-border dark:bg-slate-800/50 dark:border-slate-700">
          <h2 className="text-center font-display font-semibold text-lg text-foreground mb-6">
            {isLogin ? "Welcome Back" : "Join the Network"}
          </h2>

          {/* Form */}
          <form onSubmit={isLogin ? handleLogin : handleSignup} className="space-y-3">
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-muted/50 border border-border rounded-md px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-slate-700/50 dark:border-slate-600 dark:text-white dark:placeholder:text-gray-400 dark:focus:ring-purple-500"
            />
            {!isLogin && (
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-muted/50 border border-border rounded-md px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-slate-700/50 dark:border-slate-600 dark:text-white dark:placeholder:text-gray-400 dark:focus:ring-purple-500"
              />
            )}
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-muted/50 border border-border rounded-md px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-slate-700/50 dark:border-slate-600 dark:text-white dark:placeholder:text-gray-400 dark:focus:ring-purple-500"
            />
            <div className="flex gap-3 pt-1">
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-primary text-primary-foreground font-medium py-2.5 rounded-lg text-sm hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg dark:bg-gradient-to-r dark:from-purple-600 dark:to-purple-700 dark:text-white dark:hover:from-purple-700 dark:hover:to-purple-800"
              >
                {isLoading ? "Loading..." : (isLogin ? "Login" : "Sign Up")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setEmail("");
                  setPassword("");
                }}
                className="flex-1 border border-primary text-primary font-medium py-2.5 rounded-lg text-sm hover:bg-accent transition-colors dark:border-purple-500 dark:text-purple-400 dark:hover:bg-purple-500/10"
              >
                {isLogin ? "Sign Up" : "Login"}
              </button>
            </div>
          </form>

          {/* Footer links */}
          <div className="mt-5 text-center space-y-2">
            <button className="text-xs text-muted-foreground hover:text-primary transition-colors dark:text-gray-400 dark:hover:text-purple-400">
              Forgot Password?
            </button>
            <p className="text-xs text-muted-foreground dark:text-gray-400">
              {isLogin ? "New to NoTox? " : "Already have an account? "}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-primary font-medium hover:underline dark:text-purple-400"
              >
                {isLogin ? "Create an account" : "Log in"}
              </button>
            </p>
          </div>
        </div>

        {/* Privacy badge */}
        <div className="flex items-center justify-center gap-2 mt-6 text-xs text-muted-foreground dark:text-gray-400">
          <Lock className="w-3.5 h-3.5" />
          <span>All data encrypted with ZK proofs</span>
        </div>

        {/* Admin Access Link */}
        <div className="flex items-center justify-center mt-4">
          <a 
            href="/admin-auth" 
            className="text-xs text-muted-foreground hover:text-primary dark:text-gray-400 dark:hover:text-purple-400 transition-colors underline"
          >
            Admin Access
          </a>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
