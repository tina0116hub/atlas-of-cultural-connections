import { useState } from 'react';
import styles from './SafeImage.module.css';

interface SafeImageProps {
  readonly src: string | null | undefined;
  readonly alt: string;
  readonly className?: string;
  readonly loading?: 'lazy' | 'eager';
  readonly fallback?: string;
}

/** Image with a visible fallback instead of a broken-image icon. */
export function SafeImage({ src, alt, className, loading = 'lazy', fallback }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        className={`${styles.fallback} ${className ?? ''}`}
        role="img"
        aria-label={alt}
      >
        {fallback ?? alt.slice(0, 2).toUpperCase()}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={loading}
      onError={() => setFailed(true)}
    />
  );
}
