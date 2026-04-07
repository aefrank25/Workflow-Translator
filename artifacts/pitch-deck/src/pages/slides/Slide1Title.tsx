const base = import.meta.env.BASE_URL;

export default function Slide1Title() {
  return (
    <div className="w-screen h-screen overflow-hidden relative flex flex-row">
      <div className="w-[54%] h-full bg-[#111827] flex flex-col justify-center px-[8vw]">
        <p className="text-[#1D4ED8] text-[1.2vw] font-semibold tracking-[0.25em] uppercase font-body mb-[3vh]">
          Process Analysis Tool
        </p>
        <h1 className="text-white text-[5.2vw] font-extrabold tracking-tight leading-[1.05] font-display mb-[3.5vh]">
          Workflow Translator
        </h1>
        <p className="text-[#94A3B8] text-[1.8vw] font-body leading-relaxed max-w-[36vw]">
          Turn messy business processes into clear, structured systems you can actually use.
        </p>
        <div className="mt-[5vh] w-[5vw] h-[0.3vh] bg-[#1D4ED8]" />
      </div>
      <div className="w-[46%] h-full relative overflow-hidden">
        <img
          src={`${base}hero.png`}
          crossOrigin="anonymous"
          alt="Organized desk with documents and notebooks"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#111827]/10" />
      </div>
    </div>
  );
}
