import './AppBackground.css';

const BLOB_CLASS_NAMES = ['blob-1', 'blob-2', 'blob-3', 'blob-4'] as const;

export function AppBackground() {
  return (
    <div className="sky" aria-hidden="true" data-testid="app-background">
      <div className="scene">
        <span className="scene-part scene-sun" />
        <span className="scene-part scene-sea" />
        <span className="scene-part scene-palm scene-palm-left" />
        <span className="scene-part scene-palm scene-palm-right" />
      </div>
      {BLOB_CLASS_NAMES.map((className) => (
        <div key={className} className={`blob ${className}`} />
      ))}
      <div className="stars" />
      <div className="grain" />
    </div>
  );
}
