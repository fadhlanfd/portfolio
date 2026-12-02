// Voice prompts for the IVR demo.
//
// To use your own voice: record each line below, save it as
// public/audio/ivr/<key>.mp3, then set `recorded: true`.
// Lines without a recording fall back to the browser's text-to-speech.
import { PROMPTS, type MenuId } from "@/lib/ivr";

export type PromptKey = MenuId | "invalid" | "goodbye";

export const VOICE = {
  recorded: false,
  speaker: "Fadhlan",
  // "recorded" = read by Fadhlan; "ai-clone" = generated from an AI clone of his voice (ElevenLabs)
  kind: "ai-clone" as "recorded" | "ai-clone",
  // keys that have a recording in public/audio/ivr/
  files: ["main", "backend", "fullstack", "voicemail", "invalid", "goodbye"] as PromptKey[],
};

export const PROMPT_TEXT: Record<PromptKey, string> = {
  ...PROMPTS,
  invalid: "Sorry, that option isn't available.",
  goodbye: "Thanks, your message is saved. Goodbye.",
};

export const promptSrc = (key: PromptKey) =>
  VOICE.recorded && VOICE.files.includes(key) ? `/audio/ivr/${key}.mp3` : null;
