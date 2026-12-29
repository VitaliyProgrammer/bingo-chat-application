import { Avatar, type AvatarColor } from '../../components/ui/Avatar';
import type { ChatSummary } from './chatsApi';
import { chatKind, chatTitle, isChatOnline, type ChatKind } from './chatView';

const AVATAR_COLOR: Record<ChatKind, AvatarColor> = {
  notes: 'muted',
  group: 'theme',
  person: 'personal',
};

interface ChatAvatarProps {
  chat: ChatSummary;
  size?: number;
}

export function ChatAvatar({ chat, size }: ChatAvatarProps) {
  const kind = chatKind(chat);

  return (
    <Avatar
      name={chatTitle(chat)}
      imageUrl={kind === 'notes' ? null : chat.avatarUrl}
      shape={kind === 'person' ? 'round' : 'square'}
      color={AVATAR_COLOR[kind]}
      isOnline={isChatOnline(chat)}
      size={size}
    />
  );
}
