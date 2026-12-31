package org.example.dto.response;

public record ChatMemberResponseDto(
        Long id,
        String fullName,
        String nickName,
        String email,
        String avatarUrl,
        boolean isOnline,
        String presenceStatus,
        boolean isAdmin
) {
}
