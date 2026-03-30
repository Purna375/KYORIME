import { io } from 'socket.io-client';

let socket = null;
const DEFAULT_BACKEND_URL = 'https://kyorime.vercel.app';

const resolveBackendUrl = () => {
  const envUrl = (process.env.NEXT_PUBLIC_BACKEND_URL || '').trim();

  // Prevent accidental localhost env values from breaking production sockets.
  if (!envUrl || /localhost|127\.0\.0\.1|0\.0\.0\.0/i.test(envUrl)) {
    return DEFAULT_BACKEND_URL;
  }

  return envUrl;
};

export const initializeSocket = (token) => {
  if (socket) {
    socket.disconnect();
  }

  socket = io(resolveBackendUrl(), {
    auth: {
      token
    },
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5
  });

  socket.on('connect', () => {
    console.log('WebSocket connected:', socket.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('WebSocket disconnected:', reason);
  });

  socket.on('connect_error', (error) => {
    console.error('WebSocket connection error:', error);
  });

  return socket;
};

export const getSocket = () => {
  if (!socket) {
    throw new Error('Socket not initialized. Call initializeSocket() first.');
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export default {
  initializeSocket,
  getSocket,
  disconnectSocket
};

