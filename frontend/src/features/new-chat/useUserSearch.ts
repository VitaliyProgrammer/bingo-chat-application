import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { searchUsers } from './newChatApi';

export const MIN_QUERY_LENGTH = 2;
const TYPING_PAUSE_MS = 300;

export function useUserSearch(text: string) {
  const query = text.trim().replace(/^@/, '');
  const [settledQuery, setSettledQuery] = useState(query);

  useEffect(() => {
    const timer = window.setTimeout(() => setSettledQuery(query), TYPING_PAUSE_MS);
    return () => window.clearTimeout(timer);
  }, [query]);

  const isLongEnough = settledQuery.length >= MIN_QUERY_LENGTH;
  const search = useQuery({
    queryKey: ['users', 'search', settledQuery],
    queryFn: () => searchUsers(settledQuery),
    enabled: isLongEnough,
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });

  return {
    isTooShort: query.length < MIN_QUERY_LENGTH,
    isWaiting: query !== settledQuery || search.isFetching,
    isError: search.isError,
    users: isLongEnough ? (search.data ?? []) : [],
  };
}
