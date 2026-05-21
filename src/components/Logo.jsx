export default function Logo({ size = 32, className = "", showText = true }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        <g fill="currentColor" className="text-olive-600">
          <circle cx="50" cy="50" r="7" />
          <ellipse cx="50" cy="20" rx="5.5" ry="14" opacity="0.9"/>
          <ellipse cx="50" cy="80" rx="5.5" ry="14" opacity="0.9"/>
          <ellipse cx="20" cy="50" rx="14" ry="5.5" opacity="0.9"/>
          <ellipse cx="80" cy="50" rx="14" ry="5.5" opacity="0.9"/>
          <ellipse cx="29" cy="29" rx="5.5" ry="14" transform="rotate(-45 29 29)" opacity="0.7"/>
          <ellipse cx="71" cy="29" rx="5.5" ry="14" transform="rotate(45 71 29)" opacity="0.7"/>
          <ellipse cx="29" cy="71" rx="5.5" ry="14" transform="rotate(45 29 71)" opacity="0.7"/>
          <ellipse cx="71" cy="71" rx="5.5" ry="14" transform="rotate(-45 71 71)" opacity="0.7"/>
        </g>
      </svg>
      {showText && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-lg font-semibold text-navy-700 tracking-tight">SOLUTION</span>
          <span className="font-display text-sm font-light text-warmgray-500 tracking-wider -mt-0.5">culture</span>
        </div>
      )}
    </div>
  );
}
