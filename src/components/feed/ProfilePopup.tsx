import { Lock, Check, MessageCircle, UserPlus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface Props {
  username: string;
  role: string;
  avatar: string;
  level: number;
  onClose: () => void;
  onSendRequest: () => void;
}

const levelInfo = [
  { label: "Username, Designation, Photo", unlocked: true },
  { label: "Career Background: 5y at Web3 Inc", unlocked: false, minLevel: 1 },
  { label: "Email (Upgrade to Level 2)", unlocked: false, minLevel: 2 },
  { label: "Phone (Upgrade to Level 3)", unlocked: false, minLevel: 3 },
];

const ProfilePopup = ({ username, role, avatar, level, onClose, onSendRequest }: Props) => {
  const navigate = useNavigate();

  const handleAnonymousMessage = () => {
    toast.success(`Anonymous message sent to ${username}`);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-foreground/30"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative bg-card rounded-xl shadow-card-hover border border-border p-6 w-full max-w-sm mx-4"
        >
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* User info */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-full gradient-purple flex items-center justify-center text-primary-foreground text-lg font-bold">
              {avatar}
            </div>
            <div>
              <h3 className="font-display font-semibold text-foreground text-lg">{username}</h3>
              <p className="text-sm text-muted-foreground">{role}</p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 mb-5">
            <button
              onClick={handleAnonymousMessage}
              className="flex-1 gradient-purple text-primary-foreground text-sm font-medium py-2.5 rounded-lg hover:opacity-90 transition-opacity shadow-purple flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" />
              Message Anonymously
            </button>
            <button
              onClick={onSendRequest}
              className="flex-1 border border-primary text-primary text-sm font-medium py-2.5 rounded-lg hover:bg-accent transition-colors flex items-center justify-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              Send Request
            </button>
          </div>

          {/* Connection level info */}
          <p className="text-xs text-muted-foreground mb-3">
            Current connection level: <span className="font-semibold text-primary">Level {level}</span>
          </p>
          <p className="text-xs font-medium text-foreground mb-2">Visible to you:</p>

          <div className="space-y-2">
            {levelInfo.map((info, i) => {
              const isUnlocked = i === 0 || level >= (info.minLevel || 0);
              return (
                <div key={i} className="flex items-center gap-2 text-xs">
                  {isUnlocked ? (
                    <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  )}
                  <span className={isUnlocked ? "text-foreground" : "text-muted-foreground"}>
                    {info.label}
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ProfilePopup;
