package org.example.service;

import java.security.Principal;
import org.example.dto.request.TypingRequestDto;

public interface TypingService {

    void broadcastTyping(TypingRequestDto request, Principal principal);
}
