import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { blockUser, fetchBlockedUsers, unblockUser } from './chatDetailsApi';

const BLOCKED_USERS_QUERY_KEY = ['blocked-users'] as const;

export function useBlocking(userId: number) {
  const queryClient = useQueryClient();
  const blockedUsers = useQuery({ queryKey: BLOCKED_USERS_QUERY_KEY, queryFn: fetchBlockedUsers });

  const change = useMutation({
    mutationFn: (shouldBlock: boolean) => (shouldBlock ? blockUser(userId) : unblockUser(userId)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: BLOCKED_USERS_QUERY_KEY }),
  });

  return {
    isReady: blockedUsers.isSuccess,
    isBlocked: blockedUsers.data?.some((user) => user.id === userId) ?? false,
    isChanging: change.isPending,
    block: () => change.mutate(true),
    unblock: () => change.mutate(false),
  };
}
