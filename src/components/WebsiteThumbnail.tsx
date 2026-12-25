import React, { useState } from 'react';
import { ExternalLink, Globe } from 'lucide-react';

interface WebsiteThumbnailProps {
  url: string;
  title: string;
  badge?: string;
  customImage?: string;
  isUnavailable?: boolean;
  className?: string;
}

export const WebsiteThumbnail: React.FC<WebsiteThumbnailProps> = ({
  url,
  title,
  badge,
  customImage,
  isUnavailable,
  className = '',
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [fallbackError, setFallbackError] = useState(false);

  const normalizedBadge = (badge || '').toUpperCase();
  const skipRemotePreview =
    Boolean(isUnavailable) ||
    (!customImage && (normalizedBadge === 'UNAVAILABLE' || normalizedBadge === 'IN DEVELOPMENT'));

  const getDomain = (rawUrl: string): string => {
    try {
      const parsed = new URL(rawUrl);
      return parsed.hostname.replace(/^www\./, '');
    } catch {
      return 'live-platform';
    }
  };

  const domain = getDomain(url);
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;

  const primaryScreenshotUrl =
    customImage || `https://s.wordpress.com/mshots/v1/${encodeURIComponent(url)}?w=800`;
  const fallbackScreenshotUrl = `https://api.microlink.io?url=${encodeURIComponent(
    url
  )}&screenshot=true&embed=screenshot.url`;

  const hoverLabel =
    normalizedBadge === 'UNAVAILABLE'
      ? 'Check Link'
      : normalizedBadge === 'IN DEVELOPMENT'
      ? 'Preview Link'
      : 'Open Website';

  return (
    <div
      className={`relative w-full rounded-xl overflow-hidden bg-[#0B1530] group/thumb transition-all duration-200 aspect-[16/9] ${className}`}
    >
      {/* Clean Navy & Gold Executive Brand Fallback Pattern + Subtle Shimmer */}
      {(!imageLoaded || skipRemotePreview) && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#0B1530] flex flex-col items-center justify-center gap-2 px-4 text-center"
        >
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(212,175,90,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,175,90,0.22) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
          <div
            className={`relative z-10 w-10 h-10 rounded-full bg-[#142042] border border-[#D4AF5A]/50 text-[#D4AF5A] flex items-center justify-center ${
              fallbackError || skipRemotePreview ? '' : 'animate-pulse'
            }`}
          >
            <Globe className="w-5 h-5" />
          </div>
          <span className="relative z-10 text-xs font-mono text-[#D4AF5A] font-medium truncate max-w-[220px]">
            {domain}
          </span>
          {skipRemotePreview && (
            <span className="relative z-10 text-[11px] font-mono text-[#F4F1E8]/75 uppercase tracking-wider">
              {normalizedBadge === 'IN DEVELOPMENT' ? 'Preview in development' : 'Preview unavailable'}
            </span>
          )}
        </div>
      )}

      {/* Live Website Screenshot */}
      {!skipRemotePreview && !fallbackError && (
        <img
          src={imageError ? fallbackScreenshotUrl : primaryScreenshotUrl}
          alt={`${title} website preview`}
          width={800}
          height={450}
          referrerPolicy="no-referrer"
          loading="lazy"
          onLoad={() => setImageLoaded(true)}
          onError={() => {
            if (!imageError) {
              setImageError(true);
            } else {
              setFallbackError(true);
            }
          }}
          className={`w-full h-full object-cover object-top transition-transform duration-300 group-hover/thumb:scale-[1.02] ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Scrim for bottom metadata readability */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#070D1F]/85 via-black/15 to-transparent pointer-events-none"
      />

      {/* Center Hover Action */}
      <div className="absolute inset-0 bg-[#070D1F]/55 backdrop-blur-[2px] opacity-0 group-hover/thumb:opacity-100 transition-opacity duration-200 flex items-center justify-center z-20 pointer-events-none">
        <div className="px-4 py-2 rounded-[10px] bg-[#D4AF5A] text-[#0B1530] font-semibold text-xs flex items-center gap-2 shadow-lg">
          <span>{hoverLabel}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* Bottom Domain + Badge Overlay */}
      <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-xs font-mono text-[#F4F1E8] pointer-events-none z-10">
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          <img
            src={faviconUrl}
            alt=""
            aria-hidden="true"
            width={14}
            height={14}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
            className="w-3.5 h-3.5 rounded-sm object-contain shrink-0"
          />
          <span className="truncate font-medium">{domain}</span>
        </div>
        {badge && (
          <span className="text-[11px] text-[#D4AF5A] font-medium truncate shrink-0">
            {badge}
          </span>
        )}
      </div>
    </div>
  );
};
