const languages = {
  en: "English", hi: "Hindi", bn: "Bengali", ta: "Tamil", te: "Telugu",
  mr: "Marathi", ur: "Urdu", es: "Spanish", fr: "French", de: "German",
  it: "Italian", pt: "Portuguese", ru: "Russian", ar: "Arabic",
  ja: "Japanese", ko: "Korean", "zh-CN": "Chinese"
};

const $ = id => document.getElementById(id);

for (const [code, name] of Object.entries(languages)) {
  $("source").add(new Option(name, code));
  $("target").add(new Option(name, code));
}
$("source").value = "en";
$("target").value = "hi";

function setStatus(message) {
  $("status").textContent = message;
}

async function translateText() {
  const text = $("input").value.trim();
  const from = $("source").value;
  const to = $("target").value;

  $("output").value = "";
  if (!text) return setStatus("Please enter some text.");
  if (from === to) return setStatus("Choose two different languages.");
  if (!API_KEY || API_KEY === "PASTE_YOUR_KEY_HERE") {
    return setStatus("Add your API key in config.js, then refresh.");
  }

  $("translate").disabled = true;
  setStatus("Translating...");
  try {
    const url = "https://translation.googleapis.com/language/translate/v2?key=" +
      encodeURIComponent(API_KEY);
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: text, source: from, target: to, format: "text" })
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || "Translation failed");
    }
    $("output").value = data.data.translations[0].translatedText;
    setStatus("Done.");
  } catch (error) {
    setStatus("Error: " + error.message);
  } finally {
    $("translate").disabled = false;
  }
}

$("translate").onclick = translateText;

$("swap").onclick = () => {
  [$("source").value, $("target").value] = [$("target").value, $("source").value];
  if ($("output").value) $("input").value = $("output").value;
  $("output").value = "";
  setStatus("");
};

$("copy").onclick = async () => {
  if (!$("output").value) return setStatus("Nothing to copy yet.");
  try {
    await navigator.clipboard.writeText($("output").value);
  } catch {
    $("output").select();
    document.execCommand("copy");
  }
  setStatus("Copied!");
};

$("speak").onclick = () => {
  if (!$("output").value) return setStatus("Nothing to read yet.");
  if (!window.speechSynthesis) return setStatus("Speech is not supported in this browser.");
  const speech = new SpeechSynthesisUtterance($("output").value);
  speech.lang = $("target").value;
  speechSynthesis.cancel();
  speechSynthesis.speak(speech);
};
