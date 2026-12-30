package org.example.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResetPasswordRequestDto(

        @NotBlank(message = "{passwordReset.token.notBlank}")
        String token,

        @NotBlank(message = "{password.notBlank}")
        @Size(min = 8, message = "{password.size}")
        String newPassword
) {
}
