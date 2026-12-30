package org.example.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ForgotPasswordRequestDto(

        @NotBlank(message = "{email.notBlank}")
        @Email(message = "{email.invalid}")
        @Size(max = 255, message = "{email.size}")
        String email
) {
}
