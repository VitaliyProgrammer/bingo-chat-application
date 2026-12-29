package org.example.dto.request;

import jakarta.validation.constraints.NotNull;

public record TypingRequestDto(
        @NotNull(message = "{chatId.notNull}")
        Long chatId,
        boolean isTyping
) {
}
