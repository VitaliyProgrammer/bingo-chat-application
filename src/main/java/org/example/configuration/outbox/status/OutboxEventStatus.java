package org.example.configuration.outbox.status;

public enum OutboxEventStatus {
    MESSAGE_SENT,
    MESSAGE_DELIVERED,
    MESSAGE_READ,
    MESSAGE_REMINDED,
    MESSAGE_EDITED,
    MESSAGE_PINNED,
    MESSAGE_REACTED,
    MESSAGE_DELETED
}
