/* IMPULSO · interacción, idioma (ES/EN), reservas y pagos.
   Textos en español: en index.html. Textos en inglés: atributo data-en junto a cada texto. */
document.body.classList.replace("no-js", "js");
const C = window.CONFIG || {};
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const money = n => "$" + Number(n).toLocaleString("en-US");
const wa = msg => "https://wa.me/" + (C.whatsapp || "12016799969") + "?text=" + encodeURIComponent(msg);
const log = d => { if (!C.sheetUrl) return; try { navigator.sendBeacon(C.sheetUrl, new Blob([JSON.stringify(Object.assign({ programa: "impulso" }, d))], { type: "text/plain" })); } catch (_) {} };
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let lang = document.documentElement.lang === "en" ? "en" : "es";
const L = (es, en) => lang === "en" ? en : es;

/* ---------- IDIOMA ---------- */
const tx = $$("[data-en]"); tx.forEach(e => e.dataset.es = e.innerHTML);
const alts = $$("[data-en-alt]"); alts.forEach(e => e.dataset.esAlt = e.alt);
const phs = $$("[data-en-ph]"); phs.forEach(e => e.dataset.esPh = e.placeholder);
const META = {
  es: { title: "IMPULSO · Mentoría individual de 5 semanas · Mindful Wellness" },
  en: { title: "IMPULSO · 5-Week One-on-One Mentoring · Mindful Wellness" }
};
function setLang(l, save) {
  lang = l;
  document.documentElement.lang = l;
  tx.forEach(e => e.innerHTML = l === "en" ? e.dataset.en : e.dataset.es);
  alts.forEach(e => e.alt = l === "en" ? e.dataset.enAlt : e.dataset.esAlt);
  phs.forEach(e => e.placeholder = l === "en" ? e.dataset.enPh : e.dataset.esPh);
  document.title = META[l].title;
  $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === l));
  if (save) { try { localStorage.setItem("mw-lang", l); } catch (_) {} }
  showStage(k, true); verdict(); refreshPay(); setStep(cur);
}
$$(".lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang, true)));

/* ---------- RESERVA: Google Calendar (config.js → reservaUrl) ---------- */
const CAL = (C.reservaUrl || "").trim();
if (CAL) {
  $("#cal-on").hidden = false;
  $("#btn-cal").href = CAL;
  // Todos los botones "Reserva tu mentoría" abren el calendario directamente
  $$("[data-book]").forEach(a => { a.href = CAL; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", () => log({ tipo: "calendario" })); });
}
const waHola = () => wa(L("Hola Mónica 💜 Vi la página de IMPULSO y me gustaría conversar contigo.", "Hi Mónica 💜 I saw the IMPULSO page and I’d love to chat with you."));
["#wa-footer", "#wa-soc", "#wa-direct", "#wa-faq", "#wa-card"].forEach(id => { const a = $(id); if (!a) return; a.href = waHola(); a.addEventListener("click", () => { a.href = waHola(); }); });
if (C.mostrarEvolucion) { $("#evo-footer").hidden = false; if (C.evolucion) $("#evo-footer a").href = C.evolucion; }
$("#yr").textContent = new Date().getFullYear();


/* ---------- EL MÉTODO: pestañas + brújula + foto de la semana ---------- */
const angles = [0, 72, 144, 216, 288];
const steps = $$(".step"), tabs = $$(".tab"), figs = $$(".m-fig"), lbls = $$(".compass .lbl");
let cur = 0;
function setStep(i, focusTab) {
  cur = i;
  $("#needle").style.transform = `rotate(${angles[i]}deg)`;
  lbls.forEach(l => l.classList.toggle("on", Number(l.dataset.i) === i));
  tabs.forEach((t, j) => { t.setAttribute("aria-selected", j === i); t.tabIndex = j === i ? 0 : -1; });
  steps.forEach((s, j) => { s.hidden = j !== i; s.classList.toggle("show", j === i); });
  figs.forEach((f, j) => { f.classList.toggle("on", j === i); if (j === i) { const im = f.querySelector("img"); if (im.loading === "lazy") im.loading = "eager"; } });
  const nb = $("#next-week"); if (nb) nb.textContent = i < 4 ? L("Siguiente semana →", "Next week →") : L("Volver a la Semana 1 ↺", "Back to Week 1 ↺");
  if (focusTab) tabs[i].focus();
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => setStep(i));
  t.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") { e.preventDefault(); setStep((i + 1) % 5, true); }
    if (e.key === "ArrowLeft") { e.preventDefault(); setStep((i + 4) % 5, true); }
  });
});
$("#step-nav").hidden = false;
$("#next-week").addEventListener("click", () => setStep((cur + 1) % 5));
document.addEventListener("click", e => { const a = e.target.closest("[data-go]"); if (a) setStep(Number(a.dataset.go)); });

/* ---------- EL CICLO ---------- */
const etapas = [
  { w: 0, es: ["Ilusión", "Tienes una idea que te enciende: un negocio, un libro, una meta, un cambio. Esa chispa es tu mayor fortaleza, y es justo donde empieza todo.", "“¡Esta vez sí lo voy a lograr!”", "Convertimos esa ilusión en una sola prioridad clara y en tu primer paso concreto, para que la energía no se disperse."],
           en: ["Excitement", "You’ve got an idea that lights you up — a business, a book, a goal, a change. That spark is your biggest strength, and it’s exactly where it all starts.", "“This time I’m really doing it!”", "We turn that excitement into one clear priority and a concrete first step, so your energy doesn’t get scattered."] },
  { w: 2, es: ["Acción", "Empiezas con fuerza y demuestras que sí puedes. Quieres hacerlo todo, todo a la vez, y por unos días nada te detiene.", "“Voy a hacerlo todo de una vez.”", "Le damos forma a tu proyecto con hábitos pequeños y diarios —la regla de los 20 minutos— que no dependen de la motivación."],
           en: ["Action", "You start strong and prove to yourself you can do it. You want to do everything at once, and for a few days nothing stops you.", "“I’ll just do it all at once.”", "We give your project shape with small daily habits — the 20-minute rule — that don’t depend on motivation."] },
  { w: 1, es: ["Obstáculo", "Llega lo inesperado: falta de tiempo, de dinero, el cansancio o una opinión que te hace dudar. No es una señal para soltar; es parte del camino.", "“Quizás esto no es para mí.”", "Descubres el patrón exacto que rompe tu impulso —qué pasa, qué piensas y qué sientes— y aprendes a reconocerlo a tiempo."],
           en: ["Roadblock", "Life happens: not enough time or money, you’re tired, or someone’s opinion makes you doubt yourself. It’s not a sign to quit — it’s part of the road.", "“Maybe this just isn’t for me.”", "You spot the exact pattern that breaks your momentum — what happens, what you think, what you feel — and learn to catch it in time."] },
  { w: 4, es: ["Pausa", "Lo dejas “solo por unos días”… y los días se vuelven semanas. El proyecto sigue en tu corazón, pero sin un lugar en tu agenda.", "“Lo retomo cuando tenga más tiempo.”", "Creas tu plan de 90 días con revisión semanal, para que una pausa sea solo eso: una pausa, y no el final."],
           en: ["Pause", "You set it aside “just for a few days”… and days turn into weeks. The project is still in your heart, but not on your calendar.", "“I’ll pick it back up when I have more time.”", "You build your 90-day plan with a weekly check-in, so a pause stays a pause — not the end."] },
  { w: 3, es: ["Frustración", "Te comparas, te cuestionas y sientes que otras avanzan y tú no. Olvidas todo lo que ya has logrado.", "“Siempre me pasa lo mismo.”", "Reunimos la evidencia de lo que ya eres capaz: tus logros, fortalezas y recursos. Y das acciones valientes sin esperar sentirte lista."],
           en: ["Frustration", "You compare yourself, second-guess yourself and feel like everyone else is moving ahead but you. You forget everything you’ve already done.", "“This always happens to me.”", "We gather proof of what you’re capable of — your wins, strengths and resources. And you take brave steps without waiting to feel ready."] },
  { w: -1, es: ["Nuevo intento", "Vuelves a empezar con la ilusión intacta… pero desde cero, otra vez, y sola. Esta vez puede ser distinto.", "“El lunes empiezo… esta vez sí.”", "Las 5 semanas completas: esta vez no empiezas de cero. Empiezas con método y con tu coach a tu lado, en sesiones individuales pensadas solo para ti."],
           en: ["Starting over", "You start again, still excited… but from zero, again, and on your own. This time can be different.", "“Monday I’m starting… for real this time.”", "The full five weeks: this time you don’t start from scratch. You start with a method and your coach by your side, in one-on-one sessions built just for you."] }
];
const wkES = ["DESCUBRE", "COMPRENDE", "CONSTRUYE", "AVANZA", "SOSTÉN"], wkEN = ["DISCOVER", "UNDERSTAND", "BUILD", "MOVE FORWARD", "SUSTAIN"];
const nodes = $$("#loop .node"), stage = $("#stage");
let k = 0, timer = null, userTouched = false;
function showStage(i, quiet) {
  k = i; const e = etapas[i], d = e[lang];
  nodes.forEach((n, j) => { n.classList.toggle("on", j === i); n.setAttribute("aria-pressed", j === i); });
  $("#st-n").textContent = L(`Etapa ${i + 1} de 6`, `Stage ${i + 1} of 6`);
  $("#st-t").textContent = d[0]; $("#st-f").textContent = d[1]; $("#st-v").textContent = d[2]; $("#st-p").textContent = d[3];
  $("#st-vl").textContent = L("Lo que te dices", "What you tell yourself");
  $("#st-wl").textContent = L("Con IMPULSO", "With IMPULSO");
  const go = $("#st-go");
  go.href = "#metodo"; go.dataset.go = Math.max(e.w, 0);
  if (e.w >= 0) { $("#st-w").textContent = L(`Semana ${e.w + 1} · ${wkES[e.w]}`, `Week ${e.w + 1} · ${wkEN[e.w]}`); go.textContent = L("Ver esa semana →", "See that week →"); }
  else { $("#st-w").textContent = L("Semanas 1 a 5 · IMPULSO completo", "Weeks 1–5 · the full IMPULSO"); go.textContent = L("Ver las 5 semanas →", "See all 5 weeks →"); }
  if (!quiet && !reduce) { stage.classList.remove("swap"); void stage.offsetWidth; stage.classList.add("swap"); }
}
nodes.forEach((n, i) => n.addEventListener("click", () => { userTouched = true; clearInterval(timer); timer = null; showStage(i); }));

/* ---------- ¿ES PARA TI? ---------- */
const checks = $$(".check");
function verdict() {
  const n = checks.filter(c => c.getAttribute("aria-pressed") === "true").length, v = $("#verdict");
  if (n === 0) v.textContent = L("Toca las frases con las que te identificas.", "Tap the ones that sound like you.");
  else if (n < 3) v.innerHTML = L(`<b>${n} de 6</b><br>Ya sientes el llamado. IMPULSO te ayuda a dar el siguiente paso.`, `<b>${n} of 6</b><br>You’re feeling the pull. IMPULSO helps you take the next step.`);
  else v.innerHTML = L(`<b>${n} de 6</b><br>IMPULSO fue creado pensando en ti.`, `<b>${n} of 6</b><br>IMPULSO was made with you in mind.`);
  $("#fit-cta").classList.toggle("ready", n > 0);
}
checks.forEach(c => c.addEventListener("click", () => { c.setAttribute("aria-pressed", c.getAttribute("aria-pressed") !== "true"); verdict(); }));

/* ---------- FORMULARIO → WHATSAPP ---------- */
$("#cita-form").addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  const marcadas = checks.filter(c => c.getAttribute("aria-pressed") === "true").map(c => c.textContent.trim());
  log(Object.assign({ tipo: "cita", idioma: lang, etapa: etapas[k].es[0] }, d));
  const modEN = { "Virtual": "Online", "En persona": "In person" }, horEN = { "Mañana": "morning", "Tarde": "afternoon", "Noche": "evening", "Fin de semana": "weekend" };
  const lines = lang === "en" ? [
    "Hi Mónica 💜 I’d like to book my IMPULSO mentoring (free 20-min intro call).",
    `• Name: ${d.nombre}`, `• WhatsApp: ${d.telefono}`, `• I prefer: ${modEN[d.modalidad]}, ${horEN[d.horario]}`
  ] : [
    "Hola Mónica 💜 Quiero reservar mi mentoría IMPULSO (conversación inicial gratuita de 20 min).",
    `• Nombre: ${d.nombre}`, `• WhatsApp: ${d.telefono}`, `• Prefiero: ${d.modalidad}, ${d.horario === "Fin de semana" ? "el fin de semana" : "en la " + d.horario.toLowerCase()}`
  ];
  if (d.proyecto && d.proyecto.trim()) lines.push(L("• Quiero trabajar: ", "• I want to work on: ") + d.proyecto.trim());
  if (userTouched) lines.push(L("• Hoy me siento en la etapa: ", "• Today I feel I’m at: ") + etapas[k][lang][0]);
  if (marcadas.length) lines.push(L("• Me identifico con: ", "• This sounds like me: ") + marcadas.join("; "));
  window.location.href = wa(lines.join("\n"));
});

/* ---------- INVERSIÓN Y PAGOS (solo si la persona la abre) ---------- */
const precio = C.precio, cu = C.cuotas || {};
let plan = "completo";
const ZID = "IMP-" + Date.now().toString(36).toUpperCase().slice(-5);
const planTxt = () => plan === "cuotas" ? L(`en ${cu.numero} cuotas de ${money(cu.monto)}`, `in ${cu.numero} payments of ${money(cu.monto)}`) : L(`pago completo de ${money(precio)}`, `full payment of ${money(precio)}`);
function refreshPay() {
  if (!precio) return;
  const link = (C.stripe || {})[plan];
  $("#btn-tarjeta").href = link || wa(L(`Hola Mónica 💜 Quiero inscribirme en IMPULSO (${planTxt()}) y pagar con tarjeta.`, `Hi Mónica 💜 I’d like to sign up for IMPULSO (${planTxt()}) and pay by card.`));
  $("#tarjeta-note").textContent = link ? L("Pago seguro con tarjeta (Stripe).", "Secure card payment (Stripe).") : L("Te escribo por WhatsApp con tu enlace de pago seguro.", "I’ll text you a secure payment link on WhatsApp.");
  const z = C.zelle || { nombre: "Mindful Wellness & Coaching LLC", numero: "201-679-9969" };
  const monto = plan === "cuotas" ? money(cu.monto) : money(precio);
  $("#zelle-txt").innerHTML = L(`<b>¿Prefieres Zelle?</b> Envía <b>${monto}</b> a <b>${z.nombre}</b> al <b>${z.numero}</b>`, `<b>Prefer Zelle?</b> Send <b>${monto}</b> to <b>${z.nombre}</b> at <b>${z.numero}</b>`);
  if (cu.activo) { $("#btn-cuotas").textContent = L(`${cu.numero} cuotas de ${money(cu.monto)}`, `${cu.numero} payments of ${money(cu.monto)}`); $("#cuotas-line").textContent = L(`o ${cu.numero} cuotas de ${money(cu.monto)}`, `or ${cu.numero} payments of ${money(cu.monto)}`); }
}
if (precio) {
  $("#pay-on").hidden = false;
  $$(".js-precio").forEach(e => e.textContent = money(precio));
  if (cu.activo) { $("#seg").hidden = false; $("#cuotas-line").hidden = false; }
  $$("#seg button").forEach(b => b.addEventListener("click", () => { $$("#seg button").forEach(x => x.classList.toggle("on", x === b)); plan = b.dataset.v; refreshPay(); }));
  $("#pay-on").addEventListener("toggle", e => { if (e.target.open) log({ tipo: "ver_inversion" }); });
  $("#btn-tarjeta").addEventListener("click", () => log({ tipo: "tarjeta_inicio", plan }));
  $("#z-code").textContent = ZID;
  $("#z-copy").addEventListener("click", () => {
    const done = () => $("#z-copy").textContent = L("¡Copiado!", "Copied!");
    try { navigator.clipboard.writeText(ZID).then(done, () => window.getSelection().selectAllChildren($("#z-code"))); } catch (_) { window.getSelection().selectAllChildren($("#z-code")); }
  });
  $("#zelle-form").addEventListener("submit", e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    log(Object.assign({ tipo: "zelle", plan, codigo: ZID }, d));
    window.location.href = wa(L(
      [`Hola Mónica 💜 Acabo de pagar por Zelle mi inscripción en IMPULSO (${planTxt()}). Código ${ZID}.`, `• Nombre: ${d.nombre}`, `• WhatsApp: ${d.telefono}`, "Te adjunto el comprobante 👇"],
      [`Hi Mónica 💜 I just paid for IMPULSO by Zelle (${planTxt()}). Code ${ZID}.`, `• Name: ${d.nombre}`, `• WhatsApp: ${d.telefono}`, "Here’s my receipt 👇"]).join("\n"));
  });
}

/* ---------- ARRANQUE ---------- */
setLang(lang, false);

/* barra de lectura */
const rb = $("#readbar");
const onScroll = () => { const h = document.documentElement; rb.style.width = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight) * 100) + "%"; };
addEventListener("scroll", onScroll, { passive: true }); onScroll();

if ("IntersectionObserver" in window) {
  const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); } }), { threshold: .08 });
  $$(".reveal").forEach(el => ro.observe(el));

  // marca la sección activa en la navegación
  const links = $$(".secnav a, .nav ul a");
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
    const on = $(".secnav a.on"); if (on) on.scrollIntoView({ block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth" });
  }), { rootMargin: "-45% 0px -50% 0px" });
  ["que-es", "para-ti", "metodo", "llegas", "incluye", "coach", "agenda", "preguntas"].forEach(id => { const s = document.getElementById(id); if (s) so.observe(s); });

  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !timer && !userTouched && !reduce) timer = setInterval(() => showStage((k + 1) % 6), 4200);
    if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
  }), { threshold: .4 }).observe($("#loop"));

  const bar = $("#mbar"), seen = { hero: true, book: false };
  const upd = () => bar.classList.toggle("show", !seen.hero && !seen.book);
  new IntersectionObserver(es => es.forEach(e => { seen.hero = e.isIntersecting; upd(); })).observe($(".hero"));
  new IntersectionObserver(es => es.forEach(e => { seen.book = e.isIntersecting; upd(); })).observe($("#agenda"));
} else {
  $$(".reveal").forEach(el => el.classList.add("in"));
}
