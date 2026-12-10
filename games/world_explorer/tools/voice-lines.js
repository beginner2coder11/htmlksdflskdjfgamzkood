/* Lists the fixed lines the game speaks (questions are read by the device voice) and the file name its recording needs: run `node tools/voice-lines.js`.
   Record each line (a real person, or a voice service whose licence allows use in apps), save it as
   assets/voice/<file>.mp3, then set voiceClips.enabled: true in js/config.js. Lines without a file fall back
   to the device's voice, so you can record a few at a time.
   `node tools/voice-lines.js --csv > lines.csv` gives a file,text table for a voice artist or a TTS batch. */
const fs = require("fs"), vm = require("vm"), path = require("path");
const box = { window: {}, console }; vm.createContext(box);
for (const f of ["world.js", "config.js", "places.js", "phrases.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "../js", f), "utf8"), box);
const P = box.window.Phrases, lines = P.all(), dir = path.join(__dirname, "../assets/voice");
const have = new Set(fs.existsSync(dir) ? fs.readdirSync(dir) : []);
if (process.argv.includes("--csv")) { console.log("file,text"); for (const t of lines) console.log(`${P.key(t)}.mp3,"${t.replace(/"/g, '""')}"`); }
else { let got = 0; for (const t of lines) { const f = P.key(t) + ".mp3", ok = have.has(f); if (ok) got++; console.log(`${ok ? "✓" : " "} ${f.padEnd(52)} ${t}`); } console.log(`\n${lines.length} lines, ${got} recorded.`); }
