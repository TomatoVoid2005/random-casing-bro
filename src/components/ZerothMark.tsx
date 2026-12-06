import React from 'react';
import { ASSET_IDS, SITE_CONFIG } from '../config/siteConfig';

interface ZerothMarkProps {
  className?: string;
  title?: string;
  filledRing?: boolean;
}

export const ZerothMark: React.FC<ZerothMarkProps> = ({
  className,
  title,
  filledRing = true,
}) => {
  return (
    <svg
      viewBox="0 0 32 64"
      className={className}
      data-asset-id={ASSET_IDS.logo}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      aria-label={title}
    >
      {filledRing && (
        <circle cx="16" cy="20" r="8.2" fill={SITE_CONFIG.colors.you} />
      )}
      <circle
        cx="16"
        cy="20"
        r="10"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.4"
      />
      <rect x="11.5" y="36" width="9" height="22" rx="4.5" fill="currentColor" />
    </svg>
  );
};
