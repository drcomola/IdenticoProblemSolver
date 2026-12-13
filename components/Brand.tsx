import Link from "next/link";
export function Brand() {
  return (
    <Link prefetch={false}
      className="brand"
      href="/ortodonzia#inizio"
    >
      <img
        className="brandMark"
        src="/images/brand/logo-light.png"
        alt="iDenTiCo"
        fetchPriority="high"
      />
      <span>
        Dr. Giorgio Comola<small>Ortodonzia digitale</small>
      </span>
    </Link>
  );
}

export function Waves({ id }: { id: string }) {
  return (
    <svg
      className="waves"
      viewBox="0 0 1600 600"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop stopColor="#7be3d3" stopOpacity=".33" />
          <stop offset=".26" stopColor="#3986be" stopOpacity=".08" />
          <stop offset=".58" stopColor="#60d8ce" stopOpacity=".5" />
          <stop offset=".77" stopColor="#82c5fc" stopOpacity=".15" />
          <stop offset="1" stopColor="#75ebd6" stopOpacity=".6" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${id})`} strokeWidth=".85">
        {Array.from({ length: 42 }, (_, i) => (
          <path
            key={i}
            opacity={0.88 - i / 58}
            d={`M-20 ${262 + i * 6} C470 ${720 - i * 6} 610 ${260 + i * 10} 950 ${320 + i * 4} S1410 ${410 - i * 8} 1640 ${80 - i * 2}`}
          />
        ))}
      </g>
    </svg>
  );
}
