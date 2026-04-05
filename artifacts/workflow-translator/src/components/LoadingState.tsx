export default function LoadingState() {
  const sections = [
    "Analyzing process structure",
    "Identifying workflow stages",
    "Mapping process flow",
    "Detecting gaps and friction points",
    "Designing system structure",
    "Generating improvement roadmap",
  ];

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-card border border-card-border rounded-xl p-8 shadow-sm text-center">
        <div className="flex justify-center mb-5">
          <div className="relative w-14 h-14">
            <div className="absolute inset-0 rounded-full border-2 border-primary/20" />
            <div className="absolute inset-0 rounded-full border-2 border-t-primary animate-spin" />
            <div className="absolute inset-2 rounded-full bg-primary/10 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v11m0 0H5m4 0h10m0-11v11m0 0H5" />
              </svg>
            </div>
          </div>
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-1.5">Translating your workflow</h3>
        <p className="text-sm text-muted-foreground mb-6">Our analyst is structuring your process description into a clear system design.</p>
        <div className="space-y-2.5 text-left">
          {sections.map((section, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-muted/50 animate-pulse"
              style={{ animationDelay: `${i * 0.15}s`, animationDuration: "1.5s" }}
            >
              <div className="w-4 h-4 rounded-full bg-primary/20 shrink-0" />
              <span className="text-sm text-muted-foreground">{section}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
