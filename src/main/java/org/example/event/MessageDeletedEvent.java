package org.example.event;

public record MessageDeletedEvent(
        Long chatId,
        Long messageId
) {
}
