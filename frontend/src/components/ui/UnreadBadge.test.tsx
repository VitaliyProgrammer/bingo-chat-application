import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { UnreadBadge } from './UnreadBadge';
import { en } from '../../lib/i18n/messages/en';
import { ru } from '../../lib/i18n/messages/ru';
import { uk } from '../../lib/i18n/messages/uk';

describe('UnreadBadge', () => {
  it('shows the count and reads it as a phrase', () => {
    render(<UnreadBadge count={5} />);

    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('5 непрочитаних повідомлень')).toBeInTheDocument();
  });

  it('caps a large count at 99+', () => {
    render(<UnreadBadge count={240} />);

    expect(screen.getByText('99+')).toBeInTheDocument();
  });
});

describe('unread phrase', () => {
  it('uses the right Ukrainian plural form', () => {
    expect(uk.common.unread(1)).toBe('1 непрочитане повідомлення');
    expect(uk.common.unread(3)).toBe('3 непрочитані повідомлення');
    expect(uk.common.unread(11)).toBe('11 непрочитаних повідомлень');
    expect(uk.common.unread(21)).toBe('21 непрочитане повідомлення');
  });

  it('uses the plural forms of English and Russian', () => {
    expect(en.common.unread(1)).toBe('1 unread message');
    expect(en.common.unread(5)).toBe('5 unread messages');
    expect(ru.common.unread(2)).toBe('2 непрочитанных сообщения');
    expect(ru.common.unread(5)).toBe('5 непрочитанных сообщений');
  });
});
