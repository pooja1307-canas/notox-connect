import { useState } from "react";
import FeedHeader from "@/components/feed/FeedHeader";
import RightNav from "@/components/feed/RightNav";
import SuggestedConnections from "@/components/feed/SuggestedConnections";
import PostCard from "@/components/feed/PostCard";
import NewUpdatesBar from "@/components/feed/NewUpdatesBar";
import ConnectionRequestModal from "@/components/feed/ConnectionRequestModal";
import type { PostData } from "@/components/feed/PostCard";
import { toast } from "sonner";

const mockPosts: PostData[] = [
  {
    id: 1,
    username: "johndoe",
    role: "Senior Dev",
    avatar: "JD",
    level: 2,
    content: "Just launched my privacy-first dApp! Check it out — built with zero-knowledge proofs for maximum security. 🔒",
    hasImage: true,
    likes: 124,
    comments: 42,
    sponsored: true,
  },
  {
    id: 2,
    username: "sarahweb3",
    role: "UX Researcher",
    avatar: "SW",
    level: 1,
    content: "The future of social networking is decentralized. Here's why I believe privacy-first platforms will dominate by 2027.",
    hasImage: false,
    likes: 89,
    comments: 23,
  },
  {
    id: 3,
    username: "alexbuilds",
    role: "Product Lead",
    avatar: "AB",
    level: 3,
    content: "Excited to announce our new trustless identity verification system. No more centralized data silos! 🚀",
    hasImage: true,
    likes: 256,
    comments: 67,
  },
];

const FeedPage = () => {
  const [requestTarget, setRequestTarget] = useState<string | null>(null);
  const [loadedMore, setLoadedMore] = useState(false);

  const handleLoadMore = () => {
    setLoadedMore(true);
    toast.info("No more posts to load");
  };

  return (
    <div className="min-h-screen bg-background">
      <FeedHeader />

      <div className="max-w-6xl mx-auto flex">
        {/* Left - Suggested Connections */}
        <div className="hidden lg:block">
          <SuggestedConnections onSendRequest={(name) => setRequestTarget(name)} />
        </div>

        {/* Center Feed */}
        <main className="flex-1 min-w-0 max-w-[750px] mx-auto py-6 px-4">
          <NewUpdatesBar />
          <div className="space-y-4">
            {mockPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onSendRequest={(name) => setRequestTarget(name)}
              />
            ))}
          </div>
          <button
            onClick={handleLoadMore}
            disabled={loadedMore}
            className="w-full mt-6 text-sm text-primary font-medium py-3 rounded-lg border border-border hover:bg-accent transition-colors active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loadedMore ? "No more posts" : "Load More"}
          </button>
        </main>

        {/* Right Nav */}
        <div className="hidden md:block">
          <RightNav />
        </div>
      </div>

      {/* Connection Request Modal */}
      {requestTarget && (
        <ConnectionRequestModal
          targetName={requestTarget}
          onClose={() => setRequestTarget(null)}
        />
      )}
    </div>
  );
};

export default FeedPage;
