package org.example.mapper;

import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.example.dto.response.ChatListItemResponseDto;
import org.example.entity.Chat;
import org.example.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

@Mapper(componentModel = "spring")
public interface ChatListMapper {

    @Mapping(target = "chatId", source = "chat.id")
    @Mapping(target = "companionId", source = "companion.id")
    @Mapping(target = "userName", source = "companion", qualifiedByName = "fullName")
    @Mapping(target = "avatarUrl", source = "companion.avatarUrl")
    @Mapping(target = "unreadCount", source = "unreadMessages")
    @Mapping(target = "lastActivityTime", source = "chat.lastActivityTime")
    ChatListItemResponseDto toDto(Chat chat, User companion, String lastMessage,
                                  int unreadMessages, String presenceStatus, boolean isOnline);

    @Named("fullName")
    default String fullName(User user) {

        return Stream.of(user.getFirstName(), user.getLastName())
                .filter(Objects::nonNull)
                .map(String::strip)
                .filter(part -> !part.isEmpty())
                .collect(Collectors.joining(" "));
    }
}
