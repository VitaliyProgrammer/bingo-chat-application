package org.example.configuration.listener;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.example.dto.response.MessageResponseDto;
import org.example.event.MessageDeletedEvent;
import org.example.event.MessagePinnedEvent;
import org.example.event.MessageSentEvent;
import org.example.service.PushNotificationService;
import org.example.service.RedisService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

@ExtendWith(MockitoExtension.class)
class MessageEventListenerTest {

    private static final Long CHAT_ID = 30L;
    private static final Long SENDER_ID = 1L;
    private static final Long ONLINE_ID = 7L;
    private static final Long OFFLINE_ID = 9L;

    @Mock
    private RedisService redisService;

    @Mock
    private SimpMessagingTemplate messagingTemplate;

    @Mock
    private PushNotificationService pushNotificationService;

    @InjectMocks
    private MessageEventListener listener;

    @Test
    void handleMessageSent_feedsEveryRecipient() {
        MessageResponseDto message = new MessageResponseDto(100L, SENDER_ID, "Vitaliy Petrenko",
                false, CHAT_ID, "Hello!", null, null, null, false, null, null, List.of());
        when(redisService.setIfAbsent(any(), any(), any())).thenReturn(true);

        listener.handleMessageSent(new MessageSentEvent(CHAT_ID, message,
                Map.of(SENDER_ID, true, ONLINE_ID, true, OFFLINE_ID, false)));

        verify(messagingTemplate).convertAndSendToUser("7", "/queue/messages", message);
        verify(messagingTemplate).convertAndSendToUser("9", "/queue/messages", message);
        verify(messagingTemplate, never())
                .convertAndSendToUser(eq("1"), eq("/queue/messages"), any(Object.class));
    }

    @Test
    void handleMessagePinned_pinThenUnpin_notifiesBoth() {
        MessageResponseDto message = new MessageResponseDto(100L, SENDER_ID, "Vitaliy Petrenko",
                false, CHAT_ID, "Meetup on Thursday", null, null, null, true, null, null, List.of());
        when(redisService.setIfAbsent(any(), any(), any()))
                .thenReturn(true);

        listener.handleMessagePinned(new MessagePinnedEvent(CHAT_ID, message,
                Instant.parse("2026-12-29T10:00:00Z")));
        listener.handleMessagePinned(new MessagePinnedEvent(CHAT_ID, message,
                Instant.parse("2026-12-29T10:00:05Z")));

        verify(redisService).setIfAbsent(eq("event:pinned:100:2026-12-29T10:00:00Z"), any(), any());
        verify(redisService).setIfAbsent(eq("event:pinned:100:2026-12-29T10:00:05Z"), any(), any());
        verify(messagingTemplate, times(2)).convertAndSend("/topic/chat/30", message);
    }

    @Test
    void handleMessageDeleted_notifiesChat() {
        when(redisService.setIfAbsent(any(), any(), any())).thenReturn(true);

        listener.handleMessageDeleted(new MessageDeletedEvent(CHAT_ID, 100L));

        verify(messagingTemplate).convertAndSend("/topic/chat/30",
                Map.of("type", "DELETED", "chatId", CHAT_ID, "messageId", 100L));
    }
}
