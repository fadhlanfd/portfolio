# Suara IVR dengan AI clone (ElevenLabs)

Sample suara bersih (1 menit 44 detik, sudah dinormalisasi): `D:\File\Project Porto\voice-recordings\fadhlan-voice-sample.mp3`
(sengaja disimpan di luar repo supaya rekaman suara asli tidak ikut publik di GitHub)

## 1. Buat clone
1. Daftar / login di https://elevenlabs.io, lalu upgrade ke **Starter** (Instant Voice Cloning).
2. **Voices → + Create Voice → Instant Voice Clone**.
3. Upload `fadhlan-voice-sample.mp3`, nama voice: `Fadhlan`, centang pernyataan bahwa ini suara Anda sendiri.

## 2. Setting Text to Speech
- Voice: **Fadhlan**
- Model: **Eleven Multilingual v2** (paling stabil untuk aksen Indonesia-English)
- Stability: **55%** · Similarity: **80%** · Style exaggeration: **0%** · Speaker boost: **on** · Speed: **0.95**
- Output: MP3 44.1 kHz

## 3. Generate 6 file (copy teks persis, nama file sesuai judul)
Ejaan beberapa kata sengaja diubah supaya AI melafalkannya benar.

### main
Hi, you've reached Fadhlan Fadhlillah. For backend and telephony experience, press one. For full-stack and web projects, press two. To leave a message, press three. To hear this again, press zero.

### backend
I build backend systems with Java Spring Boot. At Infomedia, I worked on the Polri one-one-zero emergency call center: call routing APIs on Asterisk, Grafana monitoring, and keeping the servers up. Before that, telco microservices for X L Axiata, on Graal V M. Press nine for the main menu, or three to leave a message.

### fullstack
On the web side, I use React, Next J S, and Angular, with Node and Java backends. This demo is one example: the softphone runs in your browser, and every call is saved as a call record in Postgres, and shown on the live dashboard below. Press nine for the main menu, or three to leave a message.

### voicemail
Please leave your name, email, and message after the tone.

### invalid
Sorry, that option isn't available.

### goodbye
Thanks, your message is saved. Goodbye.

## 4. Kirim ke Claude
Download keenam MP3, kirim ke chat. Claude akan menyamakan volume, memasangnya di `public/audio/ivr/`, dan mengaktifkan `recorded: true`.
Kalau hasilnya kurang cocok: minta "rollback suara" untuk kembali ke suara bot browser.
