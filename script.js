"use strict";

/* ---------- Petits cœurs ---------- */
const coeurs = document.getElementById("coeurs");
const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const teintes = ["#ff6b9a", "#ff8fb1", "#f06595", "#ffa8c5", "#e64980"];

function lancerCoeur() {
  if (document.hidden || coeurs.childElementCount > 40) return;
  const c = document.createElement("span");
  c.className = "coeur";
  c.textContent = "♥";
  const taille = 12 + Math.random() * 26;
  c.style.left = (Math.random() * 100) + "vw";
  c.style.fontSize = taille + "px";
  c.style.color = teintes[Math.floor(Math.random() * teintes.length)];
  c.style.animationDuration = (9 + Math.random() * 8) + "s";
  c.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
  c.style.setProperty("--r", (Math.random() * 60 - 30) + "deg");
  c.style.setProperty("--o", (0.35 + Math.random() * 0.45).toFixed(2));
  coeurs.appendChild(c);
  c.addEventListener("animationend", () => c.remove());
}
if (!reduit) {
  for (let i = 0; i < 10; i++) setTimeout(lancerCoeur, i * 250);
  setInterval(lancerCoeur, 650);
}

/* ---------- Son de la vidéo ---------- */
const video = document.getElementById("video");
const boutonSon = document.getElementById("son");
boutonSon.addEventListener("click", () => {
  video.muted = !video.muted;
  if (!video.muted) video.play().catch(() => {});
  boutonSon.textContent = video.muted ? "🔇" : "🔊";
  boutonSon.setAttribute("aria-label", video.muted ? "Activer le son de la vidéo" : "Couper le son de la vidéo");
});

/* ---------- Bruits de bisous (tes enregistrements, joués au hasard) ---------- */
const fichiersBisous = ["sons/bisous1.mp3", "sons/bisous2.mp3", "sons/bisous3.mp3", "sons/bisous4.mp3", "sons/bisous5.mp3"];
// Préchargement dès l'ouverture de la page, pour que le son parte tout de suite au clic
const donnees = fichiersBisous.map(src => fetch(src).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null));
let audio = null, tampons = null, dernier = -1;

function choisirBisou() {
  let i;
  do { i = Math.floor(Math.random() * fichiersBisous.length); }
  while (fichiersBisous.length > 1 && i === dernier); // jamais deux fois le même d'affilée
  dernier = i;
  return i;
}

function preparerTampons() {
  return Promise.all(donnees).then(bruts => Promise.all(bruts.map(b =>
    b ? new Promise(ok => audio.decodeAudioData(b.slice(0), ok, () => ok(null))) : null
  )));
}

function jouerSansWebAudio(i) {
  const a = new Audio(fichiersBisous[i]);
  a.play().catch(() => {});
}

function bruitDeBisou() {
  const i = choisirBisou();
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    tampons = tampons || preparerTampons();
    tampons.then(liste => {
      if (!liste[i]) return jouerSansWebAudio(i);
      const son = audio.createBufferSource(); // un nouveau à chaque clic : les bisous peuvent se superposer
      son.buffer = liste[i];
      son.connect(audio.destination);
      son.start();
    });
  } catch (e) {
    jouerSansWebAudio(i);
  }
}

/* ---------- Marque de lèvres au hasard ---------- */
const modele = document.getElementById("levres");
const rouges = ["#e0115f", "#d6336c", "#c2185b", "#ff3d7f", "#b80f4a"];

function poserBisou() {
  const el = document.createElement("div");
  el.className = "marque";
  el.appendChild(modele.content.cloneNode(true));
  const largeur = 80 + Math.random() * 90;
  const svg = el.querySelector("svg");
  svg.setAttribute("width", Math.round(largeur));
  svg.setAttribute("height", Math.round(largeur * 0.62));
  el.style.setProperty("--c", rouges[Math.floor(Math.random() * rouges.length)]);
  el.style.setProperty("--r", (Math.random() * 60 - 30) + "deg");
  // position au hasard, en gardant les lèvres entières dans l'écran
  const marge = largeur / 2 + 10;
  el.style.left = (marge + Math.random() * (window.innerWidth - 2 * marge)) + "px";
  el.style.top = (marge + Math.random() * (window.innerHeight - 2 * marge)) + "px";
  document.body.appendChild(el);
  el.addEventListener("animationend", () => el.remove());
}

const cadre = document.getElementById("cadre");
document.getElementById("bisous").addEventListener("click", () => {
  bruitDeBisou();
  poserBisou();
  cadre.classList.remove("smack");
  void cadre.offsetWidth; // relance l'animation même en cliquant vite
  cadre.classList.add("smack");
  if (video.paused) video.play().catch(() => {});
});

// Affiche le vrai nom de domaine en bas de page
if (location.hostname && !location.hostname.endsWith("github.io")) {
  document.getElementById("pied").textContent = location.hostname.replace(/^www\./, "");
}
