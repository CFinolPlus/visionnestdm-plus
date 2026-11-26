export const LOGO_VIEWBOX="0 0 48 48";
export const LOGO_PATH="M3 11h7l10 20 10-20h7L22 40h-4z M33 3h5v5h5v5h-5v5h-5v-5h-5V8h5z";
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox={LOGO_VIEWBOX}
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path fillRule="evenodd" d={LOGO_PATH} />
    </svg>
  );
}
