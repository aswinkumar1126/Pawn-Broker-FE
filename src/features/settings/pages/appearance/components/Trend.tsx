const portfolio =
  'M0 85 C20 83 24 64 43 68 S72 84 100 55 S141 44 162 53 S192 57 220 34 ' +
  'S250 26 274 36 S308 54 339 33 S360 15 386 21 S422 35 448 17 S478 14 500 4'
const collection =
  'M0 96 Q25 78 53 89 T109 80 T164 78 T222 68 T280 65 T333 55 T389 54 T444 46 T500 40'

export function Trend() {
  return (
    <div className="trend sample-panel">
      <div className="trend-title">
        <strong>Cash flow</strong>
        <span>
          <i />
          Disbursed
        </span>
        <span>
          <i />
          Collected
        </span>
      </div>
      <svg
        viewBox="0 0 500 110"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="fill"
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop
              stopColor="var(--brand-ink)"
              stopOpacity=".22"
            />
            <stop
              offset="1"
              stopColor="var(--brand-ink)"
              stopOpacity="0"
            />
          </linearGradient>
        </defs>
        <path
          d="M0 10H500 M0 40H500 M0 70H500 M0 100H500"
          stroke="var(--border)"
          strokeDasharray="4 4"
        />
        <path
          d={portfolio + ' L500 110 H0 Z'}
          fill="url(#fill)"
        />
        <path
          d={portfolio}
          fill="none"
          stroke="var(--brand-ink)"
          strokeWidth="2.5"
        />
        <path
          d={collection}
          fill="none"
          stroke="var(--secondary)"
          strokeWidth="2.5"
        />
      </svg>
      <div className="months">
        {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((month) => (
          <span key={month}>{month}</span>
        ))}
      </div>
    </div>
  )
}
