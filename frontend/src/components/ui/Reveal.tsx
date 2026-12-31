import type { ReactNode } from 'react';
import './Reveal.css';

interface RevealProps {
  isOpen: boolean;
  children: ReactNode;
}

export function Reveal({ isOpen, children }: RevealProps) {
  return (
    <div className="reveal" data-open={isOpen} inert={!isOpen}>
      <div className="reveal-content">
        <div className="reveal-inner">{children}</div>
      </div>
    </div>
  );
}
