/** Decorative phone showing an abstract booking-and-payout screen. Purely illustrative. */
export default function PhoneMock() {
  const slots = [
    { time: "09:30", w: "w-24", tone: "bg-glow-cyan/70" },
    { time: "11:00", w: "w-32", tone: "bg-glow-blue/70" },
    { time: "14:15", w: "w-20", tone: "bg-glow-violet/70" },
  ];

  return (
    <div className="relative mx-auto w-[270px] animate-float sm:w-[290px]" aria-hidden>
      {/* glow */}
      <div className="absolute -inset-10 -z-10 rounded-full bg-gradient-to-tr from-glow-cyan/25 via-glow-blue/15 to-glow-violet/25 blur-3xl" />

      <div className="rounded-[2.6rem] border border-white/15 bg-ink-700 p-2.5 shadow-2xl shadow-black/60">
        <div className="relative overflow-hidden rounded-[2.1rem] border border-line bg-ink">
          {/* notch */}
          <div className="absolute left-1/2 top-2.5 h-5 w-24 -translate-x-1/2 rounded-full bg-black" />

          <div className="px-5 pb-5 pt-12">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Today</p>
                <p className="font-display text-lg font-semibold text-white">3 bookings</p>
              </div>
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-glow-cyan to-glow-violet" />
            </div>

            {/* balance card */}
            <div className="mt-5 rounded-2xl border border-line bg-gradient-to-br from-white/[0.07] to-transparent p-4">
              <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Available</p>
              <p className="mt-1 font-display text-2xl font-semibold text-white">
                1,240<span className="text-slate-500">.00</span>
              </p>
              <div className="mt-3 flex items-center gap-2">
                <span className="rounded-full bg-glow-cyan/15 px-2.5 py-1 font-mono text-[10px] text-glow-cyan">Payout ready</span>
                <span className="rounded-full bg-white/5 px-2.5 py-1 font-mono text-[10px] text-slate-400">2 on hold</span>
              </div>
            </div>

            {/* schedule */}
            <ul className="mt-5 space-y-2.5">
              {slots.map((s) => (
                <li key={s.time} className="flex items-center gap-3 rounded-xl border border-line bg-white/[0.02] px-3 py-2.5">
                  <span className="font-mono text-[11px] text-slate-400">{s.time}</span>
                  <span className={`h-6 w-1 flex-none rounded-full ${s.tone}`} />
                  <span className="flex-1 space-y-1.5">
                    <span className={`block h-2 rounded-full bg-white/25 ${s.w}`} />
                    <span className="block h-1.5 w-14 rounded-full bg-white/10" />
                  </span>
                  <span className="h-2 w-2 flex-none rounded-full bg-glow-cyan" />
                </li>
              ))}
            </ul>

            {/* tab bar */}
            <div className="mt-5 flex items-center justify-between rounded-2xl border border-line bg-white/[0.03] px-6 py-3">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={`h-2 rounded-full ${i === 0 ? "w-6 bg-glow-cyan" : "w-2 bg-white/20"}`} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* floating status tags */}
      <div className="absolute -left-14 top-24 hidden rounded-xl border border-line bg-ink-800/90 px-3 py-2 font-mono text-[10px] text-slate-300 backdrop-blur lg:block">
        <span className="text-glow-cyan">●</span> OTA update live
      </div>
      <div className="absolute -right-12 bottom-28 hidden rounded-xl border border-line bg-ink-800/90 px-3 py-2 font-mono text-[10px] text-slate-300 backdrop-blur lg:block">
        <span className="text-glow-violet">●</span> CI: all gates green
      </div>
    </div>
  );
}
