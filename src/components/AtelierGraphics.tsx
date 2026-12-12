import { useState } from 'react';
import { Gift } from 'lucide-react';

interface GraphicImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function GraphicImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: GraphicImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center gap-2 p-4 bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 ${className}`}
      >
        <Gift className="w-7 h-7 text-pink-600 dark:text-pink-400" />
        <span className="text-xs font-medium text-center">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function StorefrontBackdropGraphics() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Ambient blush & crimson atmospheric washes */}
      <div className="absolute -top-28 -left-24 w-[440px] h-[440px] rounded-full bg-pink-200/40 dark:bg-pink-600/10 blur-3xl" />
      <div className="absolute top-[22%] -right-28 w-[460px] h-[460px] rounded-full bg-rose-200/35 dark:bg-red-600/10 blur-3xl" />
      <div className="absolute bottom-[12%] -left-20 w-[400px] h-[400px] rounded-full bg-pink-200/35 dark:bg-pink-500/10 blur-3xl" />
      <div className="absolute -bottom-24 right-[15%] w-[360px] h-[360px] rounded-full bg-red-100/40 dark:bg-red-500/10 blur-3xl" />

      {/* Repeating delicate SVG gift pattern wallpaper */}
      <svg
        className="w-full h-full opacity-[0.55] dark:opacity-[0.22]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="sanaish-gift-pattern"
            width="220"
            height="220"
            patternUnits="userSpaceOnUse"
          >
            {/* Subtle dot lattice */}
            <circle cx="24" cy="24" r="1.4" className="fill-pink-400/55" />
            <circle cx="134" cy="54" r="1.4" className="fill-red-400/45" />
            <circle cx="72" cy="148" r="1.4" className="fill-neutral-900/20 dark:fill-white/25" />
            <circle cx="192" cy="186" r="1.4" className="fill-pink-500/50" />

            {/* Wrapped gift box outline */}
            <g transform="translate(36, 44) rotate(-8)">
              <rect
                x="0"
                y="12"
                width="34"
                height="26"
                rx="3"
                className="stroke-pink-400/55 fill-pink-100/20 dark:fill-pink-950/20"
                strokeWidth="1.25"
              />
              <rect
                x="-3"
                y="7"
                width="40"
                height="7"
                rx="2"
                className="stroke-neutral-900/25 dark:stroke-white/30 fill-none"
                strokeWidth="1.2"
              />
              <line x1="17" y1="7" x2="17" y2="38" className="stroke-red-400/45" strokeWidth="1.4" />
              <path
                d="M17 7C12 7 7 3.5 8.5 1C10 -1.5 15 2.5 17 7ZM17 7C22 7 27 3.5 25.5 1C24 -1.5 19 2.5 17 7Z"
                className="stroke-pink-500/55 fill-none"
                strokeWidth="1.2"
              />
            </g>

            {/* Wax seal scalloped crest */}
            <g transform="translate(148, 28)">
              <circle
                cx="18"
                cy="18"
                r="14"
                className="stroke-red-400/35 fill-none"
                strokeWidth="1.1"
                strokeDasharray="3 3"
              />
              <circle
                cx="18"
                cy="18"
                r="8.5"
                className="stroke-pink-400/45 fill-pink-100/20 dark:fill-transparent"
                strokeWidth="1"
              />
              <path
                d="M15 15.5C15 14 16.5 13 18 13C19.5 13 21 14 21 15.2C21 16.8 18 17.4 18 18.8C18 20.1 19.3 21 18 22.2C16.5 22.8 15 22 15 20.8"
                className="stroke-neutral-900/25 dark:stroke-white/30"
                strokeWidth="1.1"
                strokeLinecap="round"
                fill="none"
              />
            </g>

            {/* Delicate floral rose & stem motif */}
            <g transform="translate(132, 126) rotate(12)">
              <path
                d="M18 38C18 26 19 18 18 10"
                className="stroke-neutral-900/25 dark:stroke-white/30"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M18 27C11 25 8 20 11 17C14 17 17 22 18 27Z"
                className="stroke-pink-400/50 fill-pink-100/25 dark:fill-transparent"
                strokeWidth="1.1"
              />
              <path
                d="M18 23C25 21 28 16 25 13C22 13 19 18 18 23Z"
                className="stroke-pink-400/50 fill-pink-100/25 dark:fill-transparent"
                strokeWidth="1.1"
              />
              <circle cx="18" cy="8" r="6" className="stroke-red-500/45 fill-pink-200/30 dark:fill-transparent" strokeWidth="1.2" />
              <path d="M15 8C16.5 6 19.5 6 20 9" className="stroke-red-500/50" strokeWidth="1.1" fill="none" />
            </g>

            {/* Satin ribbon wave & diamond star */}
            <path
              d="M12 192C44 170 76 208 112 184C132 170 156 172 174 190"
              className="stroke-pink-300/60 dark:stroke-pink-500/30"
              strokeWidth="1.25"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M96 92L99 98L105 101L99 104L96 110L93 104L87 101L93 98Z"
              className="stroke-pink-500/45 fill-pink-200/35 dark:fill-pink-500/20"
              strokeWidth="1"
            />
            <path
              d="M34 128L36 132L40 134L36 136L34 140L32 136L28 134L32 132Z"
              className="stroke-red-400/45 fill-red-200/30 dark:fill-red-500/20"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#sanaish-gift-pattern)" />
      </svg>

      {/* Large sweeping architectural satin ribbon curves on frame edges */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-60 dark:opacity-30"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M-60 180C220 40 420 290 740 150C1060 10 1280 210 1500 90"
          fill="none"
          stroke="#f472b6"
          strokeOpacity="0.28"
          strokeWidth="2"
        />
        <path
          d="M-80 205C200 75 430 315 760 175C1080 35 1290 235 1520 115"
          fill="none"
          stroke="#ef4444"
          strokeOpacity="0.16"
          strokeWidth="1.2"
          strokeDasharray="8 8"
        />
        <path
          d="M-60 760C260 620 510 830 850 690C1140 570 1320 740 1510 640"
          fill="none"
          stroke="#ec4899"
          strokeOpacity="0.24"
          strokeWidth="1.8"
        />
        <path
          d="M1180 -20C1120 190 1360 360 1260 610C1210 735 1290 840 1390 920"
          fill="none"
          stroke="#171717"
          strokeOpacity="0.09"
          strokeWidth="1.4"
        />
      </svg>

      {/* Oversized desktop margin illustrations */}
      <svg
        viewBox="0 0 240 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="hidden xl:block absolute top-28 left-2 w-44 h-auto opacity-30 dark:opacity-20"
      >
        <rect x="34" y="136" width="128" height="106" rx="14" className="stroke-pink-500 fill-pink-100/40 dark:fill-pink-950/20" strokeWidth="2" />
        <rect x="24" y="114" width="148" height="28" rx="8" className="stroke-neutral-900 dark:stroke-white fill-white/60 dark:fill-black/40" strokeWidth="2" />
        <rect x="88" y="114" width="20" height="128" className="fill-pink-400/50" />
        <path d="M98 114C78 114 52 94 52 72C52 58 66 50 78 60C88 69 94 92 98 114Z" className="stroke-red-500 fill-pink-300/40" strokeWidth="2" />
        <path d="M98 114C118 114 144 94 144 72C144 58 130 50 118 60C108 69 102 92 98 114Z" className="stroke-red-500 fill-red-300/35" strokeWidth="2" />
        <circle cx="176" cy="64" r="24" className="stroke-pink-500/60" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d="M40 312C66 286 118 334 156 296" className="stroke-pink-500/60" strokeWidth="2" strokeLinecap="round" />
      </svg>

      <svg
        viewBox="0 0 240 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="hidden xl:block absolute bottom-20 right-2 w-48 h-auto opacity-30 dark:opacity-20"
      >
        {/* Heart balloon trio & bouquet outline */}
        <path
          d="M124 98C124 72 90 64 84 90C78 116 114 140 124 150C134 140 170 116 164 90C158 64 124 72 124 98Z"
          className="stroke-pink-500 fill-pink-200/40 dark:fill-pink-900/20"
          strokeWidth="2"
        />
        <path
          d="M172 134C172 114 146 108 142 128C138 148 164 166 172 174C180 166 206 148 202 128C198 108 172 114 172 134Z"
          className="stroke-red-500 fill-red-200/30 dark:fill-red-900/20"
          strokeWidth="1.8"
        />
        <path d="M124 150C122 204 124 252 124 294" className="stroke-neutral-800/50 dark:stroke-white/40" strokeWidth="1.4" strokeDasharray="4 4" />
        <path d="M172 174C158 214 136 254 126 294" className="stroke-neutral-800/50 dark:stroke-white/40" strokeWidth="1.4" strokeDasharray="4 4" />
        <path d="M74 274L176 274L154 360H96L74 274Z" className="stroke-pink-600/70 fill-pink-100/40 dark:fill-pink-950/25" strokeWidth="2" />
        <circle cx="106" cy="260" r="14" className="stroke-red-500 fill-red-200/40" strokeWidth="1.6" />
        <circle cx="128" cy="252" r="16" className="stroke-red-600 fill-pink-200/50" strokeWidth="1.6" />
        <circle cx="148" cy="262" r="13" className="stroke-red-500 fill-red-200/40" strokeWidth="1.6" />
      </svg>
    </div>
  );
}

export function HeroRibbonFlourish({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 520"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Sweeping pink, white, and red satin ribbons */}
      <path
        d="M-40 390C180 250 380 460 620 310C840 170 1010 350 1240 190"
        stroke="#ec4899"
        strokeOpacity="0.45"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M-40 412C195 278 395 480 640 330C860 195 1030 370 1240 218"
        stroke="#ffffff"
        strokeOpacity="0.85"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M-40 430C210 302 410 495 660 348C880 215 1045 388 1240 240"
        stroke="#dc2626"
        strokeOpacity="0.42"
        strokeWidth="2.5"
        strokeDasharray="10 8"
      />
      <path
        d="M-40 110C190 210 360 30 590 120C820 210 990 45 1240 140"
        stroke="#f43f5e"
        strokeOpacity="0.32"
        strokeWidth="3.5"
      />

      {/* Concentric celebratory medallions */}
      <circle cx="980" cy="110" r="150" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="2" />
      <circle cx="980" cy="110" r="114" stroke="#ec4899" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="6 6" />
      <circle cx="980" cy="110" r="78" stroke="#dc2626" strokeOpacity="0.35" strokeWidth="1.8" />
      <circle cx="140" cy="430" r="110" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2" />
      <circle cx="140" cy="430" r="82" stroke="#ec4899" strokeOpacity="0.45" strokeWidth="1.6" strokeDasharray="5 5" />

      {/* Illustrated pink & white wrapped gift box (top right area) */}
      <g transform="translate(650, 36) rotate(8)">
        <rect x="0" y="22" width="74" height="58" rx="9" fill="#ffffff" fillOpacity="0.85" stroke="#ec4899" strokeWidth="2.4" />
        <rect x="-6" y="10" width="86" height="16" rx="5" fill="#f43f5e" fillOpacity="0.82" stroke="#ffffff" strokeWidth="2" />
        <rect x="31" y="10" width="12" height="70" fill="#dc2626" fillOpacity="0.75" />
        <path d="M37 10C25 10 11 2 14 -6C18 -13 30 -3 37 10Z" fill="#ec4899" fillOpacity="0.85" stroke="#ffffff" strokeWidth="1.6" />
        <path d="M37 10C49 10 63 2 60 -6C56 -13 44 -3 37 10Z" fill="#dc2626" fillOpacity="0.82" stroke="#ffffff" strokeWidth="1.6" />
      </g>

      {/* Illustrated crimson & blush gift box (bottom center-left) */}
      <g transform="translate(480, 378) rotate(-10)">
        <rect x="0" y="18" width="60" height="46" rx="8" fill="#ffe4e6" fillOpacity="0.9" stroke="#dc2626" strokeWidth="2.2" />
        <rect x="-5" y="8" width="70" height="13" rx="4" fill="#ec4899" fillOpacity="0.88" stroke="#ffffff" strokeWidth="1.6" />
        <rect x="25" y="8" width="10" height="56" fill="#ffffff" fillOpacity="0.9" />
        <path d="M30 8C20 8 9 2 12 -4C15 -9 24 -1 30 8Z" fill="#dc2626" fillOpacity="0.85" />
        <path d="M30 8C40 8 51 2 48 -4C45 -9 36 -1 30 8Z" fill="#ec4899" fillOpacity="0.85" />
      </g>

      {/* Heart balloon trio in mixed pink, red & white */}
      <g transform="translate(86, 48)">
        <path d="M44 38C44 16 14 10 10 32C6 54 36 74 44 82C52 74 82 54 78 32C74 10 44 16 44 38Z" fill="#f472b6" fillOpacity="0.55" stroke="#ffffff" strokeWidth="2.2" />
        <path d="M84 56C84 38 60 33 56 51C52 69 76 85 84 92C92 85 116 69 112 51C108 33 84 38 84 56Z" fill="#ef4444" fillOpacity="0.5" stroke="#ffffff" strokeWidth="2" />
        <path d="M44 82C42 120 48 148 56 176" stroke="#dc2626" strokeOpacity="0.45" strokeWidth="1.6" strokeDasharray="4 4" />
        <path d="M84 92C74 124 64 148 56 176" stroke="#ec4899" strokeOpacity="0.5" strokeWidth="1.6" strokeDasharray="4 4" />
      </g>

      {/* Rose & floral bouquet accents */}
      <g transform="translate(690, 352)">
        <circle cx="36" cy="34" r="22" fill="#f43f5e" fillOpacity="0.4" stroke="#ffffff" strokeWidth="2" />
        <circle cx="62" cy="26" r="18" fill="#ec4899" fillOpacity="0.45" stroke="#ffffff" strokeWidth="2" />
        <circle cx="52" cy="50" r="16" fill="#ffffff" fillOpacity="0.7" stroke="#dc2626" strokeWidth="1.8" />
        <path d="M46 66L36 106M54 66L66 104" stroke="#dc2626" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Floating stars & diamond sparkles */}
      <path d="M350 72L356 86L370 92L356 98L350 112L344 98L330 92L344 86Z" fill="#ffffff" fillOpacity="0.9" stroke="#ec4899" strokeWidth="1.4" />
      <path d="M560 220L565 232L577 237L565 242L560 254L555 242L543 237L555 232Z" fill="#dc2626" fillOpacity="0.55" stroke="#ffffff" strokeWidth="1.4" />
      <path d="M1080 390L1086 404L1100 410L1086 416L1080 430L1074 416L1060 410L1074 404Z" fill="#ec4899" fillOpacity="0.7" stroke="#ffffff" strokeWidth="1.4" />
      <circle cx="290" cy="310" r="7" fill="#ffffff" fillOpacity="0.85" stroke="#dc2626" strokeWidth="1.6" />
      <circle cx="790" cy="180" r="6" fill="#ec4899" fillOpacity="0.7" />
      <circle cx="420" cy="145" r="5" fill="#dc2626" fillOpacity="0.55" />
    </svg>
  );
}

export function SectionFlourishStrip({ label }: { label?: string }) {
  return (
    <div aria-hidden="true" className="flex items-center gap-3 py-1">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-pink-300 dark:via-pink-800 to-pink-400/70" />
      <div className="inline-flex items-center gap-2 text-[11px] font-medium text-pink-600 dark:text-pink-400">
        <svg viewBox="0 0 44 20" className="w-7 h-3.5" fill="none">
          <path
            d="M22 10C16 10 8 5 10 2C12 -0.5 18 4 22 10ZM22 10C28 10 36 5 34 2C32 -0.5 26 4 22 10Z"
            className="stroke-pink-500 fill-pink-300/40"
            strokeWidth="1.4"
          />
          <path
            d="M22 10L15 18M22 10L29 18"
            className="stroke-red-500"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <circle cx="22" cy="10" r="2.2" className="fill-black dark:fill-white" />
        </svg>
        {label && <span>{label}</span>}
      </div>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-pink-300 dark:via-pink-800 to-pink-400/70" />
    </div>
  );
}

export function WaxSealEmblem({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M40 6L46.5 11.2L54.8 9.6L58.4 17.2L66.8 19.3L66.7 27.7L73.2 33.2L69.5 40.8L73.2 48.4L66.7 53.9L66.8 62.3L58.4 64.4L54.8 72L46.5 70.4L40 75.6L33.5 70.4L25.2 72L21.6 64.4L13.2 62.3L13.3 53.9L6.8 48.4L10.5 40.8L6.8 33.2L13.3 27.7L13.2 19.3L21.6 17.2L25.2 9.6L33.5 11.2L40 6Z"
        className="fill-red-600 dark:fill-red-500"
      />
      <circle cx="40" cy="40.8" r="22" className="stroke-white/80" strokeWidth="1.5" />
      <circle cx="40" cy="40.8" r="17.5" className="fill-black/15 stroke-pink-200" strokeWidth="1" />
      <path
        d="M34 35.5C34 32.5 36.8 30.8 40 30.8C43.2 30.8 45.6 32.3 45.6 34.7C45.6 37.3 43 38.4 39.8 39.4C36.6 40.4 33.8 41.6 33.8 44.8C33.8 47.6 36.6 49.5 40.2 49.5C43.8 49.5 46.2 47.7 46.2 44.7"
        className="stroke-white"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GiftRibbonIllustration({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="16"
        y="36"
        width="64"
        height="44"
        rx="6"
        className="fill-white dark:fill-neutral-900 stroke-black dark:stroke-white"
        strokeWidth="2.5"
      />
      <rect
        x="12"
        y="26"
        width="72"
        height="14"
        rx="4"
        className="fill-black dark:fill-white"
      />
      <rect x="43" y="26" width="10" height="54" className="fill-pink-500" />
      <path
        d="M48 26C39 26 27 21 27 14C27 9.5 31.5 7 35.5 9.2C41 12.2 45.5 20 48 26Z"
        className="fill-pink-500"
      />
      <path
        d="M48 26C57 26 69 21 69 14C69 9.5 64.5 7 60.5 9.2C55 12.2 50.5 20 48 26Z"
        className="fill-red-500"
      />
      <circle cx="48" cy="26" r="4.5" className="fill-white stroke-black" strokeWidth="2" />
    </svg>
  );
}

export function CourierRouteIllustration({ className = 'w-full h-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <line
        x1="44"
        y1="38"
        x2="516"
        y2="38"
        className="stroke-neutral-300 dark:stroke-neutral-700"
        strokeWidth="2"
        strokeDasharray="6 6"
      />
      <line
        x1="44"
        y1="38"
        x2="358"
        y2="38"
        className="stroke-pink-500"
        strokeWidth="2.5"
      />

      <circle cx="44" cy="38" r="15" className="fill-black dark:fill-white" />
      <rect x="37" y="32" width="14" height="12" rx="2" className="stroke-white dark:stroke-black" strokeWidth="1.8" />
      <path d="M44 32V44M37 37H51" className="stroke-pink-400" strokeWidth="1.6" />
      <text x="44" y="72" textAnchor="middle" className="fill-neutral-700 dark:fill-neutral-300 text-[10px] font-semibold">
        Curated &amp; Boxed
      </text>

      <circle cx="201" cy="38" r="15" className="fill-red-600" />
      <circle cx="201" cy="38" r="7" className="stroke-white" strokeWidth="1.6" />
      <text x="201" y="72" textAnchor="middle" className="fill-neutral-700 dark:fill-neutral-300 text-[10px] font-semibold">
        Wax Sealed
      </text>

      <circle cx="358" cy="38" r="15" className="fill-pink-600" />
      <path d="M350 40H366L363 34H353L350 40Z" className="stroke-white" strokeWidth="1.6" strokeLinejoin="round" />
      <text x="358" y="72" textAnchor="middle" className="fill-neutral-700 dark:fill-neutral-300 text-[10px] font-semibold">
        Insured Courier
      </text>

      <circle cx="516" cy="38" r="15" className="fill-white dark:fill-neutral-900 stroke-black dark:stroke-white" strokeWidth="2.2" />
      <path d="M510 38.5L514.2 42.5L522 34.5" className="stroke-pink-600 dark:stroke-pink-400" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <text x="516" y="72" textAnchor="middle" className="fill-neutral-700 dark:fill-neutral-300 text-[10px] font-semibold">
        Recipient Handover
      </text>
    </svg>
  );
}

export function AdminArchitectureDiagram({ className = 'w-full h-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 880 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Sanaish gifts Admin Dashboard Real-Time Architecture Diagram"
    >
      {/* Layer 1: Firestore Collections */}
      <rect x="16" y="20" width="210" height="240" rx="14" className="fill-neutral-50 dark:fill-neutral-900 stroke-neutral-300 dark:stroke-neutral-700" strokeWidth="1.5" />
      <text x="34" y="48" className="fill-black dark:fill-white text-[12px] font-bold">
        1. Firestore Cloud Layer
      </text>
      <text x="34" y="66" className="fill-neutral-500 text-[10px]">
        Real-time onSnapshot streams
      </text>

      {[
        { y: 82, name: 'orders', note: 'Sales & status pipeline' },
        { y: 124, name: 'products', note: 'SKUs, pricing & stock' },
        { y: 166, name: 'reviews', note: 'Ratings & feedback' },
        { y: 208, name: 'gift_requests / tickets', note: 'Concierge & alerts' },
      ].map((col) => (
        <g key={col.name}>
          <rect x="32" y={col.y} width="178" height="34" rx="8" className="fill-white dark:fill-black stroke-pink-300 dark:stroke-pink-800" strokeWidth="1.2" />
          <text x="44" y={col.y + 15} className="fill-black dark:fill-white text-[11px] font-semibold">
            /{col.name}
          </text>
          <text x="44" y={col.y + 27} className="fill-neutral-500 text-[9.5px]">
            {col.note}
          </text>
        </g>
      ))}

      {/* Arrows Layer 1 -> Layer 2 */}
      <path d="M226 99H292M226 141H292M226 183H292M226 225H292" className="stroke-pink-500" strokeWidth="1.8" strokeDasharray="4 3" />

      {/* Layer 2: Auth & State Aggregation */}
      <rect x="292" y="20" width="240" height="240" rx="14" className="fill-black text-white stroke-black" strokeWidth="1.5" />
      <text x="312" y="48" className="fill-white text-[12px] font-bold">
        2. RBAC &amp; Analytics Engine
      </text>
      <text x="312" y="66" className="fill-pink-300 text-[10px]">
        Verified admin claims + NGN aggregation
      </text>

      {[
        { y: 86, title: 'Admin Guard (Firestore Rules)', desc: 'Email verified + /admins role check' },
        { y: 140, title: 'NGN Revenue & Stock Watchdog', desc: 'Live category split & low-stock triggers' },
        { y: 194, title: 'Atomic Batch Dispatcher', desc: 'Status updates -> customer notifications' },
      ].map((blk) => (
        <g key={blk.title}>
          <rect x="310" y={blk.y} width="204" height="44" rx="8" className="fill-neutral-900 stroke-pink-500/50" strokeWidth="1.2" />
          <text x="322" y={blk.y + 18} className="fill-white text-[10.5px] font-semibold">
            {blk.title}
          </text>
          <text x="322" y={blk.y + 32} className="fill-neutral-400 text-[9.5px]">
            {blk.desc}
          </text>
        </g>
      ))}

      {/* Arrows Layer 2 -> Layer 3 */}
      <path d="M532 75H598M532 125H598M532 175H598M532 225H598" className="stroke-red-500" strokeWidth="1.8" />

      {/* Layer 3: Admin UI Modules */}
      <rect x="598" y="20" width="266" height="240" rx="14" className="fill-white dark:fill-neutral-950 stroke-pink-300 dark:stroke-neutral-700" strokeWidth="1.5" />
      <text x="616" y="48" className="fill-black dark:fill-white text-[12px] font-bold">
        3. Admin UI Modules
      </text>
      <text x="616" y="66" className="fill-neutral-500 text-[10px]">
        Single-elevation modular console
      </text>

      {[
        { y: 82, title: 'Real-Time Sales Reporting', tag: 'NGN Revenue & Splits' },
        { y: 124, title: 'Low-Stock Inventory Alerts', tag: 'Threshold + 1-Click Restock' },
        { y: 166, title: 'Order Status Tracking', tag: '5-Stage Fulfillment Pipeline' },
        { y: 208, title: 'Customer Feedback Summary', tag: 'Rating Histogram & Reviews' },
      ].map((mod) => (
        <g key={mod.title}>
          <rect x="614" y={mod.y} width="234" height="34" rx="8" className="fill-pink-50/70 dark:fill-neutral-900 stroke-neutral-200 dark:stroke-neutral-800" strokeWidth="1.2" />
          <text x="626" y={mod.y + 15} className="fill-black dark:fill-white text-[11px] font-semibold">
            {mod.title}
          </text>
          <text x="626" y={mod.y + 27} className="fill-pink-600 dark:fill-pink-400 text-[9.5px] font-medium">
            {mod.tag}
          </text>
        </g>
      ))}
    </svg>
  );
}
