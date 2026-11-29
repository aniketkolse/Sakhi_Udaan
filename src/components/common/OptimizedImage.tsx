import { useState } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  loading?: 'lazy' | 'eager';
  priority?: boolean;
  liteMode?: boolean;
}

export function OptimizedImage({
  src,
  alt,
  width,
  height,
  className = '',
  loading = 'lazy',
  priority = false,
  liteMode = false,
}: OptimizedImageProps) {
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // In Lite Mode, skip photo rendering entirely (zero image payload).
  if (liteMode) {
    return null;
  }

  const imgStyle: React.CSSProperties = {
    width: width ? width : '100%',
    height: height ? height : 'auto',
    display: 'block',
    opacity: loaded ? 1 : 0,
    transition: 'opacity 0.3s ease',
  };

  const shimmerHeight = height ? height : 200;
  const shimmerWidth = width ? width : '100%';

  return (
    <figure style={{ margin: 0, position: 'relative', overflow: 'hidden', borderRadius: '8px' }}>
      {!loaded && (
        <div
          style={{
            width: shimmerWidth,
            height: shimmerHeight,
            background: 'linear-gradient(90deg, #ede9e3 0%, #f5fff9 50%, #ede9e3 100%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.5s infinite',
            borderRadius: '8px',
            marginBottom: 8,
          }}
        />
      )}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        style={imgStyle}
        className={className}
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
      />
      {error && (
        <div
          style={{
            width: shimmerWidth,
            height: shimmerHeight,
            background: '#f5fff9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#028c74',
            fontSize: '12px',
            fontWeight: '600',
            borderRadius: '8px',
          }}
        >
          {alt || 'Image'}
        </div>
      )}
    </figure>
  );
}
