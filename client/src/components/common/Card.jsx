import React from 'react';

export const Card = ({
  children,
  className = '',
  header,
  footer,
  onClick,
  hoverable = false,
}) => {
  const interactive = typeof onClick === 'function';

  const handleKeyDown = (event) => {
    if (!interactive) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick(event);
    }
  };

  return (
    <div
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      className={`group relative bg-ink-850/90 border border-line rounded-2xl overflow-hidden text-slate-200 transition-all duration-200 ease-out shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 ${
        hoverable
          ? 'hover:border-indigo-400/35 hover:bg-ink-800/95 hover:-translate-y-0.5 hover:shadow-cardHover cursor-pointer'
          : ''
      } ${className}`}
    >
      {header && (
        <div className="px-5 py-3.5 border-b border-line/80 bg-white/[0.015]">
          {header}
        </div>
      )}
      <div className="p-5">{children}</div>
      {footer && (
        <div className="px-5 py-3 border-t border-line/80 bg-ink-950/40 text-xs text-slate-400">
          {footer}
        </div>
      )}
    </div>
  );
};

export default Card;
