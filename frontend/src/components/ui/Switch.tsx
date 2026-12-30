import './Switch.css';

interface SwitchProps {
  checked: boolean;
  labelledBy: string;
  describedBy?: string;
  onChange: (checked: boolean) => void;
}

export function Switch({ checked, labelledBy, describedBy, onChange }: SwitchProps) {
  return (
    <span className="switch">
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="switch-track" />
      <span className="switch-knob" />
    </span>
  );
}
