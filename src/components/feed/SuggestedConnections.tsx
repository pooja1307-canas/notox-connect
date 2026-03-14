import { MessageCircle, UserPlus } from "lucide-react";
import { toast } from "sonner";
import MetaMaskConnect from "../../MetaMaskConnect";

const suggestions = [
  { name: "John Doe", role: "Dev at Web3", avatar: "JD" },
  { name: "Jane Smith", role: "UX Designer", avatar: "JS" },
  { name: "Alex Chen", role: "Product Lead", avatar: "AC" },
];

interface Props {
  onSendRequest: (name: string) => void;
}

const SuggestedConnections = ({ onSendRequest }: Props) => {
  const handleMessage = (name: string) => {
    toast.success(`Opening chat with ${name}...`);
  };

  return (
    <aside className="w-56 shrink-0 sticky top-14 h-[calc(100vh-3.5rem)] py-6 px-3">
      <h3 className="font-display font-semibold text-sm text-foreground mb-1 px-2">
        Suggested Connections
      </h3>
      <div className="w-10 h-0.5 gradient-purple rounded-full mb-4 mx-2" />

      <div className="space-y-3">
        {suggestions.map((person) => (
          <div
            key={person.name}
            className="bg-card rounded-lg shadow-card p-3 space-y-2.5"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full gradient-purple flex items-center justify-center text-primary-foreground text-xs font-semibold shrink-0">
                {person.avatar}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{person.name}</p>
                <p className="text-xs text-muted-foreground truncate">{person.role}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleMessage(person.name)}
                className="flex-1 text-xs border border-primary text-primary rounded-md py-1.5 hover:bg-accent transition-colors flex items-center justify-center gap-1 active:scale-95"
              >
                <MessageCircle className="w-3 h-3" />
                Message
              </button>
              <button
                onClick={() => onSendRequest(person.name)}
                className="flex-1 text-xs gradient-purple text-primary-foreground rounded-md py-1.5 hover:opacity-90 transition-opacity flex items-center justify-center gap-1 active:scale-95"
              >
                <UserPlus className="w-3 h-3" />
                Connect
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => toast.info("Showing all suggestions...")}
        className="text-xs text-primary font-medium mt-4 px-2 hover:underline"
      >
        View All →
      </button>

      <div className="mt-6">
        <MetaMaskConnect className="w-full text-xs gradient-purple text-primary-foreground font-medium py-2 px-4 rounded-lg shadow-purple hover:opacity-90 transition-opacity" />
      </div>
    </aside>
  );
};

export default SuggestedConnections;
