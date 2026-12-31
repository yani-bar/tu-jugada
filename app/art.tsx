export default function Art() {
  return (
    <svg viewBox="0 0 420 340" className="garden" aria-hidden="true">
      <defs>
        <path
          id="leaf"
          d="M0 0C-24 -16 -104 -83 -61 -127 Q-32 -155 0 -121 Q34 -155 61 -127 C104 -83 24 -16 0 0"
        />
        <path
          id="spark"
          d="M0 -18 Q1 -2 16 0 Q2 2 0 18 Q-2 2 -16 0 Q-1 -2 0 -18"
        />
        <g id="flower">
          {Array.from({ length: 9 }, (_, i) => (
            <ellipse
              key={i}
              rx="7"
              ry="14"
              cy="-16"
              fill="#fff9d9"
              transform={"rotate(" + 40 * i + ")"}
            />
          ))}
          <circle r="10" fill="#ffb844" />
        </g>
      </defs>
      <g fill="none" stroke="#8cdeb0" opacity=".25">
        {[152, 168, 184, 200].map((r) => (
          <circle key={r} cx="221" cy="170" r={r} />
        ))}
      </g>
      <path
        d="M213 150 Q250 296 140 370"
        fill="none"
        stroke="#99d837"
        strokeWidth="13"
      />
      <path d="M204 288Q204 220 118 220Q136 287 204 288" fill="#52bd85" />
      <g transform="translate(216 150) rotate(28) scale(.92)">
        {["#ddff84", "#b2ee54", "#93d746", "#c6f859"].map((c, i) => (
          <g key={c} transform={"rotate(" + i * 90 + ")"}>
            <use href="#leaf" fill={c} />
            <path
              d="M0 0 C24 -16 104 -83 61 -127 Q34 -155 0 -121 Z"
              fill="#18743b"
              opacity=".17"
            />
          </g>
        ))}
      </g>
      <use
        href="#flower"
        transform="translate(330 246) rotate(-10) scale(1.32)"
      />
      <use href="#flower" transform="translate(84 76) scale(.8)" />
      <g fill="#ffd682">
        {[
          [52, 180],
          [125, 289],
          [352, 80],
          [385, 173],
          [264, 300],
        ].map(([x, y], i) => (
          <use
            href="#spark"
            key={x}
            transform={`translate(${x} ${y}) scale(${i % 2 ? 0.7 : 1})`}
          />
        ))}
      </g>
    </svg>
  );
}
