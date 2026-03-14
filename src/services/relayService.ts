import EncryptionService from './encryptionService';

interface EncryptedMessage {
  id: string;
  senderId: string;
  recipientId: string;
  encryptedContent: string;
  signature: string;
  timestamp: number;
  messageType: 'direct' | 'group';
  groupId?: string;
}

interface RelayNode {
  id: string;
  userId: string;
  publicKey: string;
  lastSeen: number;
  isOnline: boolean;
}

class RelayService {
  private static instance: RelayService;
  private encryptionService: EncryptionService;
  private messageQueue: Map<string, EncryptedMessage[]> = new Map();
  private relayNodes: Map<string, RelayNode> = new Map();
  private wsConnection: WebSocket | null = null;
  private messageCallbacks: Map<string, (message: EncryptedMessage) => void> = new Map();

  static getInstance(): RelayService {
    if (!RelayService.instance) {
      RelayService.instance = new RelayService();
    }
    return RelayService.instance;
  }

  constructor() {
    this.encryptionService = EncryptionService.getInstance();
    this.initializeWebSocket();
  }

  // Initialize WebSocket connection to relay server
  private initializeWebSocket() {
    try {
      this.wsConnection = new WebSocket('ws://localhost:8081/ws'); // Relay server on different port
      
      this.wsConnection.onopen = () => {
        console.log('🔗 Connected to relay server');
      };
      
      this.wsConnection.onmessage = (event) => {
        this.handleRelayMessage(JSON.parse(event.data));
      };
      
      this.wsConnection.onclose = () => {
        console.log('🔌 Disconnected from relay server');
        // Attempt to reconnect after 3 seconds
        setTimeout(() => this.initializeWebSocket(), 3000);
      };
      
      this.wsConnection.onerror = (error) => {
        console.error('🚨 Relay server error:', error);
      };
    } catch (error) {
      console.error('💥 Failed to connect to relay server:', error);
    }
  }

  // Register user with relay service
  async registerUser(userId: string, publicKey: string): Promise<void> {
    const node: RelayNode = {
      id: userId,
      userId,
      publicKey,
      lastSeen: Date.now(),
      isOnline: true
    };

    this.relayNodes.set(userId, node);
    
    if (this.wsConnection && this.wsConnection.readyState === WebSocket.OPEN) {
      this.wsConnection.send(JSON.stringify({
        type: 'register',
        data: node
      }));
    }
  }

  // Send encrypted message through relay
  async sendMessage(
    senderId: string,
    recipientId: string,
    content: string,
    messageType: 'direct' | 'group' = 'direct',
    groupId?: string
  ): Promise<void> {
    try {
      // Get recipient's public key
      const recipientNode = this.relayNodes.get(recipientId);
      if (!recipientNode) {
        throw new Error('Recipient not found');
      }

      // Import recipient's public key
      const publicKey = await this.encryptionService.importPublicKey(recipientNode.publicKey);
      
      // Get sender's key pair
      const senderKeyPair = this.encryptionService.getKeyPair(senderId);
      if (!senderKeyPair) {
        throw new Error('Sender key pair not found');
      }

      // Encrypt message
      const encryptedContent = await this.encryptionService.encryptMessage(content, publicKey);
      
      // Sign message for authenticity
      const signature = await this.encryptionService.signMessage(content, senderKeyPair);

      // Create encrypted message
      const encryptedMessage: EncryptedMessage = {
        id: this.generateMessageId(),
        senderId,
        recipientId,
        encryptedContent: btoa(String.fromCharCode(...new Uint8Array(encryptedContent))),
        signature,
        timestamp: Date.now(),
        messageType,
        groupId
      };

      // Send through relay server
      if (this.wsConnection && this.wsConnection.readyState === WebSocket.OPEN) {
        this.wsConnection.send(JSON.stringify({
          type: 'message',
          data: encryptedMessage
        }));
      } else {
        // Queue message if relay is down
        this.queueMessage(encryptedMessage);
      }

    } catch (error) {
      console.error('💥 Failed to send message:', error);
      throw error;
    }
  }

  // Handle incoming messages from relay
  private async handleRelayMessage(data: any) {
    switch (data.type) {
      case 'message':
        await this.processIncomingMessage(data.data);
        break;
      case 'node_update':
        this.updateRelayNode(data.data);
        break;
      case 'user_status':
        this.updateUserStatus(data.data);
        break;
    }
  }

  // Process incoming encrypted message
  private async processIncomingMessage(encryptedMessage: EncryptedMessage) {
    try {
      // Get recipient's key pair
      const recipientKeyPair = this.encryptionService.getKeyPair(encryptedMessage.recipientId);
      if (!recipientKeyPair) {
        console.error('🔑 No key pair found for recipient');
        return;
      }

      // Decrypt message
      const encryptedBytes = new Uint8Array(
        atob(encryptedMessage.encryptedContent).split('').map(char => char.charCodeAt(0))
      );
      
      const decryptedContent = await this.encryptionService.decryptMessage(encryptedBytes.buffer, recipientKeyPair);
      
      // Verify signature
      const senderNode = this.relayNodes.get(encryptedMessage.senderId);
      if (senderNode) {
        const senderPublicKey = await this.encryptionService.importPublicKey(senderNode.publicKey);
        const isValidSignature = await this.encryptionService.verifySignature(
          decryptedContent,
          encryptedMessage.signature,
          senderPublicKey
        );

        if (!isValidSignature) {
          console.error('🚨 Invalid message signature');
          return;
        }
      }

      // Notify recipient
      const callback = this.messageCallbacks.get(encryptedMessage.recipientId);
      if (callback) {
        callback(encryptedMessage);
      }

      // Store in queue for offline users
      if (!this.isUserOnline(encryptedMessage.recipientId)) {
        this.queueMessage(encryptedMessage);
      }

    } catch (error) {
      console.error('💥 Failed to process message:', error);
    }
  }

  // Queue message for offline users
  private queueMessage(message: EncryptedMessage) {
    const recipientId = message.recipientId;
    const queue = this.messageQueue.get(recipientId) || [];
    queue.push(message);
    this.messageQueue.set(recipientId, queue);
  }

  // Get queued messages for user
  getQueuedMessages(userId: string): EncryptedMessage[] {
    const messages = this.messageQueue.get(userId) || [];
    this.messageQueue.delete(userId);
    return messages;
  }

  // Update relay node information
  private updateRelayNode(node: RelayNode) {
    this.relayNodes.set(node.id, node);
  }

  // Update user online status
  private updateUserStatus(data: { userId: string; isOnline: boolean }) {
    const node = this.relayNodes.get(data.userId);
    if (node) {
      node.isOnline = data.isOnline;
      node.lastSeen = Date.now();
    }
  }

  // Check if user is online
  isUserOnline(userId: string): boolean {
    const node = this.relayNodes.get(userId);
    return node ? node.isOnline : false;
  }

  // Get online users
  getOnlineUsers(): RelayNode[] {
    return Array.from(this.relayNodes.values()).filter(node => node.isOnline);
  }

  // Register message callback for user
  onMessage(userId: string, callback: (message: EncryptedMessage) => void) {
    this.messageCallbacks.set(userId, callback);
  }

  // Remove message callback
  offMessage(userId: string) {
    this.messageCallbacks.delete(userId);
  }

  // Generate unique message ID
  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Get user's public key
  getUserPublicKey(userId: string): string | null {
    const node = this.relayNodes.get(userId);
    return node ? node.publicKey : null;
  }

  // Clean up old messages and offline nodes
  cleanup() {
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);

    // Clean offline nodes older than 1 hour
    for (const [id, node] of this.relayNodes.entries()) {
      if (!node.isOnline && node.lastSeen < oneHourAgo) {
        this.relayNodes.delete(id);
      }
    }

    // Clean old queued messages (older than 24 hours)
    const oneDayAgo = now - (24 * 60 * 60 * 1000);
    for (const [userId, messages] of this.messageQueue.entries()) {
      const filteredMessages = messages.filter(msg => msg.timestamp > oneDayAgo);
      if (filteredMessages.length === 0) {
        this.messageQueue.delete(userId);
      } else {
        this.messageQueue.set(userId, filteredMessages);
      }
    }
  }

  // Disconnect from relay
  disconnect() {
    if (this.wsConnection) {
      this.wsConnection.close();
      this.wsConnection = null;
    }
  }
}

export default RelayService;
