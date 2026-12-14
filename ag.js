/**
 * ag.js — Moteur d'algorithme génétique pour le problème du voyageur de commerce (TSP).
 * Indépendant de l'affichage : fournissez une matrice de distances D (n x n).
 *
 *   const ag = new AG(D, { taille: 150, mutation: 0.03, tournoi: 5, elite: 2 });
 *   ag.etape();            // une génération
 *   ag.meilleur.t / .d     // meilleur circuit (ordre des villes) et sa longueur
 */
class AG {
  constructor(D, o = {}) {
    this.D = D; this.n = D.length;
    Object.assign(this, { taille: 150, mutation: 0.03, tournoi: 5, elite: 2 }, o);
    this.reset();
  }
  longueur(t) { let s = 0; for (let i = 0; i < t.length; i++) s += this.D[t[i]][t[(i + 1) % t.length]]; return s; }
  aleatoire() {
    const t = [...Array(this.n).keys()];
    for (let i = t.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [t[i], t[j]] = [t[j], t[i]]; }
    return t;
  }
  reset() {
    this.gen = 0; this.meilleur = null; this.stag = 0;
    this.pop = Array.from({ length: this.taille }, () => this.aleatoire());
    this.evaluer(); this.initial = this.meilleur.d; this.histo = [this.meilleur.d];
  }
  evaluer() {
    this.notes = this.pop.map(t => this.longueur(t));
    let b = 0; for (let i = 1; i < this.notes.length; i++) if (this.notes[i] < this.notes[b]) b = i;
    if (!this.meilleur || this.notes[b] < this.meilleur.d - 1e-9) { this.meilleur = { t: this.pop[b].slice(), d: this.notes[b] }; this.stag = 0; }
    else this.stag++;
  }
  selection() { // tournoi
    let b = Math.random() * this.pop.length | 0;
    for (let k = 1; k < this.tournoi; k++) { const j = Math.random() * this.pop.length | 0; if (this.notes[j] < this.notes[b]) b = j; }
    return this.pop[b];
  }
  croisement(a, b) { // croisement d'ordre (OX)
    const n = this.n; let i = Math.random() * n | 0, j = Math.random() * n | 0; if (i > j) [i, j] = [j, i];
    const e = new Array(n), pris = new Uint8Array(n);
    for (let k = i; k <= j; k++) { e[k] = a[k]; pris[a[k]] = 1; }
    let p = (j + 1) % n;
    for (let k = 0; k < n; k++) { const g = b[(j + 1 + k) % n]; if (!pris[g]) { e[p] = g; p = (p + 1) % n; } }
    return e;
  }
  muter(t) {
    if (Math.random() < this.mutation) { // inversion d'un segment (type 2-opt)
      let i = Math.random() * this.n | 0, j = Math.random() * this.n | 0; if (i > j) [i, j] = [j, i];
      while (i < j) { [t[i], t[j]] = [t[j], t[i]]; i++; j--; }
    }
    if (Math.random() < this.mutation) { // échange de deux villes
      const i = Math.random() * this.n | 0, j = Math.random() * this.n | 0; [t[i], t[j]] = [t[j], t[i]];
    }
    return t;
  }
  etape() {
    const ordre = this.notes.map((d, i) => i).sort((x, y) => this.notes[x] - this.notes[y]);
    const suiv = ordre.slice(0, Math.min(this.elite, this.taille)).map(i => this.pop[i].slice()); // élitisme
    while (suiv.length < this.taille) suiv.push(this.muter(this.croisement(this.selection(), this.selection())));
    this.pop = suiv; this.gen++; this.evaluer(); this.histo.push(this.meilleur.d);
  }
}

if (typeof module !== 'undefined') module.exports = AG; // utilisable aussi avec Node.js
