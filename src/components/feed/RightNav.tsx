import { Home, Users, MessageCircle, Bell, User, Settings, LogOut } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

const navItems = [
  { icon: Home, label: "Home", path: "/feed" },
  { icon: Users, label: "Networks", path: "/networks" },
  { icon: MessageCircle, label: "Messages", path: "/messages", badge: 2 },
  { icon: Bell, label: "Notifications", path: "/notifications" },
  { icon: User, label: "Profile", path: "/profile" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

const RightNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className="w-52 shrink-0 sticky top-14 h-[calc(100vh-3.5rem)] flex flex-col py-6 px-3">
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.label}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? "text-primary font-semibold border-l-2 border-primary bg-accent"
                  : "text-foreground hover:bg-accent"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
              {item.badge && (
                <span className="ml-auto w-5 h-5 rounded-full gradient-purple text-primary-foreground text-xs flex items-center justify-center font-medium">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <button
        onClick={() => navigate("/")}
        className="mt-auto w-full border border-primary text-primary font-medium py-2 rounded-lg text-sm hover:bg-accent transition-colors flex items-center justify-center gap-2"
      >
        <LogOut className="w-4 h-4" />
        Logout
      </button>
    </aside>
  );
};

export default RightNav;
