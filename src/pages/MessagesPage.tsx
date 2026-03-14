import { useState } from "react";
import FeedHeader from "@/components/feed/FeedHeader";
import RightNav from "@/components/feed/RightNav";
import { MessageCircle, Send, Search } from "lucide-react";
import { toast } from "sonner";

const conversations = [
  { id: 1, name: "John Doe", avatar: "JD", lastMessage: "Hey, let's collaborate on the dApp project!", time: "2m ago", unread: true },
  { id: 2, name: "Jane Smith", avatar: "JS", lastMessage: "Thanks for the connection request!", time: "1h ago", unread: true },
  { id: 3, name: "Alex Chen", avatar: "AC", lastMessage: "The design looks great. Let's ship it.", time: "3h ago", unread: false },
  { id: 4, name: "Maria Garcia", avatar: "MG", lastMessage: "Can you share the repo link?", time: "1d ago", unread: false },
];

interface Message {
  id: number;
  sender: string;
  text: string;
  time: string;
}

const initialMessages: Record<number, Message[]> = {
  1: [
    { id: 1, sender: "them", text: "Hey! I saw your latest post about privacy-first dApps.", time: "10:30 AM" },
    { id: 2, sender: "me", text: "Thanks! It's been a passion project. We're using ZK proofs for identity verification.", time: "10:32 AM" },
    { id: 3, sender: "them", text: "That's amazing. I'd love to collaborate on something similar.", time: "10:33 AM" },
    { id: 4, sender: "them", text: "Hey, let's collaborate on the dApp project!", time: "10:35 AM" },
  ],
  2: [
    { id: 1, sender: "them", text: "Hi! Thanks for accepting my connection request.", time: "9:00 AM" },
    { id: 2, sender: "me", text: "Happy to connect! Your UX work looks impressive.", time: "9:05 AM" },
    { id: 3, sender: "them", text: "Thanks for the connection request!", time: "9:10 AM" },
  ],
  3: [
    { id: 1, sender: "me", text: "Hey Alex, here's the updated wireframe.", time: "Yesterday" },
    { id: 2, sender: "them", text: "The design looks great. Let's ship it.", time: "Yesterday" },
  ],
  4: [
    { id: 1, sender: "them", text: "Can you share the repo link?", time: "2 days ago" },
  ],
};

const MessagesPage = () => {
  const [selectedChat, setSelectedChat] = useState(conversations[0]);
  const [newMessage, setNewMessage] = useState("");
  const [search, setSearch] = useState("");
  const [allMessages, setAllMessages] = useState(initialMessages);

  const filtered = conversations.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const currentMessages = allMessages[selectedChat.id] || [];

  const handleSend = () => {
    if (!newMessage.trim()) return;
    const msg: Message = {
      id: Date.now(),
      sender: "me",
      text: newMessage,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setAllMessages((prev) => ({
      ...prev,
      [selectedChat.id]: [...(prev[selectedChat.id] || []), msg],
    }));
    setNewMessage("");
  };

  return (
    <div className="min-h-screen bg-background">
      <FeedHeader />
      <div className="max-w-6xl mx-auto flex">
        <main className="flex-1 min-w-0 max-w-4xl mx-auto py-6 px-4">
          <h1 className="text-2xl font-bold font-display text-foreground mb-6 flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-primary" />
            Messages
          </h1>

          <div className="flex bg-card rounded-xl shadow-card border border-border overflow-hidden h-[calc(100vh-12rem)]">
            {/* Conversation list */}
            <div className="w-72 border-r border-border flex flex-col shrink-0">
              <div className="p-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search messages..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-input rounded-lg pl-9 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {filtered.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => setSelectedChat(conv)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                      selectedChat.id === conv.id ? "bg-accent" : "hover:bg-muted"
                    }`}
                  >
                    <div className="relative shrink-0">
                      <div className="w-10 h-10 rounded-full gradient-purple flex items-center justify-center text-primary-foreground text-xs font-semibold">
                        {conv.avatar}
                      </div>
                      {conv.unread && (
                        <span className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full gradient-purple border-2 border-card" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between items-center">
                        <span className={`text-sm truncate ${conv.unread ? "font-semibold text-foreground" : "text-foreground"}`}>
                          {conv.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground shrink-0 ml-2">{conv.time}</span>
                      </div>
                      <p className={`text-xs truncate ${conv.unread ? "text-foreground" : "text-muted-foreground"}`}>
                        {conv.lastMessage}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Chat area */}
            <div className="flex-1 flex flex-col">
              {/* Chat header */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
                <div className="w-8 h-8 rounded-full gradient-purple flex items-center justify-center text-primary-foreground text-xs font-semibold">
                  {selectedChat.avatar}
                </div>
                <span className="font-semibold text-sm text-foreground">{selectedChat.name}</span>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {currentMessages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.sender === "me" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[70%] px-3.5 py-2 rounded-2xl text-sm ${
                      msg.sender === "me"
                        ? "gradient-purple text-primary-foreground rounded-br-md"
                        : "bg-muted text-foreground rounded-bl-md"
                    }`}>
                      <p>{msg.text}</p>
                      <p className={`text-[10px] mt-1 ${msg.sender === "me" ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                        {msg.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Input */}
              <div className="flex items-center gap-2 p-3 border-t border-border">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  className="flex-1 bg-input rounded-full px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
                <button
                  onClick={handleSend}
                  disabled={!newMessage.trim()}
                  className="w-9 h-9 rounded-full gradient-purple flex items-center justify-center text-primary-foreground hover:opacity-90 transition-opacity shadow-purple active:scale-95 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </main>
        <div className="hidden md:block">
          <RightNav />
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;
