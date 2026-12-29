package org.example.mapper;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;
import org.example.dto.response.ChatListItemResponseDto;
import org.example.entity.Chat;
import org.example.entity.User;
import org.junit.jupiter.api.Test;

class ChatListMapperTest {

    private final ChatListMapper chatListMapper = new ChatListMapperImpl();

    @Test
    void privateChat_showsCompanionFullName() {

        ChatListItemResponseDto item = chatListMapper.toDto(
                chat(), companion("Олена", "Коваль"), "Привіт!", 2, "Online", true);

        assertThat(item.userName()).isEqualTo("Олена Коваль");
        assertThat(item.companionId()).isEqualTo(7L);
        assertThat(item.unreadCount()).isEqualTo(2);
        assertThat(item.lastMessage()).isEqualTo("Привіт!");
    }

    @Test
    void privateChat_trimsNameParts() {

        ChatListItemResponseDto item = chatListMapper.toDto(
                chat(), companion("  Віталій ", " Демо "), "", 0, null, false);

        assertThat(item.userName()).isEqualTo("Віталій Демо");
    }

    private Chat chat() {

        Chat chat = new Chat();
        chat.setId(3L);
        chat.setLastActivityTime(LocalDateTime.of(2026, 12, 29, 14, 5));
        return chat;
    }

    private User companion(String firstName, String lastName) {

        User user = new User();
        user.setId(7L);
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setNickname("companion");
        return user;
    }
}
