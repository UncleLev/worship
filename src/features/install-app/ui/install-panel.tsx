'use client';

import { ReactNode, useLayoutEffect, useRef } from 'react';

import styles from './install-panel.module.scss';

type InstallPanelProps = {
  children: ReactNode;
  onClose?: () => void;
};

const HEIGHT_PROPERTY = '--install-panel-height';

// A bottom panel with no overlay and no focus trap. Only InstallOffer renders
// it, so there is one at a time. The page reserves its height at the end
// (global.scss), keeping the last line reachable (CAT-INSTALL-009).
export function InstallPanel({ children, onClose }: InstallPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const root = document.documentElement.style;
    const update = () =>
      root.setProperty(HEIGHT_PROPERTY, `${el.offsetHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.removeProperty(HEIGHT_PROPERTY);
    };
  }, []);

  return (
    <div ref={panelRef} className={styles.panel}>
      {onClose && (
        <button
          type="button"
          className={styles.close}
          aria-label="Закрити"
          onClick={onClose}
        >
          ×
        </button>
      )}
      {children}
    </div>
  );
}

type InstallPanelButtonProps = {
  primary?: boolean;
  onClick: () => void;
  children: ReactNode;
};

export function InstallPanelButton({
  primary = false,
  onClick,
  children,
}: InstallPanelButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={primary ? styles.buttonPrimary : styles.button}
    >
      {children}
    </button>
  );
}

// A live region is announced reliably only if it is on the page before its text
// changes, so it stays mounted outside the panel.
export function InstallStatus({ children }: { children: ReactNode }) {
  return (
    <span role="status" className={styles.status}>
      {children}
    </span>
  );
}

export function InstallPanelText({ children }: { children: ReactNode }) {
  return <p className={styles.text}>{children}</p>;
}

export function InstallPanelActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>;
}

export function IosStepsText() {
  return (
    <InstallPanelText>
      Натисніть «Поділитися», потім «На початковий екран»
    </InstallPanelText>
  );
}
