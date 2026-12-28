package org.example.configuration.rabbitmq;

public record OutboxEventPersistedEvent(
        Long outboxEventId
) {
}
