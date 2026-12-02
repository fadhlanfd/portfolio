type Msg = { dir: "r" | "l"; method: string; note: string };

// A SIP call-flow ladder: how a hiring team "calls" Fadhlan.
const flow: Msg[] = [
  { dir: "r", method: "INVITE", note: "Backend engineer, Spring Boot" },
  { dir: "l", method: "100 Trying", note: "reading the job description" },
  { dir: "l", method: "180 Ringing", note: "checking the stack fits" },
  { dir: "l", method: "200 OK", note: "available, ready to talk" },
  { dir: "r", method: "ACK", note: "interview scheduled" },
];

export function SipLadder() {
  const step = 0.55;
  const start = 0.4;
  const doneAt = start + flow.length * step;

  return (
    <figure
      className="relative rounded-md bg-ink p-5 text-paper shadow-[0_24px_60px_-30px_rgb(19_36_58/0.8)] sm:p-7"
      aria-label="SIP call flow between a hiring team and Fadhlan, ending with the call connected"
    >
      <div className="flex items-start justify-between font-mono text-[0.8rem] text-[#b9c6d8]">
        <div>
          <div className="font-medium text-paper">your-team</div>
          <div>hiring@company</div>
        </div>
        <div className="text-right">
          <div className="font-medium text-paper">fadhlan</div>
          <div>Bandung, ID</div>
        </div>
      </div>

      <div className="relative mt-4">
        {/* the two endpoints' lifelines */}
        <div className="absolute inset-y-0 left-3 w-px bg-[#3a4e6a]" aria-hidden />
        <div className="absolute inset-y-0 right-3 w-px bg-[#3a4e6a]" aria-hidden />

        <ol className="relative space-y-4 px-3 py-2">
          {flow.map((m, i) => (
            <li
              key={m.method}
              className="sip-msg"
              style={{ ["--d" as string]: `${start + i * step}s` }}
            >
              <div
                className={`flex items-baseline gap-3 font-mono text-[0.82rem] ${
                  m.dir === "l" ? "justify-end text-right" : ""
                }`}
              >
                <span className={m.method === "200 OK" ? "font-medium text-lamp" : "font-medium text-paper"}>
                  {m.method}
                </span>
                <span className="truncate text-[#9fb0c6]">{m.note}</span>
              </div>
              <div
                className={`mt-1 flex items-center ${m.dir === "r" ? "sip-arrow-r" : "sip-arrow-l flex-row-reverse"}`}
                aria-hidden
              >
                <span className={`h-[2px] flex-1 ${m.method === "200 OK" ? "bg-lamp" : "bg-[#7d93b0]"}`} />
                <span
                  className={`h-0 w-0 border-y-[5px] border-y-transparent ${
                    m.dir === "r"
                      ? "border-l-[8px] " + (m.method === "200 OK" ? "border-l-lamp" : "border-l-[#7d93b0]")
                      : "border-r-[8px] " + (m.method === "200 OK" ? "border-r-lamp" : "border-r-[#7d93b0]")
                  }`}
                />
              </div>
            </li>
          ))}
        </ol>
      </div>

      <figcaption
        className="sip-msg mt-5 flex items-center justify-between gap-4 border-t border-[#2c4262] pt-4"
        style={{ ["--d" as string]: `${doneAt}s` }}
      >
        <span className="flex items-center gap-2.5 text-sm">
          <span className="lamp inline-block size-2.5 rounded-full bg-lamp" aria-hidden />
          Call connected
        </span>
        <a
          href="#demo"
          className="rounded-sm bg-lamp px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-[#ffc233]"
        >
          Try the live call
        </a>
      </figcaption>
    </figure>
  );
}
