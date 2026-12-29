package org.example.service.impl;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import org.example.dto.request.TypingRequestDto;
import org.example.dto.response.TypingEventResponseDto;
import org.example.entity.User;
import org.example.exception.ForbiddenActionException;
import org.example.repository.ChatRepository;
import org.example.security.CurrentUserProvider;
import org.example.security.websocket.model.WebSocketPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

@ExtendWith(MockitoExtension.class)
class TypingServiceImplTest {

    private static final Long CHAT_ID = 30L;
    private static final Long OLENA_ID = 7L;

    @Mock
    private CurrentUserProvider currentUserProvider;

    @Mock
    private ChatRepository chatRepository;

    @Mock
    private SimpMessagingTemplate messagingTemplate;

    @InjectMocks
    private TypingServiceImpl typingService;

    private final WebSocketPrincipal principal = new WebSocketPrincipal(OLENA_ID);

    @BeforeEach
    void setUp() {
        User olena = new User();
        olena.setId(OLENA_ID);
        olena.setFirstName("Olena");
        olena.setLastName("Koval");
        when(currentUserProvider.getAuthenticatedUser(principal)).thenReturn(olena);
    }

    @Test
    void broadcastTyping_member_sendsServerSideIdentity() {
        when(chatRepository.existsByIdAndParticipants_Id(CHAT_ID, OLENA_ID)).thenReturn(true);

        typingService.broadcastTyping(new TypingRequestDto(CHAT_ID, true), principal);

        verify(messagingTemplate).convertAndSend("/topic/chat/30/typing",
                new TypingEventResponseDto(CHAT_ID, OLENA_ID, "Olena Koval", true));
    }

    @Test
    void broadcastTyping_stranger_isRejected() {
        when(chatRepository.existsByIdAndParticipants_Id(CHAT_ID, OLENA_ID)).thenReturn(false);

        assertThatThrownBy(() -> typingService.broadcastTyping(
                new TypingRequestDto(CHAT_ID, true), principal))
                .isInstanceOf(ForbiddenActionException.class);
        verify(messagingTemplate, never()).convertAndSend(anyString(), any(Object.class));
    }
}
