export default function Slide6WhyItMatters() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-[#F5F4F1] flex flex-col justify-between px-[8vw] py-[8vh]">
      <div className="absolute left-0 top-0 bottom-0 w-[0.4vw] bg-[#1D4ED8]" />

      <div>
        <p className="text-[#1D4ED8] text-[1.2vw] font-semibold tracking-[0.25em] uppercase font-body mb-[2.5vh]">
          06 — Why It Matters
        </p>
        <h2 className="text-[#1A1A1A] text-[5.5vw] font-extrabold font-display tracking-tight leading-tight">
          Structure is leverage.
        </h2>
      </div>

      <div className="flex flex-col gap-[5vh]">
        <div className="flex flex-row gap-[2.5vw] items-start">
          <div className="w-[0.35vw] self-stretch bg-[#1D4ED8] shrink-0" />
          <p className="text-[#1A1A1A] text-[2vw] font-body leading-relaxed">
            A documented process can be improved. An undocumented one can only be repeated.
          </p>
        </div>

        <div className="flex flex-row gap-[2.5vw] items-start">
          <div className="w-[0.35vw] self-stretch bg-[#1D4ED8] shrink-0" />
          <p className="text-[#1A1A1A] text-[2vw] font-body leading-relaxed">
            Most small businesses skip this step — not because it's unimportant, but because it's hard to do.
          </p>
        </div>

        <div className="flex flex-row gap-[2.5vw] items-start">
          <div className="w-[0.35vw] self-stretch bg-[#1D4ED8] shrink-0" />
          <p className="text-[#1A1A1A] text-[2vw] font-body leading-relaxed">
            Workflow Translator makes it fast enough to actually happen.
          </p>
        </div>
      </div>

      <p className="text-[#64748B] text-[1.4vw] font-body">
        Built using Replit
      </p>
    </div>
  );
}
