package org.example.service.impl;

import java.security.Principal;
import lombok.RequiredArgsConstructor;
import org.example.dto.request.TypingRequestDto;
import org.example.dto.response.TypingEventResponseDto;
import org.example.entity.User;
import org.example.exception.ForbiddenActionException;
import org.example.repository.ChatRepository;
import org.example.security.CurrentUserProvider;
import org.example.service.TypingService;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class TypingServiceImpl implements TypingService {

    private final CurrentUserProvider currentUserProvider;
    private final ChatRepository chatRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    public void broadcastTyping(TypingRequestDto request, Principal principal) {

        User typist = currentUserProvider.getAuthenticatedUser(principal);

        if (!chatRepository.existsByIdAndParticipants_Id(request.chatId(), typist.getId())) {
            throw new ForbiddenActionException("You are not a participant of this chat!");
        }

        messagingTemplate.convertAndSend("/topic/chat/" + request.chatId() + "/typing",
                new TypingEventResponseDto(request.chatId(), typist.getId(),
                        typist.fullName(), request.isTyping()));
    }
}
