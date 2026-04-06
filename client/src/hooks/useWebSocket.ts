import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

interface WebSocketMessage {
  id: number;
  userName: string;
  content: string;
  createdAt: Date;
  isModerated: number;
  flaggedReason?: string;
}

interface WebSocketActivity {
  eventType: string;
  messageCount?: number;
  description?: string;
}

export function useWebSocket(
  onNewMessage?: (message: WebSocketMessage) => void,
  onActivityUpdate?: (activity: WebSocketActivity) => void,
  onUserJoined?: (userId: string) => void,
  onUserLeft?: (userId: string) => void
) {
  const socketRef = useRef<Socket | null>(null);
  const isConnectedRef = useRef(false);

  useEffect(() => {
    // Connect to WebSocket server
    const socket = io(window.location.origin, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socketRef.current = socket;

    // Connection events
    socket.on('connect', () => {
      console.log('[WebSocket] Connected:', socket.id);
      isConnectedRef.current = true;
    });

    socket.on('disconnect', () => {
      console.log('[WebSocket] Disconnected');
      isConnectedRef.current = false;
    });

    // Message events
    socket.on('new-message', (message: WebSocketMessage) => {
      console.log('[WebSocket] New message:', message);
      onNewMessage?.(message);
    });

    socket.on('activity-update', (activity: WebSocketActivity) => {
      console.log('[WebSocket] Activity update:', activity);
      onActivityUpdate?.(activity);
    });

    socket.on('user-joined', (data: { userId: string; timestamp: Date }) => {
      console.log('[WebSocket] User joined:', data.userId);
      onUserJoined?.(data.userId);
    });

    socket.on('user-left', (data: { userId: string; timestamp: Date }) => {
      console.log('[WebSocket] User left:', data.userId);
      onUserLeft?.(data.userId);
    });

    socket.on('error', (error: unknown) => {
      console.error('[WebSocket] Error:', error);
    });

    // Cleanup on unmount
    return () => {
      socket.disconnect();
    };
  }, [onNewMessage, onActivityUpdate, onUserJoined, onUserLeft]);

  const isConnected = useCallback(() => isConnectedRef.current, []);

  return { isConnected };
}
