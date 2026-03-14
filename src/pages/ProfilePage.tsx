import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import FeedHeader from "@/components/feed/FeedHeader";
import RightNav from "@/components/feed/RightNav";
import { Lock, Check, Mail, Phone, Briefcase, Edit2, MessageCircle, UserPlus } from "lucide-react";
import { toast } from "sonner";
import ConnectionRequestModal from "@/components/feed/ConnectionRequestModal";
import { useApp } from "@/contexts/AppContext";

const ProfilePage = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [displayRole, setDisplayRole] = useState("");
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const { userProfile, updateUserProfile, isAuthenticated } = useApp();
  const navigate = useNavigate();

  // Check authentication and redirect if not logged in
  useEffect(() => {
    if (!isCheckingAuth) {
      if (!isAuthenticated) {
        toast.error('Please login to view profile page');
        navigate('/');
        return;
      }
    }
  }, [isAuthenticated, navigate, isCheckingAuth]);

  // Initialize form with user profile data
  useEffect(() => {
    if (userProfile.username) {
      setDisplayName(userProfile.username);
      setDisplayRole(userProfile.bio || "Privacy advocate and Web3 enthusiast");
      setIsCheckingAuth(false);
    }
  }, [userProfile]);

  const handleSaveProfile = () => {
    updateUserProfile({
      username: displayName,
      bio: displayRole
    });
    setIsEditing(false);
    toast.success("Profile updated successfully!");
  };

  return (
    <div className="min-h-screen bg-background">
      {isCheckingAuth ? (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Checking authentication...</p>
          </div>
        </div>
      ) : (
        <>
          <FeedHeader />
          <div className="max-w-6xl mx-auto flex">
            <main className="flex-1 min-w-0 max-w-2xl mx-auto py-6 px-4">
              {/* Profile header */}
              <div className="bg-card rounded-xl shadow-card border border-border overflow-hidden mb-6">
                <div className="h-28 gradient-purple" />
                <div className="px-6 pb-6 -mt-10">
                  <div className="flex items-end gap-4">
                    <div className="w-20 h-20 rounded-full gradient-purple flex items-center justify-center text-primary-foreground text-2xl font-bold border-4 border-card shadow-card">
                      {userProfile.avatar || userProfile.username?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1 pt-12">
                      <div className="flex items-center justify-between">
                        <div>
                          {isEditing ? (
                            <div className="space-y-2">
                              <input
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                className="text-xl font-bold font-display text-foreground bg-input rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-ring"
                              />
                              <input
                                value={displayRole}
                                onChange={(e) => setDisplayRole(e.target.value)}
                                className="text-sm text-muted-foreground bg-input rounded-md px-2 py-1 block focus:outline-none focus:ring-2 focus:ring-ring"
                              />
                            </div>
                          ) : (
                            <>
                              <h1 className="text-xl font-bold font-display text-foreground">{displayName}</h1>
                              <p className="text-sm text-muted-foreground">{displayRole}</p>
                            </>
                          )}
                        </div>
                        {isEditing ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => setIsEditing(false)}
                              className="border border-border text-muted-foreground text-sm font-medium px-4 py-2 rounded-lg hover:bg-muted transition-colors active:scale-95"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={handleSaveProfile}
                              className="gradient-purple text-primary-foreground text-sm font-medium px-4 py-2 rounded-lg hover:opacity-90 transition-opacity active:scale-95"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setIsEditing(true)}
                            className="border border-primary text-primary text-sm font-medium px-4 py-2 rounded-lg hover:bg-accent transition-colors flex items-center gap-1.5 active:scale-95"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            Edit Profile
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-6 mt-4 text-sm">
                    <button className="text-center hover:opacity-70 transition-opacity" onClick={() => toast.info("Viewing connections...")}>
                      <p className="font-bold text-foreground">128</p>
                      <p className="text-muted-foreground text-xs">Connections</p>
                    </button>
                    <button className="text-center hover:opacity-70 transition-opacity" onClick={() => toast.info("Viewing posts...")}>
                      <p className="font-bold text-foreground">45</p>
                      <p className="text-muted-foreground text-xs">Posts</p>
                    </button>
                    <div className="text-center">
                      <p className="font-bold text-foreground">Level 2</p>
                      <p className="text-muted-foreground text-xs">Trust Level</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Privacy levels */}
              <div className="bg-card rounded-xl shadow-card border border-border p-6 mb-6">
                <h2 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-primary" />
                  Privacy & Disclosure Levels
                </h2>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-accent">
                    <Check className="w-4 h-4 text-primary" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">Level 0 — Public</p>
                      <p className="text-xs text-muted-foreground">Username, Designation, Photo</p>
                    </div>
                    <span className="text-xs text-primary font-medium">Visible to all</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-accent">
                    <Check className="w-4 h-4 text-primary" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5" /> Level 1 — Career
                      </p>
                      <p className="text-xs text-muted-foreground">5 years at Web3 Inc, Previously at Crypto Labs</p>
                    </div>
                    <span className="text-xs text-primary font-medium">Level 1+ connections</span>
                  </div>
                  <button
                    onClick={() => toast.info("Upgrade connections to Level 2 to reveal email & social")}
                    className="w-full flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-accent/50 transition-all text-left"
                  >
                    <Lock className="w-4 h-4 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5" /> Level 2 — Contact
                      </p>
                      <p className="text-xs text-muted-foreground">Email & Social profiles</p>
                    </div>
                    <span className="text-xs text-muted-foreground font-medium">Level 2+ connections</span>
                  </button>
                  <button
                    onClick={() => toast.info("Upgrade connections to Level 3 to reveal phone number")}
                    className="w-full flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/30 hover:bg-accent/50 transition-all text-left"
                  >
                    <Lock className="w-4 h-4 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" /> Level 3 — Personal
                      </p>
                      <p className="text-xs text-muted-foreground">Phone number</p>
                    </div>
                    <span className="text-xs text-muted-foreground font-medium">Level 3 connections</span>
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="bg-card rounded-xl shadow-card border border-border p-6">
                <h2 className="font-display font-semibold text-foreground mb-4">Quick Actions</h2>
                <div className="flex gap-3">
                  <button
                    onClick={() => toast.success("Anonymous message sent!")}
                    className="flex-1 gradient-purple text-primary-foreground font-medium py-2.5 rounded-lg text-sm hover:opacity-90 transition-opacity shadow-purple active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Message Anonymously
                  </button>
                  <button
                    onClick={() => setShowRequestModal(true)}
                    className="flex-1 border border-primary text-primary font-medium py-2.5 rounded-lg text-sm hover:bg-accent transition-colors active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <UserPlus className="w-4 h-4" />
                    Send Request (Level ▼)
                  </button>
                </div>
              </div>
            </main>
            <div className="hidden md:block">
              <RightNav />
            </div>
          </div>

          {showRequestModal && (
            <ConnectionRequestModal
              targetName={userProfile.username || displayName}
              onClose={() => setShowRequestModal(false)}
            />
          )}
        </>
      )}
    </div>
  );
};

    export default ProfilePage;
