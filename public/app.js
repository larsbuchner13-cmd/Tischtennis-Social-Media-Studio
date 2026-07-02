const form = document.getElementById("match-form");
const photoInput = document.getElementById("photo");
const preview = document.getElementById("preview");
const resultsSection = document.getElementById("results");
const publishSection = document.getElementById("publish");
const captionsEl = document.getElementById("captions");
const ideasEl = document.getElementById("ideas");
const hashtagsEl = document.getElementById("hashtags");
const finalCaptionEl = document.getElementById("finalCaption");
const publishStatus = document.getElementById("publish-status");

let uploadedImageUrl = null;
let currentHashtags = [];

photoInput.addEventListener("change", async () => {
  const file = photoInput.files[0];
  if (!file) return;
  preview.src = URL.createObjectURL(file);
  preview.hidden = false;

  const formData = new FormData();
  formData.append("photo", file);
  try {
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    uploadedImageUrl = data.imageUrl;
  } catch (err) {
    alert(`Fehler beim Hochladen: ${err.message}`);
  }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    ownTeam: document.getElementById("ownTeam").value,
    oppTeam: document.getElementById("oppTeam").value,
    ownScore: Number(document.getElementById("ownScore").value),
    oppScore: Number(document.getElementById("oppScore").value),
    competition: document.getElementById("competition").value,
    highlight: document.getElementById("highlight").value,
  };

  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    renderResults(data);
  } catch (err) {
    alert(`Fehler: ${err.message}`);
  }
});

function renderResults(data) {
  captionsEl.innerHTML = "";
  data.captions.forEach((caption) => {
    const li = document.createElement("li");
    li.textContent = caption;
    li.title = "Klicken, um als finale Caption zu übernehmen";
    li.addEventListener("click", () => {
      finalCaptionEl.value = `${caption}\n\n${currentHashtags.join(" ")}`;
    });
    captionsEl.appendChild(li);
  });

  ideasEl.innerHTML = "";
  data.ideas.forEach((idea) => {
    const li = document.createElement("li");
    li.textContent = idea;
    ideasEl.appendChild(li);
  });

  currentHashtags = data.hashtags;
  hashtagsEl.textContent = data.hashtags.join(" ");

  resultsSection.hidden = false;
  publishSection.hidden = false;
  if (!finalCaptionEl.value && data.captions[0]) {
    finalCaptionEl.value = `${data.captions[0]}\n\n${currentHashtags.join(" ")}`;
  }
}

document.getElementById("copy-hashtags").addEventListener("click", () => {
  navigator.clipboard.writeText(currentHashtags.join(" "));
});

async function publish(platform) {
  publishStatus.textContent = "Wird gepostet...";
  publishStatus.style.color = "inherit";
  try {
    if (!uploadedImageUrl) throw new Error("Bitte zuerst ein Foto hochladen.");
    const res = await fetch(`/api/post/${platform}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageUrl: uploadedImageUrl, caption: finalCaptionEl.value }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    publishStatus.textContent = `Erfolgreich auf ${platform} gepostet!`;
    publishStatus.style.color = "green";
  } catch (err) {
    publishStatus.textContent = `Fehler: ${err.message}`;
    publishStatus.style.color = "crimson";
  }
}

document.getElementById("post-instagram").addEventListener("click", () => publish("instagram"));
document.getElementById("post-facebook").addEventListener("click", () => publish("facebook"));
