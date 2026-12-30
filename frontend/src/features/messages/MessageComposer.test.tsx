import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithQuery } from '../../test/renderWithQuery';
import { MessageComposer } from './MessageComposer';

function renderComposer() {
  const onSend = vi.fn(() => Promise.resolve());
  renderWithQuery(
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
    await user.click(await screen.findByLabelText('Смайли та емоції'));
    await user.click(screen.getByLabelText('трохи всміхнене обличчя'));
    await user.click(screen.getByLabelText('обличчя в сльозах радості'));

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
