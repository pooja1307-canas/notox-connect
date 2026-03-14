import { useState } from "react";
import FeedHeader from "@/components/feed/FeedHeader";
import RightNav from "@/components/feed/RightNav";
import { Users, UserCheck, Search } from "lucide-react";
import { toast } from "sonner";

const initialConnections = [
  { name: "John Doe", role: "Dev at Web3", avatar: "JD", level: 2, status: "connected" },
  { name: "Jane Smith", role: "UX Designer", avatar: "JS", level: 1, status: "connected" },
  { name: "Alex Chen", role: "Product Lead", avatar: "AC", level: 3, status: "connected" },
  { name: "Maria Garcia", role: "Data Scientist", avatar: "MG", level: 1, status: "pending" },
  { name: "Tom Wilson", role: "DevOps Engineer", avatar: "TW", level: 0, status: "pending" },
];

const initialRequests = [
  { name: "Lisa Park", role: "Blockchain Dev", avatar: "LP", level: 1 },
  { name: "David Kim", role: "Security Analyst", avatar: "DK", level: 2 },
];

const NetworksPage = () => {
  const [tab, setTab] = useState<"connections" | "requests">("connections");
  const [search, setSearch] = useState("");
  const [connections] = useState(initialConnections);
  const [requests, setRequests] = useState(initialRequests);

  const filtered = connections.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleAccept = (name: string) => {
    setRequests((prev) => prev.filter((r) => r.name !== name));
    toast.success(`${name} has been added to your network!`);
  };

  const handleDecline = (name: string) => {
    setRequests((prev) => prev.filter((r) => r.name !== name));
    toast.info(`Request from ${name} declined`);
  };

  return (
    <div className="min-h-screen bg-background">
      <FeedHeader />
      <div className="max-w-6xl mx-auto flex">
        <main className="flex-1 min-w-0 max-w-2xl mx-auto py-6 px-4">
          <h1 className="text-2xl font-bold font-display text-foreground mb-6 flex items-center gap-2">
            <Users className="w-6 h-6 text-primary" />
            My Network
          </h1>

          {/* Tabs */}
          <div className="flex gap-1 mb-6 bg-muted p-1 rounded-lg">
            <button
              onClick={() => setTab("connections")}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                tab === "connections" ? "bg-card text-primary shadow-card" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Connections ({connections.length})
            </button>
            <button
              onClick={() => setTab("requests")}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors relative ${
                tab === "requests" ? "bg-card text-primary shadow-card" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Requests ({requests.length})
              {requests.length > 0 && tab !== "requests" && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full gradient-purple text-primary-foreground text-[10px] flex items-center justify-center font-bold">
                  {requests.length}
                </span>
              )}
            </button>
          </div>

          {tab === "connections" && (
            <>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search connections..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-input rounded-lg pl-9 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="space-y-3">
                {filtered.map((person) => (
                  <div key={person.name} className="bg-card rounded-lg shadow-card border border-border p-4 flex items-center gap-4 hover:shadow-card-hover transition-shadow">
                    <div className="w-12 h-12 rounded-full gradient-purple flex items-center justify-center text-primary-foreground font-semibold shrink-0">
                      {person.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground">{person.name}</p>
                      <p className="text-sm text-muted-foreground">{person.role}</p>
                    </div>
                    <span className="text-xs gradient-purple text-primary-foreground px-2.5 py-1 rounded-full font-medium">
                      Level {person.level}
                    </span>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      person.status === "connected"
                        ? "bg-accent text-accent-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}>
                      {person.status === "connected" ? "Connected" : "Pending"}
                    </span>
                  </div>
                ))}
                {filtered.length === 0 && (
                  <p className="text-center text-muted-foreground text-sm py-8">No connections found</p>
                )}
              </div>
            </>
          )}

          {tab === "requests" && (
            <div className="space-y-3">
              {requests.length === 0 && (
                <p className="text-center text-muted-foreground text-sm py-8">No pending requests</p>
              )}
              {requests.map((person) => (
                <div key={person.name} className="bg-card rounded-lg shadow-card border border-border p-4 flex items-center gap-4 hover:shadow-card-hover transition-shadow">
                  <div className="w-12 h-12 rounded-full gradient-purple flex items-center justify-center text-primary-foreground font-semibold shrink-0">
                    {person.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground">{person.name}</p>
                    <p className="text-sm text-muted-foreground">{person.role}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Requesting Level {person.level} access</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAccept(person.name)}
                      className="gradient-purple text-primary-foreground text-xs font-medium px-4 py-2 rounded-lg hover:opacity-90 transition-opacity flex items-center gap-1 active:scale-95"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Accept
                    </button>
                    <button
                      onClick={() => handleDecline(person.name)}
                      className="border border-border text-muted-foreground text-xs font-medium px-4 py-2 rounded-lg hover:bg-muted transition-colors active:scale-95"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
        <div className="hidden md:block">
          <RightNav />
        </div>
      </div>
    </div>
  );
};

export default NetworksPage;
