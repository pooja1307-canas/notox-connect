import { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import EncryptionService from '@/services/encryptionService';
import RelayService from '@/services/relayService';

interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: number;
  isEncrypted: boolean;
  signature: string;
}

interface User {
  id: string;
  username: string;
  publicKey: string;
  isOnline: boolean;
}

const SecureMessaging = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [currentUser, setCurrentUser] = useState<string>('');
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const [encryptionStatus, setEncryptionStatus] = useState<string>('Initializing...');
  const [isConnected, setIsConnected] = useState(false);
  
  const encryptionService = EncryptionService.getInstance();
  const relayService = RelayService.getInstance();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    initializeEncryption();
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

  const initializeEncryption = async () => {
    try {
      // Get current user (from localStorage or context)
      const userData = localStorage.getItem('currentUser');
      if (userData) {
        const user = JSON.parse(userData);
        setCurrentUser(user.id);

        // Generate key pair for current user
        setEncryptionStatus('Generating encryption keys...');
        const keyPair = await encryptionService.generateKeyPair(user.id);
        
        // Export public key
        const publicKey = await encryptionService.exportPublicKey(keyPair);
        
        // Register with relay service
        setEncryptionStatus('Connecting to relay service...');
        await relayService.registerUser(user.id, publicKey);
        
        // Set up message listener
        relayService.onMessage(user.id, handleIncomingMessage);
        
        // Get online users
        const users = relayService.getOnlineUsers();
        setOnlineUsers(users.map(u => ({
          id: u.userId,
          username: u.userId, // In real app, would use actual username
          publicKey: u.publicKey,
          isOnline: true
        })));
        
        setIsConnected(true);
        setEncryptionStatus('✅ Secure messaging active');
        
        toast.success('Secure messaging initialized successfully');
      }
    } catch (error) {
      console.error('💥 Failed to initialize encryption:', error);
      setEncryptionStatus('❌ Encryption failed');
      toast.error('Failed to initialize secure messaging');
    }
  };

  const handleIncomingMessage = async (encryptedMessage: any) => {
    try {
      const userKeyPair = encryptionService.getKeyPair(currentUser);
      if (!userKeyPair) return;

      // Decrypt message
      const encryptedBytes = new Uint8Array(
        atob(encryptedMessage.encryptedContent).split('').map(char => char.charCodeAt(0))
      );
      
      const decryptedContent = await encryptionService.decryptMessage(encryptedBytes.buffer, userKeyPair);
      
      // Verify signature
      const senderUser = onlineUsers.find(u => u.id === encryptedMessage.senderId);
      if (senderUser) {
        const senderPublicKey = await encryptionService.importPublicKey(senderUser.publicKey);
        const isValidSignature = await encryptionService.verifySignature(
          decryptedContent,
          encryptedMessage.signature,
          senderPublicKey
        );

        if (!isValidSignature) {
          console.error('🚨 Invalid message signature detected');
          toast.error('Security warning: Invalid message signature');
          return;
        }
      }

      // Add to messages
      const message: Message = {
        id: encryptedMessage.id,
        senderId: encryptedMessage.senderId,
        content: decryptedContent,
        timestamp: encryptedMessage.timestamp,
        isEncrypted: true,
        signature: encryptedMessage.signature
      };

      setMessages(prev => [...prev, message]);
      
    } catch (error) {
      console.error('💥 Failed to decrypt message:', error);
      toast.error('Failed to decrypt incoming message');
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedUser) return;

    try {
      setEncryptionStatus('Encrypting message...');
      
      await relayService.sendMessage(
        currentUser,
        selectedUser,
        newMessage.trim()
      );

      // Add sent message to local messages
      const message: Message = {
        id: `local_${Date.now()}`,
        senderId: currentUser,
        content: newMessage.trim(),
        timestamp: Date.now(),
        isEncrypted: true,
        signature: 'local'
      };

      setMessages(prev => [...prev, message]);
      setNewMessage('');
      setEncryptionStatus('✅ Secure messaging active');
      
    } catch (error) {
      console.error('💥 Failed to send message:', error);
      setEncryptionStatus('❌ Send failed');
      toast.error('Failed to send secure message');
    }
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <div className="flex flex-col h-full bg-background border border-border rounded-lg">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-foreground">Secure Messages</h3>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-xs text-muted-foreground">{encryptionStatus}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* User List */}
        <div className="w-64 border-r border-border p-4">
          <h4 className="text-sm font-medium text-foreground mb-3">Online Users</h4>
          <div className="space-y-2">
            {onlineUsers.map(user => (
              <button
                key={user.id}
                onClick={() => setSelectedUser(user.id)}
                className={`w-full text-left p-2 rounded-md transition-colors ${
                  selectedUser === user.id
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-accent text-foreground'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${user.isOnline ? 'bg-green-500' : 'bg-gray-400'}`} />
                  <span className="text-sm">{user.username}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 flex flex-col">
          {selectedUser ? (
            <>
              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages
                  .filter(msg => msg.senderId === selectedUser || msg.senderId === currentUser)
                  .map(message => (
                    <div
                      key={message.id}
                      className={`flex ${message.senderId === currentUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs px-3 py-2 rounded-lg ${
                          message.senderId === currentUser
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-foreground'
                        }`}
                      >
                        <p className="text-sm">{message.content}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <p className="text-xs opacity-70">{formatTimestamp(message.timestamp)}</p>
                          {message.isEncrypted && (
                            <span className="text-xs opacity-70">🔒</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-border">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Type a secure message..."
                    className="flex-1 px-3 py-2 bg-muted border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!newMessage.trim() || !isConnected}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Send
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-muted-foreground">Select a user to start secure messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SecureMessaging;
