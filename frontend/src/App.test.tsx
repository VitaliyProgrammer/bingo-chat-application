import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { AuthProvider } from './features/auth/AuthProvider';
import { ThemeProvider } from './theme/ThemeProvider';

describe('App', () => {
  it('opens on the welcome page for a guest', () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Ласкаво просимо!' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'BingoChat' })).toBeInTheDocument();
  });
});
