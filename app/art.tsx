export default function Art() {
  return (
    <svg className="art" aria-hidden viewBox="0 0 500 320">
      <defs>
        {["#dbff7a", "#fffef0", "#67e5bf"].map((c, i) => (
          <radialGradient key={c} id={"b" + i} cx=".32" cy=".18" r=".84">
            <stop stopColor={c} />
            <stop
              offset=".62"
              stopColor={["#b6ed42", "#fff4d7", "#20b497"][i]}
            />
            <stop
              offset=".94"
              stopColor={["#79a918", "#c6bfa7", "#007769"][i]}
            />
            <stop offset="1" stopColor={["#a6d448", "#e0d5b5", "#31a68c"][i]} />
          </radialGradient>
        ))}
        <path
          id="star"
          d="M0 -16 Q2 -2 14 0 Q2 2 0 16 Q-2 2 -14 0 Q-2 -2 0 -16"
        />
      </defs>
      <g
        fill="none"
        stroke="#c5ff80"
        opacity=".4"
        transform="rotate(-25 250 160)"
      >
        {[95, 113, 130].map((r) => (
          <ellipse key={r} cx="255" cy="170" rx={r + 141} ry={r} />
        ))}
      </g>
      <g fill="#cbfa6a">
        {[
          [93, 110],
          [425, 160],
          [277, 37],
          [320, 277],
          [48, 234],
        ].map(([x, y], i) => (
          <use
            key={x}
            href="#star"
            transform={`translate(${x} ${y}) scale(${i % 2 ? 0.6 : 1})`}
          />
        ))}
        <circle cx="130" cy="58" r="5" />
        <circle cx="420" cy="66" r="4" />
        <circle cx="84" cy="177" r="3" />
      </g>
      {[
        [340, 207, 59, 2, 17, "45"],
        [298, 110, 80, 1, 18, "23"],
        [180, 185, 96, 0, -16, "07"],
      ].map(([x, y, r, i, angle, label]) => (
        <g
          key={label}
          transform={`translate(${x} ${y}) rotate(${angle}) scale(${Number(r) / 100})`}
          style={{ filter: "drop-shadow(3px 12px 9px #00272065)" }}
        >
          <circle r="100" fill={"url(#b" + i + ")"} />
          <circle
            r="63"
            fill="#fff"
            fillOpacity=".17"
            stroke="#fff"
            strokeOpacity=".52"
            strokeWidth="3"
          />
          <text
            y="26"
            textAnchor="middle"
            fill="#053e36"
            fontFamily="Arial"
            fontWeight="bold"
            fontSize="78"
          >
            {label}
          </text>
          <path
            d="M-59 -62Q-40 -81 -12 -84"
            fill="none"
            stroke="white"
            strokeWidth="8"
            strokeLinecap="round"
            opacity=".53"
          />
        </g>
      ))}
    </svg>
  );
}
