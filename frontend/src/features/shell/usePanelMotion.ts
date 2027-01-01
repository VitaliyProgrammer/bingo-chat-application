import { useEffect, type TransitionEvent } from 'react';

const PANEL_PROPERTY = 'grid-template-columns';
const MOVING_ATTRIBUTE = 'data-panel-moving';

function setPanelMoving(isMoving: boolean) {
  document.documentElement.toggleAttribute(MOVING_ATTRIBUTE, isMoving);
}

function trackPanel(isMoving: boolean) {
  return (event: TransitionEvent<HTMLDivElement>) => {
    const isPanelColumn =
      event.target === event.currentTarget && event.nativeEvent.propertyName === PANEL_PROPERTY;
    if (isPanelColumn) {
      setPanelMoving(isMoving);
    }
  };
}

const PANEL_MOTION_HANDLERS = {
  onTransitionRun: trackPanel(true),
  onTransitionEnd: trackPanel(false),
  onTransitionCancel: trackPanel(false),
};

export function usePanelMotion() {
  useEffect(() => () => setPanelMoving(false), []);

  return PANEL_MOTION_HANDLERS;
}
