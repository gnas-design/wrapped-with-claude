// Background music and sound effects, synthesised from scratch: no samples, nothing to license.
// 144 BPM, 4/4, because the cuts in anim.js land on those bars.
import fs from 'node:fs';
export const STYLES = {
  drill: { drums: 'drill', bass: 'slide', lead: 'piano', bright: 1 },
  trap: { drums: 'trap', bass: '808', lead: 'bell', bright: 1 },
  lofi: { drums: 'lofi', bass: 'soft', lead: 'rhodes', bright: .45 },
  dance: { drums: 'four', bass: 'pump', lead: 'pluck', bright: 1.2 },
  piano: { drums: 'none', bass: 'none', lead: 'piano', bright: .8 },
};
const SR = 48000, B = 60 / 144, S = B / 4, BAR = B * 4, TAU = 2 * Math.PI;

export function makeAudio(file, ev, { style = 'drill', key = 0, effectsOnly = false } = {}) {
  const st = STYLES[style]; if (!st) throw new Error(`Unknown music style "${style}". Use one of: ${Object.keys(STYLES).join(', ')}`);
  // ev.film is there when the cards are not the usual nine: how long the film is and where each card went
  const film = ev.film, D = film ? film.total : 29.6, N = Math.round(D * SR), END = film ? film.last : 16;
  const at = (card, t) => !film ? t : card in film.start ? t + film.start[card] : NaN, leave = (card, t) => film ? film.next[card] ?? NaN : t;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, noise = () => rnd() * 2 - 1;
  const mk = () => [new Float32Array(N), new Float32Array(N)], bus = { mus: mk(), bass: mk(), drum: mk(), fx: mk(), rev: mk() };
  const hz = m => 440 * 2 ** ((m + key - 69) / 12);
  // write one mono voice into a bus: f(seconds, index) -> sample
  const put = (b, t, len, g, pan, rev, f) => {
    if (!Number.isFinite(t)) return; // a sound of a card that is not in this film
    const i0 = Math.round(t * SR), n = Math.round(len * SR), l = Math.min(1, 1 - pan) * g, r = Math.min(1, 1 + pan) * g, [L, R] = bus[b], [A, Z] = bus.rev;
    for (let i = 0; i < n; i++) { const j = i0 + i, v = f(i / SR, i); if (j < 0 || j >= N) continue; const e = Math.min(1, (n - i) / 240) * v; L[j] += e * l; R[j] += e * r; if (rev) { A[j] += e * l * rev; Z[j] += e * r * rev } }
  };
  const lp = fc => { let y = 0; const a = 1 - Math.exp(-TAU * fc / SR); return x => y += a * (x - y) };
  const hp = fc => { const f = lp(fc); return x => x - f(x) };
  const bp = (fc, q = 2) => { let a = 0, b = 0; return (x, f = fc) => { const k = 2 * Math.sin(Math.PI * Math.min(f, SR / 7) / SR); a += k * b; const h = x - a - b / q; b += k * h; return b } };

  // ---------- instruments
  const lead = (m, t, len, g, pan = 0) => {
    const f = hz(m), P = {
      piano: { h: [1, .55, .32, .2, .12, .08, .05], k: 1.5, w: .0004, rev: .3 }, rhodes: { h: [1, .12, .22, .03], k: 1.2, w: 0, rev: .35 },
      bell: { h: [1, 0, .4, 0, .22, 0, .1], k: 2.4, w: .006, rev: .55 }, pluck: { h: [1, .7, .5, .38, .3, .22, .16, .1], k: 6, w: 0, rev: .4 } }[st.lead];
    const n = P.h.map((a, i) => [a * st.bright ** i, f * (i + 1) * Math.sqrt(1 + P.w * (i + 1) ** 2), P.k * (1 + i * .55) * (f / 300) ** .35]).filter(x => x[1] < 15000), L = Math.min(len + .5, 3.2), tick = lp(2500);
    put('mus', t, L, g, pan, P.rev, q => {
      let v = 0; for (const [a, w, k] of n) v += a * Math.exp(-q * k) * (Math.sin(TAU * w * q) + .5 * Math.sin(TAU * w * 1.0013 * q + 1));
      if (st.lead !== 'bell') v += tick(noise()) * .5 * Math.exp(-q * 160);
      return v * Math.min(1, q / .003) * (q > len ? Math.exp(-(q - len) * 9) : 1) * .5 });
  };
  const pad = (ms, t, len, g) => ms.forEach((m, i) => { const f = hz(m), F = lp(700 * st.bright + 250); put('mus', t, len + .3, g, (i - 1) * .4, .6, q => { let v = 0; for (const d of [.9965, 1, 1.0037]) v += 2 * ((q * f * d + i * .31) % 1) - 1; return F(v) * Math.min(1, q / .3) * Math.min(1, Math.max(0, len + .3 - q) / .3) }) });
  const kicks = [];
  const bass = (m, t, len, g, to) => {
    let ph = 0; const soft = st.bass === 'soft', F = lp(soft ? 380 : 2200);
    put('bass', t, len, g, 0, 0, q => {
      const c = to === undefined ? m : m + (to - m) * Math.min(1, Math.max(0, (q - len * .45) / .09));
      ph += hz(c) * (1 + (soft ? .1 : 1.5) * Math.exp(-q * 60)) / SR;
      const x = Math.sin(TAU * ph); return F(soft ? x * .9 : Math.tanh(2.6 * x) + .2 * Math.tanh(5 * Math.sin(2 * TAU * ph))) * Math.min(1, q / .003) * Math.exp(-q * .9) * Math.min(1, (len - q) / .03) });
  };
  const kick = (t, g = 1) => { kicks.push(t); let ph = 0; put('drum', t, .28, .8 * g, 0, 0, q => { ph += (48 + 190 * Math.exp(-q * 42)) / SR; return Math.sin(TAU * ph) * Math.exp(-q * 13) + noise() * .35 * Math.exp(-q * 420) }) };
  const snare = (t, g = 1) => { const h = hp(1200), b = bp(1900, 1.2); put('drum', t, .28, .5 * g, 0, .14, q => { const n = noise(); return h(n) * .55 * Math.exp(-q * 21) + b(n) * .5 * (Math.exp(-q * 30) + (q > .012 ? Math.exp(-(q - .012) * 40) : 0)) + Math.sin(TAU * (185 + 90 * Math.exp(-q * 60)) * q) * .55 * Math.exp(-q * 26) }) };
  const hat = (t, g = 1, open = 0, pan = .2) => { const a = hp(7000), b = hp(7000); put('drum', t, open ? .3 : .07, .62 * g, pan, 0, q => b(a(noise())) * Math.exp(-q * (open ? 13 : 75))) };
  const rim = (t, g = 1) => put('drum', t, .06, .28 * g, -.3, .2, q => (Math.sin(TAU * 1720 * q) + .6 * Math.sin(TAU * 2450 * q)) * Math.exp(-q * 95));

  // ---------- the tune: i VI iv V in F minor, a new line every four bars
  const CH = { i: [53, 56, 60], VI: [53, 56, 61], iv: [53, 58, 61], V: [52, 58, 60], III: [51, 56, 60] }, RT = { i: 29, VI: 25, iv: 34, V: 24, III: 32 };
  const LINE = 'i VI iv V i VI iv V i III VI V iv V i VI'.split(' '), FORM = [...Array.from({ length: END }, (_, b) => LINE[b % 16]), 'i'];
  const M1 = { i: [[0, 72], [3, 68], [6, 65], [8, 68], [11, 72], [14, 73]], VI: [[0, 73], [3, 68], [6, 65], [8, 68], [11, 72], [14, 68]], iv: [[0, 73], [3, 70], [6, 65], [8, 70], [11, 73], [14, 77]], V: [[0, 76], [3, 72], [6, 67], [8, 70], [11, 72], [14, 67]], III: [[0, 75], [3, 72], [6, 68], [8, 72], [11, 75], [14, 77]] };
  const M2 = { i: [[0, 77], [6, 75], [8, 72], [14, 68]], VI: [[0, 73], [6, 72], [8, 68], [12, 65]], iv: [[0, 70], [4, 73], [8, 77], [14, 75]], V: [[0, 76], [6, 72], [10, 70], [14, 67]], III: [[0, 80], [6, 77], [8, 75], [14, 72]] };
  const tearAt = leave('cache', 13.3333), gap = film ? [[tearAt - .4333, tearAt - .0133], [END * BAR - .4167, END * BAR - .0067]] : [[12.9, 13.32], [26.25, 26.66]], mute = t => gap.some(([a, b]) => t >= a && t < b), slow = st.drums === 'lofi' || st.drums === 'none';
  if (!effectsOnly) {
    FORM.forEach((c, b) => {
      const t0 = b * BAR, v = b % 16; if (b === END) return;
      const mel = (v >= 8 && v < 12) || (slow && b % 2) ? M2[c] : M1[c];
      for (const [s, m] of mel) { const t = t0 + s * S; if (mute(t)) continue; lead(m, t + rnd() * .005, S * 4, (b < 2 ? .2 : .26) * (s % 8 ? .9 : 1.1), .12); if (v >= 12 && !slow) lead(m + 12, t, S * 3, .07, -.35) }
      for (const m of CH[c]) lead(m, t0 + rnd() * .012, BAR * .85, slow ? .15 : .11, -.15);
      if (st.bass === 'none') lead(RT[c] + 12, t0, BAR * .9, .2, -.1);
      pad(CH[c], t0, BAR, b < 2 ? .012 : .022);
    });
    for (const m of [41, 53, 60, 65, 68, 72]) lead(m, END * BAR, 2.6, .2, .05);
    [[4, 77], [6, 80], [8, 84]].forEach(([s, m]) => lead(m, END * BAR + s * S, 2, .16, .2)); pad(CH.i, END * BAR, 2.4, .024);
    const low = (s, len, o, to, b) => { const t = b * BAR + s * S; if (mute(t)) return; let e = t + len * S; for (const [a] of gap) if (t < a && e > a) e = a; const r = RT[FORM[b]]; bass(r + o, t, e - t, .5, to === undefined ? undefined : r + to) };
    for (let b = 2; b < END; b++) {
      const t0 = b * BAR, odd = b % 2, on = (f, s, ...a) => { const t = t0 + s * S; if (!mute(t)) f(t, ...a) };
      if (st.bass === 'slide') (odd ? [[0, 3, 0], [3, 3, 0], [6, 4, 0, 12], [11, 2, 3], [13, 3, 1, 0]] : [[0, 5, 0], [6, 2, 0], [10, 3, 0], [13, 3, 12, 7]]).forEach(x => low(...x.concat(x.length < 4 ? [undefined] : []), b));
      if (st.bass === '808') (odd ? [[0, 6, 0], [6, 4, 0], [11, 5, 0]] : [[0, 7, 0], [10, 6, 0]]).forEach(x => low(...x, undefined, b));
      if (st.bass === 'soft') [[0, 7, 12], [8, 3, 12], [11, 5, 19]].forEach(x => low(...x, undefined, b));
      if (st.bass === 'pump') for (const s of [2, 6, 10, 14]) low(s, 1.8, 12, undefined, b);
      if (st.drums === 'drill') {
        for (const s of odd ? [0, 3, 6, 11] : [0, 6, 10]) on(kick, s, s ? .75 : 1);
        if (b !== 9) { on(snare, odd ? 12 : 8); on(rim, odd ? 5 : 15) }
        for (const s of [0, 3, 6, 8, 11, 14]) on(hat, s, s % 8 ? .75 : 1);
        for (const [s, k, d] of odd ? (b % 4 === 1 ? [[2, 2, .5], [14.5, 3, .5]] : [[12.67, 5, 2 / 3]]) : [[9, 3, 2 / 3]]) for (let i = 0; i < k; i++) on(hat, s + i * d, .5 + .12 * i, 0, .35);
        if (!odd) on(hat, 4, .5, 1, .25);
      } else if (st.drums === 'trap') {
        for (const s of odd ? [0, 6, 11] : [0, 10]) on(kick, s); if (b !== 9) on(snare, 8);
        for (let s = 0; s < 16; s += 2) on(hat, s, s % 4 ? .65 : .9); for (let i = 0; i < 6; i++) on(hat, (odd ? 13 : 5) + i * .5, .35 + .08 * i, 0, .35);
      } else if (st.drums === 'lofi') {
        on(kick, 0, .7); if (odd) on(kick, 10, .5); on(snare, 8, .5); for (let s = 0; s < 16; s += 2) on(hat, s + (s % 4 ? .35 : 0), s % 4 ? .3 : .45);
      } else if (st.drums === 'four') {
        for (const s of [0, 4, 8, 12]) on(kick, s, .95); for (const s of [4, 12]) if (b !== 9) on(snare, s, .6); for (const s of [2, 6, 10, 14]) on(hat, s, .6, 1); for (let s = 0; s < 16; s++) on(hat, s, .3);
      }
    }
    if (st.bass !== 'none') { bass(29, END * BAR, 2.6, .5); if (st.drums !== 'lofi') kick(END * BAR) }
  }

  // ---------- paper, coins and stamps, on the picture
  const whoosh = (t, g = .3) => { const f = bp(600, 1.4); put('fx', t - .2, .5, g, 0, .2, q => f(noise(), 350 + 2600 * Math.exp(-(((q - .2) / .1) ** 2))) * Math.exp(-(((q - .2) / .1) ** 2))) };
  const boom = (t, g = .5) => put('fx', t, .8, g, 0, 0, q => Math.sin(TAU * (42 * q + 2.2 * (1 - Math.exp(-q * 22)))) * Math.exp(-q * 5));
  const click = (t, g = .15, f = 2600, pan = 0) => { const b = bp(f, 2.5); put('fx', t, .05, g, pan, .05, q => b(noise()) * Math.exp(-q * 120)) };
  const ping = (t, g, f, pan = 0, k = 9) => put('fx', t, .6, g, pan, .15, q => (Math.sin(TAU * f * q) + .6 * Math.sin(TAU * f * 1.51 * q) * Math.exp(-q * 6) + .35 * Math.sin(TAU * f * 2.76 * q) * Math.exp(-q * 14)) * Math.exp(-q * k) * .5);
  const till = (t, g = .3) => { click(t, g * 1.2, 1400); ping(t, g, 2093, -.1, 6); ping(t + .09, g, 2637, .1, 4.5) };
  const thud = (t, g = .4, f = 120, pan = 0) => { const l = lp(1400); put('fx', t, .16, g, pan, .08, q => Math.sin(TAU * (f * q + .9 * (1 - Math.exp(-q * 50)))) * Math.exp(-q * 28) + l(noise()) * 1.1 * Math.exp(-q * 55)) };
  const beep = (t, len, g) => put('fx', t, len, g, 0, .1, q => Math.tanh(1.5 * Math.sin(TAU * 2093 * q)) * Math.min(1, q / .002) * Math.min(1, (len - q) / .008));
  const tear = t => { const b = bp(2400, 1); let e = 0; put('fx', t - .03, .5, .75, 0, .15, q => { if (rnd() < .02) e = .4 + rnd() * .6; e *= .9985; return b(noise(), 1500 + 4500 * q) * (e + .15) * Math.min(1, q / .02) * Math.exp(-q * 4) }) };
  for (let i = 0; i < 5; i++) { const b = bp(1500, 1.5), t = .104 + .3125 * i; put('fx', t, .19, .4, 0, .08, q => b(noise()) * (.35 + .65 * (Math.sin(TAU * 62 * q) > 0)) * Math.min(1, q / .01)); click(t + .19, .3, 900) }
  [['cover', 3.3333], ['tokens', 10], ['hours', 20], ['shipping', 22.5], ['stickers', 25]].forEach(x => whoosh(leave(...x))); ev.rows.forEach((t, i) => click(t + .03, .16, 2300 + 60 * i, .2)); till(at('bill', 5.4167), .34);
  ping(leave('bill', 6.6667), .3, 3100); boom(leave('bill', 6.6667), .35); let last = -1; for (const t of [...ev.coins].sort((a, b) => a - b)) if (t - last > .03) { last = t; ping(t, .035 + .04 * rnd(), 2600 + 2600 * rnd(), rnd() * 1.2 - .6, 16) }
  till(at('tokens', 8.9583), .22); for (let i = 0; i < 9; i++) click(at('cache', 10.4167) + i * S, .12, 2500 + 90 * i, -.2); till(ev.saved ?? NaN, .22);
  tear(tearAt); ev.stamps.forEach((t, i) => { const u = i / Math.max(1, ev.stamps.length - 1); thud(t, .32 + .14 * u, 120 + 60 * u, .25 * (i % 2 ? -1 : 1)) }); boom(leave('regular', 16.6667), .45); thud(ev.punch ?? NaN, .5, 90);
  ev.bars.forEach((t, i) => click(t, .11, 2000 + 60 * i, -.4 + i / 29)); thud(at('shipping', 20), .55, 80); thud(at('shipping', 20.4167), .6, 110); for (let i = 0; i < 8; i++) beep(at('shipping', 20.8333) + i * S, .022, .03); beep(at('shipping', 21.6667), .13, .09);
  ev.stickers.forEach((t, i) => thud(t, .45, 150 + 12 * i, .3 * (i % 2 ? -1 : 1))); ev.cards.forEach((t, i) => whoosh(t, .16 + .02 * i)); boom(at('roles', 26.6667), .5); [26.6667, 27.0833, 27.2917, 27.5].forEach(t => thud(at('roles', t), .45, 130)); till(at('roles', 27.9167), .16);
  if (film) for (const [kind, t, g] of film.hits) ({ thud: () => thud(t, g, 130), click: () => click(t, g, 2300), ping: () => ping(t, g, 2600), whoosh: () => whoosh(t, g) })[kind]();

  // ---------- mix: reverb, duck the music under the kick, soft limit
  const wet = mk(); bus.rev.forEach((x, c) => { // four combs and two allpasses per side
    const o = wet[c], combs = [1687, 1931, 2053, 2251].map(d => ({ b: new Float32Array(d + c * 23), i: 0, l: 0 })), aps = [347, 113].map(d => ({ b: new Float32Array(d + c * 7), i: 0 }));
    for (let i = 0; i < N; i++) { let v = 0; for (const k of combs) { const y = k.b[k.i]; k.l += .35 * (y - k.l); k.b[k.i] = x[i] + k.l * .82; k.i = (k.i + 1) % k.b.length; v += y } for (const a of aps) { const y = a.b[a.i], w = v + y * .5; a.b[a.i] = w; a.i = (a.i + 1) % a.b.length; v = y - w * .5 } o[i] = v * .22 } });
  const duck = new Float32Array(N).fill(1); for (const k of kicks) { const i0 = Math.round(k * SR); for (let i = 0; i < SR * .22 && i0 + i < N; i++) duck[i0 + i] = Math.min(duck[i0 + i], 1 - .4 * Math.exp(-i / SR * 14)) }
  let peak = 0; const out = [0, 1].map(c => { const h = hp(110), air = hp(2600), y = new Float32Array(N); for (let i = 0; i < N; i++) { const x = h(bus.mus[c][i]) * 1.45 * duck[i] + bus.bass[c][i] * .46 + bus.drum[c][i] * .8 + bus.fx[c][i] * .85 + wet[c][i] * duck[i], v = Math.tanh((x + air(x) * 1.3 * Math.min(1.3, .4 + st.bright * .6)) * 1.15) * Math.min(1, (D - i / SR) / .7); y[i] = v; peak = Math.max(peak, Math.abs(v)) } return y });
  const w = Buffer.alloc(44 + N * 4); w.write('RIFF', 0); w.writeUInt32LE(36 + N * 4, 4); w.write('WAVEfmt ', 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(2, 22); w.writeUInt32LE(SR, 24); w.writeUInt32LE(SR * 4, 28); w.writeUInt16LE(4, 32); w.writeUInt16LE(16, 34); w.write('data', 36); w.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) for (const c of [0, 1]) w.writeInt16LE(Math.round(out[c][i] / peak * .9 * 32767), 44 + i * 4 + c * 2);
  fs.writeFileSync(file, w);
}
