const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
};

export const CloseIcon = (props) => (
  <svg {...iconProps} {...props}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const CubeIcon = (props) => (
  <svg {...iconProps} {...props}>
    <path d="M12 2.8 20.2 7.4v9.2L12 21.2 3.8 16.6V7.4L12 2.8Z" />
    <path d="m3.9 7.5 8.1 4.6 8.1-4.6M12 12.1v9" />
  </svg>
);

export const ZoomInIcon = (props) => (
  <svg {...iconProps} {...props}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const ZoomOutIcon = (props) => (
  <svg {...iconProps} {...props}>
    <path d="M5 12h14" />
  </svg>
);

export const ResetIcon = (props) => (
  <svg {...iconProps} {...props}>
    <path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3 8.8" />
    <path d="M3 3.8v5h5" />
  </svg>
);

export const FullscreenIcon = (props) => (
  <svg {...iconProps} {...props}>
    <path d="M8.5 3.5h-3a2 2 0 0 0-2 2v3M15.5 3.5h3a2 2 0 0 1 2 2v3M8.5 20.5h-3a2 2 0 0 1-2-2v-3M15.5 20.5h3a2 2 0 0 0 2-2v-3" />
  </svg>
);

export const ExitFullscreenIcon = (props) => (
  <svg {...iconProps} {...props}>
    <path d="M8.5 3.5v3a2 2 0 0 1-2 2h-3M15.5 3.5v3a2 2 0 0 0 2 2h3M8.5 20.5v-3a2 2 0 0 0-2-2h-3M15.5 20.5v-3a2 2 0 0 1 2-2h3" />
  </svg>
);

export const MouseIcon = (props) => (
  <svg {...iconProps} {...props}>
    <rect x="7" y="2.8" width="10" height="18.4" rx="5" />
    <path d="M12 6.8v3.8" />
  </svg>
);

export const TouchIcon = (props) => (
  <svg {...iconProps} {...props}>
    <path d="M9 11.2V5.6a1.5 1.5 0 0 1 3 0v4.6" />
    <path d="M12 10.2V4.6a1.5 1.5 0 0 1 3 0v5.6" />
    <path d="M15 10.2V7a1.5 1.5 0 0 1 3 0v7c0 4.1-2.5 7.2-6.6 7.2-2.5 0-4.2-1.2-5.5-3.5l-2.5-4.3a1.5 1.5 0 0 1 2.5-1.6L9 14.2" />
  </svg>
);

export const AlertIcon = (props) => (
  <svg {...iconProps} {...props}>
    <path d="M12 3.8 21.2 19.5H2.8L12 3.8Z" />
    <path d="M12 9.2v4.4" />
    <path d="M12 16.6h.01" />
  </svg>
);

export const RetryIcon = (props) => (
  <svg {...iconProps} {...props}>
    <path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1l3.1 2.9" />
    <path d="M21 3.8v5h-5" />
  </svg>
);
