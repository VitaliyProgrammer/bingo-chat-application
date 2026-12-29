package org.example.event;

import java.time.Instant;
import org.example.dto.response.MessageResponseDto;

public record MessagePinnedEvent(
        Long chatId,
        MessageResponseDto message,
        Instant changedAt
) {
}
