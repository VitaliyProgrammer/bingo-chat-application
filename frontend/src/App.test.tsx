import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('opens on the welcome page', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Ласкаво просимо!' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'BingoChat' })).toBeInTheDocument();
  });
});
