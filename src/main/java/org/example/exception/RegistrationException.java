package org.example.exception;

import lombok.Getter;

@Getter
public class RegistrationException extends RuntimeException {

    private final String code;

    private RegistrationException(String message, String code) {
        super(message);
        this.code = code;
    }

    public static RegistrationException emailTaken() {
        return new RegistrationException("Email already exists!", "EMAIL_TAKEN");
    }

    public static RegistrationException nicknameTaken() {
        return new RegistrationException("Nickname already exists!", "NICKNAME_TAKEN");
    }
}
