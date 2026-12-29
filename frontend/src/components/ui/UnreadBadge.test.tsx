import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { UnreadBadge } from './UnreadBadge';
import { unreadLabel } from './unreadLabel';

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

describe('unreadLabel', () => {
  it('uses the right Ukrainian plural form', () => {
    expect(unreadLabel(1)).toBe('1 непрочитане повідомлення');
    expect(unreadLabel(3)).toBe('3 непрочитані повідомлення');
    expect(unreadLabel(11)).toBe('11 непрочитаних повідомлень');
    expect(unreadLabel(21)).toBe('21 непрочитане повідомлення');
  });
});
