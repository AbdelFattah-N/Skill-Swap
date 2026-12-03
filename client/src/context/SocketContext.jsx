import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../hooks/useAuth';

export const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user?._id) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setIsConnected(false);
      }
      return;
    }

    const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    let fallbackAttempted = false;

    const newSocket = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    newSocket.on('connect', () => {
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    newSocket.on('connect_error', async (err) => {
      console.warn('Socket connection error:', err.message);
      setIsConnected(false);

      // Cross-site cookie fallback: request a short-lived socket token once
      if (!fallbackAttempted && err.message?.includes('Authentication error')) {
        fallbackAttempted = true;
        try {
          const res = await axiosInstance.get('/auth/socket-token');
          const socketToken = res.data?.data?.socketToken;
          if (socketToken) {
            newSocket.auth = { token: socketToken };
            newSocket.connect();
          }
        } catch {
          // Ignore fallback failure; user may be logged out
        }
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [isAuthenticated, user?._id]);

  return (
    <SocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
