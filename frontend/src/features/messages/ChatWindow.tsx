import './ChatWindow.css';
import { useMemo, useState } from 'react';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import type { CurrentUser } from '../auth/authApi';
import type { ChatSummary } from '../chats/chatsApi';
import { chatKind, chatTitle } from '../chats/chatView';
import { TypingIndicator } from '../realtime/TypingIndicator';
import { useChatTopic } from '../realtime/useChatTopic';
import { useTypingIndicator } from '../realtime/useTypingIndicator';
import { useTypingNotifier } from '../realtime/useTypingNotifier';
import { ChatHeader } from './ChatHeader';
import type { ComposerTarget } from './composerTarget';
import { MessageComposer } from './MessageComposer';
import { MessageFeed } from './MessageFeed';
import { scrollToMessage, type MessageHandlers } from './messageHandlers';
import type { ChatMessage } from './messagesApi';
import { PinnedMessageBanner } from './PinnedMessageBanner';
import { useMessageReactions } from './reactions/useMessageReactions';
import { useChatMessages } from './useChatMessages';
import { useMarkChatOpened } from './useMarkChatOpened';
import { useMessageActions } from './useMessageActions';
import { useSendMessage } from './useSendMessage';
import { useI18n } from '../../lib/i18n/useI18n';
import { ReminderDialog } from '../reminders/ReminderDialog';

interface ChatWindowProps {
  chat: ChatSummary;
  currentUser: CurrentUser;
  isSidePanelOpen: boolean;
  onToggleSidePanel: () => void;
}

export function ChatWindow({
  chat,
  currentUser,
  isSidePanelOpen,
  onToggleSidePanel,
}: ChatWindowProps) {
  const { t } = useI18n();
  const currentUserId = currentUser.id;
  const history = useChatMessages(chat.chatId);
  const send = useSendMessage(chat.chatId, currentUserId);
  const react = useMessageReactions(chat.chatId);
  const actions = useMessageActions(chat.chatId);
  const typingNames = useTypingIndicator(chat.chatId, currentUserId);
  const typing = useTypingNotifier(chat.chatId);
  const [target, setTarget] = useState<ComposerTarget | null>(null);
  const [messageToDelete, setMessageToDelete] = useState<ChatMessage | null>(null);
  const [messageToRemind, setMessageToRemind] = useState<ChatMessage | null>(null);
  useMarkChatOpened(chat.chatId);
  useChatTopic(chat.chatId);

  const handlers = useMemo<MessageHandlers>(
    () => ({
      react,
      reply: (message) => setTarget({ kind: 'reply', message }),
      edit: (message) => setTarget({ kind: 'edit', message }),
      remove: setMessageToDelete,
      remind: setMessageToRemind,
      setPinned: actions.setPinned,
      jumpTo: scrollToMessage,
    }),
    [react, actions.setPinned],
  );

  const pinnedMessage = history.data?.findLast((message) => message.isPinned);

  function submit(content: string) {
    if (target?.kind === 'edit') {
      const edited = target.message;
      if (content === edited.content) {
        setTarget(null);
        return Promise.resolve();
      }
      return actions.edit(edited.id, content).then(() => setTarget(null));
    }
    const replyToMessageId = target?.message.id ?? null;
    setTarget(null);
    return send(content, replyToMessageId);
  }

  function confirmDeletion(message: ChatMessage) {
    actions.remove(message.id);
    setMessageToDelete(null);
    if (target?.message.id === message.id) {
      setTarget(null);
    }
  }

  return (
    <section
      aria-label={t.messages.chatLabel(chatTitle(chat, t.chats.notes))}
      className="flex min-h-0 flex-1 flex-col"
    >
      <ChatHeader
        chat={chat}
        currentUser={currentUser}
        isSidePanelOpen={isSidePanelOpen}
        onToggleSidePanel={onToggleSidePanel}
      />
      {pinnedMessage && (
        <PinnedMessageBanner
          message={pinnedMessage}
          onOpen={() => handlers.jumpTo(pinnedMessage.id)}
        />
      )}
      {history.isPending && (
        <p role="status" className="m-0 grid flex-1 place-items-center text-muted">
          {t.messages.loading}
        </p>
      )}
      {history.isError && (
        <div role="alert" className="grid flex-1 place-content-center justify-items-center gap-3">
          <p className="m-0 text-muted">{t.messages.loadFailed}</p>
          <button
            type="button"
            className="glass-chip rounded-full px-4 py-2 text-hint font-semibold text-ink"
            onClick={() => void history.refetch()}
          >
            {t.common.retry}
          </button>
        </div>
      )}
      {history.isSuccess && (
        <MessageFeed
          messages={history.data}
          currentUserId={currentUserId}
          isGroup={chatKind(chat) === 'group'}
          hasOlder={history.hasNextPage}
          isLoadingOlder={history.isFetchingNextPage}
          onLoadOlder={() => void history.fetchNextPage()}
          handlers={handlers}
        />
      )}
      <TypingIndicator names={typingNames} />
      <MessageComposer
        key={target?.kind === 'edit' ? `edit-${target.message.id}` : 'compose'}
        isDisabled={!history.isSuccess}
        initialDraft={target?.kind === 'edit' ? target.message.content : ''}
        target={target}
        onSend={submit}
        onCancelTarget={() => setTarget(null)}
        onTyping={typing.noteTyping}
        onTypingStop={typing.stopTyping}
      />
      {messageToDelete && (
        <ConfirmDialog
          title={t.messages.deleteTitle}
          description={t.messages.deleteDescription}
          confirmLabel={t.messages.deleteConfirm}
          onConfirm={() => confirmDeletion(messageToDelete)}
          onCancel={() => setMessageToDelete(null)}
        />
      )}
      {messageToRemind && (
        <ReminderDialog message={messageToRemind} onClose={() => setMessageToRemind(null)} />
      )}
    </section>
  );
}
