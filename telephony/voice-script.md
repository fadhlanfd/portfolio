# IVR voice script

Record each line in your own voice and save it with the file name shown.
Any format works (m4a from Windows Voice Recorder, mp3, wav). Claude converts them to
`public/audio/ivr/<name>.mp3` and switches `recorded: true` in `src/data/voice.ts`.

Tips: quiet room, phone or headset mic 15–20 cm away, 1 second of silence before and after, natural pace.

1. **main**

   > Hi, you've reached Fadhlan Fadhlillah. For backend and telephony experience, press 1. For fullstack and web projects, press 2. To leave a message, press 3. To hear this again, press 0.

2. **backend**

   > I build backend systems with Java Spring Boot. At Infomedia I worked on the POLRI 110 emergency call center: call routing APIs on Asterisk, Grafana monitoring, and keeping the servers up. Before that, telco microservices for XL Axiata on GraalVM. Press 9 for the main menu, or 3 to leave a message.

3. **fullstack**

   > On the web side I use React, Next.js and Angular with Node and Java backends. This demo is one example: the softphone runs in your browser, and every call is saved as a call record in Postgres and shown on the live dashboard below. Press 9 for the main menu, or 3 to leave a message.

4. **voicemail**

   > Please leave your name, email and message after the tone.

5. **invalid**

   > Sorry, that option isn't available.

6. **goodbye**

   > Thanks, your message is saved. Goodbye.

