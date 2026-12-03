import React, { createContext, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../api/axiosInstance';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const queryClient = useQueryClient();

  const { data: user = null, isLoading: loading } = useQuery({
    queryKey: ['auth-me'],
    queryFn: async () => {
      const res = await axiosInstance.get('/auth/me');
      return res.data?.data?.user || null;
    },
    retry: false,
    refetchOnWindowFocus: false,
  });

  const login = useCallback(
    (userData) => {
      queryClient.setQueryData(['auth-me'], userData);
    },
    [queryClient]
  );

  const updateUser = useCallback(
    (userData) => {
      queryClient.setQueryData(['auth-me'], userData);
    },
    [queryClient]
  );

  const logout = useCallback(async () => {
    try {
      await axiosInstance.post('/auth/logout');
    } catch {
      // Always clear local auth state even if request fails
    } finally {
      queryClient.setQueryData(['auth-me'], null);
    }
  }, [queryClient]);

  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'admin';
  const isModerator = user?.role === 'moderator';
  const isStaff = isAdmin || isModerator;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        isAdmin,
        isModerator,
        isStaff,
        login,
        updateUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
