import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Gift, Play, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import { VIDEO_POSTERS } from '../data/catalog';

interface ProductArtworkProps {
  imageKey: string;
  alt: string;
  className?: string;
  mode?: 'card' | 'modal' | 'thumb';
}

const LEGACY_SVG_TO_MEDIA: Record<string, string> = {
  'svg:gift-hamper': '/assets/aistudio/31DC8EB2-32B8-46F0-9394-E0A9665DE180_f73c4689.mp4',
  'svg:eid-lantern': '/assets/aistudio/39890B6A-40D5-4524-B312-01C14740025C_654ff4d6.mp4',
  'svg:valentine-locket': '/assets/aistudio/ReactNativeBlobUtilTmp_0oyd25y58ziagnqvp2z3d2c_31b208e9.mp4',
  'svg:winter-candle': '/assets/aistudio/IMG_6057_48312fed.jpg',
};

const INLINE_VIDEO_ATTRS = {
  'webkit-playsinline': 'true',
  'x5-playsinline': 'true',
} as unknown as React.VideoHTMLAttributes<HTMLVideoElement>;

function isVideoAsset(src: string): boolean {
  return /\.(mov|mp4|webm|m4v)(\?.*)?$/i.test(src);
}

export function ProductArtwork({
  imageKey,
  alt,
  className = '',
  mode = 'card',
}: ProductArtworkProps) {
  const [mediaFailed, setMediaFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [inViewport, setInViewport] = useState(mode === 'modal');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const resolvedSrc = LEGACY_SVG_TO_MEDIA[imageKey] || imageKey;
  const posterSrc = VIDEO_POSTERS[resolvedSrc];
  const isVideo = Boolean(!mediaFailed && resolvedSrc && isVideoAsset(resolvedSrc));

  useEffect(() => {
    setMediaFailed(false);
    setPosterFailed(false);
    setRetryCount(0);
    setIsPlaying(false);
  }, [resolvedSrc]);

  useLayoutEffect(() => {
    if (!isVideo || mode === 'thumb') return;
    const vid = videoRef.current;
    if (!vid) return;
    vid.defaultMuted = true;
    vid.muted = isMuted;
    vid.playsInline = true;
    vid.setAttribute('muted', '');
    vid.setAttribute('playsinline', '');
    vid.setAttribute('webkit-playsinline', 'true');
    vid.setAttribute('x5-playsinline', 'true');
  }, [isVideo, mode, isMuted, retryCount, resolvedSrc]);

  useEffect(() => {
    if (!isVideo || mode === 'thumb') return;
    const vid = videoRef.current;
    if (!vid) return;

    if (mode === 'modal') {
      setInViewport(true);
      const p = vid.play();
      if (p && typeof p.catch === 'function') {
        p.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
      return;
    }

    const target = containerRef.current || vid;
    if (typeof IntersectionObserver === 'undefined') {
      setInViewport(true);
      const p = vid.play();
      if (p && typeof p.catch === 'function') {
        p.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
      return;
    }

    const rect = target.getBoundingClientRect();
    const initiallyVisible =
      rect.bottom > 0 &&
      rect.top < (window.innerHeight || document.documentElement.clientHeight) + 120;
    if (initiallyVisible) {
      setInViewport(true);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setInViewport(true);
          vid.defaultMuted = true;
          vid.muted = isMuted;
          vid.playsInline = true;
          if (vid.networkState === 0) {
            vid.load();
          }
          const p = vid.play();
          if (p && typeof p.catch === 'function') {
            p.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
          }
        } else {
          if (!vid.paused) {
            vid.pause();
            setIsPlaying(false);
          }
        }
      },
      { rootMargin: '120px 0px', threshold: 0.2 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [isVideo, mode, resolvedSrc, isMuted, retryCount]);

  useEffect(() => {
    if (!isVideo || mode === 'thumb' || typeof document === 'undefined') return;
    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      const vid = videoRef.current;
      if (!vid || (!inViewport && mode !== 'modal')) return;
      if (vid.paused) {
        vid.defaultMuted = true;
        vid.muted = isMuted;
        vid.playsInline = true;
        if (vid.networkState === 0) vid.load();
        void vid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [isVideo, mode, inViewport, isMuted]);

  useEffect(() => {
    if (!isVideo || mode === 'thumb' || !inViewport || isPlaying || typeof window === 'undefined') {
      return;
    }
    const unlock = () => {
      const vid = videoRef.current;
      if (!vid) return;
      const rect = vid.getBoundingClientRect();
      const visibleNow =
        rect.bottom > 0 && rect.top < (window.innerHeight || document.documentElement.clientHeight);
      if (!visibleNow && mode !== 'modal') return;
      vid.defaultMuted = true;
      vid.muted = true;
      vid.playsInline = true;
      const p = vid.play();
      if (p && typeof p.catch === 'function') {
        p.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('touchstart', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('touchstart', unlock);
    };
  }, [isVideo, mode, inViewport, isPlaying]);

  const handleVideoError = () => {
    if (retryCount < 1) {
      setRetryCount((c) => c + 1);
      setIsPlaying(false);
      return;
    }
    setIsPlaying(false);
    setMediaFailed(true);
  };

  if (mediaFailed || !resolvedSrc) {
    if (posterSrc && !posterFailed && mode !== 'thumb') {
      return (
        <div className={`relative w-full h-full bg-neutral-900 overflow-hidden ${className}`}>
          <img
            src={posterSrc}
            alt={alt}
            onError={() => setPosterFailed(true)}
            className="w-full h-full object-cover object-center"
          />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setRetryCount(0);
              setMediaFailed(false);
            }}
            aria-label={`Play ${alt} video`}
            className="absolute bottom-2.5 right-2.5 z-20 px-2.5 py-1.5 rounded-lg bg-black/80 text-white text-[11px] font-medium border border-white/25 inline-flex items-center gap-1.5 hover:bg-pink-600 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Play Video</span>
          </button>
        </div>
      );
    }

    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center gap-2 p-4 bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 ${className}`}
      >
        <Gift className="w-8 h-8 opacity-70" />
        <span className="text-xs font-medium text-center line-clamp-2">{alt}</span>
      </div>
    );
  }

  if (isVideoAsset(resolvedSrc)) {
    const toggleMute = (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      if (videoRef.current) {
        const nextMuted = !isMuted;
        videoRef.current.muted = nextMuted;
        setIsMuted(nextMuted);
      }
    };

    const handleManualPlay = (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      const vid = videoRef.current;
      if (!vid) return;
      vid.defaultMuted = true;
      vid.muted = true;
      vid.playsInline = true;
      setIsMuted(true);
      const p = vid.play();
      if (p && typeof p.catch === 'function') {
        p.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    };

    if (mode === 'thumb') {
      return (
        <div className={`relative w-full h-full bg-neutral-900 overflow-hidden ${className}`}>
          {posterSrc && !posterFailed ? (
            <img
              src={posterSrc}
              alt={alt}
              onError={() => setPosterFailed(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <video
              src={resolvedSrc}
              muted
              playsInline
              preload="metadata"
              onError={handleVideoError}
              className="w-full h-full object-cover object-center"
            />
          )}
          <span
            aria-hidden="true"
            className="absolute bottom-1 right-1 w-5 h-5 rounded-md bg-black/80 text-white flex items-center justify-center"
          >
            <Play className="w-2.5 h-2.5 fill-white" />
          </span>
        </div>
      );
    }

    if (mode === 'modal') {
      return (
        <div className={`relative w-full h-full bg-black flex items-center justify-center overflow-hidden ${className}`}>
          <video
            key={`${resolvedSrc}-${retryCount}`}
            ref={videoRef}
            src={resolvedSrc}
            poster={posterSrc}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            {...INLINE_VIDEO_ATTRS}
            controls
            preload="auto"
            aria-label={alt}
            onLoadedMetadata={() => {
              const vid = videoRef.current;
              if (vid && vid.paused) {
                void vid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
              }
            }}
            onCanPlay={() => {
              const vid = videoRef.current;
              if (vid && vid.paused) {
                void vid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
              }
            }}
            onPlay={() => setIsPlaying(true)}
            onPlaying={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onError={handleVideoError}
            className="w-full h-full object-contain"
          />
        </div>
      );
    }

    return (
      <div ref={containerRef} className={`relative w-full h-full bg-black overflow-hidden ${className}`}>
        <video
          key={`${resolvedSrc}-${retryCount}`}
          ref={videoRef}
          src={resolvedSrc}
          poster={posterSrc}
          autoPlay={inViewport}
          loop
          muted={isMuted}
          playsInline
          {...INLINE_VIDEO_ATTRS}
          preload={inViewport ? 'auto' : 'metadata'}
          aria-label={alt}
          onLoadedMetadata={() => {
            const vid = videoRef.current;
            if (vid && inViewport && vid.paused) {
              void vid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
            }
          }}
          onCanPlay={() => {
            const vid = videoRef.current;
            if (vid && inViewport && vid.paused) {
              void vid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
            }
          }}
          onPlay={() => setIsPlaying(true)}
          onPlaying={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onError={handleVideoError}
          className="w-full h-full object-cover object-center block"
        />
        <span className="pointer-events-none absolute top-2.5 left-2.5 z-20 px-2 py-1 rounded-lg bg-black/80 text-white text-[10px] font-medium tracking-wide uppercase inline-flex items-center gap-1 border border-white/20">
          <Play className="w-2.5 h-2.5 fill-white" />
          <span>Video</span>
        </span>
        {!isPlaying && (
          <button
            type="button"
            onClick={handleManualPlay}
            aria-label={`Play ${alt} video`}
            className="absolute bottom-2.5 left-2.5 z-20 px-2.5 py-1.5 rounded-lg bg-black/85 text-white border border-white/30 text-[11px] font-medium inline-flex items-center gap-1.5 hover:bg-pink-600 transition-colors"
          >
            <Play className="w-3 h-3 fill-white" />
            <span>Play</span>
          </button>
        )}
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? `Unmute ${alt} video` : `Mute ${alt} video`}
          className="absolute bottom-2.5 right-2.5 z-20 w-8 h-8 rounded-lg bg-black/80 text-white border border-white/25 flex items-center justify-center hover:bg-black transition-colors"
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setMediaFailed(true)}
      className={`w-full h-full object-cover object-center ${className}`}
    />
  );
}
