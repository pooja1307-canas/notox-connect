const WebSocket = require('ws');
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 8081; // Different port from main API

// Middleware
app.use(cors());
app.use(express.json());

// WebSocket server for relay service
const wss = new WebSocket.Server({ port: 8082 });

// Store connected clients and their public keys
const clients = new Map();
const messageQueues = new Map();

// Handle WebSocket connections
wss.on('connection', (ws) => {
  console.log('🔗 New client connected to relay server');
  
  // Generate client ID
  const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  clients.set(clientId, {
    ws,
    userId: null,
    publicKey: null,
    connectedAt: Date.now()
  });

  // Handle messages from clients
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data);
      handleClientMessage(clientId, message);
    } catch (error) {
      console.error('💥 Invalid message format:', error);
    }
  });

  // Handle disconnection
  ws.on('close', () => {
    console.log('🔌 Client disconnected from relay server');
    const client = clients.get(clientId);
    if (client && client.userId) {
      // Notify other clients that this user is offline
      broadcastUserStatus(client.userId, false);
    }
    clients.delete(clientId);
  });

  // Send client ID to client
  ws.send(JSON.stringify({
    type: 'connected',
    clientId
  }));
});

// Handle client messages
function handleClientMessage(clientId, message) {
  const client = clients.get(clientId);
  if (!client) return;

  switch (message.type) {
    case 'register':
      handleRegister(clientId, message.data);
      break;
    case 'message':
      handleMessage(clientId, message.data);
      break;
    case 'get_public_key':
      handleGetPublicKey(clientId, message.data);
      break;
    case 'get_queued_messages':
      handleGetQueuedMessages(clientId, message.data);
      break;
    default:
      console.log('❓ Unknown message type:', message.type);
  }
}

// Handle user registration
function handleRegister(clientId, data) {
  const client = clients.get(clientId);
  if (!client) return;

  client.userId = data.userId;
  client.publicKey = data.publicKey;

  console.log(`👤 User ${data.userId} registered with relay server`);

  // Send queued messages
  sendQueuedMessages(data.userId, client.ws);

  // Notify other clients that this user is online
  broadcastUserStatus(data.userId, true);

  // Send confirmation
  client.ws.send(JSON.stringify({
    type: 'registered',
    userId: data.userId
  }));
}

// Handle message routing
function handleMessage(senderClientId, messageData) {
  const sender = clients.get(senderClientId);
  if (!sender || !sender.userId) {
    console.error('💥 Unregistered client trying to send message');
    return;
  }

  console.log(`📨 Routing message from ${sender.userId} to ${messageData.recipientId}`);

  // Find recipient
  let recipientClient = null;
  for (const [clientId, client] of clients.entries()) {
    if (client.userId === messageData.recipientId) {
      recipientClient = client;
      break;
    }
  }

  if (recipientClient && recipientClient.ws.readyState === WebSocket.OPEN) {
    // Recipient is online - deliver immediately
    recipientClient.ws.send(JSON.stringify({
      type: 'message',
      data: messageData
    }));
    console.log(`✅ Message delivered to ${messageData.recipientId}`);
  } else {
    // Recipient is offline - queue message
    queueMessage(messageData.recipientId, messageData);
    console.log(`📦 Message queued for offline user ${messageData.recipientId}`);
  }

  // Send delivery confirmation to sender
  sender.ws.send(JSON.stringify({
    type: 'message_sent',
    messageId: messageData.id,
    delivered: recipientClient ? true : false
  }));
}

// Handle public key requests
function handleGetPublicKey(clientId, data) {
  const client = clients.get(clientId);
  if (!client) return;

  let publicKey = null;
  for (const [id, clientData] of clients.entries()) {
    if (clientData.userId === data.userId) {
      publicKey = clientData.publicKey;
      break;
    }
  }

  client.ws.send(JSON.stringify({
    type: 'public_key_response',
    userId: data.userId,
    publicKey
  }));
}

// Handle queued message requests
function handleGetQueuedMessages(clientId, data) {
  const client = clients.get(clientId);
  if (!client || !client.userId) return;

  sendQueuedMessages(client.userId, client.ws);
}

// Queue message for offline user
function queueMessage(userId, messageData) {
  const queue = messageQueues.get(userId) || [];
  queue.push(messageData);
  messageQueues.set(userId, queue);
}

// Send queued messages to user
function sendQueuedMessages(userId, ws) {
  const queue = messageQueues.get(userId) || [];
  if (queue.length === 0) return;

  console.log(`📦 Sending ${queue.length} queued messages to ${userId}`);

  queue.forEach(message => {
    ws.send(JSON.stringify({
      type: 'message',
      data: message
    }));
  });

  // Clear queue
  messageQueues.delete(userId);
}

// Broadcast user status to all connected clients
function broadcastUserStatus(userId, isOnline) {
  const statusMessage = JSON.stringify({
    type: 'user_status',
    data: { userId, isOnline }
  });

  clients.forEach((client) => {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(statusMessage);
    }
  });
}

// Get online users
function getOnlineUsers() {
  const onlineUsers = [];
  clients.forEach((client) => {
    if (client.userId && client.ws.readyState === WebSocket.OPEN) {
      onlineUsers.push({
        userId: client.userId,
        publicKey: client.publicKey,
        connectedAt: client.connectedAt
      });
    }
  });
  return onlineUsers;
}

// Clean up old data
function cleanup() {
  const now = Date.now();
  const oneHourAgo = now - (60 * 60 * 1000);

  // Remove disconnected clients
  for (const [clientId, client] of clients.entries()) {
    if (client.ws.readyState !== WebSocket.OPEN) {
      clients.delete(clientId);
    }
  }

  // Remove old queued messages (older than 24 hours)
  const oneDayAgo = now - (24 * 60 * 60 * 1000);
  for (const [userId, messages] of messageQueues.entries()) {
    const filteredMessages = messages.filter(msg => msg.timestamp > oneDayAgo);
    if (filteredMessages.length === 0) {
      messageQueues.delete(userId);
    } else {
      messageQueues.set(userId, filteredMessages);
    }
  }
}

// HTTP API endpoints
app.get('/status', (req, res) => {
  res.json({
    status: 'running',
    connectedClients: clients.size,
    onlineUsers: getOnlineUsers().length,
    queuedMessages: Array.from(messageQueues.values()).reduce((total, queue) => total + queue.length, 0)
  });
});

app.get('/online-users', (req, res) => {
  res.json({
    users: getOnlineUsers()
  });
});

// Start HTTP server
app.listen(PORT, () => {
  console.log(`🚀 Relay server HTTP API running on port ${PORT}`);
  console.log(`🔗 Relay server WebSocket running on port 8082`);
  console.log(`📊 Status: http://localhost:${PORT}/status`);
});

// Cleanup every hour
setInterval(cleanup, 60 * 60 * 1000);

console.log('🔐 NoTox Relay Server Started');
console.log('⚠️  Note: This server only routes encrypted messages - it cannot read message content');
