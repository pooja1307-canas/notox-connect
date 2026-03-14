import { useState } from "react";
import { Heart, MessageCircle, Share2, Lock, Send, X } from "lucide-react";
import { toast } from "sonner";
import ProfilePopup from "./ProfilePopup";

interface PostData {
  id: number;
  username: string;
  role: string;
  avatar: string;
  level: number;
  content: string;
  hasImage: boolean;
  imageUrl?: string;
  likes: number;
  comments: number;
  sponsored?: boolean;
}

interface CommentData {
  id: number;
  user: string;
  text: string;
}

const PostCard = ({ post, onSendRequest }: { post: PostData; onSendRequest?: (name: string) => void }) => {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likes);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<CommentData[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [showProfilePopup, setShowProfilePopup] = useState(false);

  const handleLike = () => {
    setLiked(!liked);
    setLikeCount((c) => (liked ? c - 1 : c + 1));
    if (!liked) toast.success("Post liked!");
  };

  const handleComment = () => {
    if (!comment.trim()) return;
    setComments((prev) => [...prev, { id: Date.now(), user: "You", text: comment }]);
    setComment("");
    setShowComments(true);
    toast.success("Comment posted!");
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`https://notox.app/post/${post.id}`);
    toast.success("Link copied to clipboard!");
  };

  return (
    <div className="bg-card rounded-lg shadow-card border border-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 pb-2">
        <button
          onClick={() => setShowProfilePopup(true)}
          className="w-8 h-8 rounded-full gradient-purple flex items-center justify-center text-primary-foreground text-xs font-semibold shrink-0 hover:opacity-80 transition-opacity cursor-pointer"
        >
          {post.avatar}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowProfilePopup(true)}
              className="text-sm font-semibold text-foreground hover:text-primary transition-colors"
            >
              {post.username}
            </button>
            <span className="text-xs text-muted-foreground">• {post.role}</span>
          </div>
          {post.sponsored && (
            <span className="text-[10px] text-muted-foreground">Sponsored</span>
          )}
        </div>
        <span className="text-xs gradient-purple text-primary-foreground px-2 py-0.5 rounded-full flex items-center gap-1 font-medium">
          Level {post.level} <Lock className="w-3 h-3" />
        </span>
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        <p className="text-sm text-foreground leading-relaxed">{post.content}</p>
      </div>

      {post.hasImage && (
        <div className="w-full aspect-video bg-accent flex items-center justify-center">
          <span className="text-muted-foreground text-sm">📸 Image content</span>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-border">
        <button
          onClick={handleLike}
          className={`flex items-center gap-1.5 text-sm transition-colors ${
            liked ? "text-primary font-medium" : "text-muted-foreground hover:text-primary"
          }`}
        >
          <Heart className={`w-4 h-4 ${liked ? "fill-primary" : ""}`} />
          {likeCount}
        </button>
        <button
          onClick={() => setShowComments(!showComments)}
          className={`flex items-center gap-1.5 text-sm transition-colors ${
            showComments ? "text-primary font-medium" : "text-muted-foreground hover:text-primary"
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          {post.comments + comments.length}
        </button>
        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <Share2 className="w-4 h-4" />
          Share
        </button>
      </div>

      {/* Comments list */}
      {showComments && comments.length > 0 && (
        <div className="px-4 pb-2 space-y-2">
          {comments.map((c) => (
            <div key={c.id} className="flex items-start gap-2 text-xs">
              <span className="font-semibold text-foreground">{c.user}</span>
              <span className="text-foreground">{c.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* Comment input */}
      <div className="flex items-center gap-2 px-4 pb-3">
        <input
          type="text"
          placeholder="Add a comment..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleComment()}
          className="flex-1 bg-input rounded-full px-4 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        />
        <button
          onClick={handleComment}
          disabled={!comment.trim()}
          className="w-8 h-8 rounded-full gradient-purple flex items-center justify-center text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Profile popup */}
      {showProfilePopup && (
        <ProfilePopup
          username={post.username}
          role={post.role}
          avatar={post.avatar}
          level={post.level}
          onClose={() => setShowProfilePopup(false)}
          onSendRequest={() => {
            setShowProfilePopup(false);
            onSendRequest?.(post.username);
          }}
        />
      )}
    </div>
  );
};

export default PostCard;
export type { PostData };
