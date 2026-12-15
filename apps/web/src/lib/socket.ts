import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;
let listeners: Map<string, Set<Function>> = new Map();

export function initSocket(token: string) {
  if (socket?.connected) return socket;

  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/api\/v1\/?$/, '');
  socket = io(apiUrl, {
    auth: {
      token,
    },
    // Use WebSocket transport only — avoids HTTP long-polling 503s from Railway proxy
    transports: ['websocket'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
  });

  socket.on('connect', () => {
    console.log('Socket connected');
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  socket.on('error', (error) => {
    console.error('Socket error:', error);
  });

  // Generic event relay
  socket.on('message', (data) => {
    emit('message', data);
  });

  socket.on('notification', (data) => {
    emit('notification', data);
  });

  socket.on('application-update', (data) => {
    emit('application-update', data);
  });

  socket.on('interview-scheduled', (data) => {
    emit('interview-scheduled', data);
  });

  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}

export function subscribe(event: string, callback: (data: any) => void) {
  if (!listeners.has(event)) {
    listeners.set(event, new Set());
  }
  listeners.get(event)!.add(callback);

  return () => {
    listeners.get(event)!.delete(callback);
  };
}

export function unsubscribe(event: string, callback: (data: any) => void) {
  listeners.get(event)?.delete(callback);
}

function emit(event: string, data: any) {
  listeners.get(event)?.forEach((callback) => {
    callback(data);
  });
}

export function closeSocket() {
  if (socket?.connected) {
    socket.disconnect();
    socket = null;
    listeners.clear();
  }
}
