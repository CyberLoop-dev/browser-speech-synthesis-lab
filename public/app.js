const textInput = document.querySelector("#text");
const voiceSelect = document.querySelector("#voice");
const status = document.querySelector("#status");
const synth = window.speechSynthesis;
const controls = ["rate", "pitch", "volume"];

for (const name of controls) {
  const input = document.querySelector("#" + name);
  const output = document.querySelector("#" + name + "Value");
  input.addEventListener("input", () => { output.value = Number(input.value).toFixed(1); });
}

if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
  status.textContent = "This browser does not support speech synthesis.";
  voiceSelect.disabled = true;
  document.querySelector("#speak").disabled = true;
} else {
  let voices = [];

  function loadVoices() {
    voices = synth.getVoices();
    const previous = voiceSelect.value;
    voiceSelect.replaceChildren();
    if (voices.length === 0) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "No voices are available yet";
      voiceSelect.append(option);
      status.textContent = "Waiting for the browser to provide voices…";
      return;
    }
    voices.forEach((voice, index) => {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = voice.name + " (" + voice.lang + ")" + (voice.default ? " — default" : "");
      voiceSelect.append(option);
    });
    if (previous && Number(previous) < voices.length) voiceSelect.value = previous;
    status.textContent = voices.length + " voice(s) available.";
  }

  synth.addEventListener("voiceschanged", loadVoices);
  loadVoices();

  document.querySelector("#speak").addEventListener("click", () => {
    const value = textInput.value.trim();
    if (!value) { status.textContent = "Enter some text first."; return; }
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(value);
    const selected = voices[Number(voiceSelect.value)];
    if (selected) utterance.voice = selected;
    utterance.rate = Number(document.querySelector("#rate").value);
    utterance.pitch = Number(document.querySelector("#pitch").value);
    utterance.volume = Number(document.querySelector("#volume").value);
    utterance.onstart = () => { status.textContent = "Speaking…"; };
    utterance.onend = () => { status.textContent = "Finished."; };
    utterance.onerror = (event) => { status.textContent = "Speech error: " + event.error; };
    synth.speak(utterance);
  });
  document.querySelector("#pause").addEventListener("click", () => { synth.pause(); status.textContent = "Paused."; });
  document.querySelector("#resume").addEventListener("click", () => { synth.resume(); status.textContent = "Resumed."; });
  document.querySelector("#cancel").addEventListener("click", () => { synth.cancel(); status.textContent = "Cancelled."; });
}
