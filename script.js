/* =========================================================
   CONFIGURATION — modifie ces valeurs avec tes infos
   ========================================================= */
const CONFIG = {
  brand: "Zelasis",
  email: "zelasis.pro@gmail.com",          // adresse qui reçoit les devis
  discordInvite: "https://discord.gg/VWMYkzDHWJ",
  discordUser: "_zelasis__",
  paypal: "https://paypal.me/zelasist",    // lien pour payer l'acompte
  revolut: "https://revolut.me/e_chabenat",
  hostingPrice: 10,                        // € / mois
  // Adresse de ton relais Cloudflare (sans / à la fin), ex : "https://zelasis-devis.ton-pseudo.workers.dev"
  // Laisse vide pour que le formulaire ouvre simplement la messagerie (mailto).
  apiUrl: "https://zelasis-devis.ethan-chabenat.workers.dev",
  // NE METS JAMAIS l'URL d'un webhook Discord ici : le site est public et des robots la récupèrent.
  webhookUrl: "",
  // Formules de bot (prix de départ)
  packs: [
    { name: "Essentiel", price: 49, note: "jusqu'à 4 modules" },
    { name: "Sur mesure", price: 149, note: "jusqu'à 10 modules" },
    { name: "Premium", price: 449, note: "modules illimités + dashboard" },
    { name: "J'ai déjà un bot", price: 0, note: "modules en option seulement" },
  ],
  // Types de bot proposés dans le simulateur (le prix ne change pas)
  botTypes: ["Modération", "Gestion / management", "Tickets & support", "Économie & niveaux", "Esport & tournois", "Communauté & créateurs"],
  // Modules en option, à ajouter à une formule ou à un bot existant
  modules: [
    { level: "Simple", price: 10,
      items: ["Embeds personnalisés", "Sondages", "Suggestions", "Infos serveur", "Commandes utilitaires"] },
    { level: "Intermédiaire", price: 20,
      items: ["Tickets", "Modération", "Logs", "Bienvenue", "Auto-rôles", "Vérification"] },
    { level: "Avancé", price: 40,
      items: ["Économie & boutique", "Niveaux / XP", "Giveaways", "Musique", "Mini-jeux", "Intégration API"] },
  ],
};

/* ========== Injection des infos de config ========== */
document.querySelectorAll("[data-brand]").forEach(el => el.textContent = CONFIG.brand);
document.querySelectorAll("[data-discord]").forEach(el => el.href = CONFIG.discordInvite);
document.querySelectorAll("[data-discord-user]").forEach(el => el.textContent = CONFIG.discordUser);
document.querySelectorAll("[data-email]").forEach(el => { el.href = "mailto:" + CONFIG.email; el.textContent = CONFIG.email; });
document.querySelectorAll("[data-paypal]").forEach(el => el.href = CONFIG.paypal);
document.querySelectorAll("[data-revolut]").forEach(el => el.href = CONFIG.revolut);
document.querySelectorAll("[data-hosting-price]").forEach(el => el.textContent = CONFIG.hostingPrice);
document.getElementById("year").textContent = new Date().getFullYear();

/* ========== Nav : fond au scroll + menu mobile ========== */
const nav = document.getElementById("nav");
const navLinks = document.getElementById("navLinks");
addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 20), { passive: true });
document.getElementById("burger").addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => navLinks.classList.remove("open")));

/* ========== Chat Discord animé ========== */
const chatBody = document.getElementById("chatBody");
const script = [
  { user: "Luna", cmd: "/ticket ouvrir", bot: { title: "🎫 Ticket #0217 créé", text: "Un membre du staff arrive." } },
  { user: "Kenji", cmd: "/rank", bot: { title: "⭐ Niveau 14 · Rang #3", text: "2 840 / 4 000 XP" } },
  { user: "Mira", cmd: "/daily", bot: { title: "💰 +250 coins", text: "Solde : 12 700 coins" } },
  { user: "Admin", cmd: "/giveaway start", bot: { title: "🎉 Giveaway lancé !", text: "Nitro · fin dans 24 h" } },
];
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function addMsg(html) {
  chatBody.insertAdjacentHTML("beforeend", html);
  while (chatBody.children.length > 5) chatBody.firstElementChild.remove();
}
let si = 0;
function playChat() {
  const s = script[si % script.length];
  addMsg(`<div class="msg"><div class="msg__avatar msg__avatar--user">${s.user[0]}</div><div>
    <div class="msg__name">${esc(s.user)}</div><div class="msg__text"><span class="msg__cmd">${esc(s.cmd)}</span></div></div></div>`);
  setTimeout(() => {
    addMsg(`<div class="typing" id="typing">${esc(CONFIG.brand)} écrit…</div>`);
    setTimeout(() => {
      document.getElementById("typing")?.remove();
      addMsg(`<div class="msg"><div class="msg__avatar msg__avatar--bot">Z</div><div>
        <div class="msg__name">${esc(CONFIG.brand)} <span class="msg__tag">BOT</span></div>
        <div class="msg__embed"><b>${esc(s.bot.title)}</b><span>${esc(s.bot.text)}</span></div></div></div>`);
      si++;
      setTimeout(playChat, 2200);
    }, 900);
  }, 700);
}
if (chatBody) playChat();

/* ========== Simulateur de prix (page Tarifs) ========== */
// Une formule (au choix), un ou plusieurs types de bot, et des modules en option.
const simGroups = document.getElementById("simGroups");
const selected = new Map();       // module -> prix
const types = new Set();          // types de bot choisis
let pack = null;                  // { name, price }
const simText = () => {
  const parts = [];
  if (pack) parts.push(pack.price ? `Bot ${pack.name} (${pack.price} €)` : pack.name);
  if (types.size) parts.push(`type : ${[...types].join(", ")}`);
  if (selected.size) parts.push(`modules en option : ${[...selected.keys()].join(", ")}`);
  return parts.join(" · ");
};
if (simGroups) {
const chip = (attrs, label, extra = "") => `<button type="button" class="chip" ${attrs}>${esc(label)}${extra}</button>`;
simGroups.innerHTML = `
  <div class="sim__group">
    <div class="sim__group-head"><h3>1. Ta formule</h3><span>prix de départ</span></div>
    <div class="chips">${CONFIG.packs.map(p => chip(`data-kind="pack" data-name="${esc(p.name)}" data-price="${p.price}" title="${esc(p.note)}"`, p.name, p.price ? ` · ${p.price} €` : "")).join("")}</div>
  </div>
  <div class="sim__group">
    <div class="sim__group-head"><h3>2. Type de bot</h3><span>plusieurs choix possibles</span></div>
    <div class="chips">${CONFIG.botTypes.map(t => chip(`data-kind="type" data-name="${esc(t)}"`, t)).join("")}</div>
  </div>` + CONFIG.modules.map(g => `
  <div class="sim__group">
    <div class="sim__group-head"><h3>3. Modules en option · ${g.level}</h3><span>+${g.price} € / module</span></div>
    <div class="chips">${g.items.map(i => chip(`data-kind="module" data-name="${esc(i)}" data-price="${g.price}"`, i)).join("")}</div>
  </div>`).join("");

const priceEl = document.getElementById("simPrice");
const hostingEl = document.getElementById("simHosting");
function updateSim() {
  const total = (pack ? pack.price : 0) + [...selected.values()].reduce((a, b) => a + b, 0);
  priceEl.textContent = total;
  priceEl.classList.add("bump");
  setTimeout(() => priceEl.classList.remove("bump"), 180);
  const txt = simText();
  document.getElementById("simSummary").textContent = txt || "Aucune formule sélectionnée";
  document.getElementById("simMonthly").textContent = hostingEl.checked ? `+ ${CONFIG.hostingPrice} € / mois d'hébergement` : "";
  const formSim = document.getElementById("formSim");
  if (formSim) formSim.textContent = txt
    ? `Sélection du simulateur : ${txt} — dès ${total} €${hostingEl.checked ? ` + hébergement ${CONFIG.hostingPrice} €/mois` : ""}`
    : "Sélection du simulateur : rien de sélectionné";
}
simGroups.addEventListener("click", e => {
  const c = e.target.closest(".chip");
  if (!c) return;
  const { kind, name, price } = c.dataset;
  if (kind === "pack") {
    const was = c.classList.contains("active");
    simGroups.querySelectorAll('.chip[data-kind="pack"]').forEach(x => x.classList.remove("active"));
    pack = was ? null : { name, price: +price };
    if (!was) c.classList.add("active");
  } else {
    c.classList.toggle("active");
    const on = c.classList.contains("active");
    if (kind === "type") on ? types.add(name) : types.delete(name);
    else on ? selected.set(name, +price) : selected.delete(name);
  }
  updateSim();
});
hostingEl.addEventListener("change", updateSim);
document.getElementById("simReset").addEventListener("click", () => {
  selected.clear(); types.clear(); pack = null;
  hostingEl.checked = false;
  simGroups.querySelectorAll(".chip.active").forEach(c => c.classList.remove("active"));
  updateSim();
});
// « Demander ce devis » pré-remplit la formule du formulaire
document.getElementById("simQuote").addEventListener("click", () => {
  const f = document.getElementById("quoteForm");
  if (f && pack) f.pack.value = pack.price ? `Bot ${pack.name}` : "Modules pour un bot existant";
  if (f && types.size === 1) {
    const map = { "Modération": "Bot de modération", "Gestion / management": "Bot de gestion / management", "Tickets & support": "Bot de tickets & support", "Économie & niveaux": "Bot d'économie & niveaux", "Esport & tournois": "Bot esport & tournois", "Communauté & créateurs": "Bot communauté & créateurs" };
    f.bottype.value = map[[...types][0]] || "";
  } else if (f && types.size > 1) f.bottype.value = "Plusieurs types combinés";
});
}

/* Les boutons de packs pré-remplissent la formule */
const form = document.getElementById("quoteForm");
if (form) {
document.querySelectorAll("[data-pack]").forEach(btn =>
  btn.addEventListener("click", () => form.pack.value = btn.dataset.pack));
}

/* ========== Formulaire de devis ========== */
// Si CONFIG.apiUrl est rempli : la demande part au bot Discord (salon + MP).
// Sinon : la messagerie du visiteur s'ouvre avec la demande pré-remplie.
if (form) {
const msg = document.getElementById("formMsg");
const submitBtn = form.querySelector('button[type="submit"]');
const setMsg = (type, text) => { msg.className = `form__msg ${type}`; msg.textContent = text; };
const selectionText = () => simText() && document.getElementById("formSim") ? document.getElementById("formSim").textContent.replace("Sélection du simulateur : ", "") : "";

form.addEventListener("submit", async e => {
  e.preventDefault();
  let ok = true;
  ["name", "message"].forEach(f => {
    const bad = !form[f].value.trim();
    form[f].classList.toggle("invalid", bad);
    if (bad) ok = false;
  });
  if (!ok) return setMsg("err", "Remplis au moins ton nom et ton besoin.");

  const payload = {
    name: form.name.value.trim(),
    discord: form.discord.value.trim(),
    email: form.email.value.trim(),
    pack: form.pack.value,
    budget: form.budget.value,
    selection: selectionText(),
    // le type est aussi ajouté en tête du message pour qu'il arrive bien sur Discord
    message: (form.bottype && form.bottype.value ? `Type de projet : ${form.bottype.value}\n\n` : "") + form.message.value.trim(),
    website: form.website.value, // piège anti-robot (reste vide pour un humain)
  };

  // ----- Rien de configuré : mailto -----
  if (!CONFIG.apiUrl && !CONFIG.webhookUrl) {
    const body = [
      `Nom : ${payload.name}`, `Discord : ${payload.discord || "—"}`, `Email : ${payload.email || "—"}`,
      `Type : ${payload.type || "—"}`, `Formule : ${payload.pack || "Pas encore décidé"}`, `Budget : ${payload.budget || "—"}`, "",
      `Simulateur : ${payload.selection || "rien de sélectionné"}`, "", "Besoin :", payload.message,
    ].join("\n");
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(`Demande de devis bot Discord — ${payload.name}`)}&body=${encodeURIComponent(body)}`;
    return setMsg("ok", "Ta messagerie s'ouvre, il ne reste plus qu'à envoyer !");
  }

  // ----- Envoi au bot Discord -----
  if (!payload.discord && !payload.email) {
    form.discord.classList.add("invalid"); form.email.classList.add("invalid");
    return setMsg("err", "Indique ton pseudo Discord ou ton email pour recevoir ma réponse.");
  }
  submitBtn.disabled = true;
  setMsg("", "Envoi en cours…");
  try {
    let data;
    if (CONFIG.webhookUrl) {
      // Mode webhook : le bot lit ce message dans le salon et crée le salon de devis
      if (payload.website) { data = { ok: true, linked: true }; } else {
        const res = await fetch(`${CONFIG.webhookUrl}?wait=true`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: `${CONFIG.brand} · Site`,
            allowed_mentions: { parse: [] },
            embeds: [{ title: "devis-site", description: "```json" + String.fromCharCode(10) + JSON.stringify(payload) + String.fromCharCode(10) + "```" }],
          }),
        });
        if (res.status === 429) throw new Error("Trop de demandes, réessaie dans quelques minutes.");
        if (!res.ok) throw new Error("Envoi impossible.");
        data = { ok: true, unknown: true };
      }
    } else {
      const res = await fetch(`${CONFIG.apiUrl}/api/devis`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Envoi impossible");
    }

    if (data.unknown) setMsg("ok", payload.discord
      ? "✅ Demande envoyée ! Si tu es sur le serveur Discord, regarde tes MP : je te réponds là-bas sous 24 h."
      : "✅ Demande envoyée ! Je te réponds par email sous 24 h.");
    else
    if (data.linked) setMsg("ok", data.existing
      ? "✅ Demande ajoutée à ton ticket en cours ! Je te réponds en MP Discord."
      : "✅ Demande envoyée ! Regarde tes MP Discord, je te réponds là-bas sous 24 h.");
    else if (payload.discord) setMsg("ok", `✅ Demande reçue ! Mais je n'ai pas trouvé « ${payload.discord} » sur le serveur : rejoins-le pour recevoir ma réponse en MP${payload.email ? ", sinon je te réponds par email" : ""}.`);
    else setMsg("ok", "✅ Demande reçue ! Je te réponds par email sous 24 h.");
    form.reset();
    document.getElementById("simReset")?.click(); // vide aussi le simulateur
  } catch (err) {
    setMsg("err", `❌ ${err.message === "Failed to fetch" ? "Le bot est injoignable pour le moment." : err.message} Tu peux aussi m'écrire à ${CONFIG.email}.`);
  } finally {
    submitBtn.disabled = false;
  }
});
form.addEventListener("input", e => e.target.classList.remove("invalid"));
}

/* ========== Apparition des blocs au scroll ========== */
const revealEls = document.querySelectorAll(".section__head, .project, .skill, .preview, .about__card, .about__text, .tier, .pack, .steps li, .g, .faq details, .quote > *, .explore__card");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: .12, rootMargin: "0px 0px -40px 0px" });
  revealEls.forEach(el => { el.classList.add("reveal"); io.observe(el); });
}

/* ========== Braises en fond (comme sur l'avatar) ========== */
(() => {
  const cv = document.getElementById("embers");
  if (!cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = cv.getContext("2d");
  const colors = ["255,59,29", "254,176,0", "255,120,40"];
  let w, h, parts = [];
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, w * h / 22000));
    parts = Array.from({ length: n }, () => spawn(true));
  };
  const spawn = (anywhere) => ({
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : h + 10,
    r: Math.random() * 1.8 + .4,
    vy: Math.random() * .35 + .12,
    vx: (Math.random() - .5) * .2,
    a: Math.random() * .6 + .2,
    c: colors[Math.floor(Math.random() * colors.length)],
    t: Math.random() * 6.28,
  });
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.y -= p.vy; p.t += .02; p.x += p.vx + Math.sin(p.t) * .15;
      if (p.y < -10) Object.assign(p, spawn(false));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 6.28);
      ctx.fillStyle = `rgba(${p.c},${p.a * (.6 + .4 * Math.sin(p.t * 2))})`;
      ctx.shadowBlur = 8; ctx.shadowColor = `rgba(${p.c},.8)`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  };
  addEventListener("resize", resize);
  resize(); draw();
})();
