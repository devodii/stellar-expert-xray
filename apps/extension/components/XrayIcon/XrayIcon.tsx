import styles from "./XrayIcon.module.scss";

export interface XrayIconProps {
  count: number;
  onOpen: () => void;
  onClose: () => void;
}

export function XrayIcon({ count, onOpen, onClose }: XrayIconProps) {
  return (
    <button
      type="button"
      className={styles.chip}
      aria-label={`Referenced by ${count} public repos`}
      onMouseEnter={onOpen}
      onMouseLeave={onClose}
      onFocus={onOpen}
      onBlur={onClose}
    >
      <svg className={styles.glyph} viewBox="0 0 16 16" aria-hidden="true">
        <path d="M5 3.25a1.75 1.75 0 1 1-2.5 1.58v6.34a1.75 1.75 0 1 1-1.5 0V4.83A1.75 1.75 0 1 1 5 3.25Zm7.5 5.5a1.75 1.75 0 0 0-1.75 1.75c0 .42.15.8.4 1.1-.6.37-1.37.4-2.4.4h-.5a3.2 3.2 0 0 0-2.25.95V8.2c.2.06.4.08.6.08h.9c2.1 0 3.4-.9 3.4-3.03v-.5a1.75 1.75 0 1 0-1.5 0v.5c0 1.1-.6 1.53-1.9 1.53h-.9c-.2 0-.4.03-.6.08V4.83a1.75 1.75 0 1 0-1.5 0v6.34a1.75 1.75 0 1 0 1.5 0v-.2c0-.8.6-1.45 1.5-1.45h.5c1.3 0 2.2-.2 2.95-.7a1.75 1.75 0 1 0 1.75-2.07Z" />
      </svg>
      {count.toLocaleString("en-US")}
    </button>
  );
}
