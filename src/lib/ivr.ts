// IVR definition shared by the browser softphone and the API.
// It mirrors telephony/asterisk/extensions.conf.

export type MenuId = "main" | "backend" | "fullstack" | "voicemail";

export const MENU_LABEL: Record<MenuId, string> = {
  main: "Main menu",
  backend: "Backend & telephony",
  fullstack: "Fullstack & web",
  voicemail: "Voicemail",
};

export const PROMPTS: Record<MenuId, string> = {
  main:
    "Hi, you've reached Fadhlan Fadhlillah. For backend and telephony experience, press 1. For fullstack and web projects, press 2. To leave a message, press 3. To hear this again, press 0.",
  backend:
    "I build backend systems with Java Spring Boot. At Infomedia I worked on the POLRI 110 emergency call center: call routing APIs on Asterisk, Grafana monitoring, and keeping the servers up. Before that, telco microservices for XL Axiata on GraalVM. Press 9 for the main menu, or 3 to leave a message.",
  fullstack:
    "On the web side I use React, Next.js and Angular with Node and Java backends. This demo is one example: the softphone runs in your browser, and every call is saved as a call record in Postgres and shown on the live dashboard below. Press 9 for the main menu, or 3 to leave a message.",
  voicemail: "Please leave your name, email and message after the tone.",
};

export const KEYMAP: Record<MenuId, Partial<Record<string, MenuId>>> = {
  main: { "1": "backend", "2": "fullstack", "3": "voicemail", "0": "main" },
  backend: { "9": "main", "3": "voicemail", "0": "backend" },
  fullstack: { "9": "main", "3": "voicemail", "0": "fullstack" },
  voicemail: {},
};

// Dialplan blocks, one per menu, so the UI can highlight the active context.
export const DIALPLAN: { id: MenuId | "entry"; text: string }[] = [
  {
    id: "entry",
    text: `[from-portfolio]
exten => fadhlan,1,Answer()
 same => n,Set(CDR(userfield)=web-demo)
 same => n,Goto(ivr-main,s,1)`,
  },
  {
    id: "main",
    text: `[ivr-main]
exten => s,1,Background(custom/welcome)
 same => n,WaitExten(10)
exten => 1,1,Goto(ivr-backend,s,1)
exten => 2,1,Goto(ivr-fullstack,s,1)
exten => 3,1,Goto(ivr-voicemail,s,1)
exten => 0,1,Goto(ivr-main,s,1)
exten => t,1,Hangup()`,
  },
  {
    id: "backend",
    text: `[ivr-backend]
exten => s,1,Background(custom/backend)
 same => n,WaitExten(10)
exten => 9,1,Goto(ivr-main,s,1)
exten => 3,1,Goto(ivr-voicemail,s,1)`,
  },
  {
    id: "fullstack",
    text: `[ivr-fullstack]
exten => s,1,Background(custom/fullstack)
 same => n,WaitExten(10)
exten => 9,1,Goto(ivr-main,s,1)
exten => 3,1,Goto(ivr-voicemail,s,1)`,
  },
  {
    id: "voicemail",
    text: `[ivr-voicemail]
exten => s,1,VoiceMail(fadhlan@portfolio,s)
 same => n,Hangup()
exten => h,1,System(curl -s -X POST \${CDR_API} -d @cdr.json)`,
  },
];

export const DISPOSITIONS = ["completed", "voicemail", "abandoned"] as const;
export type Disposition = (typeof DISPOSITIONS)[number];
export const MENU_IDS: MenuId[] = ["main", "backend", "fullstack", "voicemail"];
