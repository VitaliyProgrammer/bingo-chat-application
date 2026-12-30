import './SidePanel.css';
import { Avatar } from '../../components/ui/Avatar';
import { PhotoButton } from '../../components/ui/PhotoButton';
import { formatShortDate, parseServerDateTime } from '../../lib/dates';
import { ChatAvatar } from '../chats/ChatAvatar';
import type { ChatSummary } from '../chats/chatsApi';
import type { Messages } from '../../lib/i18n/messages/uk';
import { chatKind, chatPhoto, chatTitle, isChatOnline } from '../chats/chatView';
import { BlockUserAction } from './BlockUserAction';
import type { ChatDetails } from './chatDetailsApi';
import { GroupPanel } from './GroupPanel';
import { PinnedMessagesCard } from './PinnedMessagesCard';
import { useChatDetails } from './useChatDetails';
import { useI18n } from '../../lib/i18n/useI18n';

const BIG_AVATAR_SIZE = 68;

interface SidePanelProps {
  chat: ChatSummary;
  currentUserId: number;
  isSupport?: boolean;
  isOpen: boolean;
}

export function SidePanel({ chat, currentUserId, isSupport = false, isOpen }: SidePanelProps) {
  const { t } = useI18n();
  const details = useChatDetails(chat.chatId, isOpen);
  const kind = chatKind(chat);

  return (
    <aside
      aria-label={t.chatDetails.label}
      className="side-panel"
      data-open={isOpen}
      inert={!isOpen}
    >
      <div className="side-panel-inner">
        {kind === 'person' ? (
          <PersonTop chat={chat} details={details.data} />
        ) : (
          <ChatTop chat={chat} details={details.data} />
        )}
        <div className="side-panel-body">
          {kind === 'group' && (
            <GroupPanel
              chat={chat}
              details={details.data}
              isError={details.isError}
              currentUserId={currentUserId}
              isSupport={isSupport}
              onRetry={() => void details.refetch()}
            />
          )}
          <PinnedMessagesCard chatId={chat.chatId} />
          {kind === 'person' && chat.companionId !== null && (
            <BlockUserAction userId={chat.companionId} userName={chatTitle(chat, t.chats.notes)} />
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
  const { t } = useI18n();
  const isGroup = chatKind(chat) === 'group';
  const createdAt = parseServerDateTime(details?.createdAt);

  return (
    <div className="side-panel-top">
      <PhotoButton imageUrl={chatPhoto(chat)} name={chatTitle(chat, t.chats.notes)}>
        <ChatAvatar chat={chat} size={BIG_AVATAR_SIZE} />
      </PhotoButton>
      <h2 className="side-panel-title">{chatTitle(chat, t.chats.notes)}</h2>
      <p className="side-panel-meta">
        <span>{isGroup ? groupKind(chat, t) : t.chats.personalNotes}</span>
        {isGroup && createdAt && <span>{t.chatDetails.createdAt(formatShortDate(createdAt))}</span>}
      </p>
    </div>
  );
}

function PersonTop({ chat, details }: TopProps) {
  const { t } = useI18n();
  const companion = details?.members.find((member) => member.id === chat.companionId);
  const isOnline = isChatOnline(chat);

  return (
    <div className="side-panel-top">
      <PhotoButton imageUrl={chat.avatarUrl} name={chatTitle(chat, t.chats.notes)}>
        <Avatar
          name={chatTitle(chat, t.chats.notes)}
          imageUrl={chat.avatarUrl}
          color="personal"
          isOnline={isOnline}
          size={BIG_AVATAR_SIZE}
        />
      </PhotoButton>
      <h2 className="side-panel-title">{chatTitle(chat, t.chats.notes)}</h2>
      {companion?.nickName && <p className="side-panel-nick">@{companion.nickName}</p>}
      <p data-online={isOnline} className="side-panel-state">
        {isOnline ? t.common.online : (chat.presenceStatus ?? '')}
      </p>
    </div>
  );
}

function groupKind(chat: ChatSummary, t: Messages) {
  return chat.isPrivate ? t.chats.privateGroup : t.chats.publicGroup;
}
