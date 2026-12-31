import { Avatar } from '../../components/ui/Avatar';
import type { ChatSummary } from './chatsApi';
import { CHAT_AVATAR_COLOR, chatKind, chatPhoto, chatTitle, isChatOnline } from './chatView';
import { useI18n } from '../../lib/i18n/useI18n';

interface ChatAvatarProps {
  chat: ChatSummary;
  size?: number;
}

export function ChatAvatar({ chat, size }: ChatAvatarProps) {
  const { t } = useI18n();
  const kind = chatKind(chat);

  return (
    <Avatar
      name={chatTitle(chat, t.chats.notes)}
      imageUrl={chatPhoto(chat)}
      shape={kind === 'person' ? 'round' : 'square'}
      color={CHAT_AVATAR_COLOR[kind]}
      isOnline={isChatOnline(chat)}
      size={size}
    />
  );
}
