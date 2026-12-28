import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../lib/api/ApiError';
import { DemoEntry } from './DemoEntry';

function renderDemoEntry(onStart = vi.fn(() => Promise.resolve())) {
  const user = userEvent.setup();
  render(<DemoEntry onStart={onStart} />);

  return {
    onStart,
    user,
    nameInput: screen.getByLabelText('Увійти як'),
    startButton: screen.getByRole('button', { name: 'Увійти в демо' }),
  };
}

describe('DemoEntry', () => {
  it('asks for a name before starting', async () => {
    const { user, onStart, nameInput, startButton } = renderDemoEntry();

    await user.click(startButton);

    expect(nameInput).toHaveAccessibleDescription(/Ім'я не може бути порожнім!/);
    expect(onStart).not.toHaveBeenCalled();
  });

  it('starts the demo with the trimmed name', async () => {
    const { user, onStart, nameInput } = renderDemoEntry();

    await user.type(nameInput, '  Віталій  {Enter}');

    expect(onStart).toHaveBeenCalledWith('Віталій');
  });

  it('explains how to open a second participant', () => {
    const { nameInput } = renderDemoEntry();

    expect(nameInput).toHaveAccessibleDescription(
      /нову вкладку, вікно інкогніто або інший браузер/,
    );
  });

  it('shows a server refusal above the hint', async () => {
    const tooManyAttempts = vi.fn(() =>
      Promise.reject(new ApiError(429, 'HTTP_429', 'Too many requests')),
    );
    const { user, nameInput } = renderDemoEntry(tooManyAttempts);

    await user.type(nameInput, 'Віталій{Enter}');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Забагато спроб. Спробуйте за хвилину.',
    );
  });
});
