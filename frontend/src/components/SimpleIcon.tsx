type SimpleIconName =
  | "book"
  | "code"
  | "compass"
  | "rocket"
  | "search"
  | "heart"
  | "scroll"
  | "monitor"
  | "server"
  | "toolbox"
  | "sprout"
  | "coffee"
  | "map"
  | "bowl"
  | "graduation"
  | "bulb"
  | "pen"
  | "message"
  | "mail"
  | "bell"
  | "up"
  | "sun"
  | "moon"
  | "life"
  | "notes"
  | "trophy"
  | "volume"
  | "volumeOff"
  | "chevronDown"
  | "close"
  | "check"
  | "menu"
  | "star";

type SimpleIconProps = {
  name: SimpleIconName;
  className?: string;
};

const paths: Record<SimpleIconName, JSX.Element> = {
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5Z" /><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20M8 7h8M8 10h6" /></>,
  code: <><path d="m8 6-6 6 6 6M16 6l6 6-6 6M14 3l-4 18" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2.1 4.9-4.9 2.1 2.1-4.9 4.9-2.1Z" /></>,
  rocket: <><path d="M14.5 4.5c2.4-2.4 5.2-2 5.2-2s.4 2.8-2 5.2l-5.2 5.2-3.2-3.2 5.2-5.2Z" /><path d="m9.3 9.7-3.5.7-2.2 2.2 4.5.5M14.7 15l-.7 3.5-2.2 2.2-.5-4.5M8.8 15.2l-2.5 2.5M6.3 17.7H3.8v-2.5" /><circle cx="16.3" cy="6.7" r="1.2" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></>,
  heart: <path d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.8 2.3Z" />,
  scroll: <><path d="M7 4h12v15H7a3 3 0 0 1 0-6h12M7 13a3 3 0 0 0 0 6M10 8h6M10 11h4" /></>,
  monitor: <><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M8 20h8M12 16v4" /></>,
  server: <><rect x="4" y="4" width="16" height="6" rx="1" /><rect x="4" y="14" width="16" height="6" rx="1" /><path d="M8 7h.01M8 17h.01M12 7h5M12 17h5" /></>,
  toolbox: <><path d="M4 9h16v11H4zM8 9V6h8v3M2 13h20M10 13v2h4v-2" /></>,
  sprout: <><path d="M12 20V10M12 14c-4 0-6-2.5-6-6 4 0 6 2.5 6 6ZM12 11c0-4 2.5-6 6-6 0 4-2.5 6-6 6Z" /></>,
  coffee: <><path d="M5 8h12v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8ZM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 4v2M11 4v2M14 4v2" /></>,
  map: <><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Z" /><path d="M9 3v16M15 5v16" /></>,
  bowl: <><path d="M4 11h16a8 8 0 0 1-16 0ZM7 19h10M9 7c0-2 1-3 3-3s3 1 3 3" /></>,
  graduation: <><path d="m3 9 9-5 9 5-9 5-9-5ZM6 11v5c3 3 9 3 12 0v-5M21 9v6" /></>,
  bulb: <><path d="M9 18h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0c-.9.7-1.5 1.7-1.5 2.5h-4c0-.8-.6-1.8-1.5-2.5Z" /></>,
  pen: <><path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" /><path d="m13.5 7.5 3 3" /></>,
  message: <><path d="M4 5h16v11H8l-4 4V5Z" /><path d="M8 9h8M8 12h5" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  bell: <><path d="M6 17h12l-1.5-2v-4a4.5 4.5 0 0 0-9 0v4L6 17ZM10 20h4" /></>,
  up: <><path d="M12 19V5M6 11l6-6 6 6" /></>,
  sun: <><circle cx="12" cy="12" r="3.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M20.5 15.2A8.5 8.5 0 0 1 8.8 3.5 8.5 8.5 0 1 0 20.5 15.2Z" />,
  life: <><path d="M4 10.5h16M6 10.5v8h12v-8M8 7.5h8M10 4.5h4M12 4.5v3" /><path d="M9 14h.01M12 14h.01M15 14h.01" /></>,
  notes: <><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" /></>,
  trophy: <><path d="M8 4h8v4a4 4 0 0 1-8 0V4ZM12 12v4M8 20h8M5 5H3v2a4 4 0 0 0 4 4M19 5h2v2a4 4 0 0 1-4 4" /></>,
  volume: <><path d="M4 10v4h3l4 3V7l-4 3H4ZM15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11" /></>,
  volumeOff: <><path d="m4 4 16 16M10 7l1-1v12l-4-3H4v-4h3l3-2ZM15 9a4 4 0 0 1 0 6" /></>,
  chevronDown: <path d="m5 9 7 7 7-7" />,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
};

export default function SimpleIcon({ name, className = "h-5 w-5" }: SimpleIconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

export type { SimpleIconName };