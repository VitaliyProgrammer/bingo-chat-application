import './SidePanel.css';
import { Avatar } from '../../components/ui/Avatar';
import { formatShortDate, parseServerDateTime } from '../../lib/dates';
import { ChatAvatar } from '../chats/ChatAvatar';
import type { ChatSummary } from '../chats/chatsApi';
import { chatKind, chatTitle, isChatOnline } from '../chats/chatView';
import { BlockUserAction } from './BlockUserAction';
import type { ChatDetails } from './chatDetailsApi';
import { ChatMembersCard } from './ChatMembersCard';
import { PinnedMessagesCard } from './PinnedMessagesCard';
import { useChatDetails } from './useChatDetails';

const BIG_AVATAR_SIZE = 68;

interface SidePanelProps {
  chat: ChatSummary;
  isOpen: boolean;
}

export function SidePanel({ chat, isOpen }: SidePanelProps) {
  const details = useChatDetails(chat.chatId, isOpen);
  const kind = chatKind(chat);

  return (
    <aside aria-label="Деталі чату" className="side-panel" data-open={isOpen} inert={!isOpen}>
      <div className="side-panel-inner">
        {kind === 'person' ? (
          <PersonTop chat={chat} details={details.data} />
        ) : (
          <ChatTop chat={chat} details={details.data} />
        )}
        <div className="side-panel-body">
          {kind === 'group' && (
            <ChatMembersCard
              members={details.data?.members}
              isError={details.isError}
              onRetry={() => void details.refetch()}
            />
          )}
          <PinnedMessagesCard chatId={chat.chatId} />
          {kind === 'person' && chat.companionId !== null && (
            <BlockUserAction userId={chat.companionId} userName={chatTitle(chat)} />
          )}
        </div>
      </div>
    </aside>
  );
}

interface TopProps {
  chat: ChatSummary;
  details: ChatDetails | undefined;
}

function ChatTop({ chat, details }: TopProps) {
  const isGroup = chatKind(chat) === 'group';
  const createdAt = parseServerDateTime(details?.createdAt);

  return (
    <div className="side-panel-top">
      <ChatAvatar chat={chat} size={BIG_AVATAR_SIZE} />
      <h2 className="side-panel-title">{chatTitle(chat)}</h2>
      <p className="side-panel-meta">
        <span>{isGroup ? groupKind(chat) : 'Особисті нотатки'}</span>
        {isGroup && createdAt && <span> · створена {formatShortDate(createdAt)}</span>}
      </p>
    </div>
  );
}

function PersonTop({ chat, details }: TopProps) {
  const companion = details?.members.find((member) => member.id === chat.companionId);
  const isOnline = isChatOnline(chat);

  return (
    <div className="side-panel-top">
      <Avatar
        name={chatTitle(chat)}
        imageUrl={chat.avatarUrl}
        color="personal"
        isOnline={isOnline}
        size={BIG_AVATAR_SIZE}
      />
      <h2 className="side-panel-title">{chatTitle(chat)}</h2>
      {companion?.nickName && <p className="side-panel-nick">@{companion.nickName}</p>}
      <p data-online={isOnline} className="side-panel-state">
        {isOnline ? 'онлайн' : (chat.presenceStatus ?? '')}
      </p>
    </div>
  );
}

function groupKind(chat: ChatSummary) {
  return chat.isPrivate ? 'Приватна група' : 'Публічна група';
}
