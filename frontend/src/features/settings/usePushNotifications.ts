import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  disablePush,
  enablePush,
  readPushStatus,
  type PushStatus,
} from '../../lib/push/pushSubscription';

const PUSH_STATUS_QUERY_KEY = ['push-status'];

export function usePushNotifications() {
  const queryClient = useQueryClient();
  const status = useQuery({ queryKey: PUSH_STATUS_QUERY_KEY, queryFn: readPushStatus });
  const toggle = useMutation({
    mutationFn: (shouldEnable: boolean) => (shouldEnable ? enablePush() : disablePush()),
    onSuccess: (nextStatus: PushStatus) => {
      queryClient.setQueryData(PUSH_STATUS_QUERY_KEY, nextStatus);
    },
  });

  return { status: status.data, toggle };
}
