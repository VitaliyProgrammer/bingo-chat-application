import { useState } from 'react';

const RESET_PATH = '/reset-password';

function readResetToken() {
  if (window.location.pathname !== RESET_PATH) {
    return null;
  }
  return new URLSearchParams(window.location.search).get('token');
}

export function useResetToken() {
  const [token, setToken] = useState(readResetToken);

  function finishReset() {
    window.history.replaceState(null, '', '/');
    setToken(null);
  }

  return { token, finishReset };
}
