export default function Slide4Solution() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-[#F5F4F1] flex flex-col justify-between px-[8vw] py-[8vh]">
      <div className="absolute left-0 top-0 bottom-0 w-[0.4vw] bg-[#1D4ED8]" />

      <div>
        <p className="text-[#1D4ED8] text-[1.2vw] font-semibold tracking-[0.25em] uppercase font-body mb-[2.5vh]">
          04 — Solution
        </p>
        <h2 className="text-[#1A1A1A] text-[4.5vw] font-extrabold font-display tracking-tight leading-tight">
          Workflow Translator
        </h2>
      </div>

      <div className="flex flex-row gap-[8vw]">
        <div className="flex flex-col flex-1">
          <p className="text-[#1D4ED8] text-[1.2vw] font-semibold font-body uppercase tracking-widest mb-[2.5vh]">
            What you give it
          </p>
          <div className="w-full h-px bg-[#D1D5DB] mb-[3vh]" />
          <p className="text-[#1A1A1A] text-[2vw] font-body leading-relaxed mb-[2vh]">
            A plain-language description of your process — however rough, informal, or incomplete.
          </p>
          <p className="text-[#64748B] text-[1.6vw] font-body leading-relaxed">
            Paste it in. A few sentences or a few paragraphs. No special format required.
          </p>
        </div>

        <div className="flex flex-col flex-1">
          <p className="text-[#1D4ED8] text-[1.2vw] font-semibold font-body uppercase tracking-widest mb-[2.5vh]">
            What you get back
          </p>
          <div className="w-full h-px bg-[#D1D5DB] mb-[3vh]" />
          <p className="text-[#1A1A1A] text-[2vw] font-body leading-relaxed mb-[2vh]">
            A clear, structured system: workflow, gaps, and next-step improvements
          </p>
          <p className="text-[#64748B] text-[1.6vw] font-body leading-relaxed">
            Seven sections of analyst-quality output. Ready to act on or share with your team.
          </p>
        </div>
      </div>

      <p className="text-[#64748B] text-[1.6vw] font-body italic">
        No consultants. No workshops. No templates to fill out.
      </p>
    </div>
  );
}
