import { Sparkles } from "lucide-react";
import { toast } from "sonner";

const stories = [
  {
    id: 1,
    username: "sarahweb3",
    avatar: "SW",
    hasNewPosts: true,
    missedPosts: 2,
  },
  {
    id: 2,
    username: "alexbuilds",
    avatar: "AB",
    hasNewPosts: true,
    missedPosts: 0,
  },
  {
    id: 3,
    username: "maria_dev",
    avatar: "MD",
    hasNewPosts: false,
    missedPosts: 0,
  },
  {
    id: 4,
    username: "crypto_king",
    avatar: "CK",
    hasNewPosts: true,
    missedPosts: 1,
  },
  {
    id: 5,
    username: "johndoe",
    avatar: "JD",
    hasNewPosts: true,
    missedPosts: 3,
  },
];

const NewUpdatesBar = () => {
  return (
    <div className="bg-accent rounded-lg p-3 mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-primary" />
        <span className="text-xs font-semibold font-display text-foreground">NEW UPDATES</span>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {stories.map((story) => (
          <button
            key={story.id}
            onClick={() => {
              if (story.missedPosts > 0) {
                toast.info(`You missed ${story.missedPosts} post${story.missedPosts > 1 ? 's' : ''} from ${story.username}`);
              } else if (story.hasNewPosts) {
                toast.info(`View ${story.username}'s recent posts`);
              } else {
                toast.info(`${story.username} has no new posts`);
              }
            }}
            className="flex flex-col items-center gap-1 shrink-0 group cursor-pointer"
          >
            <div className="relative">
              {/* Story ring indicator */}
              <div
                className={`absolute inset-0 rounded-full p-0.5 ${
                  story.hasNewPosts
                    ? "bg-gradient-to-tr from-purple-500 via-pink-500 to-red-500"
                    : "bg-gray-300"
                }`}
              >
                <div className="bg-accent rounded-full w-full h-full" />
              </div>
              {/* Avatar container */}
              <div className="relative w-16 h-16 rounded-full overflow-hidden bg-card border-2 border-accent">
                <div className="w-full h-full flex items-center justify-center bg-primary text-primary-foreground font-semibold text-sm">
                  {story.avatar}
                </div>
              </div>
              {/* Missed posts indicator */}
              {story.missedPosts > 0 && (
                <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {story.missedPosts}
                </div>
              )}
            </div>
            <span className="text-xs text-foreground truncate w-16 text-center">
              {story.username}
            </span>
          </button>
        ))}
      </div>
      <button
        onClick={() => toast.success("View all stories...")}
        className="mt-2 text-xs gradient-purple text-primary-foreground px-4 py-1.5 rounded-full font-medium hover:opacity-90 transition-opacity active:scale-95"
      >
        View All
      </button>
    </div>
  );
};

export default NewUpdatesBar;
