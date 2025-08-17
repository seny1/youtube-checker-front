'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export const useAuth = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { data: clientId, isLoading } = useQuery({
    queryKey: ['auth', 'clientId'],
    queryFn: () => {
      return localStorage.getItem('clientId');
    },
    staleTime: Infinity,
  });

  const login = (newClientId: string) => {
    localStorage.setItem('clientId', newClientId);
    queryClient.setQueryData(['auth', 'clientId'], newClientId);
    router.push('/channels');
  };

  const logout = () => {
    localStorage.removeItem('clientId');
    queryClient.setQueryData(['auth', 'clientId'], null);
    queryClient.clear();
    router.push('/');
  };

  const isAuthenticated = Boolean(clientId);

  return {
    clientId,
    isAuthenticated,
    isLoading,
    login,
    logout,
  };
};

export const useRequireAuth = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, isLoading, router]);

  return { isAuthenticated, isLoading };
};