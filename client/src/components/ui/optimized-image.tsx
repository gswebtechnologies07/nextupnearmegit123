import { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  sizes?: string;
  quality?: number;
  placeholder?: 'blur' | 'empty';
  loading?: 'lazy' | 'eager';
}

export function OptimizedImage({
  src,
  alt,
  className,
  width,
  height,
  priority = false,
  sizes = '100vw',
  quality = 75,
  placeholder = 'empty',
  loading = 'lazy',
}: OptimizedImageProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // Generate responsive image URLs and srcSet
  const generateSrcSet = (baseSrc: string) => {
    // Common responsive breakpoints
    const breakpoints = [320, 640, 768, 1024, 1280, 1920];
    
    return breakpoints
      .map(w => {
        // For external URLs, we can't generate WebP versions automatically
        // In production, you'd use a service like Cloudinary or Next.js Image
        const webpSrc = baseSrc.replace(/\.(jpg|jpeg|png)$/i, '.webp');
        return `${baseSrc} ${w}w`;
      })
      .join(', ');
  };

  // Intersection Observer for lazy loading
  useEffect(() => {
    if (!imgRef.current || priority || loading === 'eager') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
              observer.unobserve(img);
            }
          }
        });
      },
      { 
        rootMargin: '50px',
        threshold: 0.1
      }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, [priority, loading]);

  const handleLoad = () => {
    setImageLoaded(true);
    setImageError(false);
  };

  const handleError = () => {
    setImageError(true);
    setImageLoaded(false);
  };

  // Generate fallback placeholder
  const placeholderSrc = `data:image/svg+xml;base64,${btoa(`
    <svg width="${width || 300}" height="${height || 200}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#f3f4f6"/>
      <text x="50%" y="50%" text-anchor="middle" dy="0.3em" fill="#9ca3af" font-family="system-ui">
        ${imageError ? 'Failed to load' : 'Loading...'}
      </text>
    </svg>
  `)}`;

  const imageProps = {
    ref: imgRef,
    alt,
    className: cn(
      'transition-opacity duration-300',
      imageLoaded ? 'opacity-100' : 'opacity-0',
      className
    ),
    width,
    height,
    sizes,
    onLoad: handleLoad,
    onError: handleError,
    ...(loading === 'lazy' && !priority ? {
      'data-src': src,
      src: placeholderSrc,
    } : {
      src,
    }),
  };

  return (
    <div className="relative overflow-hidden">
      {/* Show placeholder while loading */}
      {!imageLoaded && (
        <div 
          className={cn(
            'absolute inset-0 bg-gray-100 animate-pulse',
            placeholder === 'blur' && 'backdrop-blur-sm'
          )}
        />
      )}
      
      <picture>
        {/* WebP source for modern browsers */}
        <source
          srcSet={src.replace(/\.(jpg|jpeg|png)$/i, '.webp')}
          type="image/webp"
          sizes={sizes}
        />
        
        {/* Fallback to original format */}
        <img
          {...imageProps}
          loading={priority ? 'eager' : loading}
          decoding="async"
          data-testid="optimized-image"
        />
      </picture>
    </div>
  );
}

// Hook for preloading critical images
export function usePreloadImage(src: string, priority = false) {
  useEffect(() => {
    if (!priority) return;

    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = src;
    document.head.appendChild(link);

    return () => {
      if (document.head.contains(link)) {
        document.head.removeChild(link);
      }
    };
  }, [src, priority]);
}