import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { usePanelMotion } from './usePanelMotion';

function PanelBody() {
  return (
    <div data-testid="body" {...usePanelMotion()}>
      <span data-testid="child" />
    </div>
  );
}

const root = document.documentElement;

describe('usePanelMotion', () => {
  it('marks the page while the panel column moves', () => {
    render(<PanelBody />);
    const body = screen.getByTestId('body');

    fireEvent.transitionRun(body, { propertyName: 'grid-template-columns' });
    expect(root).toHaveAttribute('data-panel-moving');

    fireEvent.transitionEnd(body, { propertyName: 'grid-template-columns' });
    expect(root).not.toHaveAttribute('data-panel-moving');
  });

  it('clears the mark when the motion is cancelled', () => {
    render(<PanelBody />);
    const body = screen.getByTestId('body');

    fireEvent.transitionRun(body, { propertyName: 'grid-template-columns' });
    fireEvent.transitionCancel(body, { propertyName: 'grid-template-columns' });

    expect(root).not.toHaveAttribute('data-panel-moving');
  });

  it('ignores other transitions', () => {
    render(<PanelBody />);

    fireEvent.transitionRun(screen.getByTestId('body'), { propertyName: 'opacity' });
    fireEvent.transitionRun(screen.getByTestId('child'), { propertyName: 'grid-template-columns' });

    expect(root).not.toHaveAttribute('data-panel-moving');
  });

  it('clears the mark when the shell unmounts mid-motion', () => {
    const { unmount } = render(<PanelBody />);

    fireEvent.transitionRun(screen.getByTestId('body'), { propertyName: 'grid-template-columns' });
    unmount();

    expect(root).not.toHaveAttribute('data-panel-moving');
  });
});
