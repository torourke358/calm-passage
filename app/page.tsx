"use client";

import { useEffect, useRef, useState } from "react";

type Step = { id: number; title: string; plain: string; next: string };

const STEPS: Step[] = [
  {
    id: 1,
    title: "File the petition (I-130)",
    plain: "Your family member asks the government to recognize your relationship. That's all this form is — proof you're related and that they can sponsor you.",
    next: "You get a receipt notice in 2–4 weeks. It has a number you can use to track everything. Nothing is wrong if it then goes quiet for a while — quiet is normal here.",
  },
  {
    id: 2,
    title: "Wait for approval",
    plain: "An officer reviews the petition. You don't need to do anything during this time, and no news does not mean bad news.",
    next: "Approval moves your case to the National Visa Center. They'll email you a welcome letter with a new case number.",
  },
  {
    id: 3,
    title: "Pay fees & submit documents (NVC)",
    plain: "Two fees, then you upload civil documents — birth certificate, police certificate, the sponsor's financial form. Scans are fine.",
    next: "NVC reviews within a few weeks. If a document needs fixing they tell you exactly which one; that's a to-do, not a rejection.",
  },
  {
    id: 4,
    title: "Interview at the consulate",
    plain: "A short conversation, mostly confirming what's already in your file. Most interviews end with 'your visa is approved.'",
    next: "Your passport comes back with the visa inside, usually within 1–2 weeks. Then you can book travel.",
  },
  {
    id: 5,
    title: "Arrive & receive your green card",
    plain: "You pay one final fee online and enter the U.S. The stamp in your passport IS your temporary green card from day one.",
    next: "The physical card arrives by mail in a few weeks. You're done — and you were never behind, not even once.",
  },
];

export default function Home() {
  const [doneIds, setDoneIds] = useState<number[]>([]);
  const [open, setOpen] = useState<number | null>(1);
  const [breathing, setBreathing] = useState(false);
  const [phase, setPhase] = useState("breathe in");
  const [loaded, setLoaded] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    try {
      const s = localStorage.getItem("cp.done");
      if (s) setDoneIds(JSON.parse(s) as number[]);
    } catch {
      /* fresh start is fine */
    }
    setLoaded(true);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem("cp.done", JSON.stringify(doneIds));
  }, [doneIds, loaded]);

  function toggleDone(id: number) {
    setDoneIds((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  }

  function toggleBreathing() {
    if (breathing) {
      if (timer.current) clearInterval(timer.current);
      setBreathing(false);
      return;
    }
    setBreathing(true);
    setPhase("breathe in");
    const phases = ["breathe in", "hold", "breathe out", "rest"];
    let i = 0;
    timer.current = setInterval(() => {
      i = (i + 1) % phases.length;
      setPhase(phases[i]);
    }, 4000);
  }

  const pct = Math.round((doneIds.length / STEPS.length) * 100);

  if (!loaded) return null;

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-8">
      <header className="mb-8 flex items-baseline justify-between">
        <div>
          <span className="font-mono text-sm font-bold tracking-[0.18em]">CALM PASSAGE</span>{" "}
          <span className="ml-2 text-xs text-mut">by Smart AI Automations</span>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-mut">
          family visa · sample path
        </span>
      </header>

      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-mut">
        the process, in <span className="text-violet-bright">plain language</span> — one step at a
        time
      </p>

      <div className="mt-4 rounded-lg border border-line bg-surface p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-sec">Your progress</span>
          <span className="font-mono text-xs text-sec">{pct}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-raised">
          <div className="h-full rounded-full bg-violet transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <main className="mt-5 flex-1">
        {STEPS.map((s) => {
          const isDone = doneIds.includes(s.id);
          const isOpen = open === s.id;
          return (
            <section key={s.id} className="mb-3 rounded-lg border border-line bg-surface">
              <button
                onClick={() => setOpen(isOpen ? null : s.id)}
                className="flex w-full items-center gap-3 p-4 text-left"
              >
                <span className={`font-mono text-sm ${isDone ? "text-good" : "text-mut"}`}>
                  {isDone ? "✓" : s.id}
                </span>
                <span className={`flex-1 ${isDone ? "text-sec line-through decoration-line" : "text-ink"}`}>
                  {s.title}
                </span>
                <span className="font-mono text-xs text-mut">{isOpen ? "−" : "+"}</span>
              </button>
              {isOpen && (
                <div className="rise-in border-t border-line/60 p-4 pt-3">
                  <p className="text-sm text-sec">{s.plain}</p>
                  <div className="mt-3 rounded-md bg-raised p-3">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-mut">
                      what happens next
                    </p>
                    <p className="mt-1 text-sm text-sec">{s.next}</p>
                  </div>
                  <button
                    onClick={() => toggleDone(s.id)}
                    className="mt-3 rounded-md border border-line px-4 py-2 text-sm font-semibold text-sec hover:border-violet/60 hover:text-ink"
                  >
                    {isDone ? "Un-mark this step" : "Mark this step complete"}
                  </button>
                </div>
              )}
            </section>
          );
        })}

        <section className="mt-6 rounded-lg border border-line bg-surface p-5 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-mut">
            when the waiting gets loud
          </p>
          <button
            onClick={toggleBreathing}
            className={`mx-auto mt-4 flex h-28 w-28 items-center justify-center rounded-full border-2 transition-all duration-[3000ms] ${
              breathing
                ? phase === "breathe in"
                  ? "scale-110 border-violet-bright"
                  : phase === "breathe out"
                    ? "scale-90 border-violet/50"
                    : "border-violet"
                : "border-line hover:border-violet/60"
            }`}
          >
            <span className="font-mono text-xs text-sec">{breathing ? phase : "start 4-4-4-4"}</span>
          </button>
          <p className="mt-3 text-xs text-mut">Box breathing — four seconds each side.</p>
        </section>
      </main>

      <footer className="mt-8 border-t border-line pt-4 text-xs text-mut">
        Prototype — sample path with demo content, not legal advice, and nothing is saved to a
        server. Inspired by{" "}
        <a
          className="underline hover:text-sec"
          href="https://www.reddit.com/r/SomebodyMakeThis/comments/1uwme5j/immigration_anxiety/"
        >
          this r/SomebodyMakeThis post
        </a>
        .
      </footer>
    </div>
  );
}
