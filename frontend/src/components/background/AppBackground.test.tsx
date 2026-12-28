import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppBackground } from './AppBackground';

describe('AppBackground', () => {
  it('is hidden from screen readers because it is pure decoration', () => {
    render(<AppBackground />);

    expect(screen.getByTestId('app-background')).toHaveAttribute('aria-hidden', 'true');
  });
});
