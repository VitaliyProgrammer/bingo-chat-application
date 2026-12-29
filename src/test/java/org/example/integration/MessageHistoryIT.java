package org.example.integration;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import java.util.List;
import org.example.dto.request.MessageRequestDto;
import org.example.dto.response.MessagePageResponseDto;
import org.example.dto.response.MessageResponseDto;
import org.example.entity.Chat;
import org.example.entity.User;
import org.example.entity.type.ChatType;
import org.example.repository.ChatRepository;
import org.example.repository.UserRepository;
import org.example.security.UserSecurity;
import org.example.security.websocket.model.WebSocketPrincipal;
import org.example.service.MessageService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

class MessageHistoryIT extends AbstractIntegrationTest {

    @Autowired
    private MessageService messageService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ChatRepository chatRepository;

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void getChatMessages_returnsSenderNames() {
        User olena = userRepository.save(user("olena@history.test", "historyOlena", "Olena", "Koval"));
        User taras = userRepository.save(user("taras@history.test", "historyTaras", "Taras", "Ilchenko"));
        Long chatId = groupChat(olena, taras).getId();

        messageService.sendMessage(new MessageRequestDto(chatId, "Hello, Taras!", null),
                new WebSocketPrincipal(olena.getId()));
        messageService.sendMessage(new MessageRequestDto(chatId, "Hi, Olena!", null),
                new WebSocketPrincipal(taras.getId()));
        authenticateAs(taras);

        MessagePageResponseDto history = messageService.getChatMessages(chatId, 0, 20);

        assertThat(history.messages())
                .extracting(MessageResponseDto::senderName, MessageResponseDto::content)
                .containsExactlyInAnyOrder(
                        tuple("Olena Koval", "Hello, Taras!"),
                        tuple("Taras Ilchenko", "Hi, Olena!"));
    }

    private Chat groupChat(User owner, User member) {

        Chat chat = new Chat();
        chat.setChatType(ChatType.GROUP);
        chat.setName("History group");
        chat.setOwnerId(owner.getId());
        chat.getParticipants().addAll(List.of(owner, member));
        return chatRepository.save(chat);
    }

    private void authenticateAs(User user) {

        UserSecurity principal = new UserSecurity(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, List.of()));
    }

    private User user(String email, String nickname, String firstName, String lastName) {

        User user = new User();
        user.setEmail(email);
        user.setNickname(nickname);
        user.setPassword("password123");
        user.setFirstName(firstName);
        user.setLastName(lastName);
        return user;
    }
}
