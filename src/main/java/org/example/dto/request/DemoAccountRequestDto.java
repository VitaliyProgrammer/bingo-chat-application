package org.example.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record DemoAccountRequestDto(
        @NotBlank(message = "{firstName.notBlank}")
        @Size(min = 2, max = 50, message = "{firstName.size}")
        String name
) {
}
