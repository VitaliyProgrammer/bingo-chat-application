package org.example.dto.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalDateTime;
import java.util.List;

public record ChatDetailsResponseDto(
        Long chatId,
        @JsonFormat(pattern = "yyyy-MM-dd' T 'HH:mm")
        LocalDateTime createdAt,
        boolean blocked,
        List<ChatMemberResponseDto> members
) {
}
