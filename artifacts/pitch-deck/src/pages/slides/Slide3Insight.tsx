export default function Slide3Insight() {
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-[#111827] flex flex-col justify-center items-center px-[12vw]">
      <div className="absolute top-0 left-0 right-0 h-[0.4vh] bg-[#1D4ED8]" />

      <div className="w-[6vw] h-[0.3vh] bg-[#1D4ED8] mb-[4vh]" />

      <h2 className="text-white text-[4.8vw] font-extrabold font-display tracking-tight leading-[1.1] text-center mb-[4vh]">
        The problem isn't missing tools.
      </h2>

      <p className="text-[#CBD5E1] text-[2vw] font-body leading-relaxed text-center mb-[3.5vh] max-w-[65vw]">
        It's that most processes were never structured in the first place.
      </p>

      <p className="text-[#64748B] text-[1.6vw] font-body text-center max-w-[55vw] leading-relaxed">
        Adding software to an undefined process gives you a faster mess.
      </p>

      <div className="absolute bottom-[5vh] right-[6vw]">
        <p className="text-[#374151] text-[1.2vw] font-body tracking-widest uppercase">
          03 — Insight
        </p>
      </div>
    </div>
  );
}
