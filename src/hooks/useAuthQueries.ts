import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  becomeHost,
  getCurrentUser,
  login,
  logout,
  register,
} from "../api/auth";
import type { LoginPayload, RegisterPayload } from "../types/api";
import { useAuthStore } from "../store/authStore";
import { clearAuthSession } from "../lib/clearAuthSession";
import { authQueryKeys } from "../queries/authKeys";

export { authQueryKeys } from "../queries/authKeys";

export function useCurrentUserQuery() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  return useQuery({
    queryKey: authQueryKeys.currentUser,
    queryFn: getCurrentUser,
    enabled: hasHydrated && Boolean(accessToken || refreshToken),
    retry: false,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: authQueryKeys.login,
    mutationFn: (payload: LoginPayload) => login(payload),
    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: authQueryKeys.currentUser,
      });
      queryClient.removeQueries({ queryKey: authQueryKeys.currentUser });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: authQueryKeys.currentUser,
      });
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationKey: authQueryKeys.register,
    mutationFn: (payload: RegisterPayload) => register(payload),
  });
}

export function useLogoutMutation() {
  return useMutation({
    mutationKey: authQueryKeys.logout,
    mutationFn: async () => {
      const { refreshToken } = useAuthStore.getState();
      try {
        // Revoke the session on the server so the refresh token can't be reused.
        if (refreshToken) await logout(refreshToken);
      } catch {
        // Signing out locally must still work when the server can't be reached.
      } finally {
        clearAuthSession({ redirect: true });
      }
    },
  });
}

/** Turns the signed-in guest into a host and swaps in the new tokens. */
export function useBecomeHostMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: authQueryKeys.becomeHost,
    mutationFn: becomeHost,
    onSuccess: async ({ user }) => {
      queryClient.setQueryData(authQueryKeys.currentUser, user);
      useAuthStore.getState().setAuthStatus("authenticated");
      await queryClient.invalidateQueries({ queryKey: authQueryKeys.currentUser });
    },
  });
}
