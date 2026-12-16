const circle = document.querySelector("#breath");
const startButton = document.querySelector("#start");
const stopButton = document.querySelector("#stop");
let running = false;
let elapsed = 0;
let remaining = 0;
let timer;
let audio;
let oscillator;
let gain;
function phaseAt(seconds) {
  const step = seconds % 14;
  if (step < 4) return { name: "Breathe in", hint: "Let the breath arrive gently.", className: "inhale", count: 4 - step };
  if (step < 8) return { name: "Pause", hint: "Rest softly at the top.", className: "hold", count: 8 - step };
  return { name: "Breathe out", hint: "Release without rushing.", className: "exhale", count: 14 - step };
}
function update() {
  if (!running) return;
  const phase = phaseAt(elapsed);
  circle.className = `breath ${phase.className}`;
  document.querySelector("#phase").textContent = phase.name;
  document.querySelector("#countdown").textContent = phase.count;
  document.querySelector("#guidance").textContent = `${phase.hint} ${Math.ceil(remaining / 60)} min remaining`;
  elapsed++;
  remaining--;
  if (remaining <= 0) finish();
}
function finish() {
  running = false; clearInterval(timer); circle.className = "breath";
  document.querySelector("#phase").textContent = "Complete";
  document.querySelector("#countdown").textContent = "✓";
  document.querySelector("#guidance").textContent = "Take a moment before moving on.";
  document.querySelector("#complete").textContent = "You made a little space.";
  startButton.disabled = false; stopButton.disabled = true;
}
function begin() {
  const durationField = document.querySelector("#duration");
  const duration = Math.min(30, Math.max(1, Number(durationField.value) || 3));
  durationField.value = String(duration);
  running = true; elapsed = 0; remaining = duration * 60;
  document.querySelector("#complete").textContent = "";
  startButton.disabled = true; stopButton.disabled = false;
  document.querySelector("#guidance").textContent = "Let the breath arrive gently.";
  update(); timer = setInterval(update, 1000);
}
startButton.addEventListener("click", begin);
stopButton.addEventListener("click", () => { running = false; clearInterval(timer); circle.className = "breath"; document.querySelector("#phase").textContent = "Ready"; document.querySelector("#countdown").textContent = "—"; document.querySelector("#guidance").textContent = "Session ended. Begin again whenever you like."; startButton.disabled = false; stopButton.disabled = true; });
document.querySelector("#sound").addEventListener("click", async event => {
  if (!audio) { audio = new AudioContext(); oscillator = audio.createOscillator(); gain = audio.createGain(); oscillator.type = "sine"; oscillator.frequency.value = 174; gain.gain.value = 0; oscillator.connect(gain).connect(audio.destination); oscillator.start(); }
  if (audio.state === "suspended") await audio.resume();
  const enabled = event.currentTarget.getAttribute("aria-pressed") !== "true";
  event.currentTarget.setAttribute("aria-pressed", String(enabled)); event.currentTarget.textContent = enabled ? "Sound on" : "Sound off";
  gain.gain.setTargetAtTime(enabled ? Number(document.querySelector("#volume").value) / 100 * .018 : 0, audio.currentTime, .3);
});
document.querySelector("#volume").addEventListener("input", event => { if (gain && document.querySelector("#sound").getAttribute("aria-pressed") === "true") gain.gain.setTargetAtTime(Number(event.target.value) / 100 * .018, audio.currentTime, .1); });
