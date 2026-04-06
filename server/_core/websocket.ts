import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';

let io: SocketIOServer | null = null;

/**
 * Initialize WebSocket server with Socket.IO
 */
export function initializeWebSocket(httpServer: HTTPServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket: Socket) => {
    console.log(`[WebSocket] Client connected: ${socket.id}`);

    // Join the chat room
    socket.join('chat');

    // Notify others that a user joined
    socket.broadcast.to('chat').emit('user-joined', {
      userId: socket.id,
      timestamp: new Date(),
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`[WebSocket] Client disconnected: ${socket.id}`);
      socket.broadcast.to('chat').emit('user-left', {
        userId: socket.id,
        timestamp: new Date(),
      });
    });

    // Handle errors
    socket.on('error', (error: unknown) => {
      console.error(`[WebSocket] Socket error for ${socket.id}:`, error);
    });
  });

  return io;
}

/**
 * Get the Socket.IO instance
 */
export function getWebSocketServer(): SocketIOServer | null {
  return io;
}

/**
 * Broadcast a new message to all connected clients
 */
export function broadcastNewMessage(message: {
  id: number;
  userName: string;
  content: string;
  createdAt: Date;
  isModerated: number;
  flaggedReason?: string | null;
}) {
  if (!io) {
    console.warn('[WebSocket] Socket.IO not initialized');
    return;
  }

  io.to('chat').emit('new-message', message);
}

/**
 * Broadcast activity update (milestone or moderation)
 */
export function broadcastActivityUpdate(activity: {
  eventType: string;
  messageCount?: number;
  description?: string;
}) {
  if (!io) {
    console.warn('[WebSocket] Socket.IO not initialized');
    return;
  }

  io.to('chat').emit('activity-update', activity);
}
