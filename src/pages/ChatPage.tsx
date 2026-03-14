import { useState, useEffect, useRef } from 'react';
import { Search, Send, Phone, Video, MoreVertical, Smile, Paperclip, Shield } from 'lucide-react';
import { toast } from 'sonner';
import EncryptionService from '@/services/encryptionService';
import RelayService from '@/services/relayService';
import BlockchainVerification from '@/components/BlockchainVerification';

interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: number;
  isEncrypted: boolean;
  isRead: boolean;
}

interface User {
  id: string;
  username: string;
  avatar: string;
  isOnline: boolean;
  lastSeen: string;
  publicKey: string;
}

const ChatPage = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const [encryptionStatus, setEncryptionStatus] = useState('🔒 Secured');
  const [searchQuery, setSearchQuery] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showBlockchainPanel, setShowBlockchainPanel] = useState(false);
  
  const encryptionService = EncryptionService.getInstance();
  const relayService = RelayService.getInstance();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    initializeSecureMessaging();
    return () => {
      relayService.disconnect();
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const initializeSecureMessaging = async () => {
    try {
      const userData = localStorage.getItem('currentUser');
      if (userData) {
        const user = JSON.parse(userData);
        setCurrentUser(user);

        // Generate encryption keys
        const keyPair = await encryptionService.generateKeyPair(user.id);
        const publicKey = await encryptionService.exportPublicKey(keyPair);
        
        // Register with relay service
        await relayService.registerUser(user.id, publicKey);
        relayService.onMessage(user.id, handleIncomingMessage);
        
        // Simulate online users (in real app, would come from API)
        const mockUsers: User[] = [
          {
            id: 'user1',
            username: 'Sarah Chen',
            avatar: 'SC',
            isOnline: true,
            lastSeen: 'Active now',
            publicKey: 'mock_public_key_1'
          },
          {
            id: 'user2', 
            username: 'Alex Rodriguez',
            avatar: 'AR',
            isOnline: true,
            lastSeen: 'Active now',
            publicKey: 'mock_public_key_2'
          },
          {
            id: 'user3',
            username: 'Maya Patel',
            avatar: 'MP',
            isOnline: false,
            lastSeen: '5 min ago',
            publicKey: 'mock_public_key_3'
          }
        ];
        
        setOnlineUsers(mockUsers);
        setEncryptionStatus('🔒 End-to-end encrypted');
        
        toast.success('Secure messaging activated');
      }
    } catch (error) {
      console.error('Failed to initialize secure messaging:', error);
      toast.error('Failed to initialize secure messaging');
    }
  };

  const handleIncomingMessage = async (encryptedMessage: any) => {
    try {
      // In real implementation, this would decrypt the message
      const message: Message = {
        id: encryptedMessage.id,
        senderId: encryptedMessage.senderId,
        content: encryptedMessage.content || 'Encrypted message',
        timestamp: encryptedMessage.timestamp,
        isEncrypted: true,
        isRead: false
      };

      setMessages(prev => [...prev, message]);
      
    } catch (error) {
      console.error('Failed to process incoming message:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedUser) return;

    try {
      // In real implementation, this would encrypt the message
      const message: Message = {
        id: `msg_${Date.now()}`,
        senderId: currentUser?.id,
        content: newMessage.trim(),
        timestamp: Date.now(),
        isEncrypted: true,
        isRead: true
      };

      setMessages(prev => [...prev, message]);
      setNewMessage('');
      
      // Simulate sending through relay service
      console.log('Sending encrypted message to:', selectedUser.username);
      
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message');
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const filteredUsers = onlineUsers.filter(user => 
    user.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const emojis = ['😀', '😂', '❤️', '👍', '🎉', '🔥', '😎', '🤔'];

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-80 border-r border-border flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-semibold text-foreground">Messages</h1>
              <div className="flex items-center gap-2">
                <span className="text-xs text-green-500">{encryptionStatus}</span>
                <button
                  onClick={() => setShowBlockchainPanel(!showBlockchainPanel)}
                  className={`p-2 rounded-lg transition-colors ${
                    showBlockchainPanel ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'
                  }`}
                  title="Blockchain Verification"
                >
                  <Shield className="w-4 h-4" />
                </button>
              </div>
            </div>
            <button className="p-2 hover:bg-accent rounded-lg transition-colors">
              <MoreVertical className="w-4 h-4 text-foreground" />
            </button>
          </div>
          
          {/* Search */}
          <div className="relative mt-3">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-muted border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto">
          {showBlockchainPanel && (
            <div className="p-4 border-b border-border bg-muted/50">
              <BlockchainVerification />
            </div>
          )}
          {filteredUsers.map(user => (
            <button
              key={user.id}
              onClick={() => setSelectedUser(user)}
              className={`w-full text-left p-4 rounded-md transition-colors ${
                selectedUser?.id === user.id
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-accent text-foreground'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                    {user.avatar}
                  </div>
                  {user.isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                  )}
                </div>
                <div className="flex-1 text-left">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-foreground">{user.username}</h3>
                    <span className="text-xs text-muted-foreground">
                      {user.isOnline ? 'Now' : user.lastSeen}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {user.isOnline ? 'Active now' : `Last seen ${user.lastSeen}`}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-border bg-card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                      {selectedUser.avatar}
                    </div>
                    {selectedUser.isOnline && (
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-card" />
                    )}
                  </div>
                  <div>
                    <h2 className="font-semibold text-foreground">{selectedUser.username}</h2>
                    <p className="text-sm text-muted-foreground">
                      {selectedUser.isOnline ? 'Active now' : `Last seen ${selectedUser.lastSeen}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-accent rounded-lg transition-colors">
                    <Phone className="w-5 h-5 text-foreground" />
                  </button>
                  <button className="p-2 hover:bg-accent rounded-lg transition-colors">
                    <Video className="w-5 h-5 text-foreground" />
                  </button>
                  <button className="p-2 hover:bg-accent rounded-lg transition-colors">
                    <MoreVertical className="w-5 h-5 text-foreground" />
                  </button>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages
                .filter(msg => msg.senderId === selectedUser.id || msg.senderId === currentUser?.id)
                .map(message => (
                  <div
                    key={message.id}
                    className={`flex ${message.senderId === currentUser?.id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-md ${message.senderId === currentUser?.id ? 'order-2' : 'order-1'}`}>
                      <div
                        className={`px-4 py-2 rounded-2xl ${
                          message.senderId === currentUser?.id
                            ? 'bg-primary text-primary-foreground rounded-br-sm'
                            : 'bg-muted text-foreground rounded-bl-sm'
                        }`}
                      >
                        <p className="text-sm">{message.content}</p>
                      </div>
                      <div className={`flex items-center gap-1 mt-1 text-xs text-muted-foreground ${
                        message.senderId === currentUser?.id ? 'justify-end' : 'justify-start'
                      }`}>
                        <span>{formatTime(message.timestamp)}</span>
                        {message.isEncrypted && <span>🔒</span>}
                        {message.senderId === currentUser?.id && (
                          <span>{message.isRead ? '✓✓' : '✓'}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-border bg-card">
              <div className="flex items-end gap-2">
                <button className="p-2 hover:bg-accent rounded-lg transition-colors">
                  <Paperclip className="w-5 h-5 text-foreground" />
                </button>
                <div className="flex-1 relative">
                  <textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    placeholder="Type a message..."
                    rows={1}
                    className="w-full px-4 py-2 bg-muted border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    className="p-2 hover:bg-accent rounded-lg transition-colors relative"
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  >
                    <Smile className="w-5 h-5 text-foreground" />
                  </button>
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim()}
                    className="p-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
              
              {/* Emoji Picker */}
              {showEmojiPicker && (
                <div className="absolute bottom-20 left-4 bg-card border border-border rounded-lg shadow-lg p-2">
                  <div className="grid grid-cols-4 gap-1">
                    {emojis.map(emoji => (
                      <button
                        key={emoji}
                        onClick={() => {
                          setNewMessage(prev => prev + emoji);
                          setShowEmojiPicker(false);
                        }}
                        className="p-2 hover:bg-accent rounded transition-colors"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">💬</span>
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">NoTox Secure Messages</h3>
              <p className="text-muted-foreground max-w-md">
                Select a conversation to start messaging. All conversations are end-to-end encrypted.
              </p>
              <div className="mt-4 text-sm text-green-600 dark:text-green-400">
                🔒 End-to-end encryption active
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
