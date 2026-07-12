import React from "react"; // kept

export function Footer() {
  return (
    <footer
      className="w-full mt-auto"
      style={{ background: "#141519", borderTop: "1px solid #2b2d34" }}
    >
      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="font-serif text-xl text-[#ece9e2] mb-2">FundSim</div>
          <p className="text-xs text-[#7d808a] leading-relaxed">
            A free, open-source PE/VC fund economics simulator. Explore fund
            structures, fee drag, J-curves, and waterfall distributions
            interactively.
          </p>
        </div>
        <div>
          <div className="text-xs font-semibold text-[#a6a8b0] uppercase tracking-wider mb-3">
            Learn More
          </div>
          <ul className="space-y-1.5">
            {[
              "Fund Economics Basics",
              "Understanding IRR",
              "Waterfall Mechanics",
              "LP Due Diligence",
            ].map((item) => (
              <li key={item}>
                <span className="text-xs text-[#7d808a] cursor-default hover:text-[#a6a8b0] transition-colors">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="text-xs font-semibold text-[#a6a8b0] uppercase tracking-wider mb-3">
            Disclaimer
          </div>
          <p className="text-xs text-[#7d808a] leading-relaxed">
            FundSim is an educational tool for illustrative purposes only. All
            calculations are simplified models and should not be used for actual
            investment decisions. Past performance is not indicative of future
            results. Always consult a qualified financial professional.
          </p>
          {/* Status link — prominent enough for a professor to paste in a syllabus */}
          <a
            href="/#status"
            className="inline-flex items-center gap-1.5 mt-4 text-xs text-[#d9be7a] hover:text-[#e4ce97] transition-colors font-medium"
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "#4bcb98",
                display: "inline-block",
                flexShrink: 0,
              }}
            />
            System Status — fundsimulate.com/#status
          </a>
        </div>
      </div>
      <div
        className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between"
        style={{ borderTop: "1px solid #1b1d22" }}
      >
        <span className="text-[10px] text-[#3a3d45]">
          FundSim — Educational purposes only. Not financial advice.
        </span>
        <span className="text-[10px] text-[#3a3d45]">
          Built with React + TypeScript + Recharts
        </span>
        <a
          href="https://fazier.com/launches/fundsim"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            src="https://fazier.com/api/v1/public/badges/embed_image.svg?launch_id=8874&badge_type=daily&variant=2&theme=neutral"
            width="220"
            alt="#2 Product of the Day on Fazier"
          />
        </a>
      </div>
    </footer>
  );
}
