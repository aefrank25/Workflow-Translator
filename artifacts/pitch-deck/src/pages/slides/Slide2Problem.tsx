export default function Slide2Problem() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-[#F5F4F1] flex flex-col justify-between px-[8vw] py-[8vh]">
      <div className="absolute left-0 top-0 bottom-0 w-[0.4vw] bg-[#1D4ED8]" />

      <div>
        <p className="text-[#1D4ED8] text-[1.2vw] font-semibold tracking-[0.25em] uppercase font-body mb-[2.5vh]">
          02 — Problem
        </p>
        <h2 className="text-[#1A1A1A] text-[3.8vw] font-extrabold font-display tracking-tight leading-[1.1] max-w-[72vw]">
          Most business processes live in the wrong places.
        </h2>
      </div>

      <div className="flex flex-row gap-[5vw]">
        <div className="flex flex-col flex-1">
          <p className="text-[#1D4ED8] text-[1.3vw] font-semibold font-body uppercase tracking-widest mb-[2vh]">
            Text threads
          </p>
          <div className="w-full h-px bg-[#D1D5DB] mb-[2.5vh]" />
          <p className="text-[#1A1A1A] text-[1.8vw] font-body leading-relaxed mb-[1.5vh]">
            Decisions made in group chats, never documented.
          </p>
          <p className="text-[#64748B] text-[1.5vw] font-body leading-relaxed">
            If the chat gets deleted, the decision goes with it.
          </p>
        </div>

        <div className="flex flex-col flex-1">
          <p className="text-[#1D4ED8] text-[1.3vw] font-semibold font-body uppercase tracking-widest mb-[2vh]">
            Spreadsheets
          </p>
          <div className="w-full h-px bg-[#D1D5DB] mb-[2.5vh]" />
          <p className="text-[#1A1A1A] text-[1.8vw] font-body leading-relaxed mb-[1.5vh]">
            Tracking built for one week, used for three years.
          </p>
          <p className="text-[#64748B] text-[1.5vw] font-body leading-relaxed">
            Nobody knows who owns it or what the columns mean anymore.
          </p>
        </div>

        <div className="flex flex-col flex-1">
          <p className="text-[#1D4ED8] text-[1.3vw] font-semibold font-body uppercase tracking-widest mb-[2vh]">
            Verbal handoffs
          </p>
          <div className="w-full h-px bg-[#D1D5DB] mb-[2.5vh]" />
          <p className="text-[#1A1A1A] text-[1.8vw] font-body leading-relaxed mb-[1.5vh]">
            "Just ask Sarah" is not a process.
          </p>
          <p className="text-[#64748B] text-[1.5vw] font-body leading-relaxed">
            It's a single point of failure with a person's name on it.
          </p>
        </div>
      </div>

      <p className="text-[#64748B] text-[1.5vw] font-body">
        The result: nobody agrees on what the process actually is.
      </p>
    </div>
  );
}
