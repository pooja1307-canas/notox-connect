import { useState } from "react";
import FeedHeader from "@/components/feed/FeedHeader";
import RightNav from "@/components/feed/RightNav";
import { Bell, UserPlus, Heart, MessageCircle, Shield, Check } from "lucide-react";
import { toast } from "sonner";

const initialNotifications = [
  { id: 1, type: "connection", icon: UserPlus, text: "Lisa Park sent you a connection request (Level 1)", time: "2m ago", unread: true },
  { id: 2, type: "like", icon: Heart, text: "John Doe liked your post about privacy dApps", time: "15m ago", unread: true },
  { id: 3, type: "comment", icon: MessageCircle, text: "Sarah Web3 commented on your post", time: "1h ago", unread: true },
  { id: 4, type: "security", icon: Shield, text: "Your privacy settings were updated successfully", time: "3h ago", unread: false },
  { id: 5, type: "connection", icon: UserPlus, text: "Alex Chen accepted your connection request", time: "5h ago", unread: false },
  { id: 6, type: "like", icon: Heart, text: "Maria Garcia and 12 others liked your post", time: "1d ago", unread: false },
  { id: 7, type: "comment", icon: MessageCircle, text: "David Kim replied to your comment", time: "2d ago", unread: false },
];

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState(initialNotifications);

  const markAsRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    toast.success("All notifications marked as read");
  };

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="min-h-screen bg-background">
      <FeedHeader />
      <div className="max-w-6xl mx-auto flex">
        <main className="flex-1 min-w-0 max-w-2xl mx-auto py-6 px-4">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold font-display text-foreground flex items-center gap-2">
              <Bell className="w-6 h-6 text-primary" />
              Notifications
              {unreadCount > 0 && (
                <span className="text-sm gradient-purple text-primary-foreground px-2 py-0.5 rounded-full font-medium">
                  {unreadCount}
                </span>
              )}
            </h1>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="text-xs text-primary font-medium hover:underline flex items-center gap-1"
              >
                <Check className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="space-y-2">
            {notifications.map((notif) => (
              <button
                key={notif.id}
                onClick={() => markAsRead(notif.id)}
                className={`w-full flex items-start gap-3 p-4 rounded-lg border transition-all text-left hover:shadow-card-hover active:scale-[0.99] ${
                  notif.unread
                    ? "bg-accent border-primary/20"
                    : "bg-card border-border"
                }`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                  notif.unread ? "gradient-purple text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}>
                  <notif.icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${notif.unread ? "text-foreground font-medium" : "text-foreground"}`}>
                    {notif.text}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">{notif.time}</p>
                </div>
                {notif.unread && (
                  <span className="w-2 h-2 rounded-full gradient-purple shrink-0 mt-2" />
                )}
              </button>
            ))}
          </div>
        </main>
        <div className="hidden md:block">
          <RightNav />
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;
