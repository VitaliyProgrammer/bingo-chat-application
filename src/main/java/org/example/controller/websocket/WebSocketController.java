package org.example.controller.websocket;

import jakarta.validation.Valid;
import java.security.Principal;
import lombok.RequiredArgsConstructor;
import org.example.dto.request.ChatAsReadRequestDto;
import org.example.dto.request.MessageAckRequestDto;
import org.example.dto.request.MessageRequestDto;
import org.example.dto.request.TypingRequestDto;
import org.example.service.MessageService;
import org.example.service.TypingService;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
public class WebSocketController {

    private final MessageService messageService;

    private final TypingService typingService;

    @MessageMapping("/chat.send")
    public void sendMessage(MessageRequestDto request, Principal principal) {

        messageService.sendMessage(request, principal);
    }

    @MessageMapping("/chat.typing")
    public void senderUserIsTyping(@Valid TypingRequestDto request, Principal principal) {

        typingService.broadcastTyping(request, principal);
    }

    @MessageMapping("/chat.read")
    public void readChatAsRead(ChatAsReadRequestDto request, Principal principal) {

        messageService.markChatAsRead(request.chatId(), principal);
    }

    @MessageMapping("/chat.ack")
    public void acknowledgeMessage(MessageAckRequestDto request, Principal principal) {

        messageService.acknowledge(request, principal);
    }
}
