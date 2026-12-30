import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CHATS_QUERY_KEY } from '../chats/useChatList';
import { toSquareAvatar } from '../profile/squareImage';
import {
  addGroupMembers,
  deleteGroupAvatar,
  leaveGroup,
  removeGroupMember,
  transferGroupOwnership,
  uploadGroupAvatar,
} from './chatDetailsApi';
import { chatDetailsQueryKey } from './useChatDetails';

export function useGroupActions(chatId: number) {
  const queryClient = useQueryClient();

  function refresh() {
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: chatDetailsQueryKey(chatId) }),
      queryClient.invalidateQueries({ queryKey: CHATS_QUERY_KEY }),
    ]);
  }

  return {
    addMembers: useMutation({
      mutationFn: (userIds: number[]) => addGroupMembers(chatId, userIds),
      onSuccess: refresh,
    }),
    removeMember: useMutation({
      mutationFn: (userId: number) => removeGroupMember(chatId, userId),
      onSuccess: refresh,
    }),
    transferOwnership: useMutation({
      mutationFn: (userId: number) => transferGroupOwnership(chatId, userId),
      onSuccess: refresh,
    }),
    leave: useMutation({
      mutationFn: () => leaveGroup(chatId),
      onSuccess: () => queryClient.invalidateQueries({ queryKey: CHATS_QUERY_KEY }),
    }),
    changeAvatar: useMutation({
      mutationFn: async (file: File) => uploadGroupAvatar(chatId, await toSquareAvatar(file)),
      onSuccess: refresh,
    }),
    removeAvatar: useMutation({
      mutationFn: () => deleteGroupAvatar(chatId),
      onSuccess: refresh,
    }),
  };
}

export type GroupActions = ReturnType<typeof useGroupActions>;
