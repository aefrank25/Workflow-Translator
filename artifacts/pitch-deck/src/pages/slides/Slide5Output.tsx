export default function Slide5Output() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-[#F5F4F1] flex flex-col justify-between px-[8vw] py-[8vh]">
      <div className="absolute left-0 top-0 bottom-0 w-[0.4vw] bg-[#1D4ED8]" />

      <div>
        <p className="text-[#1D4ED8] text-[1.2vw] font-semibold tracking-[0.25em] uppercase font-body mb-[2.5vh]">
          05 — Output
        </p>
        <h2 className="text-[#1A1A1A] text-[3.8vw] font-extrabold font-display tracking-tight leading-tight">
          Every report covers seven areas.
        </h2>
      </div>

      <div className="flex flex-row gap-[8vw]">
        <div className="flex flex-col gap-[3.5vh] flex-1">
          <div className="flex flex-row items-center gap-[2vw]">
            <span className="text-[#1D4ED8] text-[1.4vw] font-semibold font-body w-[3vw] shrink-0">01</span>
            <div className="h-px flex-1 bg-[#E2E8F0]" />
            <span className="text-[#1A1A1A] text-[1.9vw] font-semibold font-display">Workflow Summary</span>
          </div>
          <div className="flex flex-row items-center gap-[2vw]">
            <span className="text-[#1D4ED8] text-[1.4vw] font-semibold font-body w-[3vw] shrink-0">02</span>
            <div className="h-px flex-1 bg-[#E2E8F0]" />
            <span className="text-[#1A1A1A] text-[1.9vw] font-semibold font-display">Workflow Stages</span>
          </div>
          <div className="flex flex-row items-center gap-[2vw]">
            <span className="text-[#1D4ED8] text-[1.4vw] font-semibold font-body w-[3vw] shrink-0">03</span>
            <div className="h-px flex-1 bg-[#E2E8F0]" />
            <span className="text-[#1A1A1A] text-[1.9vw] font-semibold font-display">Process Flow</span>
          </div>
          <div className="flex flex-row items-center gap-[2vw]">
            <span className="text-[#1D4ED8] text-[1.4vw] font-semibold font-body w-[3vw] shrink-0">04</span>
            <div className="h-px flex-1 bg-[#E2E8F0]" />
            <span className="text-[#1A1A1A] text-[1.9vw] font-semibold font-display">Gaps & Friction Points</span>
          </div>
        </div>

        <div className="flex flex-col gap-[3.5vh] flex-1">
          <div className="flex flex-row items-center gap-[2vw]">
            <span className="text-[#1D4ED8] text-[1.4vw] font-semibold font-body w-[3vw] shrink-0">05</span>
            <div className="h-px flex-1 bg-[#E2E8F0]" />
            <span className="text-[#1A1A1A] text-[1.9vw] font-semibold font-display">Recommended System Structure</span>
          </div>
          <div className="flex flex-row items-center gap-[2vw]">
            <span className="text-[#1D4ED8] text-[1.4vw] font-semibold font-body w-[3vw] shrink-0">06</span>
            <div className="h-px flex-1 bg-[#E2E8F0]" />
            <span className="text-[#1A1A1A] text-[1.9vw] font-semibold font-display">Measurement Suggestions</span>
          </div>
          <div className="flex flex-row items-center gap-[2vw]">
            <span className="text-[#1D4ED8] text-[1.4vw] font-semibold font-body w-[3vw] shrink-0">07</span>
            <div className="h-px flex-1 bg-[#E2E8F0]" />
            <span className="text-[#1A1A1A] text-[1.9vw] font-semibold font-display">First 3 Improvements</span>
          </div>
        </div>
      </div>

      <p className="text-[#64748B] text-[1.5vw] font-body">
        Structured output you can act on immediately or hand to a developer, consultant, or team lead.
      </p>
    </div>
  );
}
