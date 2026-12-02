"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DIALPLAN, KEYMAP, MENU_LABEL, type Disposition, type MenuId } from "@/lib/ivr";
import { PROMPT_TEXT, VOICE, promptSrc, type PromptKey } from "@/data/voice";

type Phase = "idle" | "calling" | "connected" | "ended";
type Trace = { t: number; dir: "r" | "l"; method: string; note: string; raw?: string };

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
const SUB: Record<string, string> = { "2": "ABC", "3": "DEF", "4": "GHI", "5": "JKL", "6": "MNO", "7": "PQRS", "8": "TUV", "9": "WXYZ" };

// ITU-T Q.23 DTMF frequency pairs
const DTMF: Record<string, [number, number]> = {
  "1": [697, 1209], "2": [697, 1336], "3": [697, 1477],
  "4": [770, 1209], "5": [770, 1336], "6": [770, 1477],
  "7": [852, 1209], "8": [852, 1336], "9": [852, 1477],
  "*": [941, 1209], "0": [941, 1336], "#": [941, 1477],
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function sipInvite(callId: string) {
  return `INVITE sip:fadhlan@portfolio SIP/2.0
Via: SIP/2.0/WSS browser.invalid;branch=z9hG4bK${callId.slice(0, 8)}
From: "Visitor" <sip:visitor@browser.invalid>;tag=${callId.slice(9, 15)}
To: <sip:fadhlan@portfolio>
Call-ID: ${callId}
CSeq: 1 INVITE
Contact: <sip:visitor@browser.invalid;transport=ws>
Content-Type: application/sdp

v=0
o=- 0 0 IN IP4 0.0.0.0
s=-
m=audio 9 UDP/TLS/RTP/SAVPF 111 101
a=rtpmap:111 opus/48000/2
a=rtpmap:101 telephone-event/8000`;
}

function sip200(callId: string) {
  return `SIP/2.0 200 OK
To: <sip:fadhlan@portfolio>;tag=pbx-${callId.slice(0, 6)}
Call-ID: ${callId}
CSeq: 1 INVITE
Content-Type: application/sdp

m=audio 10000 UDP/TLS/RTP/SAVPF 111 101
a=rtpmap:111 opus/48000/2
a=rtpmap:101 telephone-event/8000`;
}

export function Softphone() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [menu, setMenu] = useState<MenuId | null>(null);
  const [trace, setTrace] = useState<Trace[]>([]);
  const [subtitle, setSubtitle] = useState("Press Call to dial Fadhlan's IVR.");
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [tab, setTab] = useState<"trace" | "dialplan">("trace");
  const [vmState, setVmState] = useState<"hidden" | "open" | "sending" | "error">("hidden");
  const [vmError, setVmError] = useState("");

  const ctx = useRef<AudioContext | null>(null);
  const run = useRef(0); // increments per call; stale async steps bail out
  const t0 = useRef(0);
  const path = useRef<MenuId[]>([]);
  const connected = useRef(false);
  const logged = useRef(false);
  const mutedRef = useRef(false);
  const menuRef = useRef<MenuId | null>(null);
  const callId = useRef("");
  const traceBox = useRef<HTMLDivElement | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const finishSpeech = useRef<(() => void) | null>(null);

  const stopVoice = useCallback(() => {
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    const a = audio.current;
    if (a) {
      // detach handlers first: clearing src fires "error", which would start text-to-speech
      a.onended = null;
      a.onerror = null;
      a.pause();
      a.removeAttribute("src");
      a.load();
    }
    finishSpeech.current?.();
    finishSpeech.current = null;
  }, []);

  useEffect(() => {
    mutedRef.current = muted;
    if (muted) stopVoice();
  }, [muted, stopVoice]);

  useEffect(() => {
    if (phase !== "connected" && phase !== "calling") return;
    const id = setInterval(() => setSeconds(Math.floor((Date.now() - t0.current) / 1000)), 500);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    const el = traceBox.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [trace]);

  useEffect(() => () => {
    run.current++;
    stopVoice();
  }, [stopVoice]);

  const push = (dir: Trace["dir"], method: string, note: string, raw?: string) =>
    setTrace((tr) => [...tr, { t: Date.now() - t0.current, dir, method, note, raw }]);

  const tone = useCallback((freqs: number[], ms: number, gain = 0.08) => {
    const ac = ctx.current;
    if (!ac || mutedRef.current) return;
    const g = ac.createGain();
    g.gain.value = gain;
    g.connect(ac.destination);
    const end = ac.currentTime + ms / 1000;
    for (const f of freqs) {
      const o = ac.createOscillator();
      o.frequency.value = f;
      o.connect(g);
      o.start();
      o.stop(end);
    }
    g.gain.setValueAtTime(gain, end - 0.02);
    g.gain.linearRampToValueAtTime(0, end);
  }, []);

  // Plays a recorded prompt (or text-to-speech) and resolves when it finishes.
  const speak = useCallback(
    (key: PromptKey) =>
      new Promise<void>((resolve) => {
        stopVoice();
        const text = PROMPT_TEXT[key];
        setSubtitle(text);
        if (mutedRef.current) return resolve();
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          resolve();
        };
        finishSpeech.current = finish;
        const tts = () => {
          // stopped (hang-up, mute or a newer prompt) before the fallback kicked in
          if (done || mutedRef.current) return finish();
          if (typeof speechSynthesis === "undefined") return finish();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = "en-US";
          u.rate = 1.02;
          u.onend = finish;
          u.onerror = finish;
          speechSynthesis.speak(u);
          // some browsers never fire onend; don't block the call flow
          setTimeout(finish, 1500 + text.length * 75);
        };
        const src = promptSrc(key);
        if (!src) return tts();
        audio.current ??= new Audio();
        const a = audio.current;
        a.onended = finish;
        a.onerror = tts;
        a.src = src;
        a.play().catch(tts);
      }),
    [stopVoice],
  );

  const logCdr = useCallback(async (disposition: Disposition, voicemail?: { name: string; email: string; message: string }) => {
    const res = await fetch("/api/calls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ durationMs: Date.now() - t0.current, path: path.current, disposition, voicemail }),
    });
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) throw new Error(body.error ?? "The call record couldn't be saved.");
    logged.current = true;
    window.dispatchEvent(new Event("cdr:logged"));
  }, []);

  const enter = useCallback(
    async (m: MenuId, my: number) => {
      menuRef.current = m;
      setMenu(m);
      path.current = [...path.current, m];
      const spoken = speak(m);
      if (m === "voicemail") {
        // wait for the prompt, then the tone
        await spoken;
        await wait(250);
        if (run.current !== my) return;
        tone([1000], 450, 0.06);
        setVmState("open");
      }
    },
    [speak, tone],
  );

  const call = useCallback(async () => {
    ctx.current ??= new AudioContext();
    void ctx.current.resume();
    const my = ++run.current;
    callId.current = crypto.randomUUID();
    t0.current = Date.now();
    path.current = [];
    connected.current = false;
    logged.current = false;
    menuRef.current = null;
    setMenu(null);
    setVmState("hidden");
    setSeconds(0);
    setTrace([]);
    setPhase("calling");
    setSubtitle("Calling fadhlan@portfolio…");

    push("r", "INVITE", "sip:fadhlan@portfolio", sipInvite(callId.current));
    await wait(180);
    if (run.current !== my) return;
    push("l", "100 Trying", "PBX received the call");
    await wait(450);
    if (run.current !== my) return;
    push("l", "180 Ringing", "ringback tone");
    setSubtitle("Ringing…");
    for (let i = 0; i < 2; i++) {
      tone([440, 480], 1400, 0.05);
      await wait(2000);
      if (run.current !== my) return;
    }
    push("l", "200 OK", "answered, codec opus", sip200(callId.current));
    await wait(120);
    if (run.current !== my) return;
    push("r", "ACK", "media flowing (RTP)");
    connected.current = true;
    setPhase("connected");
    void enter("main", my);
  }, [enter, tone]);

  const hangup = useCallback(
    async (by: "you" | "pbx" = "you") => {
      const my = ++run.current;
      stopVoice();
      const wasConnected = connected.current;
      if (wasConnected) {
        push(by === "you" ? "r" : "l", "BYE", by === "you" ? "you hung up" : "PBX ended the call");
        push(by === "you" ? "l" : "r", "200 OK", "call released");
      } else {
        push("r", "CANCEL", "hung up before answer");
        push("l", "487 Request Terminated", "call cancelled");
      }
      setPhase("ended");
      setVmState("hidden");
      setSubtitle(wasConnected ? "Call ended. It's now on the dashboard below." : "Call cancelled.");
      if (!logged.current && my === run.current) {
        try {
          await logCdr(wasConnected ? "completed" : "abandoned");
        } catch {
          /* dashboard just won't show this one */
        }
      }
    },
    [logCdr, stopVoice],
  );

  const press = useCallback(
    (key: string) => {
      const pair = DTMF[key];
      if (ctx.current && pair) tone(pair, 160, 0.06);
      if (phase !== "connected" || !menuRef.current || menuRef.current === "voicemail") return;
      push("r", `DTMF ${key}`, "RFC 4733 telephone-event");
      const next = KEYMAP[menuRef.current][key];
      if (next) void enter(next, run.current);
      else {
        const current = menuRef.current;
        const my = run.current;
        void speak("invalid").then(() => {
          if (run.current === my && menuRef.current === current) void speak(current);
        });
      }
    },
    [enter, phase, speak, tone],
  );

  useEffect(() => {
    if (phase !== "connected" || vmState === "open") return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable]")) return;
      if (DTMF[e.key]) press(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, press, vmState]);

  async function submitVoicemail(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const vm = { name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""), message: String(f.get("message") ?? "") };
    setVmState("sending");
    try {
      await logCdr("voicemail", vm);
      push("r", "RTP", "voicemail recorded");
      const my = run.current;
      await speak("goodbye");
      if (run.current === my) void hangup("pbx");
    } catch (err) {
      setVmError(err instanceof Error ? err.message : "The message couldn't be saved.");
      setVmState("error");
    }
  }

  const live = phase === "calling" || phase === "connected";
  const status =
    phase === "idle" ? "Ready" : phase === "calling" ? "Calling" : phase === "connected" ? "Connected" : "Call ended";
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const field =
    "mt-1 block w-full rounded-sm border border-rule bg-white px-2.5 py-2 text-sm text-ink focus:border-ink focus:outline-none";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      {/* Phone */}
      <div className="rounded-md border border-rule bg-paper p-5 shadow-[0_20px_50px_-35px_rgb(19_36_58/0.6)]">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 font-medium">
            <span
              className={`inline-block size-2.5 rounded-full ${
                phase === "connected" ? "bg-lamp shadow-[0_0_8px_1px_rgb(242_169_0/0.6)]" : phase === "calling" ? "animate-pulse bg-lamp" : "bg-rule"
              }`}
              aria-hidden
            />
            {status}
          </span>
          <span className="tabular-nums text-muted">{live || phase === "ended" ? clock : "fadhlan@portfolio"}</span>
        </div>

        <div className="mt-4 min-h-[7.5rem] rounded-sm bg-ink p-4 text-paper">
          <p className="text-xs text-[#9fb0c6]">{menu ? MENU_LABEL[menu] : "IVR"}</p>
          <p aria-live="polite" className="mt-1.5 text-[0.95rem] leading-snug">
            {subtitle}
          </p>
        </div>

        {vmState === "open" || vmState === "sending" || vmState === "error" ? (
          <form onSubmit={submitVoicemail} className="mt-4 space-y-3">
            <label className="block text-sm font-medium">
              Name
              <input name="name" required maxLength={100} autoComplete="name" className={field} />
            </label>
            <label className="block text-sm font-medium">
              Email
              <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
            </label>
            <label className="block text-sm font-medium">
              Message
              <textarea name="message" required minLength={5} maxLength={2000} rows={3} className={field} />
            </label>
            {vmState === "error" && (
              <p role="alert" className="text-sm text-[#a3261b]">
                {vmError}
              </p>
            )}
            <button
              type="submit"
              disabled={vmState === "sending"}
              className="w-full rounded-sm bg-ink py-2.5 text-sm font-semibold text-paper hover:bg-ink-2 disabled:opacity-60"
            >
              {vmState === "sending" ? "Saving…" : "Leave message"}
            </button>
          </form>
        ) : (
          <div className="mt-4 grid grid-cols-3 gap-2" role="group" aria-label="Keypad">
            {KEYS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => press(k)}
                disabled={phase !== "connected"}
                className="flex h-12 flex-col items-center justify-center rounded-sm border border-rule bg-white leading-none transition-colors hover:border-ink active:bg-panel disabled:cursor-not-allowed disabled:opacity-45"
                aria-label={`Key ${k}`}
              >
                <span className="text-lg font-medium">{k}</span>
                <span className="mt-0.5 h-2.5 text-[0.6rem] text-muted">{SUB[k] ?? ""}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 flex gap-2">
          {live ? (
            <button
              type="button"
              onClick={() => void hangup("you")}
              className="flex-1 rounded-sm bg-[#b4321f] py-3 font-semibold text-white transition-colors hover:bg-[#962817]"
            >
              Hang up
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void call()}
              className="flex-1 rounded-sm bg-lamp py-3 font-semibold text-ink transition-colors hover:bg-[#ffc233]"
            >
              {phase === "ended" ? "Call again" : "Call"}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-pressed={muted}
            className="rounded-sm border border-rule px-3 text-sm font-medium transition-colors hover:border-ink"
          >
            {muted ? "Sound off" : "Sound on"}
          </button>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          {!VOICE.recorded
            ? "Voice prompts use your browser's text-to-speech."
            : VOICE.kind === "ai-clone"
              ? `Voice prompts use an AI clone of ${VOICE.speaker}'s voice.`
              : `Voice prompts recorded by ${VOICE.speaker}.`} You can also type
          0–9 on your keyboard.
        </p>
      </div>

      {/* Console */}
      <div className="flex min-h-[28rem] flex-col overflow-hidden rounded-md bg-ink text-paper">
        <div role="tablist" aria-label="Call details" className="flex border-b border-[#2c4262] text-sm">
          {(
            [
              ["trace", "SIP trace"],
              ["dialplan", "Asterisk dialplan"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={tab === id}
              aria-controls={`panel-${id}`}
              id={`tab-${id}`}
              onClick={() => setTab(id)}
              className={`px-4 py-3 font-medium transition-colors ${
                tab === id ? "border-b-2 border-lamp text-paper" : "border-b-2 border-transparent text-[#9fb0c6] hover:text-paper"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "trace" ? (
          <div ref={traceBox} id="panel-trace" role="tabpanel" aria-labelledby="tab-trace" className="relative max-h-[30rem] flex-1 overflow-y-auto p-5">
            <div className="flex justify-between font-mono text-xs text-[#9fb0c6]">
              <span>you (browser)</span>
              <span>fadhlan (PBX)</span>
            </div>
            {trace.length === 0 ? (
              <p className="mt-10 text-center text-sm text-[#9fb0c6]">The SIP messages for your call will appear here.</p>
            ) : (
              <ol className="mt-3 space-y-3">
                {trace.map((m, i) => {
                  const ok = m.method.startsWith("200");
                  const color = ok ? "bg-lamp" : "bg-[#7d93b0]";
                  return (
                    <li key={i} className="font-mono text-[0.8rem]">
                      <div className={`flex items-baseline gap-2 ${m.dir === "l" ? "justify-end text-right" : ""}`}>
                        <span className="text-[0.7rem] tabular-nums text-[#6d819c]">+{(m.t / 1000).toFixed(2)}s</span>
                        <span className={ok ? "font-medium text-lamp" : "font-medium text-paper"}>{m.method}</span>
                        <span className="truncate text-[#9fb0c6]">{m.note}</span>
                      </div>
                      <div className={`mt-1 flex items-center ${m.dir === "l" ? "flex-row-reverse" : ""}`} aria-hidden>
                        <span className={`h-[2px] flex-1 ${color}`} />
                        <span
                          className={`h-0 w-0 border-y-[5px] border-y-transparent ${
                            m.dir === "r"
                              ? `border-l-[8px] ${ok ? "border-l-lamp" : "border-l-[#7d93b0]"}`
                              : `border-r-[8px] ${ok ? "border-r-lamp" : "border-r-[#7d93b0]"}`
                          }`}
                        />
                      </div>
                      {m.raw && (
                        <details className="mt-1.5">
                          <summary className="cursor-pointer text-[0.72rem] text-[#9fb0c6] hover:text-paper">Show message</summary>
                          <pre className="mt-1.5 overflow-x-auto rounded-sm bg-[#0e1b2d] p-3 text-[0.72rem] leading-relaxed text-[#c9d5e4]">{m.raw}</pre>
                        </details>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        ) : (
          <div id="panel-dialplan" role="tabpanel" aria-labelledby="tab-dialplan" className="max-h-[30rem] flex-1 space-y-2 overflow-y-auto p-5">
            <p className="text-sm text-[#9fb0c6]">
              The same IVR as an Asterisk <code className="font-mono">extensions.conf</code>. The context your call is in is highlighted.
            </p>
            {DIALPLAN.map((b) => {
              const active = (b.id === "entry" && phase === "calling") || (menu !== null && b.id === menu && phase === "connected");
              return (
                <pre
                  key={b.id}
                  className={`overflow-x-auto rounded-sm border-l-2 p-3 font-mono text-[0.75rem] leading-relaxed transition-colors ${
                    active ? "border-lamp bg-[#1f3656] text-paper" : "border-transparent bg-[#0e1b2d] text-[#9fb0c6]"
                  }`}
                >
                  {b.text}
                </pre>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
