const circle = "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Z";
const paths = {
  phone:
    "M6 3H3.8C2.7 3 2 4 2.2 5.1 3.6 14 10 20.4 18.9 21.8c1.1.2 2.1-.5 2.1-1.6V17c0-.9-.5-1.5-1.3-1.7l-3.1-.9c-.7-.2-1.4 0-1.9.5l-1.4 1.4a15.2 15.2 0 0 1-5.6-5.6l1.4-1.4c.5-.5.7-1.2.5-1.9l-.9-3.1C8.5 3.5 7.9 3 7 3Z",
  chat: "M21 11a9 8 0 0 1-9 8H9l-5 2 1-5a9 8 0 1 1 16-5ZM8 11h.1M12 11h.1M16 11h.1",
  check: "m4 12 5 5L20 6",
  clock: circle + "M12 6v6l4 2",
  info: circle + "M12 7.5h.01M11 11h1v5h1",
  arrowUpRight: "M5 19 19 5M6 5h13v13",
  pin: "M20 10c0 5.3-8 12-8 12S4 15.3 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z",
  copy: "M8 8h12v13H8zM15 5V3H3v12h2",
  qr: "M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM13 13h3v3h-3zM20 13h1v3M13 20v1m4-1h4v1",
  bank: "M2 9 12 3l10 6M3 10h18M5 13v6m5-6v6m4-6v6m5-6v6M2 22h20",
  download: "M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5",
  refresh: "M20 11a8 8 0 1 0-2 6M20 4v7h-7",
  edit: "m3 21 1-5L17 3l4 4L8 20ZM14 6l4 4",
  chevron: "m6 9 6 6 6-6",
  truck:
    "M2 6h12v11H8m-4 0H2V6m12 4h4l4 4v3h-2m-4 0h-2M8 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z",
};
export function PanelIcon({ name, size = 16 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <path d={paths[name]} />
    </svg>
  );
}
