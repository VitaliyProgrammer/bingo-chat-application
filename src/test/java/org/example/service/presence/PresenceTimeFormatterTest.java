package org.example.service.presence;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

import java.util.Locale;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.MessageSource;

@ExtendWith(MockitoExtension.class)
class PresenceTimeFormatterTest {

    @Mock
    private MessageSource messageSource;

    @InjectMocks
    private PresenceTimeFormatter formatter;

    @Test
    void formatLastSeen_underMinute_isJustNow() {
        when(messageSource.getMessage(eq("last.seen.just.now"), any(), eq(Locale.ENGLISH)))
                .thenReturn("Last seen just now");

        String status = formatter.formatLastSeen(secondsAgo(45), Locale.ENGLISH);

        assertThat(status).isEqualTo("Last seen just now");
    }

    @Test
    void formatLastSeen_overMinute_countsMinutes() {
        when(messageSource.getMessage(eq("last.seen.minutes.ago"), any(), eq(Locale.ENGLISH)))
                .thenAnswer(invocation -> "Last seen " + invocation.<Object[]>getArgument(1)[0]
                        + " minutes ago");

        String status = formatter.formatLastSeen(secondsAgo(61), Locale.ENGLISH);

        assertThat(status).isEqualTo("Last seen 1 minutes ago");
    }

    private long secondsAgo(long seconds) {
        return System.currentTimeMillis() - seconds * 1000;
    }
}
