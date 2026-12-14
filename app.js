// app.js — Affichage (carte, graphique, statistiques) et contrôles de la démo.
{
const $ = id => document.getElementById(id);

const hav = (a, b) => {
  const R = 6371, r = Math.PI / 180, dLa = (b[1] - a[1]) * r, dLo = (b[2] - a[2]) * r;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

let villes, ag, enCours = false;

function construire() {
  villes = $('cEst').checked ? COMMUNES : COMMUNES.filter(c => !EST.includes(c[0]));
  const D = villes.map(a => villes.map(b => hav(a, b)));
  ag = new AG(D, lireOptions());
  majStats(); dessiner();
}
function lireOptions() {
  return { taille: +$('rPop').value, mutation: $('rMut').value / 100, tournoi: +$('rTour').value };
}

// ---------- carte ----------
const map = $('map'), ctx = map.getContext('2d');
const sonde = document.createElement('span'); sonde.hidden = true; document.body.append(sonde);
const css = n => { sonde.style.color = `var(${n})`; return getComputedStyle(sonde).color; };
function dessiner() {
  const dpr = devicePixelRatio || 1, W = map.clientWidth, H = map.clientHeight;
  if (!W) return;
  map.width = W * dpr; map.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const k = Math.cos(4.35 * Math.PI / 180), pad = 34;
  const xs = villes.map(c => c[2] * k), ys = villes.map(c => -c[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const s = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0));
  const ox = (W - (x1 - x0) * s) / 2, oy = (H - (y1 - y0) * s) / 2;
  const P = villes.map((c, i) => [ox + (xs[i] - x0) * s, oy + (ys[i] - y0) * s]);
  const t = ag.meilleur.t, blue = css('--blue'), red = css('--red'), ink = css('--ink');
  ctx.lineWidth = 2.5; ctx.strokeStyle = blue; ctx.lineJoin = 'round'; ctx.beginPath();
  t.forEach((v, i) => i ? ctx.lineTo(...P[v]) : ctx.moveTo(...P[v])); ctx.closePath(); ctx.stroke();
  ctx.font = '500 11px Inter, sans-serif'; ctx.textBaseline = 'middle';
  P.forEach(([x, y], i) => {
    ctx.fillStyle = red; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = ink; const left = x > W - 90;
    ctx.textAlign = left ? 'right' : 'left'; ctx.fillText(villes[i][0], x + (left ? -8 : 8), y - 7);
  });
}

// ---------- graphique ----------
const ch = $('chart'), cx = ch.getContext('2d');
function courbe() {
  const dpr = devicePixelRatio || 1, W = ch.clientWidth, H = ch.clientHeight;
  if (!W) return;
  ch.width = W * dpr; ch.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
  const h = ag.histo, mx = h[0], mn = Math.min(...h), pad = 12, n = h.length;
  cx.strokeStyle = css('--blue'); cx.lineWidth = 2; cx.beginPath();
  const pas = Math.max(1, Math.floor(n / W));
  for (let i = 0; i < n; i += pas) {
    const x = pad + (n > 1 ? i / (n - 1) : 0) * (W - 2 * pad);
    const y = pad + (mx === mn ? 0 : (mx - h[i]) / (mx - mn)) * (H - 2 * pad);
    i ? cx.lineTo(x, y) : cx.moveTo(x, y);
  }
  cx.stroke();
}

function majStats() {
  $('sGen').textContent = ag.gen.toLocaleString('fr-FR');
  $('sBest').textContent = ag.meilleur.d.toFixed(1);
  $('sInit').textContent = ag.initial.toFixed(1);
  const g = Math.round((1 - ag.meilleur.d / ag.initial) * 100);
  $('sGain').textContent = (g > 0 ? '−' : '') + g + ' %';
  $('sStag').textContent = ag.stag > 0
    ? `Aucune amélioration depuis ${ag.stag} générations.`
    : 'Évolution de la meilleure distance par génération.';
  courbe();
}

function boucle() {
  if (enCours) {
    const v = +$('rVit').value;
    for (let i = 0; i < v; i++) ag.etape();
    majStats(); dessiner();
  }
  requestAnimationFrame(boucle);
}

// ---------- contrôles ----------
const lier = (r, o, f) => $(r).addEventListener('input', () => { $(o).textContent = f($(r).value); Object.assign(ag, lireOptions()); });
lier('rPop', 'oPop', v => v);
lier('rMut', 'oMut', v => v + ' %');
lier('rTour', 'oTour', v => v);
$('rVit').addEventListener('input', () => { $('oVit').textContent = $('rVit').value; });
$('bGo').addEventListener('click', () => { enCours = !enCours; $('bGo').textContent = enCours ? 'Pause' : 'Reprendre'; });
$('bReset').addEventListener('click', () => { enCours = false; $('bGo').textContent = 'Démarrer'; construire(); });
$('cEst').addEventListener('change', () => { enCours = false; $('bGo').textContent = 'Démarrer'; construire(); });
$('bCopy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(AG.toString()); $('bCopy').textContent = 'Copié !'; }
  catch { $('bCopy').textContent = 'Copie refusée'; }
  setTimeout(() => { $('bCopy').textContent = 'Copier le moteur AG'; }, 1800);
});

$('steps').innerHTML = [
  ['1. Population', 'Des centaines de circuits aléatoires : chaque individu est une permutation des communes.'],
  ['2. Fitness', 'On mesure la longueur totale de chaque circuit, retour au départ compris. Plus court = meilleur.'],
  ['3. Sélection', 'Par tournoi : on tire quelques individus au hasard et le plus court devient parent.'],
  ['4. Croisement OX', "L'enfant garde un segment du parent A, puis complète dans l'ordre du parent B, sans doublon."],
  ['5. Mutation', "Inversion d'un segment ou échange de deux communes, selon le taux choisi."],
  ['6. Élitisme', 'Les 2 meilleurs circuits passent tels quels à la génération suivante.']
].map(([t, p]) => `<div><b>${t}</b><p>${p}</p></div>`).join('');

const ro = new ResizeObserver(() => { dessiner(); courbe(); });
ro.observe(map); ro.observe(ch);

construire();
requestAnimationFrame(boucle);
}
