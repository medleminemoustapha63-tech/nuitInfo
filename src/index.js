/*!
 * litha-coffee-loader
 * Un indicateur de chargement en forme de machine à café Litha Espresso.
 * Zéro dépendance · animations légères (surtout transform / opacity) · accessible.
 * Licence MIT
 */

const STYLE_ID = "litha-coffee-loader-style";
const H = 72; // hauteur intérieure du verre (unités SVG)

/* Recettes : couches du haut (surface) vers le bas, en unités SVG, + taux de remplissage max */
const DRINKS = {
  espresso: { fill: 0.5, layers: [["crema", 4], ["coffee", H]] },
  lungo: { fill: 0.75, layers: [["crema", 3], ["coffee", H]] },
  cappuccino: { fill: 0.9, layers: [["foam", 12], ["crema", 3], ["coffee", H]] },
  latte: { fill: 0.95, layers: [["foam", 8], ["coffee", 14], ["milk", H]] },
};

const I18N = {
  fr: {
    title: "Votre café se prépare",
    ready: "Votre café est prêt !",
    enjoy: "Bonne dégustation, et bonne nuit de code.",
    taste: "Déguster",
    close: "Fermer",
    error: "Oups, la machine s'est grippée",
    errorStep: "Le chargement a échoué. Réessayez dans un instant.",
    steps: [
      [0, "Mouture des grains…"],
      [20, "Tassage du café…"],
      [45, "Extraction en cours…"],
      [80, "La crema se forme…"],
    ],
    tips: [
      "Nos cafés sont torréfiés avec des granulés de bois.",
      "Ce café a traversé l'océan à bord d'un voilier-cargo.",
      "Les producteurs sont rémunérés équitablement.",
      "Nos emballages sont biosourcés.",
      "Une bonne pause café, c'est aussi une pause pour l'équipe.",
    ],
    humor: [
      "Pas de panique : même le serveur fait une pause café.",
      "Erreur 404 : sucre introuvable.",
      "Le barista termine son ticket Jira, encore un instant…",
      "Un espresso, c'est un sprint. Un lungo, c'est un marathon.",
      "On a proposé un git push --force au café. Il a refusé.",
      "Ce café compile plus vite que votre projet.",
    ],
    soundOn: "Activer le son",
    soundOff: "Couper le son",
    eco: (data, co2) => `${data} reçus · ≈ ${co2} CO₂e`,
    ecoTitle: "Estimation Sustainable Web Design v4 : 0,3 kWh par Go × 494 g CO₂e par kWh",
    units: ["o", "Ko", "Mo", "Go"],
    code: ["npm run brew", "git pull --beans", "await espresso()", "make coffee", "brew --strong", "git commit -m ☕", "npx grind", "sudo tamp -f"],
    sugar: [
      "Un sucre, bon choix.",
      "Deux sucres ? Vous codez tard ce soir.",
      "Trois sucres… le barista lève un sourcil.",
      "Quatre sucres ! C'est un café ou un sirop ?",
      "Stop ! Plus de sucre que de café 😅",
    ],
    sugars: (n) => n + (n > 1 ? " sucres" : " sucre"),
  },
  en: {
    title: "Brewing your coffee",
    ready: "Your coffee is ready!",
    enjoy: "Enjoy, and happy coding.",
    taste: "Enjoy",
    close: "Close",
    error: "Oops, the machine jammed",
    errorStep: "Loading failed. Please try again in a moment.",
    steps: [
      [0, "Grinding the beans…"],
      [20, "Tamping…"],
      [45, "Extracting…"],
      [80, "Building the crema…"],
    ],
    tips: [
      "Our beans are roasted with wood pellets.",
      "This coffee crossed the ocean on a sailing cargo ship.",
      "Farmers are paid fairly.",
      "Our packaging is bio-based.",
    ],
    humor: [
      "Don't panic: even the server takes a coffee break.",
      "Error 404: sugar not found.",
      "The barista is closing a Jira ticket, one moment…",
      "An espresso is a sprint. A lungo is a marathon.",
      "We suggested git push --force to the coffee. It declined.",
      "This coffee compiles faster than your project.",
    ],
    soundOn: "Turn sound on",
    soundOff: "Turn sound off",
    eco: (data, co2) => `${data} received · ≈ ${co2} CO₂e`,
    ecoTitle: "Sustainable Web Design v4 estimate: 0.3 kWh per GB × 494 g CO₂e per kWh",
    units: ["B", "KB", "MB", "GB"],
    code: ["npm run brew", "git pull --beans", "await espresso()", "make coffee", "brew --strong", "git commit -m ☕", "npx grind", "sudo tamp -f"],
    sugar: [
      "One sugar, good call.",
      "Two sugars? Late coding night.",
      "Three sugars… the barista raises an eyebrow.",
      "Four sugars! Coffee or syrup?",
      "Stop! More sugar than coffee 😅",
    ],
    sugars: (n) => n + (n > 1 ? " sugars" : " sugar"),
  },
};

const DEFAULTS = {
  drink: "espresso", // espresso | lungo | cappuccino | latte
  machine: "classique", // classique | vintage | barista | compacte | automatique | filtre | dosettes | distributeur | percolateur | moka | piston | pourover | siphon | coldbrew
  lang: "fr",
  title: null,
  readyText: null,
  eco: true, // compteur écologique : données reçues et CO₂ estimé (affiché seulement si des octets sont mesurés)
  reveal: "fade", // fin : "fade" (fondu) ou "flood" (le café inonde l'écran puis se retire et révèle le site)
  errorText: null, // titre affiché en cas d'échec
  steps: null,
  tips: null, // tableau de phrases, ou false pour masquer
  humor: true, // mêle des messages humoristiques aux anecdotes Litha
  tipInterval: 4000,
  beans: true, // grains de café qui tombent dans la machine pendant l'écoulement
  codeScreen: true, // l'écran de la machine affiche des « commandes » qui défilent pendant l'extraction
  sugar: true, // easter egg : cliquez sur la machine (ou touche S) pour ajouter un sucre
  sound: false, // ambiance sonore (bruit d'extraction + « ding »), désactivée par défaut
  soundToggle: true, // bouton 🔇/🔊 dans la fenêtre
  showPercent: true,
  closable: "done", // true | false | "done" (fermable seulement quand le café est prêt)
  autoClose: false, // false ou délai en ms après la fin
  container: null, // élément parent (document.body par défaut)
  inline: false, // true : affiché dans la page (dans container) au lieu d'une fenêtre modale
  theme: {}, // couleurs Litha par défaut ; à changer : { body, accent, glow, coffee, crema, foam, milk, card, ink }
  onDone: null,
  onError: null,
  onClose: null,
  onSugar: null,
};

const CSS = `
.litha-ov{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;
 background:rgba(20,12,8,.55);backdrop-filter:blur(3px);opacity:0;transition:opacity .3s}
.litha-ov.is-open{opacity:1}
.litha-ov.litha-inline{position:relative;inset:auto;z-index:auto;display:block;padding:0;background:none;backdrop-filter:none;opacity:1}
.litha-inline .litha-card{margin:0 auto;transform:none}
.litha-card{--litha-body:#165c2e;--litha-accent:#165c2e;--litha-glow:#c5831a;--litha-coffee:#4a2c1a;--litha-crema:#c98b4f;
 --litha-foam:#efe1cf;--litha-milk:#e2c7a6;--litha-card:#fef6ec;--litha-ink:#000a0a;
 box-sizing:border-box;width:min(360px,100%);max-height:100%;overflow:auto;background:var(--litha-card);color:var(--litha-ink);border-radius:22px;
 padding:22px 22px 18px;box-shadow:0 30px 80px rgba(0,0,0,.35);text-align:center;
 font:15px/1.45 Poppins,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;transform:translateY(16px) scale(.97);
 transition:transform .35s cubic-bezier(.2,.9,.3,1.2)}
.litha-ov.is-open .litha-card{transform:none}
.litha-card:focus{outline:none}
.litha-t{margin:0 0 2px;padding:0 34px;font-size:19px;font-weight:700}
.litha-step{margin:0;min-height:1.45em;opacity:.8}
.litha-svg{display:block;width:100%;max-width:240px;margin:6px auto 4px;overflow:visible}
.litha-bar{height:8px;border-radius:8px;background:color-mix(in srgb,var(--litha-ink) 12%,transparent);overflow:hidden}
.litha-bar i{display:block;height:100%;width:100%;background:var(--litha-accent);transform-origin:left;transform:scaleX(0)}
.litha-eco{margin-top:4px;font-size:12.5px;color:var(--litha-accent);font-variant-numeric:tabular-nums;min-height:1.3em}
.litha-eco:empty{display:none}
.litha-flood{position:fixed;inset:0;z-index:2147483001;pointer-events:none;overflow:hidden}
.litha-flood svg{position:absolute;left:0;width:200%;height:40px;top:-38px}
.litha-meta{display:flex;justify-content:space-between;gap:8px;margin-top:6px;font-size:13px;opacity:.75}
.litha-tip{margin:12px 0 0;font-size:13px;min-height:2.9em;opacity:.85;transition:opacity .4s}
.litha-tip.is-out{opacity:0}
.litha-btn{margin-top:12px;min-height:44px;padding:0 22px;border:0;border-radius:999px;cursor:pointer;
 background:var(--litha-accent);color:#fff;font:600 15px system-ui,sans-serif;display:none}
.litha-btn:focus-visible,.litha-x:focus-visible{outline:3px solid var(--litha-ink);outline-offset:2px}
.litha-x{position:absolute;top:10px;right:10px;width:40px;height:40px;border:0;border-radius:50%;
 background:transparent;color:inherit;font-size:22px;cursor:pointer;display:none}
.litha-card{position:relative}
.litha-snd{position:absolute;top:10px;left:10px;width:40px;height:40px;border:0;border-radius:50%;
 background:transparent;color:inherit;font-size:18px;cursor:pointer}
.litha-done .litha-snd,.litha-error .litha-snd{display:none}
.litha-snd:focus-visible{outline:3px solid var(--litha-ink);outline-offset:2px}
.litha-beans ellipse{opacity:0}
.litha-sugar-on .litha-svg{cursor:pointer}
.litha-sugar-on .litha-machine:hover .litha-screen{fill:#1b1b1b}
.litha-cube{animation:litha-drop .75s cubic-bezier(.5,0,.9,.6) forwards}
.litha-code{transition:opacity .2s}
.litha-done .litha-code,.litha-error .litha-code{opacity:0}
.litha-pouring .litha-beans ellipse{animation:litha-bean 1.2s ease-in infinite}
.litha-pouring .litha-beans ellipse:nth-child(2){animation-delay:.4s}
.litha-pouring .litha-beans ellipse:nth-child(3){animation-delay:.8s}
.litha-done .litha-btn,.litha-error .litha-btn,.litha-closable .litha-x,.litha-error .litha-x{display:inline-block}
.litha-noclose.litha-done .litha-btn{display:none}
.litha-error .litha-bar i{background:#b3261e}
.litha-error .litha-led{fill:#b3261e}
.litha-error .litha-tip{display:none}
.litha-liquid{transition:transform .25s linear}
.litha-stream{stroke-dasharray:6 6;animation:litha-flow .35s linear infinite;opacity:0;transition:opacity .3s}
.litha-pouring .litha-stream{opacity:1}
.litha-steam path{opacity:0}
.litha-done .litha-steam path{animation:litha-steam 2.4s ease-in-out infinite}
.litha-done .litha-steam path:nth-child(2){animation-delay:.8s}
.litha-done .litha-steam path:nth-child(3){animation-delay:1.6s}
.litha-led{transition:fill .3s}
.litha-pouring .litha-led{animation:litha-blink 1s steps(2) infinite}
.litha-cup{transition:transform .7s cubic-bezier(.3,.9,.3,1.15)}
.litha-done .litha-cup{transform:translateY(2px)}
.litha-pouring .litha-machine{animation:litha-hum .18s linear infinite}
@keyframes litha-flow{to{stroke-dashoffset:-12}}
@keyframes litha-steam{0%{opacity:0;transform:translateY(6px)}40%{opacity:.7}100%{opacity:0;transform:translateY(-18px)}}
@keyframes litha-blink{50%{fill:var(--litha-body)}}
@keyframes litha-bean{0%{opacity:0;transform:translateY(-20px) rotate(0)}20%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translateY(0) rotate(160deg)}}
@keyframes litha-drop{0%{transform:translateY(0) rotate(0)}70%{transform:translateY(62px) rotate(70deg);opacity:1}100%{transform:translateY(70px) rotate(90deg);opacity:0}}
@keyframes litha-hum{50%{transform:translateX(.6px)}}
@media (prefers-reduced-motion:reduce){
 .litha-ov,.litha-card,.litha-liquid,.litha-tip{transition:none}
 .litha-stream,.litha-steam path,.litha-led,.litha-machine,.litha-beans ellipse{animation:none!important}
 .litha-pouring .litha-beans ellipse{opacity:0}
 .litha-cube{animation:none;opacity:0}
 .litha-cup{transition:none}
 .litha-done .litha-steam path{opacity:.5}
}`;

function injectStyle(doc) {
  if (doc.getElementById(STYLE_ID)) return;
  const s = doc.createElement("style");
  s.id = STYLE_ID;
  s.textContent = CSS;
  doc.head.appendChild(s);
}

function interleave(a, b) {
  const out = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (i < a.length) out.push(a[i]);
    if (i < b.length) out.push(b[i]);
  }
  return out;
}

// Empreinte carbone d'un transfert de données, Sustainable Web Design Model v4 :
// énergie opérationnelle 0,194 kWh/Go + intrinsèque 0,106 kWh/Go = 0,300 kWh/Go,
// intensité carbone mondiale moyenne 494 g CO₂e/kWh (sustainablewebdesign.org/estimating-digital-emissions).
export const SWD = { kWhPerGB: 0.3, gramsPerKWh: 494 };
export function co2FromBytes(bytes) {
  return (Math.max(0, bytes) / 1e9) * SWD.kWhPerGB * SWD.gramsPerKWh;
}

let uid = 0;


/* Modèles de machine. Zone commune : groupe et porte-filtre (x 94-146, y 120-145), verre (x 91-149, y 150-222),
   plateau d'égouttage (y 222-234). Ainsi le filet, le verre, la vapeur et le sucre restent alignés sur tous les modèles. */
const LABEL = (x, y, size = 15) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" letter-spacing="2" fill="#fff" opacity=".92" font-family="system-ui,sans-serif">LITHA</text>
   <text x="${x}" y="${y + size * 0.85}" text-anchor="middle" font-size="${size * 0.47}" letter-spacing="1.5" fill="#fff" opacity=".55" font-family="system-ui,sans-serif">ESPRESSO</text>`;

// Groupe d'infusion + porte-filtre avec sa poignée (l'élément qui fait reconnaître une machine à espresso)
const PORTAFILTER = (id) => `
    <rect x="92" y="118" width="56" height="9" rx="3" fill="url(#${id}-chrome)"/>
    <path d="M97 127h46l-3 6h-40z" fill="url(#${id}-chrome)"/>
    <path d="M99 133h42l-5 9h-32z" fill="#2a2a2a"/>
    <path d="M100 136L52 128" stroke="#151515" stroke-width="8" stroke-linecap="round"/>
    <path d="M60 128.5L52 127.3" stroke="#fff" stroke-opacity=".18" stroke-width="2" stroke-linecap="round"/>
    <rect x="108" y="141" width="8" height="5" rx="1" fill="url(#${id}-chrome)"/><rect x="124" y="141" width="8" height="5" rx="1" fill="url(#${id}-chrome)"/>`;

// Bec simple d'une machine à capsules
const NOZZLE = (id) => `
    <rect x="100" y="122" width="40" height="12" rx="4" fill="url(#${id}-chrome)"/>
    <rect x="108" y="134" width="8" height="11" rx="2" fill="url(#${id}-chrome)"/><rect x="124" y="134" width="8" height="11" rx="2" fill="url(#${id}-chrome)"/>`;

const FEET = (xs) => xs.map((x) => `<rect x="${x}" y="236" width="18" height="6" rx="2" fill="#1b1b1b"/>`).join("");


// Ardoise de café (pour les méthodes manuelles) : affiche le pourcentage, les commandes et le voyant
const CHALK = (id, x, y, w = 50, h = 58, easel = true) => `
    ${easel ? `<path d="M${x + 8} ${y + h} L${x + 2} ${y + h + 26} M${x + w - 8} ${y + h} L${x + w - 2} ${y + h + 26}" stroke="#7a5230" stroke-width="3" stroke-linecap="round"/>` : ""}
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#8a5a35"/>
    <rect class="litha-screen" x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="2" fill="#26302b"/>
    <clipPath id="${id}-scr"><rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}"/></clipPath>
    <text class="litha-code" clip-path="url(#${id}-scr)" x="${x + 6}" y="${y + 15}" font-size="5" font-family="monospace" fill="#ece6d6" opacity=".85">$ _</text>
    <text class="litha-pct" x="${x + w / 2}" y="${y + h - 17}" text-anchor="middle" font-size="13" font-weight="700" font-family="monospace" fill="#f3d9a4">0%</text>
    <text x="${x + w / 2}" y="${y + h - 7}" text-anchor="middle" font-size="5.5" letter-spacing="1.4" fill="#ece6d6" opacity=".7" font-family="system-ui,sans-serif">LITHA</text>
    <circle class="litha-led" cx="${x + w - 8}" cy="${y + 9}" r="2.6" fill="var(--litha-glow)"/>`;

// Plan de travail en bois (remplace le plateau d'égouttage)
const COUNTER = `
    <rect x="22" y="222" width="196" height="14" rx="3" fill="#8a5a35"/>
    <rect x="22" y="222" width="196" height="3" rx="1.5" fill="#fff" opacity=".18"/>`;

// Écran numérique compact (machines électriques)
const SCREEN = (id, x, y, w, h, size = 11) => `
    <rect class="litha-screen" x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#0d0d0d"/>
    <clipPath id="${id}-scr"><rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 6}" rx="2"/></clipPath>
    <text class="litha-code" clip-path="url(#${id}-scr)" x="${x + 5}" y="${y + 11}" font-size="5.5" font-family="monospace" fill="#5cc06b">$ _</text>
    <text class="litha-pct" x="${x + w / 2}" y="${y + h - 6}" text-anchor="middle" font-size="${size}" font-family="monospace" fill="var(--litha-glow)">0%</text>`;

const WATER = "#bfe3f5";
const DRIP = "stroke-dasharray:2.5 9";

const MACHINES = {
  classique: {
    label: "Classique",
    beans: [172, 182, 192],
    draw: (id) => `
    ${FEET([44, 178])}
    <rect x="32" y="12" width="176" height="226" rx="14" fill="var(--litha-body)"/>
    <rect x="32" y="12" width="176" height="226" rx="14" fill="url(#${id}-shine)"/>
    <rect x="36" y="8" width="168" height="7" rx="3" fill="url(#${id}-chrome)"/>
    <rect x="46" y="116" width="148" height="106" rx="10" fill="#000" opacity=".32"/>
    <rect x="46" y="116" width="148" height="10" rx="5" fill="#000" opacity=".25"/>
    <rect class="litha-screen" x="48" y="34" width="70" height="38" rx="6" fill="#0d0d0d" stroke="#000" stroke-opacity=".4"/>
    <clipPath id="${id}-scr"><rect x="51" y="37" width="64" height="32" rx="4"/></clipPath>
    <text class="litha-code" clip-path="url(#${id}-scr)" x="55" y="47" font-size="6.5" font-family="monospace" fill="#5cc06b">$ _</text>
    <text class="litha-pct" x="83" y="64" text-anchor="middle" font-size="13" font-family="monospace" fill="var(--litha-glow)">0%</text>
    ${LABEL(164, 52)}
    <circle class="litha-led" cx="58" cy="92" r="5" fill="var(--litha-glow)"/>
    <circle cx="76" cy="92" r="5" fill="#fff" opacity=".2"/>
    <circle cx="164" cy="92" r="9" fill="url(#${id}-chrome)"/><circle cx="164" cy="92" r="4" fill="#2a2a2a"/>
    <path d="M186 112v52q0 6 5 8" fill="none" stroke="url(#${id}-chrome)" stroke-width="4" stroke-linecap="round"/>
    ${PORTAFILTER(id)}`,
  },

  vintage: {
    label: "Vintage",
    beans: [166, 176, 186],
    draw: (id) => `
    ${FEET([58, 164])}
    <rect x="54" y="112" width="132" height="126" rx="8" fill="var(--litha-body)"/>
    <rect x="54" y="112" width="132" height="126" rx="8" fill="url(#${id}-shine)"/>
    <rect x="64" y="128" width="112" height="94" rx="8" fill="#000" opacity=".32"/>
    <path d="M44 60C44 14 196 14 196 60Z" fill="var(--litha-body)"/>
    <path d="M44 60C44 14 196 14 196 60Z" fill="url(#${id}-shine)"/>
    <path d="M60 50C68 30 96 22 120 21" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="5" stroke-linecap="round"/>
    <rect x="112" y="8" width="16" height="13" rx="3" fill="url(#${id}-chrome)"/>
    <circle cx="120" cy="7" r="7.5" fill="var(--litha-accent)"/><circle cx="117.5" cy="4.5" r="2.2" fill="#fff" opacity=".5"/>
    ${LABEL(120, 44, 13)}
    <rect x="38" y="57" width="164" height="9" rx="4" fill="url(#${id}-chrome)"/>
    <rect x="46" y="64" width="148" height="52" rx="6" fill="var(--litha-body)"/>
    <path d="M56 70v40M64 70v40M176 70v40M184 70v40" stroke="url(#${id}-chrome)" stroke-opacity=".7" stroke-width="3"/>
    <circle cx="92" cy="89" r="19" fill="#f6f1e7" stroke="url(#${id}-chrome)" stroke-width="4"/>
    <path d="M80 85a12 12 0 0 1 24 0" fill="none" stroke="var(--litha-accent)" stroke-width="2.5" stroke-opacity=".7"/>
    <path d="M92 89l-6-6" stroke="#2b1d16" stroke-width="1.5" stroke-linecap="round"/><circle cx="92" cy="89" r="2" fill="#2b1d16"/>
    <text class="litha-pct" x="92" y="101" text-anchor="middle" font-size="9" font-weight="700" font-family="monospace" fill="#2b1d16">0%</text>
    <rect class="litha-screen" x="118" y="74" width="50" height="24" rx="3" fill="#1d1712" stroke="url(#${id}-chrome)" stroke-width="2"/>
    <clipPath id="${id}-scr"><rect x="120" y="76" width="46" height="20"/></clipPath>
    <text class="litha-code" clip-path="url(#${id}-scr)" x="122" y="89" font-size="5.5" font-family="monospace" fill="#e9c46a">$ _</text>
    <circle class="litha-led" cx="128" cy="107" r="4" fill="var(--litha-glow)"/>
    <circle cx="140" cy="107" r="4" fill="#fff" opacity=".2"/>
    <rect x="40" y="112" width="160" height="7" rx="3" fill="url(#${id}-chrome)"/>
    <path d="M146 121L200 100" stroke="url(#${id}-chrome)" stroke-width="6" stroke-linecap="round"/>
    <path d="M196 101.5L214 94.5" stroke="#1b1b1b" stroke-width="10" stroke-linecap="round"/>
    <circle cx="216" cy="94" r="7" fill="var(--litha-accent)"/>
    ${PORTAFILTER(id)}`,
  },

  barista: {
    label: "Barista",
    beans: [176, 186, 196],
    draw: (id) => `
    ${FEET([22, 200])}
    <rect x="40" y="6" width="17" height="15" rx="3" fill="#fbf8f3" stroke="#bdb6ad"/><rect x="61" y="6" width="17" height="15" rx="3" fill="#fbf8f3" stroke="#bdb6ad"/>
    <rect x="12" y="20" width="216" height="9" rx="3" fill="url(#${id}-chrome)"/>
    <rect x="10" y="28" width="220" height="210" rx="10" fill="var(--litha-body)"/>
    <rect x="10" y="28" width="220" height="210" rx="10" fill="url(#${id}-shine)"/>
    <rect x="22" y="116" width="196" height="106" rx="10" fill="#000" opacity=".32"/>
    ${LABEL(42, 52, 12)}
    <rect class="litha-screen" x="70" y="38" width="100" height="28" rx="4" fill="#0d0d0d"/>
    <clipPath id="${id}-scr"><rect x="73" y="41" width="70" height="22"/></clipPath>
    <text class="litha-code" clip-path="url(#${id}-scr)" x="76" y="55" font-size="6.5" font-family="monospace" fill="#5cc06b">$ _</text>
    <text class="litha-pct" x="166" y="56" text-anchor="end" font-size="11" font-family="monospace" fill="var(--litha-glow)">0%</text>
    <circle class="litha-led" cx="90" cy="84" r="5.5" fill="var(--litha-glow)"/>
    <circle cx="110" cy="84" r="5.5" fill="#fff" opacity=".22"/><circle cx="130" cy="84" r="5.5" fill="#fff" opacity=".22"/><circle cx="150" cy="84" r="5.5" fill="#fff" opacity=".22"/>
    <circle cx="198" cy="58" r="15" fill="#f6f1e7" stroke="url(#${id}-chrome)" stroke-width="3"/>
    <path d="M198 58l8-7" stroke="#2b1d16" stroke-width="2" stroke-linecap="round"/><circle cx="198" cy="58" r="2" fill="#2b1d16"/>
    <circle cx="32" cy="98" r="7" fill="url(#${id}-chrome)"/>
    <path d="M32 106V176q0 6 6 8" fill="none" stroke="url(#${id}-chrome)" stroke-width="4" stroke-linecap="round"/>
    <rect x="12" y="104" width="216" height="9" rx="3" fill="url(#${id}-chrome)" opacity=".85"/>
    ${PORTAFILTER(id)}`,
  },

  compacte: {
    label: "Compacte",
    beans: [176, 184, 192],
    draw: (id) => `
    ${FEET([76, 146])}
    <rect x="164" y="26" width="30" height="196" rx="8" fill="#d9eef8" opacity=".7" stroke="#9cc3d8" stroke-width="2"/>
    <rect x="167" y="96" width="24" height="122" rx="6" fill="#8fc1dd" opacity=".6"/>
    <path d="M170 34v60" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>
    <rect x="68" y="10" width="104" height="228" rx="24" fill="var(--litha-body)"/>
    <rect x="68" y="10" width="104" height="228" rx="24" fill="url(#${id}-shine)"/>
    <rect x="80" y="2" width="80" height="16" rx="8" fill="url(#${id}-chrome)"/>
    <path d="M96 4q24-12 48 0" fill="none" stroke="url(#${id}-chrome)" stroke-width="5" stroke-linecap="round"/>
    <circle class="litha-screen" cx="120" cy="52" r="25" fill="#0d0d0d" stroke="url(#${id}-chrome)" stroke-width="3"/>
    <clipPath id="${id}-scr"><circle cx="120" cy="52" r="21"/></clipPath>
    <text class="litha-code" clip-path="url(#${id}-scr)" x="120" y="46" text-anchor="middle" font-size="5" font-family="monospace" fill="#5cc06b">$ _</text>
    <text class="litha-pct" x="120" y="62" text-anchor="middle" font-size="12" font-family="monospace" fill="var(--litha-glow)">0%</text>
    ${LABEL(120, 94, 11)}
    <circle class="litha-led" cx="112" cy="112" r="3.5" fill="var(--litha-glow)"/>
    <circle cx="128" cy="112" r="3.5" fill="#fff" opacity=".22"/>
    <rect x="80" y="128" width="80" height="94" rx="8" fill="#000" opacity=".32"/>
    ${NOZZLE(id)}`,
  },
  automatique: {
    label: "Automatique",
    beans: [92, 102, 112],
    ownTray: true,
    draw: (id) => `
    ${FEET([62, 162])}
    <path d="M190 16L206 26V222L190 232Z" fill="var(--litha-body)"/>
    <path d="M190 16L206 26V222L190 232Z" fill="#000" opacity=".35"/>
    <rect x="48" y="8" width="144" height="226" rx="12" fill="var(--litha-body)"/>
    <rect x="48" y="8" width="144" height="226" rx="12" fill="url(#${id}-shine)"/>
    <rect x="58" y="10" width="124" height="12" rx="6" fill="#fff" opacity=".1"/>
    <rect x="58" y="28" width="124" height="46" rx="7" fill="#0b0b0b" opacity=".85"/>
    <rect class="litha-screen" x="64" y="33" width="66" height="36" rx="4" fill="#111"/>
    <clipPath id="${id}-scr"><rect x="67" y="36" width="60" height="30" rx="3"/></clipPath>
    <text class="litha-code" clip-path="url(#${id}-scr)" x="70" y="45" font-size="6" font-family="monospace" fill="#5cc06b">$ _</text>
    <text class="litha-pct" x="97" y="62" text-anchor="middle" font-size="12" font-family="monospace" fill="var(--litha-glow)">0%</text>
    <circle class="litha-led" cx="144" cy="42" r="4.5" fill="var(--litha-glow)"/>
    <circle cx="162" cy="42" r="4.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>
    <circle cx="144" cy="60" r="4.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>
    <circle cx="162" cy="60" r="4.5" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>
    <rect x="60" y="82" width="120" height="140" rx="8" fill="#000" opacity=".34"/>
    <path d="M60 86h120" stroke="#000" stroke-opacity=".35" stroke-width="6"/>
    <path d="M92 80h56l-6 46H98z" fill="url(#${id}-chrome)"/>
    <path d="M96 84h48" stroke="#fff" stroke-opacity=".8" stroke-width="1.5"/>
    <text x="120" y="100" text-anchor="middle" font-size="8.5" font-weight="700" letter-spacing="1.2" fill="#2b2b2b" font-family="system-ui,sans-serif">LITHA</text>
    <text x="120" y="108" text-anchor="middle" font-size="4.5" letter-spacing="1" fill="#2b2b2b" opacity=".75" font-family="system-ui,sans-serif">ESPRESSO</text>
    <rect x="106" y="122" width="11" height="24" rx="4" fill="url(#${id}-chrome)"/>
    <rect x="123" y="122" width="11" height="24" rx="4" fill="url(#${id}-chrome)"/>
    <rect x="70" y="96" width="9" height="34" rx="3" fill="#1a1a1a"/>
    <path d="M74.5 130v22" stroke="url(#${id}-chrome)" stroke-width="4" stroke-linecap="round"/>
    <path d="M54 206h132l4 20H50z" fill="#1c1c1c"/>
    <path d="M56 206h128" stroke="#fff" stroke-opacity=".18" stroke-width="1.5"/>
    ${Array.from({ length: 13 }, (_, i) => `<path d="M${62 + i * 9.5} 222l7-12" stroke="#000" stroke-opacity=".75" stroke-width="3.5" stroke-linecap="round"/>`).join("")}
    ${Array.from({ length: 13 }, (_, i) => `<path d="M${63 + i * 9.5} 220l5-9" stroke="#fff" stroke-opacity=".12" stroke-width="1" stroke-linecap="round"/>`).join("")}`,
  },
  filtre: {
    label: "Cafetière filtre",
    beans: [176, 186, 196],
    ownTray: true,
    streams: ["M120 108V222"],
    draw: (id) => `
    <rect x="148" y="16" width="58" height="218" rx="10" fill="var(--litha-body)"/>
    <rect x="148" y="16" width="58" height="218" rx="10" fill="url(#${id}-shine)"/>
    <rect x="159" y="66" width="36" height="70" rx="5" fill="${WATER}" opacity=".35" stroke="#fff" stroke-opacity=".3"/>
    <rect x="161" y="96" width="32" height="38" rx="4" fill="${WATER}" opacity=".7"/>
    <path d="M165 72v26" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>
    ${SCREEN(id, 156, 146, 42, 34, 10)}
    <rect x="52" y="16" width="154" height="46" rx="10" fill="var(--litha-body)"/>
    <rect x="52" y="16" width="154" height="46" rx="10" fill="url(#${id}-shine)"/>
    ${LABEL(100, 38, 12)}
    <path d="M86 62h68l-14 38h-40z" fill="var(--litha-body)"/>
    <path d="M86 62h68l-14 38h-40z" fill="#fff" opacity=".1"/>
    <path d="M92 66h56" stroke="#000" stroke-opacity=".3" stroke-width="2"/>
    <rect x="115" y="100" width="10" height="8" rx="2" fill="#1b1b1b"/>
    <rect x="52" y="222" width="154" height="14" rx="5" fill="var(--litha-body)"/>
    <rect x="82" y="218" width="76" height="6" rx="3" fill="#1b1b1b"/>
    <circle class="litha-led" cx="186" cy="229" r="3.5" fill="var(--litha-glow)"/>`,
  },

  dosettes: {
    label: "Machine à dosettes",
    beans: [176, 186, 196],
    ownTray: true,
    streams: ["M112 124V222", "M128 124V222"],
    draw: (id) => `
    <rect x="186" y="54" width="20" height="150" rx="10" fill="${WATER}" opacity=".55" stroke="#9cc3d8"/>
    <rect x="188" y="110" width="16" height="90" rx="8" fill="${WATER}"/>
    <rect x="132" y="40" width="64" height="194" rx="28" fill="var(--litha-body)"/>
    <rect x="132" y="40" width="64" height="194" rx="28" fill="url(#${id}-shine)"/>
    <rect x="54" y="24" width="146" height="94" rx="46" fill="var(--litha-body)"/>
    <rect x="54" y="24" width="146" height="94" rx="46" fill="url(#${id}-shine)"/>
    <path d="M84 30q46-12 92 0" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="2"/>
    <circle class="litha-led" cx="108" cy="38" r="4.5" fill="var(--litha-glow)"/>
    <circle cx="126" cy="38" r="4.5" fill="#fff" opacity=".25"/><circle cx="144" cy="38" r="4.5" fill="#fff" opacity=".25"/>
    <rect class="litha-screen" x="70" y="54" width="74" height="32" rx="16" fill="#0d0d0d"/>
    <clipPath id="${id}-scr"><rect x="78" y="57" width="58" height="26" rx="12"/></clipPath>
    <text class="litha-code" clip-path="url(#${id}-scr)" x="82" y="66" font-size="5.5" font-family="monospace" fill="#5cc06b">$ _</text>
    <text class="litha-pct" x="107" y="80" text-anchor="middle" font-size="11" font-family="monospace" fill="var(--litha-glow)">0%</text>
    ${LABEL(172, 70, 10)}
    <rect x="98" y="110" width="44" height="14" rx="7" fill="url(#${id}-chrome)"/>
    <rect x="48" y="216" width="154" height="20" rx="10" fill="var(--litha-body)"/>
    <rect x="74" y="212" width="92" height="9" rx="4" fill="url(#${id}-chrome)"/>
    <path d="M82 216.5h76" stroke="#6f6c68" stroke-width="1.3" stroke-dasharray="7 3"/>`,
  },

  distributeur: {
    label: "Distributeur",
    beans: [190, 200, 208],
    ownTray: true,
    streams: ["M120 140V222"],
    draw: (id) => `
    ${FEET([34, 188])}
    <rect x="24" y="4" width="192" height="234" rx="8" fill="var(--litha-body)"/>
    <rect x="24" y="4" width="192" height="234" rx="8" fill="url(#${id}-shine)"/>
    <rect x="24" y="4" width="192" height="22" rx="8" fill="var(--litha-accent)"/>
    <text x="120" y="19" text-anchor="middle" font-size="10" font-weight="700" letter-spacing="3" fill="#fff" font-family="system-ui,sans-serif">LITHA CAFÉ</text>
    <rect x="36" y="34" width="106" height="84" rx="4" fill="#f7f0e4"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="44" y="${42 + i * 19}" width="12" height="12" rx="3" fill="${["var(--litha-coffee)", "var(--litha-crema)", "var(--litha-milk)", "#7a4a2a"][i]}"/>
    <rect x="62" y="${43 + i * 19}" width="${[48, 40, 54, 36][i]}" height="4" rx="2" fill="#2b1d16" opacity=".7"/>
    <rect x="62" y="${50 + i * 19}" width="30" height="3" rx="1.5" fill="#2b1d16" opacity=".35"/>
    <text x="134" y="${52 + i * 19}" text-anchor="end" font-size="7" font-weight="700" fill="#2b1d16" font-family="system-ui,sans-serif">${i + 1}</text>`).join("")}
    ${SCREEN(id, 150, 34, 56, 30, 11)}
    ${Array.from({ length: 9 }, (_, i) => `<rect x="${156 + (i % 3) * 16}" y="${72 + Math.floor(i / 3) * 12}" width="12" height="8" rx="2" fill="#fff" opacity=".22"/>`).join("")}
    <rect x="196" y="72" width="4" height="30" rx="2" fill="#000" opacity=".6"/>
    <rect x="62" y="124" width="116" height="104" rx="6" fill="#000" opacity=".5"/>
    <rect x="68" y="127" width="104" height="3" rx="1.5" fill="#ffd9a0" opacity=".85"/>
    <circle class="litha-led" cx="166" cy="137" r="3.5" fill="var(--litha-glow)"/>
    <rect x="112" y="130" width="16" height="10" rx="2" fill="url(#${id}-chrome)"/>
    <rect x="70" y="220" width="100" height="7" rx="2" fill="url(#${id}-chrome)"/>
    <path d="M76 223.5h88" stroke="#6f6c68" stroke-width="1.2" stroke-dasharray="6 3"/>`,
  },

  percolateur: {
    label: "Percolateur",
    beans: [176, 186, 196],
    ownTray: true,
    streams: ["M120 146V222"],
    draw: (id) => `
    ${COUNTER}
    <path d="M84 130L78 222M156 130L162 222" stroke="#2a2a2a" stroke-width="5" stroke-linecap="round"/>
    <path d="M72 42h-8v34h8M168 42h8v34h-8" fill="none" stroke="#1b1b1b" stroke-width="6" stroke-linejoin="round"/>
    <rect x="78" y="20" width="84" height="104" rx="10" fill="url(#${id}-steel)"/>
    <path d="M76 22Q120 -2 164 22Z" fill="url(#${id}-chrome)"/>
    <rect x="114" y="2" width="12" height="9" rx="3" fill="#1b1b1b"/>
    <text x="134" y="44" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="2" fill="#3a3a3a" opacity=".75" font-family="system-ui,sans-serif">LITHA</text>
    <rect x="88" y="30" width="7" height="86" rx="3.5" fill="#fff" opacity=".5" stroke="#8d8a85"/>
    <rect x="89" y="62" width="5" height="53" rx="2.5" fill="var(--litha-coffee)"/>
    ${SCREEN(id, 104, 60, 48, 32, 11)}
    <rect x="74" y="120" width="92" height="12" rx="4" fill="#2a2a2a"/>
    <circle class="litha-led" cx="152" cy="126" r="3" fill="var(--litha-glow)"/>
    <rect x="113" y="130" width="14" height="10" rx="2" fill="url(#${id}-chrome)"/>
    <path d="M127 133l12-7" stroke="#1b1b1b" stroke-width="4" stroke-linecap="round"/>
    <rect x="116" y="138" width="8" height="8" rx="1.5" fill="url(#${id}-chrome)"/>`,
  },

  moka: {
    label: "Cafetière italienne",
    beans: [184, 194, 204],
    ownTray: true,
    streams: ["M120 82C121 120 119 160 119 222"],
    draw: (id) => `
    ${COUNTER}
    ${CHALK(id, 166, 112, 50, 58)}
    <g transform="translate(90 60) rotate(38)">
      <path d="M-22 8C-42 10 -42 40 -20 40" fill="none" stroke="#1b1b1b" stroke-width="7" stroke-linecap="round"/>
      <path d="M-24 48H24L20 92H-20Z" fill="url(#${id}-chrome)"/>
      <path d="M-8 48l-2 44M8 48l2 44" stroke="#000" stroke-opacity=".18" stroke-width="1.5"/>
      <rect x="-17" y="41" width="34" height="8" fill="#8d8a85"/>
      <path d="M-17 42H17L22 4H-22Z" fill="url(#${id}-chrome)"/>
      <path d="M-6 42l-2 -38M6 42l2 -38" stroke="#000" stroke-opacity=".18" stroke-width="1.5"/>
      <path d="M18 6L34 -4L26 10Z" fill="url(#${id}-chrome)"/>
      <path d="M-23 4Q0 -10 23 4Z" fill="#cfcbc5"/>
      <rect x="-5" y="-14" width="10" height="9" rx="2" fill="#1b1b1b"/>
    </g>`,
  },

  piston: {
    label: "Cafetière à piston",
    beans: [184, 194, 204],
    ownTray: true,
    streams: ["M121 78C121 120 120 160 119 222"],
    draw: (id) => `
    ${COUNTER}
    ${CHALK(id, 166, 112, 50, 58)}
    <g transform="translate(92 62) rotate(42)">
      <path d="M-22 14h-14v48h14" fill="none" stroke="#1b1b1b" stroke-width="6" stroke-linejoin="round"/>
      <rect x="-22" y="0" width="44" height="84" rx="3" fill="#dff1f8" opacity=".5"/>
      <rect x="-20" y="34" width="40" height="48" fill="var(--litha-coffee)" opacity=".9"/>
      <rect x="-20" y="30" width="40" height="5" fill="var(--litha-crema)" opacity=".8"/>
      <rect x="-22" y="0" width="44" height="84" rx="3" fill="none" stroke="url(#${id}-chrome)" stroke-width="3"/>
      <path d="M-14 6v70" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>
      <rect x="-24" y="80" width="48" height="8" rx="2" fill="url(#${id}-chrome)"/>
      <rect x="-24" y="-6" width="48" height="8" rx="2" fill="url(#${id}-chrome)"/>
      <path d="M20 -4L30 -10L24 4Z" fill="url(#${id}-chrome)"/>
      <path d="M0 -34V30" stroke="#8d8a85" stroke-width="3.5"/>
      <rect x="-18" y="26" width="36" height="4" rx="1" fill="#8d8a85"/>
      <circle cx="0" cy="-38" r="6" fill="#1b1b1b"/>
    </g>`,
  },

  pourover: {
    label: "Filtre à la main",
    beans: [40, 50, 60],
    ownTray: true,
    streams: ["M120 151V222"],
    draw: (id) => `
    ${COUNTER}
    ${CHALK(id, 22, 112, 50, 58)}
    <path d="M196 64q14 0 14 14t-14 14" fill="none" stroke="#1b1b1b" stroke-width="5"/>
    <rect x="150" y="50" width="48" height="48" rx="12" fill="var(--litha-body)"/>
    <rect x="150" y="50" width="48" height="48" rx="12" fill="url(#${id}-shine)"/>
    <rect x="158" y="42" width="32" height="10" rx="4" fill="var(--litha-body)"/>
    <circle cx="174" cy="40" r="4" fill="#1b1b1b"/>
    <path d="M154 86C138 92 136 66 126 70L121 78" fill="none" stroke="var(--litha-body)" stroke-width="5" stroke-linecap="round"/>
    <path class="litha-stream" d="M120 80V108" stroke="${WATER}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M84 106H156L138 146H102Z" fill="#f6f2ec" stroke="#d8d0c4"/>
    <path d="M100 110l12 32M140 110l-12 32M120 110v34" stroke="#d8d0c4" stroke-width="1.2"/>
    <ellipse cx="120" cy="108" rx="34" ry="4" fill="#5a3a22"/>
    <rect x="96" y="145" width="48" height="6" rx="2" fill="#e7e0d6" stroke="#d8d0c4"/>`,
  },

  siphon: {
    label: "Cafetière à siphon",
    beans: [30, 40, 50],
    ownTray: true,
    streams: ["M120 146V222"],
    draw: (id) => `
    ${COUNTER}
    ${CHALK(id, 178, 150, 46, 50)}
    <rect x="58" y="104" width="8" height="118" fill="#7a5230"/>
    <path d="M44 104h36" stroke="#7a5230" stroke-width="6" stroke-linecap="round"/>
    <circle cx="62" cy="78" r="25" fill="#dff1f8" opacity=".55" stroke="#9cc3d8" stroke-width="2"/>
    <path d="M40 88a24 24 0 0 0 44 0Z" fill="var(--litha-coffee)" opacity=".7"/>
    <path d="M52 62a14 14 0 0 1 10 -6" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M166 68C166 18 62 14 62 53" fill="none" stroke="#dff1f8" stroke-width="5" opacity=".9"/>
    <path d="M166 68C166 18 62 14 62 53" fill="none" stroke="#9cc3d8" stroke-width="1"/>
    <rect x="162" y="134" width="8" height="88" fill="#7a5230"/>
    <path d="M152 134h28" stroke="#7a5230" stroke-width="6" stroke-linecap="round"/>
    <path d="M158 132h16l-2-14h-12z" fill="#e8f4f8" opacity=".8" stroke="#9cc3d8"/>
    <path d="M166 118q-5-6 0-12q5 6 0 12Z" fill="#f2a33a"/>
    <ellipse cx="166" cy="90" rx="28" ry="28" fill="url(#${id}-brass)"/>
    <path d="M148 76a20 20 0 0 1 14 -10" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="160" y="58" width="12" height="8" rx="2" fill="url(#${id}-brass)"/>
    <path d="M140 108H120V140" fill="none" stroke="url(#${id}-chrome)" stroke-width="6" stroke-linejoin="round"/>
    <path d="M114 126h12" stroke="#1b1b1b" stroke-width="4" stroke-linecap="round"/>
    <rect x="116" y="138" width="8" height="8" rx="1.5" fill="url(#${id}-chrome)"/>`,
  },

  coldbrew: {
    label: "Tour cold brew",
    beans: [190, 200, 210],
    ownTray: true,
    streams: [{ d: "M120 142V222", style: DRIP }],
    draw: (id) => `
    ${COUNTER}
    ${CHALK(id, 16, 92, 44, 52, false)}
    <path d="M28 92V80M48 92V80" stroke="#7a5230" stroke-width="1.5"/>
    <rect x="64" y="8" width="10" height="214" rx="2" fill="#7a5230"/>
    <rect x="166" y="8" width="10" height="214" rx="2" fill="#7a5230"/>
    <rect x="58" y="4" width="124" height="10" rx="3" fill="#8a5a35"/>
    <rect x="70" y="62" width="100" height="6" rx="2" fill="#8a5a35"/>
    <rect x="70" y="112" width="100" height="6" rx="2" fill="#8a5a35"/>
    <circle cx="120" cy="40" r="22" fill="#dff1f8" opacity=".55" stroke="#9cc3d8" stroke-width="2"/>
    <path d="M99 44a21 21 0 0 0 42 0Z" fill="${WATER}"/>
    <path d="M108 28a13 13 0 0 1 8 -6" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round" fill="none"/>
    <rect x="117" y="62" width="6" height="12" rx="1" fill="url(#${id}-chrome)"/>
    <path d="M112 68h16" stroke="#1b1b1b" stroke-width="3" stroke-linecap="round"/>
    <path class="litha-stream" d="M120 76V90" stroke="${WATER}" stroke-width="2.5" stroke-linecap="round" style="${DRIP}"/>
    <rect x="104" y="80" width="32" height="32" rx="3" fill="#dff1f8" opacity=".5" stroke="#9cc3d8"/>
    <rect x="106" y="94" width="28" height="16" fill="var(--litha-coffee)" opacity=".85"/>
    <path d="M120 118c-16 2 -16 8 0 8c16 0 16 6 0 8c-16 2 -16 8 0 8" fill="none" stroke="#9cc3d8" stroke-width="3"/>`,
  },
};

function machineSVG(id, drink, model) {
  const m = MACHINES[model] || MACHINES.classique;
  const recipe = DRINKS[drink] || DRINKS.espresso;
  // couches empilées depuis la surface (y=150) vers le bas
  let y = 150;
  const layers = recipe.layers
    .map(([kind, h]) => {
      const r = `<rect x="80" y="${y}" width="80" height="${h}" fill="var(--litha-${kind})"/>`;
      y += h;
      return r;
    })
    .join("");
  return `<svg class="litha-svg" viewBox="0 0 240 250" aria-hidden="true" focusable="false">
  <defs>
    <clipPath id="${id}-glass"><path d="M91 150h58l-6 72H97z"/></clipPath>
    <linearGradient id="${id}-chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f4f2"/><stop offset=".5" stop-color="#a9a6a1"/><stop offset="1" stop-color="#dcd9d4"/></linearGradient>
    <linearGradient id="${id}-steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9c9893"/><stop offset=".35" stop-color="#f1efec"/><stop offset=".7" stop-color="#bdb9b3"/><stop offset="1" stop-color="#8a8681"/></linearGradient>
    <linearGradient id="${id}-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0d08a"/><stop offset=".5" stop-color="#c8963e"/><stop offset="1" stop-color="#8a6224"/></linearGradient>
    <linearGradient id="${id}-shine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
  </defs>
  <g class="litha-beans" fill="var(--litha-coffee)" stroke="var(--litha-crema)" stroke-width=".8">
    ${m.beans.map((x, i) => `<ellipse cx="${x}" cy="${i === 1 ? 22 : 24}" rx="4" ry="5.5" style="transform-box:fill-box;transform-origin:center"/>`).join("")}
  </g>
  <g class="litha-machine">${m.draw(id)}
  </g>
  ${m.ownTray ? "" : `<rect x="44" y="220" width="152" height="13" rx="3" fill="url(#${id}-chrome)"/>
  <path d="M52 224.5h136M52 228.5h136" stroke="#6f6c68" stroke-width="1.3" stroke-dasharray="9 3"/>`}
  <g fill="none" stroke="var(--litha-coffee)" stroke-width="3" stroke-linecap="round">
    ${(m.streams || ["M112 145V222", "M128 145V222"]).map((st) => typeof st === "string" ? `<path class="litha-stream" d="${st}"/>` : `<path class="litha-stream" d="${st.d}" style="${st.style}"/>`).join("")}
  </g>
  <g class="litha-cup">
    <g clip-path="url(#${id}-glass)">
      <rect x="80" y="150" width="80" height="72" fill="#fff" opacity=".15"/>
      <g class="litha-liquid" style="transform:translateY(${H}px)">${layers}</g>
    </g>
    <g class="litha-sugars"></g>
    <path d="M91 150h58l-6 72H97z" fill="none" stroke="var(--litha-ink)" stroke-opacity=".55" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M97 156l-1 12" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
  </g>
  <g class="litha-steam" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round">
    <path d="M110 146q-4-4 0-8t0-8"/><path d="M120 144q-4-4 0-8t0-8"/><path d="M130 146q-4-4 0-8t0-8"/>
  </g>

</svg>`;
}

// Vérifie les valeurs connues : une valeur inconnue est signalée dans la console et remplacée par la valeur par défaut.
function checkOptions(o) {
  const lists = [["drink", DRINKS], ["machine", MACHINES], ["lang", I18N]];
  for (const [key, known] of lists) {
    if (o[key] != null && !Object.prototype.hasOwnProperty.call(known, o[key])) {
      if (typeof console !== "undefined") {
        console.warn(`[litha-coffee-loader] ${key} « ${o[key]} » inconnu ; valeurs possibles : ${Object.keys(known).join(", ")}. Valeur par défaut utilisée : « ${DEFAULTS[key]} ».`);
      }
      o[key] = DEFAULTS[key];
    }
  }
  return o;
}

export class LithaLoader {
  constructor(options = {}) {
    // une option « undefined » garde sa valeur par défaut
    options = Object.fromEntries(Object.entries(options || {}).filter(([, v]) => v !== undefined));
    this.opts = checkOptions({ ...DEFAULTS, ...options, theme: { ...DEFAULTS.theme, ...(options.theme || {}) } });
    this.t = I18N[this.opts.lang] || I18N.fr;
    this.progress = 0; // valeur cible (0-100)
    this.shown = 0; // valeur affichée (lissée)
    this.isOpen = false;
    this.isDone = false;
    this.isFailed = false;
    this._raf = 0;
    this._tipTimer = 0;
    this._simTimer = 0;
    this._closeTimer = 0;
    this._removeTimer = 0;
    this._lastFocus = null;
    this._soundOn = !!this.opts.sound;
    this.sugar = 0; // nombre de sucres ajoutés (easter egg)
    this._codeTimer = 0;
    this._tipLock = 0;
    this._audio = null; // { ctx, src }
    this._onKey = this._onKey.bind(this);
  }

  /* ---------- API publique ---------- */

  /**
   * Change les options, même pendant l'affichage.
   * Couleurs et titre s'appliquent tout de suite ; un changement de machine, de boisson ou de langue
   * redessine la fenêtre en gardant la progression.
   */
  set(options = {}) {
    const prev = this.opts;
    this.opts = checkOptions({ ...prev, ...options, theme: { ...prev.theme, ...(options.theme || {}) } });
    this.t = I18N[this.opts.lang] || I18N.fr;
    if ("sound" in options) this._soundOn = !!options.sound;
    if (!this.el) return this;
    const redraw = ["machine", "drink", "lang", "codeScreen", "beans", "sugar", "showPercent", "soundToggle", "inline", "closable"]
      .some((k) => k in options && options[k] !== prev[k]);
    if (redraw) {
      const wasOpen = this.isOpen, p = this.progress, failed = this.isFailed;
      // retire l'ancienne fenêtre sans déclencher onClose
      cancelAnimationFrame(this._raf); this._raf = 0;
      clearInterval(this._tipTimer); clearInterval(this._codeTimer); clearTimeout(this._closeTimer); clearTimeout(this._removeTimer);
      document.removeEventListener("keydown", this._onKey);
      this.el.remove(); this.el = null; this.isOpen = false;
      if (wasOpen) {
        const sim = this._simTimer; this._simTimer = 0;
        this.show();
        this._simTimer = sim;
        if (failed) this.fail(); else this.setProgress(p);
      }
      return this;
    }
    for (const [k, v] of Object.entries(this.opts.theme)) this.card.style.setProperty("--litha-" + k, v);
    if (this.isOpen && !this.isDone && !this.isFailed) this.$.title.textContent = this.opts.title || this.t.title;
    if ("sound" in options) { this._syncSoundBtn(); this._soundOn ? this._soundStart() : this._soundStop(); }
    return this;
  }

  show() {
    if (this.isOpen) return this;
    if (typeof document === "undefined") return this;
    this._build();
    clearTimeout(this._removeTimer); // une fermeture récente ne doit pas retirer la fenêtre rouverte
    this.isOpen = true;
    this.isDone = false;
    this.isFailed = false;
    this.progress = this.shown = 0;
    this.sugar = 0;
    this._renderDrink();
    this.$.sugars.textContent = "";
    this.card.classList.remove("litha-done", "litha-pouring", "litha-error");
    if (this.opts.closable !== true) this.card.classList.remove("litha-closable");
    this.$.title.textContent = this.opts.title || this.t.title;
    this.$.btn.textContent = this.t.taste;
    this._paint();
    this._lastFocus = this.opts.inline ? null : document.activeElement; // en mode intégré, on ne déplace pas le focus
    (this.opts.container || document.body).appendChild(this.el);
    const el = this.el;
    requestAnimationFrame(() => { if (this.isOpen && this.el === el) el.classList.add("is-open"); });
    if (!this.opts.inline) this.card.focus({ preventScroll: true });
    document.addEventListener("keydown", this._onKey);
    this._startTips();
    this._startCode();
    this._ecoStart();
    this._renderEco();
    this._syncSoundBtn();
    this._soundStart();
    this._tick();
    return this;
  }

  /** Ouvre la fenêtre. Sans argument : durée inconnue (simulate). Avec un nombre : progression réelle en %. */
  start(progress) {
    this.show();
    if (progress == null) this.simulate();
    else this.setProgress(progress);
    return this;
  }

  /** Arrête le loader et ferme la fenêtre (alias de hide()). */
  stop() {
    return this.hide();
  }

  /** Easter egg : un sucre tombe dans le verre. Renvoie le nombre de sucres. */
  addSugar() {
    if (!this.isOpen || this.isFailed || !this.opts.sugar) return this.sugar;
    const t = this.t;
    this.sugar++;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const cube = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      const attrs = { x: 112 + Math.random() * 10, y: 128, width: 9, height: 9, rx: 1.5, fill: "#fff", stroke: "#cfc6bb", class: "litha-cube" };
      for (const [k, v] of Object.entries(attrs)) cube.setAttribute(k, v);
      cube.style.transformBox = "fill-box";
      cube.style.transformOrigin = "center";
      this.$.sugars.appendChild(cube);
      setTimeout(() => cube.remove(), 800);
    }
    const msg = t.sugar[Math.min(this.sugar, t.sugar.length) - 1];
    this.$.tip.classList.remove("is-out");
    this.$.tip.textContent = msg;
    this._tipLock = Date.now() + 3000; // le message du sucre reste affiché 3 s
    this._renderDrink();
    if (typeof this.opts.onSugar === "function") this.opts.onSugar(this.sugar, this);
    return this.sugar;
  }

  /** Active ou coupe l'ambiance sonore (désactivée par défaut). */
  setSound(on) {
    this._soundOn = !!on;
    this._syncSoundBtn();
    if (this._soundOn) this._soundStart();
    else this._soundStop();
    return this;
  }

  setProgress(value) {
    if (this.isFailed) return this;
    const v = Math.max(0, Math.min(100, Number(value) || 0));
    this.progress = Math.max(this.progress, v); // le café ne remonte jamais dans la machine
    if (this.progress >= 100) this.done();
    else this._tick();
    return this;
  }

  done() {
    if (this.isFailed) return this;
    this.progress = 100;
    this._stopSim();
    this._tick();
    // filet de sécurité : si le navigateur ne donne plus d'images d'animation, le café est quand même servi
    clearTimeout(this._doneTimer);
    this._doneTimer = setTimeout(() => {
      if (this.isOpen && !this.isDone && !this.isFailed && this.progress >= 100) {
        cancelAnimationFrame(this._raf);
        this._raf = 0;
        this.shown = 100;
        this._paint();
        this._finish();
      }
    }, 1500);
    return this;
  }

  /** Échec : la machine s'arrête, un message d'erreur s'affiche et l'utilisateur peut toujours fermer. */
  fail(message) {
    if (!this.isOpen || this.isDone || this.isFailed) return this;
    this.isFailed = true;
    this._stopSim();
    cancelAnimationFrame(this._raf);
    this._raf = 0;
    clearInterval(this._tipTimer);
    clearInterval(this._codeTimer);
    this._soundStop();
    const o = this.opts;
    this.card.classList.remove("litha-pouring");
    this.card.classList.add("litha-error");
    this.$.title.textContent = o.errorText || this.t.error;
    this.$.step.textContent = message || this.t.errorStep;
    this.$.btn.textContent = this.t.close;
    this.$.btn.focus({ preventScroll: true });
    if (typeof o.onError === "function") o.onError(this);
    return this;
  }

  hide() {
    if (!this.isOpen) return this;
    this.isOpen = false;
    cancelAnimationFrame(this._raf);
    this._raf = 0; // sinon _tick() croit qu'une animation tourne encore et la réouverture reste bloquée à 0 %
    clearInterval(this._tipTimer);
    clearInterval(this._codeTimer);
    clearTimeout(this._closeTimer);
    clearTimeout(this._doneTimer);
    this._stopSim();
    this._soundStop(true);
    this._ecoStop();
    document.removeEventListener("keydown", this._onKey);
    const el = this.el;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (this.opts.reveal === "flood" && this.isDone && !reduce && typeof el.animate === "function") {
      this._flood(el); // le café monte, recouvre tout, puis se retire en révélant le site
    } else {
      el.classList.remove("is-open");
      const remove = () => el.remove();
      if (reduce) remove();
      else this._removeTimer = setTimeout(remove, 300);
    }
    if (this._lastFocus && this._lastFocus.focus) this._lastFocus.focus();
    if (typeof this.opts.onClose === "function") this.opts.onClose(this);
    return this;
  }

  destroy() {
    this.hide();
    this.el = null;
  }

  /**
   * Chargement de la PAGE : affiche la machine pendant le chargement initial du site,
   * avec une progression réelle calculée sur les ressources (images, scripts, styles, vidéos, iframes).
   * Le café est prêt quand la page a fini de charger (événement load).
   * Si la page charge en moins de `delay` ms (300 par défaut), rien ne s'affiche : pas de clignotement.
   *
   *   LithaLoader.page({ machine: "vintage" });
   *   // ou, sans écrire de code : la balise script du fichier avec l'attribut data-litha-page
   */
  static page(options = {}) {
    if (typeof document === "undefined" || typeof window === "undefined") return null;
    const { delay = 300, minDuration = 0, ...rest } = options;
    const loader = new LithaLoader({ autoClose: 900, closable: false, reveal: "flood", ...rest });
    if (document.readyState === "complete") return loader; // déjà chargée : rien à montrer
    let poll = 0, finished = false, shownAt = 0;

    const loaded = (el) => {
      if (el.tagName === "IMG") return el.complete;
      if (el.tagName === "LINK") return !!el.sheet;
      const url = el.currentSrc || el.src || el.href;
      if (!url) return true;
      return performance.getEntriesByName(url).length > 0;
    };
    const ratio = () => {
      const els = [...document.querySelectorAll("img, script[src], link[rel='stylesheet'], video, audio, iframe")];
      if (!els.length) return document.readyState === "interactive" ? 0.8 : 0.4;
      const done = els.filter(loaded).length / els.length;
      return document.readyState === "loading" ? Math.min(done, 0.6) : done;
    };
    const begin = () => {
      if (finished) return;
      loader.show();
      try { // ce que la page a déjà reçu avant l'ouverture
        const nav = performance.getEntriesByType("navigation")[0];
        loader._bytesBase = (nav ? nav.transferSize || nav.encodedBodySize || 0 : 0) +
          performance.getEntriesByType("resource").reduce((t, e) => t + (e.transferSize || e.encodedBodySize || 0), 0);
        loader._renderEco();
      } catch (_) { /* Performance API absente */ }
      shownAt = performance.now();
      loader.setProgress(ratio() * 95);
      poll = setInterval(() => loader.setProgress(ratio() * 95), 120);
    };
    const timer = setTimeout(() => {
      if (document.body) begin();
      else document.addEventListener("DOMContentLoaded", begin, { once: true });
    }, delay);
    window.addEventListener("load", () => {
      finished = true;
      clearTimeout(timer);
      clearInterval(poll);
      if (!loader.isOpen) return;
      loader.setProgress(95);
      // minDuration : temps d'affichage minimal (utile pour une démonstration)
      setTimeout(() => loader.done(), Math.max(0, minDuration - (performance.now() - shownAt)));
    }, { once: true });
    return loader;
  }

  /** Mode indéterminé : la jauge avance seule, de plus en plus lentement, sans jamais atteindre 100. */
  simulate(expectedMs = 4000) {
    this.show();
    this._stopSim();
    const start = performance.now();
    this._simTimer = setInterval(() => {
      const x = (performance.now() - start) / expectedMs;
      this.setProgress(95 * (1 - Math.exp(-2.3 * x)));
    }, 120);
    return this;
  }

  /** Suit une promesse (ou un tableau de promesses : la progression suit le nombre de promesses résolues). */
  track(work, expectedMs) {
    this.show();
    const ok = (r) => { this.done(); return r; };
    const ko = (e) => { this.fail(); throw e; }; // l'erreur est affichée ET renvoyée à l'appelant
    if (Array.isArray(work)) {
      let n = 0;
      const total = work.length || 1;
      return Promise.all(
        work.map((p) =>
          Promise.resolve(p).then((r) => {
            this.setProgress((++n / total) * 100);
            return r;
          })
        )
      ).then(ok, ko);
    }
    this.simulate(expectedMs);
    return Promise.resolve(work).then(ok, ko);
  }

  /**
   * fetch() avec une vraie progression basée sur les octets reçus (Content-Length).
   * Réseau coupé : la fenêtre passe en erreur et la promesse est rejetée.
   * Réponse HTTP en erreur (404, 500…) : la fenêtre passe en erreur et la réponse est renvoyée (vérifiez res.ok).
   */
  async fetch(url, init) {
    this.show();
    try {
      const res = await fetch(url, init);
      if (!res.ok) {
        this.fail();
        return res;
      }
      const total = Number(res.headers.get("content-length")) || 0;
      let body;
      if (!res.body || !total) {
        this.simulate();
        body = await res.blob();
      } else {
        const reader = res.body.getReader();
        const chunks = [];
        let got = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          got += value.length;
          this._bytesManual = got;
          this._renderEco();
          this.setProgress((got / total) * 100);
        }
        body = new Blob(chunks);
      }
      this.done();
      // 204 / 205 / 304 n'ont pas de corps : new Response(blob, { status: 204 }) lèverait une erreur
      const empty = [101, 204, 205, 304].includes(res.status);
      return new Response(empty ? null : body, { status: res.status, statusText: res.statusText, headers: res.headers });
    } catch (err) {
      this.fail();
      throw err;
    }
  }

  /* ---------- interne ---------- */

  _build() {
    if (this.el) return;
    injectStyle(document);
    const id = "litha" + ++uid;
    const o = this.opts;
    const el = document.createElement("div");
    el.className = o.inline ? "litha-ov litha-inline" : "litha-ov";
    const role = o.inline ? `role="group"` : `role="dialog" aria-modal="true"`;
    el.innerHTML = `<div class="litha-card" ${role} aria-labelledby="${id}-t" aria-describedby="${id}-s" tabindex="-1">
      <button type="button" class="litha-x" aria-label="${this.t.close}">×</button>
      <button type="button" class="litha-snd" aria-pressed="false"></button>
      <p class="litha-t" id="${id}-t"></p>
      <p class="litha-step" id="${id}-s" aria-live="polite"></p>
      ${machineSVG(id, o.drink, o.machine)}
      <div class="litha-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-labelledby="${id}-t"><i></i></div>
      <div class="litha-meta"><span class="litha-drink"></span><span class="litha-num"></span></div>
      <div class="litha-eco"></div>
      <p class="litha-tip"></p>
      <button type="button" class="litha-btn">${this.t.taste}</button>
    </div>`;
    this.el = el;
    this.card = el.firstElementChild;
    const q = (s) => el.querySelector(s);
    this.$ = {
      title: q(".litha-t"), step: q(".litha-step"), bar: q(".litha-bar"), fill: q(".litha-bar i"),
      num: q(".litha-num"), eco: q(".litha-eco"), pct: q(".litha-pct"), liquid: q(".litha-liquid"), tip: q(".litha-tip"),
      btn: q(".litha-btn"), x: q(".litha-x"), drink: q(".litha-drink"), snd: q(".litha-snd"),
      code: q(".litha-code"), sugars: q(".litha-sugars"),
    };
    if (!o.codeScreen && this.$.code) this.$.code.remove();
    if (o.sugar) {
      this.card.classList.add("litha-sugar-on");
      el.querySelector(".litha-svg").addEventListener("click", () => this.addSugar()); // toute la machine, verre compris
    }
    if (!o.soundToggle) this.$.snd.hidden = true;
    if (!o.beans) el.querySelector(".litha-beans").remove();
    this.$.snd.addEventListener("click", () => this.setSound(!this._soundOn));
    this.$.title.textContent = o.title || this.t.title;
    this._renderDrink();
    if (!o.showPercent) this.$.num.hidden = true;
    for (const [k, v] of Object.entries(o.theme)) this.card.style.setProperty("--litha-" + k, v);
    if (o.closable === true) this.card.classList.add("litha-closable");
    if (o.closable === false) this.card.classList.add("litha-noclose"); // pas de bouton « Déguster » : la machine reste affichée
    this.$.btn.addEventListener("click", () => this.hide());
    this.$.x.addEventListener("click", () => this.hide());
  }

  _tick() {
    if (!this.isOpen || this.isFailed) return;
    // Page cachée (autre onglet) : le navigateur suspend les animations.
    // On applique la progression tout de suite pour que done() et onDone arrivent quand même.
    if (typeof document !== "undefined" && document.hidden) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
      this.shown = this.progress;
      this._paint();
      if (this.progress >= 100 && !this.isDone) this._finish();
      return;
    }
    if (this._raf) return;
    const loop = () => {
      this._raf = 0;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const diff = this.progress - this.shown;
      this.shown = reduce || Math.abs(diff) < 0.3 ? this.progress : this.shown + diff * 0.12;
      this._paint();
      if (this.shown < this.progress) this._raf = requestAnimationFrame(loop);
      else if (this.progress >= 100 && !this.isDone) this._finish();
    };
    this._raf = requestAnimationFrame(loop);
  }

  _paint() {
    const p = this.shown;
    const r = Math.round(p);
    const recipe = DRINKS[this.opts.drink] || DRINKS.espresso;
    this.$.liquid.style.transform = `translateY(${(H * (1 - recipe.fill * (p / 100))).toFixed(2)}px)`;
    this.$.fill.style.transform = `scaleX(${p / 100})`;
    this.$.num.textContent = r + " %";
    this.$.pct.textContent = r + "%";
    this.$.bar.setAttribute("aria-valuenow", String(r));
    this.card.classList.toggle("litha-pouring", p > 0 && p < 100);
    if (!this.isDone) {
      const steps = this.opts.steps || this.t.steps;
      let label = steps[0][1];
      for (const [at, txt] of steps) if (p >= at) label = txt;
      if (this.$.step.textContent !== label) this.$.step.textContent = label;
    }
  }

  _finish() {
    this.isDone = true;
    const o = this.opts;
    this.card.classList.remove("litha-pouring");
    this.card.classList.add("litha-done");
    if (o.closable === "done" || o.closable === true) this.card.classList.add("litha-closable");
    this.$.title.textContent = o.readyText || this.t.ready;
    this.$.step.textContent = this.t.enjoy;
    if (o.closable !== false && !o.inline) this.$.btn.focus({ preventScroll: true });
    clearInterval(this._tipTimer);
    clearInterval(this._codeTimer);
    this._soundStop(false, true);
    if (typeof o.onDone === "function") o.onDone(this);
    if (o.autoClose !== false) this._closeTimer = setTimeout(() => this.hide(), Number(o.autoClose) || 0);
  }

  _startTips() {
    const o = this.opts;
    let tips = o.tips === false ? [] : o.tips || this.t.tips;
    // sans liste personnalisée, on intercale anecdotes RSE et messages humoristiques
    if (!o.tips && o.humor && o.tips !== false) tips = interleave(this.t.tips, this.t.humor);
    if (!tips.length) return;
    let i = Math.floor(Math.random() * tips.length);
    this.$.tip.textContent = tips[i];
    clearInterval(this._tipTimer);
    clearInterval(this._codeTimer);
    this._tipTimer = setInterval(() => {
      if (Date.now() < this._tipLock) return; // un message de sucre est affiché
      this.$.tip.classList.add("is-out");
      setTimeout(() => {
        i = (i + 1) % tips.length;
        this.$.tip.textContent = tips[i];
        this.$.tip.classList.remove("is-out");
      }, 400);
    }, this.opts.tipInterval);
  }

  _renderDrink() {
    if (!this.$) return;
    const d = this.opts.drink;
    const name = d.charAt(0).toUpperCase() + d.slice(1);
    this.$.drink.textContent = this.sugar ? name + " · " + this.t.sugars(this.sugar) : name;
  }

  /* L'écran de la machine fait défiler de fausses commandes, comme un terminal. */
  _startCode() {
    const c = this.$.code;
    if (!this.opts.codeScreen || !c || !c.isConnected) return;
    const lines = this.t.code;
    let i = Math.floor(Math.random() * lines.length);
    c.textContent = "$ " + lines[i];
    clearInterval(this._codeTimer);
    this._codeTimer = setInterval(() => {
      if (!this.isOpen) return;
      i = (i + 1) % lines.length;
      c.textContent = "$ " + lines[i];
    }, 900);
  }

  /** Ajoute des octets au compteur écologique (pour un chargement que le loader ne voit pas lui-même). */
  addBytes(n) {
    this._bytesManual = (this._bytesManual || 0) + Math.max(0, Number(n) || 0);
    this._renderEco();
    return this;
  }

  /** Octets mesurés et CO₂ estimé (grammes) depuis l'ouverture. */
  get footprint() {
    const bytes = (this._bytesBase || 0) + Math.max(this._bytesObs || 0, this._bytesManual || 0);
    return { bytes, co2: co2FromBytes(bytes) };
  }

  _ecoStart() {
    this._bytesObs = 0;
    this._bytesManual = 0;
    if (!this.opts.eco || typeof PerformanceObserver === "undefined") return;
    try {
      this._perfObs = new PerformanceObserver((list) => {
        for (const e of list.getEntries()) this._bytesObs += e.transferSize || e.encodedBodySize || 0;
        this._renderEco();
      });
      this._perfObs.observe({ type: "resource", buffered: false });
    } catch (_) { this._perfObs = null; }
  }

  _ecoStop() {
    if (this._perfObs) { this._perfObs.disconnect(); this._perfObs = null; }
  }

  _renderEco() {
    if (!this.$ || !this.$.eco) return;
    const { bytes, co2 } = this.footprint;
    if (!this.opts.eco || bytes <= 0) { this.$.eco.textContent = ""; return; }
    const lang = this.opts.lang === "en" ? "en-GB" : "fr-FR";
    const u = this.t.units;
    let v = bytes, i = 0;
    while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; }
    const data = v.toLocaleString(lang, { maximumFractionDigits: v < 10 && i > 0 ? 1 : 0 }) + " " + u[i];
    const g = co2 < 0.01 ? "< " + (0.01).toLocaleString(lang) + " g" : co2.toLocaleString(lang, { maximumFractionDigits: co2 < 1 ? 2 : 1 }) + " g";
    const text = this.t.eco(data, g);
    if (this.$.eco.textContent !== text) this.$.eco.textContent = text;
    this.$.eco.title = this.t.ecoTitle;
  }

  _syncSoundBtn() {
    const b = this.$ && this.$.snd;
    if (!b) return;
    b.textContent = this._soundOn ? "🔊" : "🔇";
    b.setAttribute("aria-label", this._soundOn ? this.t.soundOff : this.t.soundOn);
    b.setAttribute("aria-pressed", String(this._soundOn));
  }

  /* Ambiance sonore synthétisée en Web Audio : aucun fichier à télécharger. */
  _soundStart() {
    if (!this._soundOn || !this.isOpen || this.isDone || this.isFailed) return;
    if (this._audio && this._audio.src) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = (this._audio && this._audio.ctx) || new AC();
      if (ctx.state === "suspended") ctx.resume();
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0; // bruit brun : un « glouglou » d'extraction discret
      for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 650;
      const g = ctx.createGain();
      g.gain.value = 0.15;
      src.connect(f).connect(g).connect(ctx.destination);
      src.start();
      this._audio = { ctx, src };
    } catch (_) { /* audio indisponible : on reste silencieux */ }
  }

  _soundStop(close = false, ding = false) {
    const a = this._audio;
    if (!a) return;
    if (a.src) { try { a.src.stop(); } catch (_) { /* déjà arrêté */ } a.src = null; }
    if (ding && this._soundOn) {
      try {
        const t = a.ctx.currentTime, o = a.ctx.createOscillator(), g = a.ctx.createGain();
        o.frequency.value = 1320;
        g.gain.setValueAtTime(0.1, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
        o.connect(g).connect(a.ctx.destination);
        o.start(t);
        o.stop(t + 0.6);
      } catch (_) { /* ignore */ }
    }
    if (close) {
      this._audio = null;
      setTimeout(() => a.ctx.close && a.ctx.close().catch(() => {}), 700);
    }
  }

  /* Fin « flood » : une vague de café recouvre l'écran, la fenêtre disparaît dessous,
     puis la vague redescend et découvre la page. Uniquement transform (GPU), environ 1,3 s. */
  _flood(el) {
    const th = this.opts.theme || {};
    const coffee = th.coffee || "#4a2c1a", crema = th.crema || "#c98b4f";
    const wave = (fill, y) => `<path d="M0 ${y} Q 25 ${y - 14} 50 ${y} T 100 ${y} T 150 ${y} T 200 ${y} T 250 ${y} T 300 ${y} T 350 ${y} T 400 ${y} V40 H0 Z" fill="${fill}"/>`;
    const f = document.createElement("div");
    f.className = "litha-flood";
    f.setAttribute("aria-hidden", "true");
    f.innerHTML = `<div class="litha-flood-body" style="position:absolute;inset:0;background:linear-gradient(${crema} 0 18px, ${coffee} 34px)">
      <svg viewBox="0 0 400 40" preserveAspectRatio="none">${wave(crema, 26)}</svg></div>`;
    (this.opts.container || document.body).appendChild(f);
    const body = f.firstElementChild, svg = body.querySelector("svg");
    const swell = svg.animate([{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }], { duration: 900, iterations: Infinity });
    body.animate([{ transform: "translateY(105%)" }, { transform: "translateY(0)" }], { duration: 560, easing: "cubic-bezier(.3,.7,.4,1)", fill: "forwards" })
      .finished.then(() => {
        el.remove(); // la fenêtre disparaît sous le café
        return body.animate([{ transform: "translateY(0)" }, { transform: "translateY(110%)" }], { duration: 720, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" }).finished;
      })
      .catch(() => {})
      .then(() => { swell.cancel(); f.remove(); el.remove(); });
  }

  _stopSim() {
    clearInterval(this._simTimer);
    this._simTimer = 0;
  }

  _onKey(e) {
    const tag = (e.target && e.target.tagName) || "";
    const typing = /INPUT|TEXTAREA|SELECT/.test(tag) || (e.target && e.target.isContentEditable);
    if ((e.key === "s" || e.key === "S") && !e.ctrlKey && !e.metaKey && !e.altKey && !typing && this.opts.sugar) {
      this.addSugar();
    } else if (this.opts.inline) {
      return; // intégré dans la page : Échap et Tab gardent leur comportement normal
    } else if (e.key === "Escape") {
      const c = this.opts.closable;
      // en cas d'échec on peut toujours fermer : l'utilisateur ne doit jamais rester bloqué
      if (c === true || this.isFailed || (c === "done" && this.isDone)) this.hide();
    } else if (e.key === "Tab") {
      // garde le focus dans la fenêtre
      const f = [...this.card.querySelectorAll("button")].filter((b) => b.offsetParent !== null);
      if (!f.length) { e.preventDefault(); this.card.focus(); return; }
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }
}

/* ---------- Web Component : <litha-coffee-loader open progress="40" drink="latte" machine="moka"> ---------- */
/* Attributs HTML du Web Component : nom-avec-tirets → option JavaScript, avec son type. */
const WC_ATTRS = {
  drink: "str", machine: "str", lang: "str", title: "str", "ready-text": "str", "error-text": "str", reveal: "str",
  sound: "bool", "sound-toggle": "bool", "show-percent": "bool", sugar: "bool", beans: "bool",
  "code-screen": "bool", humor: "bool", eco: "bool", inline: "bool",
  closable: "closable", "auto-close": "num", "tip-interval": "num",
};
const THEME_KEYS = ["body", "accent", "glow", "coffee", "crema", "foam", "milk", "card", "ink"];
const camel = (a) => a.replace(/-(\w)/g, (_, c) => c.toUpperCase());
/* Lit la valeur d'un attribut. "false" vaut faux : <litha-coffee-loader sound="false"> coupe bien le son. */
function parseAttr(type, v, def) {
  if (v === null) return def;
  if (type === "bool") return v !== "false" && v !== "0";
  if (type === "num") return v === "false" || v === "" ? false : Number(v);
  if (type === "closable") return v === "false" ? false : v === "done" ? "done" : true;
  return v || def;
}
const WC_METHODS = ["show", "start", "stop", "hide", "done", "fail", "set", "setProgress", "simulate", "track", "fetch", "addSugar", "addBytes", "setSound"];

export function defineElement(tag = "litha-coffee-loader") {
  if (typeof customElements === "undefined" || customElements.get(tag)) return;
  class LithaCoffeeLoaderElement extends HTMLElement {
    static get observedAttributes() { return ["open", "progress", ...Object.keys(WC_ATTRS)]; }
    _options() {
      const o = {};
      for (const [attr, type] of Object.entries(WC_ATTRS)) {
        const key = camel(attr);
        o[key] = parseAttr(type, this.getAttribute(attr), DEFAULTS[key]);
      }
      // en mode inline, la machine s'affiche dans l'élément lui-même
      o.container = o.inline ? this : null;
      // couleurs : variables CSS --litha-* posées sur l'élément (ou héritées d'un parent)
      if (this.isConnected && typeof getComputedStyle === "function") {
        const cs = getComputedStyle(this), theme = {};
        for (const k of THEME_KEYS) { const v = cs.getPropertyValue("--litha-" + k).trim(); if (v) theme[k] = v; }
        o.theme = theme;
      }
      return o;
    }
    connectedCallback() {
      if (this.loader) return;
      this.loader = new LithaLoader({
        ...this._options(),
        onDone: () => this.dispatchEvent(new CustomEvent("litha-done")),
        onSugar: (n) => this.dispatchEvent(new CustomEvent("litha-sugar", { detail: n })),
        onError: () => this.dispatchEvent(new CustomEvent("litha-error")),
        onClose: () => { this.removeAttribute("open"); this.dispatchEvent(new CustomEvent("litha-close")); },
      });
      this._sync("open");
    }
    attributeChangedCallback(name, oldValue, value) { if (oldValue !== value) this._sync(name); }
    _sync(name) {
      const l = this.loader;
      if (!l) return;
      if (name in WC_ATTRS) { l.set(this._options()); return; }
      const open = this.hasAttribute("open");
      if (!open) { if (l.isOpen) l.hide(); return; }
      if (!l.isOpen) { l.set({ theme: this._options().theme }); l.show(); } // une réouverture repart d'un verre vide
      if (this.hasAttribute("progress")) {
        const v = Number(this.getAttribute("progress"));
        // une progression qui redescend = un nouveau chargement : on repart de zéro
        if (v < l.progress && !l.isDone) { l.progress = 0; l.shown = 0; }
        l.setProgress(v);
      }
    }
    disconnectedCallback() { if (this.loader) { this.loader.destroy(); this.loader = null; } }
    get open() { return this.hasAttribute("open"); }
    set open(v) { this.toggleAttribute("open", !!v); }
    get progress() { return this.loader ? this.loader.progress : Number(this.getAttribute("progress")) || 0; }
    set progress(v) { this.setAttribute("progress", String(v)); }
  }
  // une propriété JavaScript par attribut : el.drink = "latte", el.autoClose = 800, el.sound = false
  for (const [attr, type] of Object.entries(WC_ATTRS)) {
    const key = camel(attr);
    if (key === "title" || key === "lang") continue; // déjà des propriétés natives qui reflètent l'attribut
    Object.defineProperty(LithaCoffeeLoaderElement.prototype, key, {
      configurable: true,
      get() { return parseAttr(type, this.getAttribute(attr), DEFAULTS[key]); },
      set(v) { if (v === null || v === undefined) this.removeAttribute(attr); else this.setAttribute(attr, String(v)); },
    });
  }
  // les méthodes du loader, directement sur l'élément : el.done(), el.fail("…"), el.set({...})
  for (const m of WC_METHODS) {
    LithaCoffeeLoaderElement.prototype[m] = function (...args) {
      if (!this.loader) throw new Error("[litha-coffee-loader] l'élément doit être dans la page avant d'appeler " + m + "()");
      const r = this.loader[m](...args);
      if (m === "show" || m === "start") this.toggleAttribute("open", true);
      if (m === "hide" || m === "stop") this.removeAttribute("open");
      return r === this.loader ? this : r;
    };
  }
  customElements.define(tag, LithaCoffeeLoaderElement);
}

export const drinks = Object.keys(DRINKS);

/** Aperçu statique d'une machine (SVG en texte), par exemple pour une vignette de choix. */
export function machinePreview(machine = "classique", theme = {}) {
  const colors = { body: "#165c2e", accent: "#165c2e", glow: "#c5831a", coffee: "#4a2c1a", crema: "#c98b4f", foam: "#efe1cf", milk: "#e2c7a6", ink: "#000a0a", ...theme };
  const vars = Object.entries(colors).map(([k, v]) => `--litha-${k}:${v}`).join(";");
  if (typeof document !== "undefined") injectStyle(document); // l'aperçu est utilisable seul
  return machineSVG("lithap" + ++uid, "espresso", machine).replace('<svg class="litha-svg"', `<svg class="litha-svg" style="${vars}"`);
}
export const machines = Object.keys(MACHINES);
export default LithaLoader;
