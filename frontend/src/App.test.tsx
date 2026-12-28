import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { AuthProvider } from './features/auth/AuthProvider';

describe('App', () => {
  it('opens on the welcome page for a guest', () => {
    render(
      <AuthProvider>
        <App />
      </AuthProvider>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Ласкаво просимо!' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'BingoChat' })).toBeInTheDocument();
  });
});
