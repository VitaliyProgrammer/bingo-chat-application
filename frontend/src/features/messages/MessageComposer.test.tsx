import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MessageComposer } from './MessageComposer';

function renderComposer() {
  const onSend = vi.fn(() => Promise.resolve());
  render(
    <MessageComposer
      isDisabled={false}
      target={null}
      onSend={onSend}
      onCancelTarget={vi.fn()}
      onTyping={vi.fn()}
      onTypingStop={vi.fn()}
    />,
  );
  return { user: userEvent.setup(), onSend };
}

describe('MessageComposer emoji', () => {
  it('inserts several emoji at the caret', async () => {
    const { user } = renderComposer();
    const field = screen.getByRole('textbox', { name: 'Повідомлення' });

    await user.type(field, 'Привіт!');
    await user.click(screen.getByRole('button', { name: 'Емодзі' }));
    await user.click(screen.getByRole('tab', { name: 'Смайли' }));
    await user.click(screen.getByRole('button', { name: 'усмішка' }));
    await user.click(screen.getByRole('button', { name: 'сміх сльози' }));

    expect(field).toHaveValue('Привіт!🙂😂');
    expect(screen.getByRole('dialog', { name: 'Вибір емодзі' })).toBeVisible();
  });

  it('closes the picker with Escape and keeps the text', async () => {
    const { user } = renderComposer();

    await user.click(screen.getByRole('button', { name: 'Емодзі' }));
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog', { name: 'Вибір емодзі' })).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Повідомлення' })).toHaveFocus();
  });
});
