import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { PhotoButton } from './PhotoButton';

describe('PhotoButton', () => {
  it('opens the full photo and closes it', async () => {
    const user = userEvent.setup();
    render(
      <PhotoButton imageUrl="avatars/olena.webp" name="Олена Коваль">
        <span>ОК</span>
      </PhotoButton>,
    );

    await user.click(screen.getByRole('button', { name: 'Відкрити фото: Олена Коваль' }));

    expect(screen.getByRole('img', { name: 'Олена Коваль' })).toHaveAttribute(
      'src',
      '/api/uploads/avatars/olena.webp',
    );
    await user.click(screen.getByRole('button', { name: 'Закрити' }));
    expect(screen.queryByRole('img', { name: 'Олена Коваль' })).toBeNull();
  });

  it('stays a plain avatar without a photo', () => {
    render(
      <PhotoButton imageUrl={null} name="Олена Коваль">
        <span>ОК</span>
      </PhotoButton>,
    );

    expect(screen.queryByRole('button')).toBeNull();
  });
});
