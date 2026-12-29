// Who you made up: formats the typed details and prints them onto the sample pages and the practice card.
const DEFAULTS = { given: 'Maya Elena', surname: 'Carter', born: '1994-03-14', sex: 'F', place: 'Oregon, U.S.A.', nationality: 'United States of America', issued: '2023-08-03', authority: 'United States Department of State' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function person(f) {
  const given = (f.given || '').trim() || DEFAULTS.given, surname = (f.surname || '').trim() || DEFAULTS.surname;
  const day = (iso, fallback) => { const p = String(iso || fallback).split('-').map(Number); return { y: p[0] || 2000, m: Math.max(1, Math.min(12, p[1] || 1)), d: p[2] || 1 }; };
  const born = day(f.born, DEFAULTS.born), issued = day(f.issued, DEFAULTS.issued);
  const end = new Date(Date.UTC(issued.y + 10, issued.m - 1, issued.d - 1));
  const expires = { y: end.getUTCFullYear(), m: end.getUTCMonth() + 1, d: end.getUTCDate() };
  const us = (x) => MONTHS[x.m - 1] + ' ' + x.d + ', ' + x.y;
  const book = (x) => String(x.d).padStart(2, '0') + ' ' + MONTHS[x.m - 1].toUpperCase() + ' ' + x.y;
  const code = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z]+/g, '<');
  const first = given.split(/\s+/)[0];
  return {
    given, surname, first,
    full: given + ' ' + surname, short: first + ' ' + surname, listName: surname + ', ' + given,
    signature: first + ' ' + given.split(/\s+/).slice(1).map((n) => n[0] + '. ').join('') + surname,
    born: us(born), expires: us(expires),
    page: { surname, given, nationality: f.nationality || DEFAULTS.nationality, born: book(born), sex: f.sex || 'X', place: f.place || DEFAULTS.place, issued: book(issued), expires: book(expires), authority: f.authority || DEFAULTS.authority },
    // the code lines say outright that this is not a document
    mrz1: ('P<USA' + code(surname) + '<<' + code(given)).padEnd(44, '<').slice(0, 44),
    mrz2: 'SPECIMEN<<NOT<A<REAL<DOCUMENT'.padEnd(44, '<')
  };
}

const bitmap = (url) => fetch(url).then((r) => r.blob()).then((b) => createImageBitmap(b));
const board = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const fit = (x, text, px, py, size, family, weight, max) => {
  x.font = (weight || '') + ' ' + size + 'px ' + family;
  const w = x.measureText(text).width;
  if (w > max) x.font = (weight || '') + ' ' + (size * max / w) + 'px ' + family;
  x.fillText(text, px, py);
};
const stamp = (x, cx, cy, alpha) => {
  x.save(); x.translate(cx, cy); x.rotate(-0.34); x.textAlign = 'center'; x.globalAlpha = alpha;
  x.font = '188px Helvetica, Arial, sans-serif'; x.lineWidth = 4.5; x.strokeStyle = '#97243C'; x.strokeText('SPECIMEN', 0, 62);
  x.restore();
};

function drawCard(p) {
  const c = board(1500, 1056), x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 1500, 1056);
  x.fillStyle = '#162e51'; x.fillRect(0, 0, 1500, 230);
  x.fillStyle = '#ffffff'; x.textAlign = 'center';
  x.font = '700 78px "Public Sans", Helvetica, sans-serif'; x.fillText('Scan card', 750, 128);
  x.font = '44px "Public Sans", Helvetica, sans-serif'; x.fillText('U.S. Digital ID', 750, 194);
  x.strokeStyle = '#005ea2'; x.lineWidth = 18; x.lineCap = 'round';
  for (const [px, py, dx, dy] of [[330, 330, 1, 1], [1170, 330, -1, 1], [330, 800, 1, -1], [1170, 800, -1, -1]]) {
    x.beginPath(); x.moveTo(px, py + 110 * dy); x.lineTo(px, py); x.lineTo(px + 110 * dx, py); x.stroke();
  }
  x.fillStyle = '#1b1b1b';
  fit(x, 'For ' + p.first, 750, 540, 96, '"Public Sans", Helvetica, sans-serif', '700', 700);
  x.fillStyle = '#565c65';
  x.font = '52px "Public Sans", Helvetica, sans-serif'; x.fillText('Hold this up to your camera', 750, 640);
  x.fillStyle = '#b50909';
  x.font = '700 52px "Public Sans", Helvetica, sans-serif'; x.fillText('NOT AN ID · NOT A DOCUMENT', 750, 950);
  return c;
}

async function identity(form, urls) {
  const p = person(form);
  if (document.fonts) await Promise.all(['700 78px "Public Sans"', '50px OCRB', '88px "Homemade Apple"'].map((f) => document.fonts.load(f).catch(() => null)));
  const [base, signBase] = await Promise.all([bitmap(urls.page), bitmap(urls.sign)]);
  const page = board(1500, 1056), x = page.getContext('2d');
  x.drawImage(base, 0, 0, 1500, 1056);
  x.fillStyle = '#15121A';
  const v = p.page;
  [v.surname, v.given, v.nationality, v.born, v.sex, v.place, v.issued, v.expires].forEach((text, i) => fit(x, text.toUpperCase(), 505, 279 + i * 63, 32, 'Helvetica, Arial, sans-serif', '', 660));
  fit(x, v.authority.toUpperCase(), 505, 789, 29, 'Helvetica, Arial, sans-serif', '', 660);
  stamp(x, 730, 540, 0.45);
  x.fillStyle = 'rgba(243,242,243,0.94)'; x.fillRect(0, 868, 1500, 134);
  x.fillStyle = '#17141B';
  x.font = '50px OCRB, Menlo, monospace';
  const size = 50 * 1404 / x.measureText(p.mrz1).width;
  x.font = size + 'px OCRB, Menlo, monospace';
  x.fillText(p.mrz1, 48, 928); x.fillText(p.mrz2, 48, 990);

  const sign = board(1500, 1056), y = sign.getContext('2d');
  y.drawImage(signBase, 0, 0, 1500, 1056);
  y.save(); y.translate(520, 854); y.rotate(-0.055); y.fillStyle = '#131A3E';
  fit(y, p.signature, 0, 0, 88, '"Homemade Apple", cursive', '', 760);
  y.restore();

  const card = drawCard(p);
  return Object.assign({}, p, { pageCanvas: page, signCanvas: sign, pageUrl: page.toDataURL('image/jpeg', 0.9), cardUrl: card.toDataURL('image/jpeg', 0.9) });
}

class Child {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(next) { Object.assign(this.state, typeof next === 'function' ? next(this.state) : next); if (this.host) this.host(); }
  forceUpdate() { if (this.host) this.host(); }
}
const C_signin = (() => {
class Component extends Child {
  renderVals() { return {}; }
}
return Component;
})();
const C_init = (() => {
class Component extends Child {
  constructor(props) { super(props); this.state = { f: Object.assign({}, DEFAULTS, this.props.form || {}) }; }
  renderVals() {
    const f = this.state.f, set = {};
    Object.keys(DEFAULTS).forEach((key) => {
      set[key] = (event) => {
        const next = Object.assign({}, this.state.f, { [key]: event.target.value });
        if (this.props.save) this.props.save(next);
        this.setState({ f: next });
      };
    });
    return { f, set };
  }
}
return Component;
})();
const C_print = (() => {
class Component extends Child {
  constructor(props) { super(props); this.state = { skip: false, sheet: false, card: '' }; }
  componentDidMount() { if (!this.props.me) this.setState({ card: drawCard(person(DEFAULTS)).toDataURL('image/jpeg', 0.9) }); }
  renderVals() {
    const { skip, sheet, card } = this.state;
    return {
      me: this.props.me || { cardUrl: card },
      skip, sheet, scanning: !skip,
      edge: skip ? '#005ea2' : '#565c65', fill: skip ? '#005ea2' : '#ffffff',
      toggle: () => this.setState({ skip: !skip }),
      openSheet: () => this.setState({ sheet: true }),
      closeSheet: () => this.setState({ sheet: false })
    };
  }
}
return Component;
})();
const C_setup = (() => {
const POSE = {
  hero: { t: 0, yaw: -0.4, pitch: 0.09, pan: 16, dist: 700 },
  open: { t: 1, yaw: 0, pitch: -0.06, pan: -46.5, dist: 600 },
  chip: { t: 0, yaw: -0.2, pitch: -0.2, pan: 28, dist: 800 }
};
const PHONE = {
  away: { x: 150, y: -190, z: 190, rx: -0.1, ry: -1.1, rz: 0.7 },
  hold: { x: 18, y: -44, z: 38, rx: -0.2, ry: -0.12, rz: -0.13 },
  fill: (dist) => ({ x: 0, y: 0, z: dist - 289 - 4.17, rx: 0, ry: 0, rz: 0 })
};
const clamp = (v) => Math.max(0, Math.min(1, v));
const inOut = (v) => v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
const outQuint = (v) => 1 - Math.pow(1 - v, 5);
// Face ID style enrolment: four sectors of the ring, angles clockwise from the top
const SECTORS = [
  { name: 'Left', from: 225, prompt: 'Look left', dx: -12, dy: 0 },
  { name: 'Bottom', from: 135, prompt: 'Look down', dx: 0, dy: 10 },
  { name: 'Top', from: 315, prompt: 'Look up', dx: 0, dy: -10 },
  { name: 'Right', from: 45, prompt: 'Look right', dx: 12, dy: 0 }
];

class Component extends Child {
  constructor(props) {
    super(props);
    const start = this.props.start || 'welcome';
    this.step = start;
    // opened on its own, a step waits for you; reached through the flow, it carries on
    this.auto = !!this.props.auto;
    this.skip = start === 'reveal' ? 1.2 : 0;
    this.began = 0;
    this.calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.from = { book: Object.assign({}, start === 'chip' ? POSE.open : POSE.hero), phone: Object.assign({}, PHONE.away) };
    this.now = this.from;
    this.timers = [];
    this.state = { step: start, ready: false, saved: false, waiting: false, fly: null, n: 0, sec: 0, fill: 0, note: '' };
    this.attach = (el) => { if (el && el !== this.el) { this.el = el; this.start(el); } };
  }
  componentDidMount() { if (this.step === 'face') this.scanFace(); }
  componentWillUnmount() { cancelAnimationFrame(this.frame); this.clear(); }
  clear() { this.timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); this.timers = []; }
  later(ms, fn) { this.timers.push(setTimeout(fn, ms)); }

  go(step) {
    this.clear();
    this.from = { book: Object.assign({}, this.now.book), phone: Object.assign({}, this.now.phone) };
    if (step === 'welcome') { this.from.book = Object.assign({}, POSE.hero); this.auto = false; }
    if (step === 'chip') this.from.book.yaw -= Math.round(this.from.book.yaw / (Math.PI * 2)) * Math.PI * 2;
    this.step = step;
    this.skip = 0;
    this.began = 0;
    this.drawn = '';
    this.setState({ step, saved: false, waiting: false, fly: null, night: false, n: 0, sec: 0, fill: 0, note: '' });
    if (step === 'face') this.scanFace();
    if (step === 'zoom') this.later(850, () => this.setState({ night: true }));
  }
  // the end of a step: carry on in the flow, or wait with a button
  rest(next) {
    if (this.auto && !this.calm) { this.go(next); return; }
    if (!this.state.waiting) this.setState({ waiting: true });
  }
  phase(name) { if (!this.state[name]) this.setState({ [name]: true }); }

  capture() {
    this.auto = true;
    if (this.calm || !this.pageRect) { this.go('reveal'); return; }
    this.go('reveal');
    this.setState({ fly: 'from' });
    this.later(40, () => this.setState({ fly: 'to' }));
    this.later(1250, () => this.setState({ fly: null }));
  }
  scanFace() {
    this.setState({ sec: 0, fill: 0, note: '' });
    const by = this.calm ? 18 : 1;
    const run = () => {
      this.timers.push(setInterval(() => {
        const { sec, fill } = this.state;
        if (fill < 18) { this.setState({ fill: Math.min(18, fill + by) }); return; }
        this.clear();
        this.setState({ note: SECTORS[sec].name + ' sector complete' });
        this.later(900, () => {
          if (sec + 1 >= SECTORS.length) this.setState({ sec: SECTORS.length, note: '' });
          else { this.setState({ sec: sec + 1, fill: 0, note: '' }); run(); }
        });
      }, 55));
    };
    run();
  }

  // iPhone 16 Pro proportions, millimetres: 71.5 x 149.6 x 8.25, screen 66.6 x 144.1.
  // 5 titanium, 6 black glass, 7 screen, 8 island, 9 back glass, 10 lens.
  phone() {
    const g = { meshes: {} };
    const mesh = (m) => g.meshes[m] || (g.meshes[m] = { pos: [], nrm: [], uv: [], idx: [] });
    const vert = (m, p, n, uv) => { const s = mesh(m); s.pos.push(...p); s.nrm.push(...n); s.uv.push(...(uv || [0, 0])); return s.pos.length / 3 - 1; };
    const outline = (w, h, r) => {
      const pts = [];
      for (const [cx, cy, from] of [[-w / 2 + r, -h / 2 + r, 180], [w / 2 - r, -h / 2 + r, 270], [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90]]) {
        for (let i = 0; i <= 20; i++) {
          const a = (from + (i / 20) * 90) * Math.PI / 180;
          pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) });
        }
      }
      return pts;
    };
    const loft = (m, pts, profile, ox, oy) => {
      for (let k = 0; k < profile.length - 1; k++) {
        const [i0, z0, r0, n0] = profile[k], [i1, z1, r1, n1] = profile[k + 1];
        pts.forEach((p, i) => {
          const q = pts[(i + 1) % pts.length];
          const at = (s, inset, z, nr, nz) => vert(m, [s.x - s.nx * inset + (ox || 0), s.y - s.ny * inset + (oy || 0), z], [s.nx * nr, s.ny * nr, nz]);
          const a = at(p, i0, z0, r0, n0), b = at(q, i0, z0, r0, n0), c = at(q, i1, z1, r1, n1), d = at(p, i1, z1, r1, n1);
          mesh(m).idx.push(a, b, c, a, c, d);
        });
      }
    };
    const cap = (m, pts, inset, z, nz, ox, oy, uv) => {
      const place = (x, y) => vert(m, [x + (ox || 0), y + (oy || 0), z], [0, 0, nz], uv && uv(x, y));
      const centre = place(0, 0);
      const ring = pts.map((p) => place(p.x - p.nx * inset, p.y - p.ny * inset));
      ring.forEach((v, i) => mesh(m).idx.push(centre, v, ring[(i + 1) % ring.length]));
    };
    const body = outline(71.5, 149.6, 12);
    loft(5, body, [[1.1, -4.12, 0, -1], [0.45, -3.95, 0.55, -0.83], [0.1, -3.45, 0.93, -0.37], [0, -2.8, 1, 0], [0, 2.8, 1, 0], [0.1, 3.45, 0.93, 0.37], [0.45, 3.95, 0.55, 0.83], [1.1, 4.12, 0, 1]]);
    cap(6, body, 1.1, 4.12, 1);
    cap(9, body, 1.1, -4.12, -1);
    cap(7, outline(66.6, 144.1, 9.8), 0, 4.17, 1, 0, 0, (x, y) => [(x + 33.3) / 66.6, (72.05 - y) / 144.1]);
    cap(8, outline(21.4, 6.3, 3.14), 0, 4.22, 1, 0, 66.9);
    // buttons on the frame
    for (const [x, y, h] of [[-36, 44, 8], [-36, 27, 13], [-36, 11, 13], [36, 26, 19]]) {
      const b = outline(1.5, h, 0.7);
      loft(5, b, [[0, -1.7, 1, 0], [0, 1.7, 1, 0]], x, y);
      cap(5, b, 0, 1.7, 1, x, y);
    }
    // camera plateau and three lenses
    const bump = outline(36, 38, 10);
    loft(9, bump, [[0, -4.1, 1, 0], [0, -5.4, 1, 0], [0.6, -5.9, 0.7, -0.7], [1.2, -6, 0, -1]], 13.5, 51);
    cap(9, bump, 1.2, -6, -1, 13.5, 51);
    for (const [x, y] of [[22, 60], [22, 42], [6, 51]]) {
      const lens = outline(15, 15, 7.49);
      loft(5, lens, [[0, -6, 1, 0], [0, -7.2, 1, 0], [0.7, -7.5, 0, -1], [1.6, -7.5, 0, -1]], x, y);
      cap(10, lens, 1.6, -7.45, -1, x, y);
    }
    return g;
  }
  // Millimetres. 0 printed cover, 1 cloth, 2 page edges, 3 signature page, 4 photo page.
  geometry() {
    const W = 88, H = 125, T = 6.6, C = 0.9, R = 4, r = 0.5, BULGE = 1.7;
    const group = () => ({ meshes: {} });
    const mesh = (g, m) => g.meshes[m] || (g.meshes[m] = { pos: [], nrm: [], uv: [], idx: [] });
    const vert = (g, m, p, n, uv) => { const s = mesh(g, m); s.pos.push(...p); s.nrm.push(...n); s.uv.push(...uv); return s.pos.length / 3 - 1; };
    const tri = (g, m, a, b, c) => mesh(g, m).idx.push(a, b, c);
    const outline = (x0, x1, y0, y1, rl, rr) => {
      const pts = [];
      for (const [cx, cy, rad, from] of [[x0 + rl, y0 + rl, rl, 180], [x1 - rr, y0 + rr, rr, 270], [x1 - rr, y1 - rr, rr, 0], [x0 + rl, y1 - rl, rl, 90]]) {
        for (let i = 0; i <= 12; i++) {
          const a = (from + (i / 12) * 90) * Math.PI / 180;
          pts.push({ x: cx + rad * Math.cos(a), y: cy + rad * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) });
        }
      }
      return pts;
    };
    const slab = (g, pts, z0, z1, top, bottom, side) => {
      for (const [face, z, nz] of [[top, z1, 1], [bottom, z0, -1]]) {
        const centre = vert(g, face.m, [0, 0, z], [0, 0, nz], face.uv(0, 0));
        const ring = pts.map((p) => vert(g, face.m, [p.x, p.y, z], [0, 0, nz], face.uv(p.x, p.y)));
        ring.forEach((v, i) => { const w = ring[(i + 1) % ring.length]; nz > 0 ? tri(g, face.m, centre, v, w) : tri(g, face.m, centre, w, v); });
      }
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        const a = vert(g, side, [p.x, p.y, z0], [p.nx, p.ny, 0], [0, 0]);
        const b = vert(g, side, [q.x, q.y, z0], [q.nx, q.ny, 0], [0, 0]);
        const c = vert(g, side, [q.x, q.y, z1], [q.nx, q.ny, 0], [0, 1]);
        const d = vert(g, side, [p.x, p.y, z1], [p.nx, p.ny, 0], [0, 1]);
        tri(g, side, a, b, c); tri(g, side, a, c, d);
      });
    };
    const plain = (m) => ({ m, uv: () => [0, 0] });
    const cover = outline(-W / 2, W / 2, -H / 2, H / 2, r, R);
    const front = group(), body = group(), spine = group();
    slab(front, cover, T / 2 - C, T / 2,
      { m: 0, uv: (x, y) => [(x + W / 2) / W, (H / 2 - y) / H] },
      { m: 3, uv: (x, y) => [(y + H / 2) / H, (W / 2 - x) / W] }, 1);
    slab(body, cover, -T / 2, -T / 2 + C, plain(1), plain(1), 1);
    const px0 = -W / 2 + 0.2, px1 = W / 2 - 1.1, py = H / 2 - 1.1;
    slab(body, outline(px0, px1, -py, py, 0.2, R - 1), -T / 2 + C, T / 2 - C,
      { m: 4, uv: (x, y) => [(y + py) / (py * 2), (x - px0) / (px1 - px0)] }, plain(2), 2);
    const N = 18, x0 = -W / 2 + r;
    const arc = [];
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * Math.PI;
      const nx = -Math.sin(t) / BULGE, nz = Math.cos(t) / (T / 2), len = Math.hypot(nx, nz);
      arc.push({ x: x0 - (BULGE + r) * Math.sin(t), z: (T / 2) * Math.cos(t), nx: nx / len, nz: nz / len });
    }
    for (let i = 0; i < N; i++) {
      const p = arc[i], q = arc[i + 1];
      const a = vert(spine, 1, [p.x, -H / 2, p.z], [p.nx, 0, p.nz], [0, 0]);
      const b = vert(spine, 1, [q.x, -H / 2, q.z], [q.nx, 0, q.nz], [0, 0]);
      const c = vert(spine, 1, [q.x, H / 2, q.z], [q.nx, 0, q.nz], [0, 0]);
      const d = vert(spine, 1, [p.x, H / 2, p.z], [p.nx, 0, p.nz], [0, 0]);
      tri(spine, 1, a, c, b); tri(spine, 1, a, d, c);
      for (const [y, ny] of [[H / 2, 1], [-H / 2, -1]]) {
        const o = vert(spine, 1, [x0, y, 0], [0, ny, 0], [0, 0]);
        const e = vert(spine, 1, [p.x, y, p.z], [0, ny, 0], [0, 0]);
        const f = vert(spine, 1, [q.x, y, q.z], [0, ny, 0], [0, 0]);
        ny > 0 ? tri(spine, 1, o, f, e) : tri(spine, 1, o, e, f);
      }
    }
    return { front, body, spine, W, T, C };
  }

  start(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: true });
    if (!gl) return;
    const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n' + src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const link = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p)); return p; };

    const VS = `
      layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec2 aUv;
      uniform mat4 uModel, uView, uLight;
      out vec3 vW, vO, vN; out vec2 vUv; out vec4 vL;
      void main(){ vec4 w = uModel * vec4(aPos,1.0); vW = w.xyz; vO = aPos; vN = aNrm; vUv = aUv; vL = uLight * w; gl_Position = uView * w; }`;

    const SHADOW = `
      uniform sampler2DShadow uShadow;
      float lit(vec4 L, float radius, float bias){
        vec3 p = L.xyz / L.w * 0.5 + 0.5;
        if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0 || p.z > 1.0) return 1.0;
        float sum = 0.0;
        float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.28318;
        for (int i = 0; i < 40; i++) {
          float a = float(i) * 2.39996 + spin; float r = sqrt((float(i) + 0.5) / 40.0) * radius;
          sum += texture(uShadow, vec3(p.xy + vec2(cos(a), sin(a)) * r, p.z - bias));
        }
        return sum / 40.0;
      }`;

    const FS = SHADOW + `
      in vec3 vW, vO, vN; in vec2 vUv; in vec4 vL;
      uniform mat4 uModel; uniform int uMat; uniform float uDist, uOpen;
      uniform sampler2D uCover, uSign, uPhoto, uGrain, uScreen; uniform float uGlare;
      out vec4 color;
      vec3 toLinear(vec3 c){ return pow(c, vec3(2.2)); }
      float foilAt(vec2 uv){ vec3 c = texture(uCover, uv).rgb; return smoothstep(0.04, 0.24, c.r - c.b); }
      vec3 perturb(vec3 N, vec2 uv, vec3 t){
        vec3 dp1 = dFdx(vW), dp2 = dFdy(vW); vec2 du1 = dFdx(uv), du2 = dFdy(uv);
        vec3 a = cross(dp2, N), b = cross(N, dp1);
        vec3 T = a * du1.x + b * du2.x, B = a * du1.y + b * du2.y;
        float s = inversesqrt(max(max(dot(T,T), dot(B,B)), 1e-12));
        return normalize(mat3(T * s, B * s, N) * t);
      }
      // a studio: soft ceiling-to-floor gradient with three softboxes
      float box(vec3 R, vec3 c, float size, float rough){
        float a = acos(clamp(dot(R, normalize(c)), -1.0, 1.0));
        return 1.0 - smoothstep(size * (1.0 - 0.5 * rough) - 0.04, size + rough * 0.9 + 0.04, a);
      }
      vec3 studio(vec3 R, float rough){
        vec3 sky = mix(vec3(0.07,0.065,0.062), vec3(0.50,0.53,0.58), smoothstep(-0.6, 0.9, R.y));
        sky += vec3(1.0,0.96,0.9) * 3.2 * box(R, vec3(-0.66,0.42,0.62), 0.5, rough);
        sky += vec3(0.8,0.87,1.0) * 1.5 * box(R, vec3(0.9,0.1,0.42), 0.22, rough);
        sky += vec3(1.0,0.98,0.95) * 0.75 * box(R, vec3(0.05,0.28,1.0), 0.36, rough);
        return sky;
      }
      float ggx(float NoH, float a){ float a2 = a * a; float d = NoH * NoH * (a2 - 1.0) + 1.0; return a2 / (3.14159 * d * d); }
      vec3 neutral(vec3 c){
        float x = min(c.r, min(c.g, c.b)); c -= x < 0.08 ? x - 6.25 * x * x : 0.04;
        float peak = max(c.r, max(c.g, c.b)); if (peak < 0.76) return c;
        float np = 1.0 - 0.0576 / (peak - 0.52); c *= np / peak;
        return mix(c, vec3(np), 1.0 - 1.0 / (0.15 * (peak - np) + 1.0));
      }
      void main(){
        if (uMat == 7) {
          // the screen gives its own light, so its colours match the app exactly
          vec3 n = normalize(mat3(uModel) * vec3(0.0, 0.0, 1.0));
          vec3 r = reflect(-normalize(vec3(0.0, 0.0, uDist) - vW), n);
          color = vec4(texture(uScreen, vUv).rgb + studio(r, 0.06) * 0.045 * uGlare, 1.0);
          return;
        }
        vec3 nObj = normalize(vN);
        float ao = 1.0;
        if (uMat == 3 || uMat == 4) {
          float d = vO.x + 43.5;
          // paper is never quite flat
          vec2 cockle = vec2(sin(vO.y * 0.083 + vO.x * 0.11) + 0.5 * sin(vO.y * 0.23 - vO.x * 0.05), sin(vO.x * 0.097 - vO.y * 0.06)) * 0.028;
          nObj = normalize(nObj - vec3(0.5 * exp(-d / 4.5) * uOpen, 0.0, 0.0) + vec3(cockle, 0.0));
          ao = mix(0.5, 1.0, smoothstep(0.0, 10.0, d));
        }
        vec3 N = normalize(mat3(uModel) * nObj);
        vec3 V = normalize(vec3(0.0, 0.0, uDist) - vW);
        vec3 albedo; float rough, metal = 0.0, coat = 0.0;
        if (uMat == 0 || uMat == 1) {
          vec2 gUv = (vO.xy + vO.z * vec2(0.6, 0.4)) / 11.0;
          vec3 g = texture(uGrain, gUv).xyz * 2.0 - 1.0;
          vec3 base = uMat == 0 ? texture(uCover, vUv).rgb : vec3(0.106,0.149,0.278);
          if (uMat == 0) metal = foilAt(vUv);
          N = perturb(N, gUv, normalize(vec3(g.xy * mix(0.75, 0.22, metal), 1.0)));
          if (uMat == 0) {
            vec2 e = vec2(1.6 / 1056.0, 1.6 / 1500.0);
            vec2 slope = vec2(foilAt(vUv + vec2(e.x,0.0)) - foilAt(vUv - vec2(e.x,0.0)), foilAt(vUv + vec2(0.0,e.y)) - foilAt(vUv - vec2(0.0,e.y)));
            N = perturb(N, vUv, normalize(vec3(slope * 0.55, 1.0)));
          }
          albedo = mix(toLinear(base) * (1.0 + g.x * 0.18), vec3(0.86,0.62,0.27), metal);
          rough = mix(0.58, 0.30, metal);
        } else if (uMat == 2) {
          float leaf = sin(vO.z * 19.0) * 0.5 + 0.5;
          albedo = toLinear(vec3(0.90,0.89,0.91)) * mix(0.72, 1.0, leaf);
          ao = mix(0.62, 1.0, smoothstep(0.0, 1.1, 2.4 - abs(vO.z)));
          rough = 0.85;
        } else if (uMat <= 4) {
          vec3 base = uMat == 3 ? texture(uSign, vUv, -0.6).rgb : texture(uPhoto, vUv, -0.6).rgb;
          albedo = toLinear(base);
          rough = uMat == 4 ? 0.55 : 0.82;
          vec2 pUv = vO.xy / 17.0;
          vec3 tooth = texture(uGrain, pUv).xyz * 2.0 - 1.0;
          N = perturb(N, pUv, normalize(vec3(tooth.xy * (uMat == 4 ? 0.07 : 0.2), 1.0)));
          coat = uMat == 4 ? 1.0 : 0.0;
        } else if (uMat == 5) { albedo = vec3(0.30, 0.285, 0.265); metal = 1.0; rough = 0.34; }
        else if (uMat == 6) { albedo = vec3(0.003); rough = 0.07; }
        else if (uMat == 8) { albedo = vec3(0.001); rough = 0.16; }
        else if (uMat == 9) { albedo = vec3(0.34, 0.32, 0.30); rough = 0.46; }
        else { albedo = vec3(0.004, 0.006, 0.012); rough = 0.04; }
        float NoV = max(dot(N, V), 0.001);
        vec3 F0 = mix(vec3(0.04), albedo, metal);
        vec3 L = normalize(vec3(-0.36, 0.52, 0.78));
        float shade = lit(vL, 0.004, 0.0022 + 0.004 * (1.0 - max(dot(normalize(mat3(uModel) * normalize(vN)), L), 0.0)));
        float NoL = max(dot(N, L), 0.0);
        vec3 H = normalize(L + V);
        float a = rough * rough;
        vec3 F = F0 + (1.0 - F0) * pow(1.0 - max(dot(V, H), 0.0), 5.0);
        vec3 spec = ggx(max(dot(N, H), 0.0), a) * F / (4.0 * max(NoL * (1.0 - a) + a, NoV * (1.0 - a) + a) + 0.001);
        vec3 diffuse = albedo * (1.0 - metal);
        vec3 key = vec3(1.0, 0.955, 0.89) * 1.45;
        vec3 c = (diffuse + spec * 3.14159 * (uMat < 2 ? mix(0.22, 1.0, metal) : 1.0)) * key * NoL * shade;
        c += diffuse * vec3(0.55,0.66,0.9) * 0.32 * max(dot(N, normalize(vec3(0.85,0.05,0.4))), 0.0);
        c += diffuse * mix(vec3(0.30,0.28,0.27), vec3(0.62,0.66,0.74), N.y * 0.5 + 0.5) * 0.82 * mix(0.8, 1.0, shade);
        vec4 q = rough * vec4(-1.0,-0.0275,-0.572,0.022) + vec4(1.0,0.0425,1.04,-0.04);
        float k = min(q.x * q.x, exp2(-9.28 * NoV)) * q.x + q.y;
        vec2 AB = vec2(-1.04, 1.04) * k + q.zw;
        vec3 R = reflect(-V, N);
        c += studio(R, rough) * (F0 * AB.x + AB.y) * mix(0.75, 1.0, shade) * (uMat < 2 ? mix(0.34, 1.0, metal) : 1.0);
        if (uMat == 1 || (uMat == 0 && metal < 0.5)) c += vec3(0.045,0.065,0.13) * pow(1.0 - NoV, 3.0);
        if (coat > 0.0) {
          // the laminate over the photo page catches the softboxes
          float fresnel = 0.04 + 0.96 * pow(1.0 - NoV, 5.0);
          c = c * (1.0 - fresnel) + studio(R, 0.12) * fresnel * 0.9;
        }
        c *= ao;
        if (uMat >= 2 && uMat <= 4) c *= 0.68;
        c = neutral(c * 1.04);
        color = vec4(pow(c, vec3(1.0 / 2.2)), 1.0);
      }`;

    const BACK_VS = `
      uniform mat4 uView, uLight; out vec4 vL; out vec2 vP;
      void main(){ vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0) * 320.0; vec4 w = vec4(p, -42.0, 1.0); vL = uLight * w; vP = p; gl_Position = uView * w; }`;
    const BACK_FS = SHADOW + `
      in vec4 vL; in vec2 vP; out vec4 color;
      void main(){ float s = (1.0 - lit(vL, 0.09, 0.002)) * 0.14 * (1.0 - smoothstep(110.0, 200.0, length(vP))); color = vec4(vec3(0.07,0.09,0.17) * s, s); }`;
    const DEPTH_VS = `layout(location=0) in vec3 aPos; uniform mat4 uModel, uLight; void main(){ gl_Position = uLight * uModel * vec4(aPos,1.0); }`;
    const DEPTH_FS = `void main(){}`;

    const main = link(VS, FS), back = link(BACK_VS, BACK_FS), depth = link(DEPTH_VS, DEPTH_FS);
    const loc = (p, n) => gl.getUniformLocation(p, n);

    const geo = this.geometry();
    const upload = (group) => Object.keys(group.meshes).map((m) => {
      const s = group.meshes[m];
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      [[s.pos, 3], [s.nrm, 3], [s.uv, 2]].forEach(([data, size], i) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, size, gl.FLOAT, false, 0, 0);
      });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(s.idx), gl.STATIC_DRAW);
      return { vao, count: s.idx.length, mat: Number(m) };
    });
    const parts = { front: upload(geo.front), body: upload(geo.body), spine: upload(geo.spine), phone: upload(this.phone()) };
    const empty = gl.createVertexArray();

    const SIZE = 2048;
    const shadowTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, shadowTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SIZE, SIZE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const texture = (unit, source, repeat) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    };
    // cloth grain, made here as a tileable normal map
    const G = 256, height = new Float32Array(G * G), grain = new Uint8Array(G * G * 4);
    let seed = 11;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < G * G; i++) height[i] = random();
    const at = (x, y) => height[((y + G) % G) * G + ((x + G) % G)];
    const soft = (x, y) => (at(x, y) * 2 + at(x + 1, y) + at(x - 1, y) + at(x, y + 1) + at(x, y - 1)) / 6 + (((x >> 1) + (y >> 1)) % 2) * 0.12;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const nx = (soft(x - 1, y) - soft(x + 1, y)) * 1.5, ny = (soft(x, y - 1) - soft(x, y + 1)) * 1.5, len = Math.hypot(nx, ny, 1), o = (y * G + x) * 4;
      grain[o] = (nx / len * 0.5 + 0.5) * 255; grain[o + 1] = (ny / len * 0.5 + 0.5) * 255; grain[o + 2] = (1 / len * 0.5 + 0.5) * 255; grain[o + 3] = 255;
    }
    texture(3, new ImageData(new Uint8ClampedArray(grain.buffer), G, G), true);

    const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
    const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
    const rx = (a) => [1, 0, 0, 0, 0, Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1];
    const ry = (a) => [Math.cos(a), 0, -Math.sin(a), 0, 0, 1, 0, 0, Math.sin(a), 0, Math.cos(a), 0, 0, 0, 0, 1];
    const rz = (a) => [Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    const squash = (k) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, k, 0, 0, 0, 0, 1];


    // ---------- the phone, its screen, and the reading rings ----------
    const RING_VS = `
      uniform mat4 uModel, uView; out vec2 vP;
      void main(){ vec2 c[6] = vec2[6](vec2(-1,-1), vec2(1,-1), vec2(1,1), vec2(-1,-1), vec2(1,1), vec2(-1,1));
        vec2 q = c[gl_VertexID] * vec2(43.0, 61.0); vP = q; gl_Position = uView * uModel * vec4(q, 3.5, 1.0); }`;
    const RING_FS = `
      in vec2 vP; uniform float uTime, uPower; out vec4 color;
      void main(){ float d = length(vP - vec2(8.0, -14.0)), a = 0.0;
        for (int i = 0; i < 3; i++) { float ph = fract(uTime * 0.7 + float(i) / 3.0); a += (1.0 - smoothstep(0.0, 1.5, abs(d - 10.0 - ph * 52.0))) * (1.0 - ph); }
        a = clamp(a, 0.0, 1.0) * uPower; color = vec4(vec3(0.45, 0.67, 1.0) * a, a); }`;
    const ring = link(RING_VS, RING_FS);

    const pad = document.createElement('canvas');
    pad.width = 780; pad.height = 1688;
    const ink = pad.getContext('2d');
    texture(5, pad, false);
    let face = null, painted = '';
    const paint = (read, done, toFace) => {
      const key = [read.toFixed(2), done.toFixed(2), toFace.toFixed(2), !!face].join();
      if (key === painted) return;
      painted = key;
      ink.setTransform(2, 0, 0, 2, 0, 0);
      ink.fillStyle = '#000';
      ink.fillRect(0, 0, 390, 844);
      ink.lineCap = 'round';
      ink.lineJoin = 'round';
      ink.fillStyle = '#fff';
      ink.font = '700 17px "Public Sans", system-ui, sans-serif';
      ink.textAlign = 'center';
      ink.textBaseline = 'middle';
      ink.globalAlpha = 1 - toFace;
      ink.fillText('9:41', 53, 29);
      ink.fillRect(322, 24, 24, 12);
      ink.globalAlpha = 1;
      if (toFace < 1) {
        ink.globalAlpha = 1 - toFace;
        ink.lineWidth = 18;
        ink.strokeStyle = '#26262C';
        ink.beginPath(); ink.arc(195, 422, 118, 0, Math.PI * 2); ink.stroke();
        ink.strokeStyle = done > 0 ? '#34C07A' : '#73b3e7';
        ink.beginPath(); ink.arc(195, 422, 118, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, read)); ink.stroke();
        if (done > 0) {
          ink.lineWidth = 22;
          ink.beginPath(); ink.moveTo(142, 424); ink.lineTo(180, 462); ink.lineTo(180 + 74 * done, 462 - 78 * done); ink.stroke();
        } else {
          ink.strokeStyle = '#fff';
          ink.lineWidth = 12;
          for (const r of [24, 52, 80]) { ink.beginPath(); ink.arc(150, 422, r, -0.75, 0.75); ink.stroke(); }
        }
      }
      if (toFace > 0 && face) {
        // drawn to land exactly on the face scan screen that follows
        ink.globalAlpha = toFace;
        ink.fillStyle = '#fff';
        ink.font = '700 28px "Public Sans", system-ui, sans-serif';
        ink.fillText('Turn your head slowly', 195, 149);
        ink.save();
        ink.beginPath(); ink.arc(195, 378, 130, 0, Math.PI * 2); ink.clip();
        const k = Math.max(260 / face.width, 260 / face.height);
        const w = face.width * k, h = face.height * k;
        ink.translate(183, 378);
        ink.scale(-1.16, 1.16);
        ink.filter = 'brightness(0.86) saturate(0.85) contrast(1.04)';
        ink.drawImage(face, -w * 0.5, -130 + (260 - h) * 0.42, w, h);
        ink.restore();
        ink.lineWidth = 3;
        for (let n = 0; n < 72; n++) {
          const deg = n * 5 + 2.5, a = (deg - 90) * Math.PI / 180, lit = (deg - 225 + 360) % 360 < 90;
          ink.strokeStyle = lit ? '#ffffff' : '#4A4A52';
          const r = 146 + (lit ? 20 : 10);
          ink.beginPath(); ink.moveTo(195 + 146 * Math.cos(a), 378 + 146 * Math.sin(a)); ink.lineTo(195 + r * Math.cos(a), 378 + r * Math.sin(a)); ink.stroke();
        }
      }
      ink.globalAlpha = 1;
      gl.activeTexture(gl.TEXTURE5);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, pad);
      gl.generateMipmap(gl.TEXTURE_2D);
    };

    // ---------- camera and light ----------
    const L = [-0.36, 0.52, 0.78].map((v) => v / Math.hypot(0.36, 0.52, 0.78));
    const side = (() => { const v = [L[2], 0, -L[0]]; const n = Math.hypot(...v); return v.map((c) => c / n); })();
    const up = [L[1] * side[2] - L[2] * side[1], L[2] * side[0] - L[0] * side[2], L[0] * side[1] - L[1] * side[0]];
    const E = 150;
    const light = [side[0] / E, up[0] / E, -L[0] / 300, 0, side[1] / E, up[1] / E, -L[1] / 300, 0, side[2] / E, up[2] / E, -L[2] / 300, 0, 0, 0, 0, 1];
    canvas.width = 780;
    canvas.height = 1688;
    const f = 1 / Math.tan(14 * Math.PI / 180), aspect = 390 / 844, near = 40, far = 1600;
    const view = (dist) => [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far) + dist * (far + near) / (far - near), dist];
    const rootOf = (p) => mul(move(0, p.pan, 0), mul(rx(p.pitch), mul(ry(p.yaw), rz(-Math.PI / 2 * inOut(clamp(p.t / 0.62))))));

    // where the printed photo page of the open book sits on screen
    this.pageRect = () => {
      const p = POSE.open, m = mul(view(p.dist), rootOf(p));
      const px0 = -geo.W / 2 + 0.2, px1 = geo.W / 2 - 1.1, py = 125 / 2 - 1.1, z = geo.T / 2 - geo.C;
      const at = (x, y) => {
        const v = [0, 1, 2, 3].map((r) => m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]);
        return [(v[0] / v[3] * 0.5 + 0.5) * 390, (0.5 - v[1] / v[3] * 0.5) * 844];
      };
      const c = [at(px0, -py), at(px0, py), at(px1, -py), at(px1, py)];
      const xs = c.map((q) => q[0]), ys = c.map((q) => q[1]);
      return { left: Math.min(...xs), top: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
    };

    // ---------- choreography: every step eases from wherever the last one ended ----------
    const mix = (a, b, k) => a + (b - a) * k;
    const blend = (a, b, k) => { const o = {}; for (const key of Object.keys(a)) o[key] = mix(a[key], b[key], k); return o; };
    const span = (e, from, length) => clamp((e - from) / length);
    let last = 0;

    const draw = (now) => {
      if (this.dead) return;
      this.frame = requestAnimationFrame(draw);
      if (!this.began) this.began = now;
      const e = this.calm ? 60 : (now - this.began) / 1000 + this.skip;
      const step = this.step;
      if (step === 'scan' || step === 'face') return;
      let book = this.from.book, phone = this.from.phone, read = 0, done = 0, toFace = 0, power = 0, glare = 1, hasPhone = false;

      if (step === 'welcome') {
        const k = outQuint(span(e, 0, 2.2));
        book = blend(Object.assign({}, POSE.hero, { yaw: POSE.hero.yaw - 2.2, pan: POSE.hero.pan - 36, dist: POSE.hero.dist + 150 }), POSE.hero, k);
      } else if (step === 'reveal') {
        // lands as the open book, closes with a full turn, opens again
        const shut = inOut(span(e, 1.35, 1.7)), open = inOut(span(e, 3.2, 1.6));
        const turned = Object.assign({}, POSE.hero, { yaw: Math.PI * 2, pan: 8, dist: 640 });
        book = blend(POSE.open, turned, shut);
        book.t = 1 - span(e, 1.35, 1.5);
        if (e >= 3.2) {
          book = blend(turned, Object.assign({}, POSE.open, { yaw: Math.PI * 2 }), open);
          book.t = span(e, 3.2, 1.6);
        }
        if (e > 4.5) this.phase('saved');
        if (e > 6.6) this.rest('chip');
      } else if (step === 'chip') {
        const k = inOut(span(e, 0, 1.6));
        book = blend(this.from.book, POSE.chip, k);
        book.t = mix(this.from.book.t, 0, span(e, 0, 1.45));
        const fly = outQuint(span(e, 0.9, 1.7));
        phone = blend(PHONE.away, PHONE.hold, fly);
        hasPhone = e > 0.9;
        read = inOut(span(e, 2.7, 2.4));
        done = outQuint(span(e, 5.2, 0.45));
        // a small dip when the chip answers, like a tap
        const tap = Math.sin(Math.PI * span(e, 5.15, 0.4));
        phone.z -= tap * 5;
        power = span(e, 2.4, 0.4) * (1 - span(e, 4.9, 0.35));
        if (e > 5.9) this.rest('zoom');
      } else if (step === 'zoom') {
        // the phone turns to face you and its screen becomes the app
        const k = inOut(span(e, 0, 1.25));
        book = this.from.book;
        phone = blend(this.from.phone, PHONE.fill(book.dist), k);
        hasPhone = true;
        read = 1; done = 1;
        toFace = span(e, 0.25, 0.55);
        glare = 1 - span(e, 0.4, 0.7);
        if (e > 1.35) this.go('face');
      }
      this.now = { book, phone };

      const t = book.t;
      const swing = Math.PI * 0.994 * inOut(clamp((t - 0.24) / 0.76));
      const pose = [step, book.t, book.yaw, book.pitch, book.pan, book.dist, phone.x, phone.y, phone.z, phone.rz, read, done, toFace, power, power ? now : 0].map((n) => (typeof n === 'number' ? n.toFixed(3) : n)).join();
      if (pose === this.drawn) return;
      this.drawn = pose;
      last = now;
      if (hasPhone) paint(read, done, toFace);

      const root = rootOf(book);
      const hx = -geo.W / 2 + 0.2, hz = geo.T / 2 - geo.C;
      const models = {
        front: mul(root, mul(move(hx, 0, hz), mul(ry(-swing), move(-hx, 0, -hz)))),
        body: root,
        spine: mul(root, mul(move(0, 0, -geo.T / 2), mul(squash(1 - (swing / Math.PI) * (geo.C / geo.T)), move(0, 0, geo.T / 2)))),
        phone: mul(move(phone.x, phone.y, phone.z), mul(rx(phone.rx), mul(ry(phone.ry), rz(phone.rz))))
      };
      const drawParts = (program, withMat) => {
        for (const name of Object.keys(parts)) {
          if (name === 'phone' && !hasPhone) continue;
          gl.uniformMatrix4fv(loc(program, 'uModel'), false, models[name]);
          for (const m of parts[name]) {
            if (withMat) gl.uniform1i(loc(program, 'uMat'), m.mat);
            gl.bindVertexArray(m.vao);
            gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
          }
        }
      };

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, SIZE, SIZE);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(depth);
      gl.uniformMatrix4fv(loc(depth, 'uLight'), false, light);
      drawParts(depth, false);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const v = view(book.dist);
      gl.useProgram(back);
      gl.depthMask(false);
      gl.uniformMatrix4fv(loc(back, 'uView'), false, v);
      gl.uniformMatrix4fv(loc(back, 'uLight'), false, light);
      gl.uniform1i(loc(back, 'uShadow'), 4);
      gl.bindVertexArray(empty);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);

      gl.useProgram(main);
      gl.uniformMatrix4fv(loc(main, 'uView'), false, v);
      gl.uniformMatrix4fv(loc(main, 'uLight'), false, light);
      gl.uniform1f(loc(main, 'uDist'), book.dist);
      gl.uniform1f(loc(main, 'uOpen'), swing / Math.PI);
      gl.uniform1f(loc(main, 'uGlare'), glare);
      ['uCover', 'uSign', 'uPhoto', 'uGrain', 'uShadow', 'uScreen'].forEach((n, i) => gl.uniform1i(loc(main, n), i));
      drawParts(main, true);

      if (power > 0) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.useProgram(ring);
        gl.uniformMatrix4fv(loc(ring, 'uModel'), false, root);
        gl.uniformMatrix4fv(loc(ring, 'uView'), false, v);
        gl.uniform1f(loc(ring, 'uTime'), (now % 100000) / 1000);
        gl.uniform1f(loc(ring, 'uPower'), power);
        gl.bindVertexArray(empty);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        gl.depthMask(true);
      }
    };

    Promise.all(['assets/passport-cover.jpg', 'assets/passport-signature-page.jpg', 'assets/passport-photo-page.jpg', 'assets/portrait.jpg'].map((url) => url === 'assets/passport-photo-page.jpg' ? createImageBitmap(this.props.me.pageCanvas) : url === 'assets/passport-signature-page.jpg' ? createImageBitmap(this.props.me.signCanvas) : fetch(url).then((res) => res.blob()).then((blob) => createImageBitmap(blob))))
      .then((images) => {
        images.slice(0, 3).forEach((image, unit) => texture(unit, image, false));
        face = images[3];
        if (document.fonts) document.fonts.load('700 28px "Public Sans"').then(() => { painted = ''; this.drawn = ''; });
        this.began = 0;
        this.setState({ ready: true });
        this.frame = requestAnimationFrame(draw);
      })
      .catch((error) => console.error(error));
  }

  renderVals() {
    const s = this.state;
    const step = s.step;
    const dark = step === 'scan' || step === 'face' || s.fly === 'from' || s.night;
    const done = s.sec >= SECTORS.length;
    const cur = SECTORS[Math.min(s.sec, SECTORS.length - 1)];
    const ticks = Array.from({ length: 72 }, (_, i) => {
      const deg = i * 5 + 2.5;
      let k = 0, pos = 0;
      SECTORS.forEach((q, j) => { const d = (deg - q.from + 360) % 360; if (d < 90) { k = j; pos = Math.floor(d / 5); } });
      const filled = k < s.sec || (k === s.sec && pos < s.fill);
      const live = k === s.sec && !filled && !s.note;
      const len = filled ? 14 : (live ? 20 : 10);
      return { deg, len: len + 'px', top: (-len) + 'px', color: filled ? '#34C07A' : (live ? '#ffffff' : '#4A4A52') };
    });
    const mirror = (k, x) => 'scale(' + (-k) + ', ' + k + ') translateX(' + x + 'px)';
    const rect = s.fly === 'to' && this.pageRect ? this.pageRect() : { left: 31, top: 265, width: 328, height: 231 };
    const titles = { welcome: 'Add your passport', reveal: 'Got your photo page', chip: 'Now hold your iPhone to your passport', zoom: '' };
    return {
      attach: this.attach,
      waitingImage: !s.ready && step === 'welcome',
      ink: '#ffffff',
      ground: step === 'face' || s.night ? '#000000' : '#f0f0f0',
      headShow: step === 'face' || step === 'scan' || s.night ? 0 : 1,
      headWait: s.fly ? '460ms' : '0ms',
      foot: dark ? '#ffffff' : '#1b1b1b',
      canvasShow: step === 'scan' || step === 'face' || s.fly === 'from' ? 0 : 1,
      canvasWait: s.fly === 'to' ? '800ms' : '0ms',
      isWelcome: step === 'welcome',
      scanLayer: step === 'scan' || !!s.fly,
      scanShow: step === 'scan' || s.fly === 'from' ? 1 : 0,
      scanEvents: step === 'scan' ? 'auto' : 'none',
      flying: !!s.fly,
      flyLeft: rect.left + 'px', flyTop: rect.top + 'px', flyWidth: rect.width + 'px', flyHeight: rect.height + 'px',
      flyRadius: s.fly === 'to' ? '2px' : '6px',
      flyShow: s.fly === 'to' ? 0 : 1,
      title: titles[step] || '',
      titleShow: step === 'welcome' || step === 'chip' || (step === 'reveal' && s.saved) ? 1 : 0,
      closable: step === 'reveal' || step === 'chip',
      isChip: step === 'chip',
      waiting: s.waiting,
      isFace: step === 'face',
      faceTitle: done ? 'Face matched' : 'Turn your head slowly',
      faceDone: done,
      sway: done || s.note ? 'translate(0px, 0px) scale(-1.12, 1.12)' : 'translate(' + cur.dx + 'px, ' + cur.dy + 'px) scale(-1.16, 1.16)',
      ticks,
      status: done ? 'All four sectors complete' : (s.note || cur.prompt),
      statusColor: done || s.note ? '#34C07A' : '#ffffff',
      toScan: () => this.go('scan'),
      toWelcome: () => this.props.exit(),
      capture: () => this.capture(),
      next: () => {
        this.auto = true;
        if (step === 'reveal') this.go('chip');
        else if (this.calm) this.go('face');
        else this.go('zoom');
      }
    };
  }
}
return Component;
})();
const C_pin = (() => {
class Component extends Child {
  constructor(props) { super(props); this.state = { stage: 'create', digits: '', first: '', wrong: false }; }
  componentWillUnmount() { clearTimeout(this.timer); }
  type(d) {
    const { stage, digits } = this.state;
    if (stage === 'done' || digits.length >= 6) return;
    const next = digits + d;
    this.setState({ digits: next, wrong: false });
    if (next.length < 6) return;
    this.timer = setTimeout(() => {
      const s = this.state.stage;
      if (s === 'current') this.setState({ stage: 'create', digits: '' });
      else if (s === 'create') this.setState({ stage: 'confirm', first: next, digits: '' });
      else if (next === this.state.first) this.setState({ stage: 'done', digits: '' });
      else this.setState({ wrong: true, digits: '' });
    }, 320);
  }
  pinVals() {
    const { stage, digits, wrong } = this.state;
    const n = digits.length;
    const order = ["create", "confirm", "done"];
    const at = order.indexOf(stage);
    const vals = {};
    order.forEach((name, i) => {
      vals[name + 'Opacity'] = i === at ? 1 : 0;
      vals[name + 'Shift'] = 'translateX(' + (i === at ? 0 : (i < at ? -40 : 40)) + 'px)';
    });
    const key = (label, name, press, show) => ({ label, name, press, show: show || 'visible', cls: 'key' });
    return Object.assign(vals, {
      done: stage === 'done',
      entered: n + ' of 6 digits entered',
      rowClass: wrong ? 'shake' : '',
      dotsOpacity: stage === 'done' ? 0 : 1,
      dots: Array.from({ length: 6 }, (_, i) => ({
        fill: i < n ? '#005ea2' : (wrong ? '#F1C9D3' : '#DCDCE1'),
        edge: i <= n && i < 6 ? '#005ea2' : (wrong ? '#F1C9D3' : '#DCDCE1'),
        scale: i < n ? 1.12 : 0.9,
        cls: i === n ? 'next' : ''
      })),
      padOpacity: stage === 'done' ? 0 : 1,
      padShift: stage === 'done' ? 'translateY(48px)' : 'translateY(0px)',
      padShow: stage === 'done' ? 'hidden' : 'visible',
      keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => key(d, d, () => this.type(d)))
        .concat([key('', 'empty', () => {}, 'hidden'), key('0', '0', () => this.type('0')), key('⌫', 'Delete', () => this.setState({ digits: digits.slice(0, -1), wrong: false }))])
    });
  }
  renderVals() { return this.pinVals(); }
}
return Component;
})();
const C_chipfail = (() => {
class Component extends Child {
  renderVals() { return {}; }
}
return Component;
})();
const C_facefail = (() => {
class Component extends Child {
  renderVals() { return {}; }
}
return Component;
})();
const C_home = (() => {
class Component extends Child {
  constructor(props) {
    super(props);
    this.state = { ready: false, open: false, page: false, zoom: false, x: 0, y: 0 };
    this.openRef = (el) => { this.openButton = el; };
    this.closeRef = (el) => { this.closeButton = el; };
    this.want = 0;
    this.openT = 0;
    this.turn = { yaw: 0, pitch: 0 };
    this.attach = (el) => { if (el && el !== this.el) { this.el = el; this.start(el); } };
  }
  componentWillUnmount() { cancelAnimationFrame(this.frame); clearTimeout(this.focusTimer); }

  // Millimetres. 0 printed cover, 1 cloth, 2 page edges, 3 signature page, 4 photo page.
  geometry() {
    const W = 88, H = 125, T = 6.6, C = 0.9, R = 4, r = 0.5, BULGE = 1.7;
    const group = () => ({ meshes: {} });
    const mesh = (g, m) => g.meshes[m] || (g.meshes[m] = { pos: [], nrm: [], uv: [], idx: [] });
    const vert = (g, m, p, n, uv) => { const s = mesh(g, m); s.pos.push(...p); s.nrm.push(...n); s.uv.push(...uv); return s.pos.length / 3 - 1; };
    const tri = (g, m, a, b, c) => mesh(g, m).idx.push(a, b, c);
    const outline = (x0, x1, y0, y1, rl, rr) => {
      const pts = [];
      for (const [cx, cy, rad, from] of [[x0 + rl, y0 + rl, rl, 180], [x1 - rr, y0 + rr, rr, 270], [x1 - rr, y1 - rr, rr, 0], [x0 + rl, y1 - rl, rl, 90]]) {
        for (let i = 0; i <= 12; i++) {
          const a = (from + (i / 12) * 90) * Math.PI / 180;
          pts.push({ x: cx + rad * Math.cos(a), y: cy + rad * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) });
        }
      }
      return pts;
    };
    const slab = (g, pts, z0, z1, top, bottom, side) => {
      for (const [face, z, nz] of [[top, z1, 1], [bottom, z0, -1]]) {
        const centre = vert(g, face.m, [0, 0, z], [0, 0, nz], face.uv(0, 0));
        const ring = pts.map((p) => vert(g, face.m, [p.x, p.y, z], [0, 0, nz], face.uv(p.x, p.y)));
        ring.forEach((v, i) => { const w = ring[(i + 1) % ring.length]; nz > 0 ? tri(g, face.m, centre, v, w) : tri(g, face.m, centre, w, v); });
      }
      pts.forEach((p, i) => {
        const q = pts[(i + 1) % pts.length];
        const a = vert(g, side, [p.x, p.y, z0], [p.nx, p.ny, 0], [0, 0]);
        const b = vert(g, side, [q.x, q.y, z0], [q.nx, q.ny, 0], [0, 0]);
        const c = vert(g, side, [q.x, q.y, z1], [q.nx, q.ny, 0], [0, 1]);
        const d = vert(g, side, [p.x, p.y, z1], [p.nx, p.ny, 0], [0, 1]);
        tri(g, side, a, b, c); tri(g, side, a, c, d);
      });
    };
    const plain = (m) => ({ m, uv: () => [0, 0] });
    const cover = outline(-W / 2, W / 2, -H / 2, H / 2, r, R);
    const front = group(), body = group(), spine = group();
    slab(front, cover, T / 2 - C, T / 2,
      { m: 0, uv: (x, y) => [(x + W / 2) / W, (H / 2 - y) / H] },
      { m: 3, uv: (x, y) => [(y + H / 2) / H, (W / 2 - x) / W] }, 1);
    slab(body, cover, -T / 2, -T / 2 + C, plain(1), plain(1), 1);
    const px0 = -W / 2 + 0.2, px1 = W / 2 - 1.1, py = H / 2 - 1.1;
    slab(body, outline(px0, px1, -py, py, 0.2, R - 1), -T / 2 + C, T / 2 - C,
      { m: 4, uv: (x, y) => [(y + py) / (py * 2), (x - px0) / (px1 - px0)] }, plain(2), 2);
    const N = 18, x0 = -W / 2 + r;
    const arc = [];
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * Math.PI;
      const nx = -Math.sin(t) / BULGE, nz = Math.cos(t) / (T / 2), len = Math.hypot(nx, nz);
      arc.push({ x: x0 - (BULGE + r) * Math.sin(t), z: (T / 2) * Math.cos(t), nx: nx / len, nz: nz / len });
    }
    for (let i = 0; i < N; i++) {
      const p = arc[i], q = arc[i + 1];
      const a = vert(spine, 1, [p.x, -H / 2, p.z], [p.nx, 0, p.nz], [0, 0]);
      const b = vert(spine, 1, [q.x, -H / 2, q.z], [q.nx, 0, q.nz], [0, 0]);
      const c = vert(spine, 1, [q.x, H / 2, q.z], [q.nx, 0, q.nz], [0, 0]);
      const d = vert(spine, 1, [p.x, H / 2, p.z], [p.nx, 0, p.nz], [0, 0]);
      tri(spine, 1, a, c, b); tri(spine, 1, a, d, c);
      for (const [y, ny] of [[H / 2, 1], [-H / 2, -1]]) {
        const o = vert(spine, 1, [x0, y, 0], [0, ny, 0], [0, 0]);
        const e = vert(spine, 1, [p.x, y, p.z], [0, ny, 0], [0, 0]);
        const f = vert(spine, 1, [q.x, y, q.z], [0, ny, 0], [0, 0]);
        ny > 0 ? tri(spine, 1, o, f, e) : tri(spine, 1, o, e, f);
      }
    }
    return { front, body, spine, W, T, C };
  }

  start(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, preserveDrawingBuffer: true });
    if (!gl) return;
    const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n' + src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const link = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p)); return p; };

    const VS = `
      layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec2 aUv;
      uniform mat4 uModel, uView, uLight;
      out vec3 vW, vO, vN; out vec2 vUv; out vec4 vL;
      void main(){ vec4 w = uModel * vec4(aPos,1.0); vW = w.xyz; vO = aPos; vN = aNrm; vUv = aUv; vL = uLight * w; gl_Position = uView * w; }`;

    const SHADOW = `
      uniform sampler2DShadow uShadow;
      float lit(vec4 L, float radius, float bias){
        vec3 p = L.xyz / L.w * 0.5 + 0.5;
        if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0 || p.z > 1.0) return 1.0;
        float sum = 0.0;
        float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.28318;
        for (int i = 0; i < 40; i++) {
          float a = float(i) * 2.39996 + spin; float r = sqrt((float(i) + 0.5) / 40.0) * radius;
          sum += texture(uShadow, vec3(p.xy + vec2(cos(a), sin(a)) * r, p.z - bias));
        }
        return sum / 40.0;
      }`;

    const FS = SHADOW + `
      in vec3 vW, vO, vN; in vec2 vUv; in vec4 vL;
      uniform mat4 uModel; uniform int uMat; uniform float uDist, uOpen;
      uniform sampler2D uCover, uSign, uPhoto, uGrain;
      out vec4 color;
      vec3 toLinear(vec3 c){ return pow(c, vec3(2.2)); }
      float foilAt(vec2 uv){ vec3 c = texture(uCover, uv).rgb; return smoothstep(0.04, 0.24, c.r - c.b); }
      vec3 perturb(vec3 N, vec2 uv, vec3 t){
        vec3 dp1 = dFdx(vW), dp2 = dFdy(vW); vec2 du1 = dFdx(uv), du2 = dFdy(uv);
        vec3 a = cross(dp2, N), b = cross(N, dp1);
        vec3 T = a * du1.x + b * du2.x, B = a * du1.y + b * du2.y;
        float s = inversesqrt(max(max(dot(T,T), dot(B,B)), 1e-12));
        return normalize(mat3(T * s, B * s, N) * t);
      }
      // a studio: soft ceiling-to-floor gradient with three softboxes
      float box(vec3 R, vec3 c, float size, float rough){
        float a = acos(clamp(dot(R, normalize(c)), -1.0, 1.0));
        return 1.0 - smoothstep(size * (1.0 - 0.5 * rough) - 0.04, size + rough * 0.9 + 0.04, a);
      }
      vec3 studio(vec3 R, float rough){
        vec3 sky = mix(vec3(0.07,0.065,0.062), vec3(0.50,0.53,0.58), smoothstep(-0.6, 0.9, R.y));
        sky += vec3(1.0,0.96,0.9) * 3.2 * box(R, vec3(-0.66,0.42,0.62), 0.5, rough);
        sky += vec3(0.8,0.87,1.0) * 1.5 * box(R, vec3(0.9,0.1,0.42), 0.22, rough);
        sky += vec3(1.0,0.98,0.95) * 0.75 * box(R, vec3(0.05,0.28,1.0), 0.36, rough);
        return sky;
      }
      float ggx(float NoH, float a){ float a2 = a * a; float d = NoH * NoH * (a2 - 1.0) + 1.0; return a2 / (3.14159 * d * d); }
      vec3 neutral(vec3 c){
        float x = min(c.r, min(c.g, c.b)); c -= x < 0.08 ? x - 6.25 * x * x : 0.04;
        float peak = max(c.r, max(c.g, c.b)); if (peak < 0.76) return c;
        float np = 1.0 - 0.0576 / (peak - 0.52); c *= np / peak;
        return mix(c, vec3(np), 1.0 - 1.0 / (0.15 * (peak - np) + 1.0));
      }
      void main(){
        vec3 nObj = normalize(vN);
        float ao = 1.0;
        if (uMat == 3 || uMat == 4) {
          float d = vO.x + 43.5;
          // paper is never quite flat
          vec2 cockle = vec2(sin(vO.y * 0.083 + vO.x * 0.11) + 0.5 * sin(vO.y * 0.23 - vO.x * 0.05), sin(vO.x * 0.097 - vO.y * 0.06)) * 0.028;
          nObj = normalize(nObj - vec3(0.5 * exp(-d / 4.5) * uOpen, 0.0, 0.0) + vec3(cockle, 0.0));
          ao = mix(0.5, 1.0, smoothstep(0.0, 10.0, d));
        }
        vec3 N = normalize(mat3(uModel) * nObj);
        vec3 V = normalize(vec3(0.0, 0.0, uDist) - vW);
        vec3 albedo; float rough, metal = 0.0, coat = 0.0;
        if (uMat == 0 || uMat == 1) {
          vec2 gUv = (vO.xy + vO.z * vec2(0.6, 0.4)) / 11.0;
          vec3 g = texture(uGrain, gUv).xyz * 2.0 - 1.0;
          vec3 base = uMat == 0 ? texture(uCover, vUv).rgb : vec3(0.106,0.149,0.278);
          if (uMat == 0) metal = foilAt(vUv);
          N = perturb(N, gUv, normalize(vec3(g.xy * mix(0.75, 0.22, metal), 1.0)));
          if (uMat == 0) {
            vec2 e = vec2(1.6 / 1056.0, 1.6 / 1500.0);
            vec2 slope = vec2(foilAt(vUv + vec2(e.x,0.0)) - foilAt(vUv - vec2(e.x,0.0)), foilAt(vUv + vec2(0.0,e.y)) - foilAt(vUv - vec2(0.0,e.y)));
            N = perturb(N, vUv, normalize(vec3(slope * 0.55, 1.0)));
          }
          albedo = mix(toLinear(base) * (1.0 + g.x * 0.18), vec3(0.86,0.62,0.27), metal);
          rough = mix(0.58, 0.30, metal);
        } else if (uMat == 2) {
          float leaf = sin(vO.z * 19.0) * 0.5 + 0.5;
          albedo = toLinear(vec3(0.90,0.89,0.91)) * mix(0.72, 1.0, leaf);
          ao = mix(0.62, 1.0, smoothstep(0.0, 1.1, 2.4 - abs(vO.z)));
          rough = 0.85;
        } else {
          vec3 base = uMat == 3 ? texture(uSign, vUv, -0.6).rgb : texture(uPhoto, vUv, -0.6).rgb;
          albedo = toLinear(base);
          rough = uMat == 4 ? 0.55 : 0.82;
          vec2 pUv = vO.xy / 17.0;
          vec3 tooth = texture(uGrain, pUv).xyz * 2.0 - 1.0;
          N = perturb(N, pUv, normalize(vec3(tooth.xy * (uMat == 4 ? 0.07 : 0.2), 1.0)));
          coat = uMat == 4 ? 1.0 : 0.0;
        }
        float NoV = max(dot(N, V), 0.001);
        vec3 F0 = mix(vec3(0.04), albedo, metal);
        vec3 L = normalize(vec3(-0.36, 0.52, 0.78));
        float shade = lit(vL, 0.004, 0.0022 + 0.004 * (1.0 - max(dot(normalize(mat3(uModel) * normalize(vN)), L), 0.0)));
        float NoL = max(dot(N, L), 0.0);
        vec3 H = normalize(L + V);
        float a = rough * rough;
        vec3 F = F0 + (1.0 - F0) * pow(1.0 - max(dot(V, H), 0.0), 5.0);
        vec3 spec = ggx(max(dot(N, H), 0.0), a) * F / (4.0 * max(NoL * (1.0 - a) + a, NoV * (1.0 - a) + a) + 0.001);
        vec3 diffuse = albedo * (1.0 - metal);
        vec3 key = vec3(1.0, 0.955, 0.89) * 1.45;
        vec3 c = (diffuse + spec * 3.14159) * key * NoL * shade;
        c += diffuse * vec3(0.55,0.66,0.9) * 0.32 * max(dot(N, normalize(vec3(0.85,0.05,0.4))), 0.0);
        c += diffuse * mix(vec3(0.30,0.28,0.27), vec3(0.62,0.66,0.74), N.y * 0.5 + 0.5) * 0.82 * mix(0.8, 1.0, shade);
        vec4 q = rough * vec4(-1.0,-0.0275,-0.572,0.022) + vec4(1.0,0.0425,1.04,-0.04);
        float k = min(q.x * q.x, exp2(-9.28 * NoV)) * q.x + q.y;
        vec2 AB = vec2(-1.04, 1.04) * k + q.zw;
        vec3 R = reflect(-V, N);
        c += studio(R, rough) * (F0 * AB.x + AB.y) * mix(0.75, 1.0, shade) * (uMat < 2 ? mix(0.34, 1.0, metal) : 1.0);
        if (uMat == 1 || (uMat == 0 && metal < 0.5)) c += vec3(0.045,0.065,0.13) * pow(1.0 - NoV, 3.0);
        if (coat > 0.0) {
          // the laminate over the photo page catches the softboxes
          float fresnel = 0.04 + 0.96 * pow(1.0 - NoV, 5.0);
          c = c * (1.0 - fresnel) + studio(R, 0.12) * fresnel * 0.9;
        }
        c *= ao;
        if (uMat >= 2) c *= 0.68;
        c = neutral(c * 1.04);
        color = vec4(pow(c, vec3(1.0 / 2.2)), 1.0);
      }`;

    const BACK_VS = `
      uniform mat4 uView, uLight; out vec4 vL; out vec2 vP;
      void main(){ vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0) * 320.0; vec4 w = vec4(p, -42.0, 1.0); vL = uLight * w; vP = p; gl_Position = uView * w; }`;
    const BACK_FS = SHADOW + `
      in vec4 vL; in vec2 vP; out vec4 color;
      void main(){ float s = (1.0 - lit(vL, 0.09, 0.002)) * 0.13 * (1.0 - smoothstep(110.0, 200.0, length(vP))); color = vec4(vec3(0.07,0.09,0.17) * s, s); }`;
    const DEPTH_VS = `layout(location=0) in vec3 aPos; uniform mat4 uModel, uLight; void main(){ gl_Position = uLight * uModel * vec4(aPos,1.0); }`;
    const DEPTH_FS = `void main(){}`;

    const main = link(VS, FS), back = link(BACK_VS, BACK_FS), depth = link(DEPTH_VS, DEPTH_FS);
    const loc = (p, n) => gl.getUniformLocation(p, n);

    const geo = this.geometry();
    const upload = (group) => Object.keys(group.meshes).map((m) => {
      const s = group.meshes[m];
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      [[s.pos, 3], [s.nrm, 3], [s.uv, 2]].forEach(([data, size], i) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, size, gl.FLOAT, false, 0, 0);
      });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(s.idx), gl.STATIC_DRAW);
      return { vao, count: s.idx.length, mat: Number(m) };
    });
    const parts = { front: upload(geo.front), body: upload(geo.body), spine: upload(geo.spine) };
    const empty = gl.createVertexArray();

    const SIZE = 2048;
    const shadowTex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, shadowTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SIZE, SIZE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const texture = (unit, source, repeat) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    };
    // cloth grain, made here as a tileable normal map
    const G = 256, height = new Float32Array(G * G), grain = new Uint8Array(G * G * 4);
    let seed = 11;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < G * G; i++) height[i] = random();
    const at = (x, y) => height[((y + G) % G) * G + ((x + G) % G)];
    const soft = (x, y) => (at(x, y) * 2 + at(x + 1, y) + at(x - 1, y) + at(x, y + 1) + at(x, y - 1)) / 6 + (((x >> 1) + (y >> 1)) % 2) * 0.12;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const nx = (soft(x - 1, y) - soft(x + 1, y)) * 1.5, ny = (soft(x, y - 1) - soft(x, y + 1)) * 1.5, len = Math.hypot(nx, ny, 1), o = (y * G + x) * 4;
      grain[o] = (nx / len * 0.5 + 0.5) * 255; grain[o + 1] = (ny / len * 0.5 + 0.5) * 255; grain[o + 2] = (1 / len * 0.5 + 0.5) * 255; grain[o + 3] = 255;
    }
    texture(3, new ImageData(new Uint8ClampedArray(grain.buffer), G, G), true);

    const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
    const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
    const rx = (a) => [1, 0, 0, 0, 0, Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1];
    const ry = (a) => [Math.cos(a), 0, -Math.sin(a), 0, 0, 1, 0, 0, Math.sin(a), 0, Math.cos(a), 0, 0, 0, 0, 1];
    const rz = (a) => [Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    const squash = (k) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, k, 0, 0, 0, 0, 1];

    // the key light's view, for shadows
    const L = [-0.36, 0.52, 0.78].map((v) => v / Math.hypot(0.36, 0.52, 0.78));
    const side = (() => { const v = [L[2], 0, -L[0]]; const n = Math.hypot(...v); return v.map((c) => c / n); })();
    const up = [L[1] * side[2] - L[2] * side[1], L[2] * side[0] - L[0] * side[2], L[0] * side[1] - L[1] * side[0]];
    const E = 150;
    const light = [side[0] / E, up[0] / E, -L[0] / 300, 0, side[1] / E, up[1] / E, -L[1] / 300, 0, side[2] / E, up[2] / E, -L[2] / 300, 0, 0, 0, 0, 1];

    const scale = 2;
    canvas.width = 390 * scale;
    canvas.height = 844 * scale;
    const f = 1 / Math.tan(14 * Math.PI / 180), aspect = 390 / 844, near = 40, far = 1400;
    const view = (dist) => [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far) + dist * (far + near) / (far - near), dist];

    const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (v) => Math.max(0, Math.min(1, v));
    const inOut = (v) => v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
    const outQuint = (v) => 1 - Math.pow(1 - v, 5);
    const mix = (a, b, k) => a + (b - a) * k;
    let begin = 0, last = 0;

    const draw = (now) => {
      if (this.dead) return;
      if (!begin) { begin = now; last = now; }
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      const age = (now - begin) / 1000;
      const step = Math.min(dt / 1.6, Math.abs(this.want - this.openT));
      this.openT = calm ? this.want : this.openT + (this.want > this.openT ? step : -step);
      if (!this.drag) {
        const back = calm ? 0 : Math.exp(-dt * 4.5);
        this.turn.yaw *= back;
        this.turn.pitch *= back;
      }
      const t = this.openT;
      const e = inOut(t);
      const closed = 1 - e;
      const arrive = calm ? 1 : outQuint(clamp(age / 2.2));
      const float = 0;
      const yaw = mix(-0.4, 0, e) - 1.7 * (1 - arrive) + Math.sin(age * 0.55) * 0.09 * float + this.turn.yaw;
      this.cur = {
        pitch: mix(0.09, -0.06, e) + this.turn.pitch,
        pan: mix(37, -46.5, e) - 46 * (1 - arrive) + Math.sin(age * 0.9) * 1.1 * float,
        dist: mix(720, 600, e) + 170 * (1 - arrive)
      };
      const roll = -Math.PI / 2 * inOut(clamp(t / 0.62));
      const peek = calm || this.want || t > 0 ? 0 : Math.pow(Math.sin(Math.PI * clamp((age - 2.2) / 1.5)), 2) * 0.36;
      const swing = Math.PI * 0.994 * inOut(clamp((t - 0.24) / 0.76)) + peek;
      // rest when nothing moves
      const pose = [t, swing, yaw, this.cur.pitch, this.cur.pan, this.cur.dist].map((n) => n.toFixed(3)).join();
      if (pose === this.drawn) { this.frame = requestAnimationFrame(draw); return; }
      this.drawn = pose;
      const root = mul(move(0, this.cur.pan, 0), mul(rx(this.cur.pitch), mul(ry(yaw), rz(roll))));
      const hx = -geo.W / 2 + 0.2, hz = geo.T / 2 - geo.C;
      const models = {
        front: mul(root, mul(move(hx, 0, hz), mul(ry(-swing), move(-hx, 0, -hz)))),
        body: root,
        spine: mul(root, mul(move(0, 0, -geo.T / 2), mul(squash(1 - (swing / Math.PI) * (geo.C / geo.T)), move(0, 0, geo.T / 2))))
      };
      const drawParts = (program, withMat) => {
        for (const name of Object.keys(parts)) {
          gl.uniformMatrix4fv(loc(program, 'uModel'), false, models[name]);
          for (const m of parts[name]) {
            if (withMat) gl.uniform1i(loc(program, 'uMat'), m.mat);
            gl.bindVertexArray(m.vao);
            gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
          }
        }
      };

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, SIZE, SIZE);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(depth);
      gl.uniformMatrix4fv(loc(depth, 'uLight'), false, light);
      drawParts(depth, false);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const v = view(this.cur.dist);

      gl.useProgram(back);
      gl.depthMask(false);
      gl.uniformMatrix4fv(loc(back, 'uView'), false, v);
      gl.uniformMatrix4fv(loc(back, 'uLight'), false, light);
      gl.uniform1i(loc(back, 'uShadow'), 4);
      gl.bindVertexArray(empty);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);

      gl.useProgram(main);
      gl.uniformMatrix4fv(loc(main, 'uView'), false, v);
      gl.uniformMatrix4fv(loc(main, 'uLight'), false, light);
      gl.uniform1f(loc(main, 'uDist'), this.cur.dist);
      gl.uniform1f(loc(main, 'uOpen'), swing / Math.PI);
      ['uCover', 'uSign', 'uPhoto', 'uGrain', 'uShadow'].forEach((n, i) => gl.uniform1i(loc(main, n), i));
      drawParts(main, true);
      this.frame = requestAnimationFrame(draw);
    };

    Promise.all(['assets/passport-cover.jpg', 'assets/passport-signature-page.jpg', 'assets/passport-photo-page.jpg'].map((url) => url === 'assets/passport-photo-page.jpg' ? createImageBitmap(this.props.me.pageCanvas) : url === 'assets/passport-signature-page.jpg' ? createImageBitmap(this.props.me.signCanvas) : fetch(url).then((res) => res.blob()).then((blob) => createImageBitmap(blob))))
      .then((images) => {
        images.forEach((image, unit) => texture(unit, image, false));
        this.setState({ ready: true });
        this.frame = requestAnimationFrame(draw);
      })
      .catch((error) => console.error(error));
  }

  toggle() {
    this.want = this.want ? 0 : 1;
    this.turn = { yaw: 0, pitch: 0 };
    this.setState({ open: !!this.want });
  }

  // from the keyboard, focus follows to the button that replaces the one just pressed
  press(event) {
    const keys = event && event.detail === 0;
    this.toggle();
    if (!keys) return;
    clearTimeout(this.focusTimer);
    this.focusTimer = setTimeout(() => {
      const next = this.want ? this.closeButton : this.openButton;
      if (next) next.focus();
    }, 800);
  }

  // photo page: 390 x 275 window, 2.8 times larger when zoomed
  hold(x, y) {
    return { x: Math.max(390 - 390 * 2.8, Math.min(0, x)), y: Math.max(275 - 275 * 2.8, Math.min(0, y)) };
  }

  renderVals() {
    const open = this.state.open;
    return {
      attach: this.attach,
      waiting: !this.state.ready,
      open,
      toggle: (event) => this.press(event),
      openRef: this.openRef,
      closeRef: this.closeRef,
      page: this.state.page,
      showPage: () => this.setState({ page: true, zoom: false, x: 0, y: 0 }),
      hidePage: () => this.setState({ page: false }),
      chromeVis: open ? 'hidden' : 'visible',
      closeVis: open ? 'visible' : 'hidden',
      pageTransform: this.state.zoom ? 'translate(' + this.state.x + 'px, ' + this.state.y + 'px) scale(2.8)' : 'translate(0px, 0px) scale(1)',
      pageMove: this.panning ? 'none' : 'transform 360ms cubic-bezier(0.23, 1, 0.32, 1)',
      pageHint: this.state.zoom ? 'Drag to move, tap to zoom out' : 'Tap the page to zoom in',
      pageDown: (event) => {
        this.pan = { x: event.clientX, y: event.clientY, moved: 0 };
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      pageMoveBy: (event) => {
        const d = this.pan;
        if (!d || !this.state.zoom) return;
        const dx = event.clientX - d.x, dy = event.clientY - d.y;
        d.moved += Math.abs(dx) + Math.abs(dy);
        d.x = event.clientX; d.y = event.clientY;
        this.panning = true;
        const box = event.currentTarget.getBoundingClientRect(), k = 390 / box.width;
        this.setState(this.hold(this.state.x + dx * k, this.state.y + dy * k));
      },
      pageUp: (event) => {
        const d = this.pan;
        this.pan = null;
        this.panning = false;
        if (!d || d.moved >= 5) { this.setState({}); return; }
        if (this.state.zoom) { this.setState({ zoom: false, x: 0, y: 0 }); return; }
        const box = event.currentTarget.getBoundingClientRect(), k = 390 / box.width;
        const px = (event.clientX - box.left) * k, py = (event.clientY - box.top) * k;
        this.setState(Object.assign({ zoom: true }, this.hold(195 - px * 2.8, 137 - py * 2.8)));
      },
      pageKey: (event) => {
        if (event.detail !== 0) return;
        this.setState(this.state.zoom ? { zoom: false, x: 0, y: 0 } : Object.assign({ zoom: true }, this.hold(195 - 175 * 2.8, 137 - 105 * 2.8)));
      },
      label: open ? 'Close passport' : 'Open passport',
      chrome: open ? 0 : 1,
      chromeShift: open ? 'translateY(14px)' : 'translateY(0px)',
      chromeEvents: open ? 'none' : 'auto',
      closeShow: open ? 1 : 0,
      closeEvents: open ? 'auto' : 'none',
      closeDelay: open ? '700ms' : '0ms',
      down: (event) => {
        this.drag = { x: event.clientX, y: event.clientY, moved: 0 };
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      move: (event) => {
        const d = this.drag;
        if (!d) return;
        const dx = event.clientX - d.x, dy = event.clientY - d.y;
        d.moved += Math.abs(dx) + Math.abs(dy);
        d.x = event.clientX; d.y = event.clientY;
        if (d.moved < 5) return;
        const limit = (value, max) => Math.max(-max, Math.min(max, value));
        const reach = this.want ? 0.4 : 1.4;
        this.turn.yaw = limit(this.turn.yaw + dx * 0.007, reach);
        this.turn.pitch = limit(this.turn.pitch + dy * 0.004, 0.5);
      },
      up: (event) => {
        const d = this.drag;
        this.drag = null;
        if (!d || d.moved >= 5) return;
        const box = event.currentTarget.getBoundingClientRect();
        // open book: the lower half is the photo page
        if (this.want && (event.clientY - box.top) / box.height > 0.5) this.setState({ page: true, zoom: false, x: 0, y: 0 });
        else this.toggle();
      },
      cancel: () => { this.drag = null; }
    };
  }
}
return Component;
})();
const C_trips = (() => {
class Component extends Child {
  constructor(props) {
    super(props);
    this.state = { screen: this.props.start || 'list', fromList: false, added: [], two: false, origin: 'PDX', dest: 'LHR', leave: '2027-02-12', ret: '2027-02-19', flight: '1306', step: 0, readBack: 'travelers', readDone: false };
  }
  componentDidMount() { if (this.state.screen === 'verify') this.verify(); }
  componentWillUnmount() { clearInterval(this.timer); clearTimeout(this.reader); }
  go(screen, more) { clearInterval(this.timer); this.setState(Object.assign({ screen }, more || {})); }
  verify() {
    clearInterval(this.timer);
    this.setState({ screen: 'verify', step: 0 });
    this.timer = setInterval(() => {
      if (this.state.step >= 3) clearInterval(this.timer);
      else this.setState({ step: this.state.step + 1 });
    }, 1100);
  }
  beginRead(back) {
    clearTimeout(this.reader);
    this.setState({ screen: 'read', readBack: back, readDone: false });
    this.reader = setTimeout(() => this.setState({ readDone: true }), 2400);
  }
  day(iso) {
    const p = iso.split('-');
    return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][p[1] - 1] + ' ' + Number(p[2]);
  }
  range(a, b) {
    const x = this.day(a), y = this.day(b);
    return x.slice(0, 3) === y.slice(0, 3) && a.slice(0, 4) === b.slice(0, 4) ? x + '–' + y.slice(4) : x + ' – ' + y;
  }
  renderVals() {
    const s = this.state;
    const at = {}; ["list", "ny", "tk", "new", "travelers", "read", "verify"].forEach((n) => { at[n] = this.state.screen === n; });
    const empty = false;
    const problem = !s.leave || !s.ret ? 'Choose both dates' : (s.leave <= '2026-12-18' ? 'Choose a day after today' : (s.ret < s.leave ? 'You return before you leave' : (!/^[0-9]+$/.test(s.flight) ? 'Enter your flight number' : '')));
    const places = {"LHR": ["London", "Gb"], "HND": ["Tokyo", "Jp"], "FCO": ["Rome", "It"], "DUB": ["Dublin", "Ie"]};
    const set = (key) => (event) => this.setState({ [key]: event.target.value });
    const step = s.step;
    return {
      at,
      fromList: s.fromList, fromHome: !s.fromList,
      booked: !empty,
      hasUpcoming: !empty || s.added.length > 0,
      isEmpty: empty && s.added.length === 0,
      added: s.added.map((t, i) => Object.assign({ line: empty && i === 0 ? 'transparent' : '#dfe1e2' }, t)),
      goList: () => this.go('list'),
      goNew: () => this.go('new', { fromList: true }),
      goNewBack: () => this.go('new'),
      goTravelers: () => { if (!problem) this.go('travelers'); },
      openNy: () => this.go('ny'),
      openTk: () => this.go('tk'),
      origin: s.origin, dest: s.dest, leave: s.leave, ret: s.ret, flight: s.flight,
      set_origin: set('origin'), set_dest: set('dest'), set_leave: set('leave'), set_ret: set('ret'), set_flight: set('flight'),
      problem, invalid: !!problem,
      nextBg: problem ? '#dfe1e2' : '#005ea2', nextFg: problem ? '#565c65' : '#ffffff',
      one: !s.two, two: s.two,
      addTraveler: () => this.beginRead('travelers'),
      cancelRead: () => { clearTimeout(this.reader); this.go(s.readBack); },
      finishRead: () => this.go(s.readBack, { two: true }),
      readDone: s.readDone,
      readTitle: s.readDone ? 'Passport added' : 'Hold your iPhone to their passport',
      goVerify: () => this.verify(),
      cancelVerify: () => this.go('travelers'),
      verified: step >= 3,
      verifyTitle: step >= 3 ? "You're cleared to fly" : 'Verifying',
      verifySub: step >= 3 ? 'Your airport pass opens ' + this.day(s.leave) : '',
      checks: ['Passport chip', 'Face match', 'Flight ' + s.flight].map((label, i) => ({
        label,
        line: i === 2 ? 'transparent' : '#dfe1e2',
        ink: i <= step ? '#1b1b1b' : '#565c65',
        spin: i === step ? 1 : 0,
        tick: i < step ? 1 : 0,
        pop: i < step ? 'scale(1)' : 'scale(0.5)'
      })),
      finishTrip: () => {
        const p = places[s.dest];
        const trip = { city: p[0], dates: this.range(s.leave, s.ret), isGb: p[1] === 'Gb', isJp: p[1] === 'Jp', isIt: p[1] === 'It', isIe: p[1] === 'Ie' };
        this.go('list', { added: s.added.concat([trip]), fromList: false });
      }
    };
  }
}
return Component;
})();
const C_trip = (() => {
class Component extends Child {
  constructor(props) {
    super(props);
    this.state = { screen: this.props.start || 'trip', from: 'home', two: false, a: [null, null, null], sent: false, left: 10740, readBack: 'travelers', readDone: false };
  }
  componentDidMount() { this.clock = setInterval(() => this.setState({ left: Math.max(0, this.state.left - 1) }), 1000); }
  componentWillUnmount() { clearInterval(this.clock); clearTimeout(this.reader); }
  beginRead(back) {
    clearTimeout(this.reader);
    this.setState({ screen: 'read', readBack: back, readDone: false });
    this.reader = setTimeout(() => this.setState({ readDone: true }), 2400);
  }
  qr(seed) {
    let d = '';
    let s = seed;
    const finder = (x, y) => 'M' + x + ' ' + y + 'h7v7h-7zM' + (x + 1) + ' ' + (y + 1) + 'v5h5v-5zM' + (x + 2) + ' ' + (y + 2) + 'h3v3h-3z';
    for (let y = 0; y < 33; y++) {
      for (let x = 0; x < 33; x++) {
        s = (s * 1103515245 + 12345) % 2147483648;
        const corner = (x < 8 && y < 8) || (x > 24 && y < 8) || (x < 8 && y > 24);
        if (!corner && ((s >> 16) & 1)) d += 'M' + x + ' ' + y + 'h1v1h-1z';
      }
    }
    return d + finder(0, 0) + finder(26, 0) + finder(0, 26);
  }
  renderVals() {
    const s = this.state;
    const at = {}; ["trip", "pass", "declare", "border", "travelers", "read"].forEach((n) => { at[n] = this.state.screen === n; });
    const two = (n) => (n < 10 ? '0' : '') + n;
    const unanswered = s.a.some((x) => x === null);
    const out = {
      at,
      goTrip: () => this.setState({ screen: 'trip', from: 'trip' }),
      goPass: () => this.setState({ screen: 'pass', from: 'trip' }),
      goDeclare: () => this.setState({ screen: s.sent ? 'border' : 'declare', from: 'trip' }),
      goTravelers: () => this.setState({ screen: 'travelers' }),
      passFromTrip: s.from === 'trip', passFromHome: s.from !== 'trip',
      declareFromTrip: s.from === 'trip', declareFromHome: s.from !== 'trip',
      borderState: s.sent ? 'Done' : '3 to answer',
      borderColor: s.sent ? '#008817' : '#005ea2',
      people: s.two ? '2' : '1',
      one: !s.two, two: s.two,
      addTraveler: () => this.beginRead('travelers'),
      cancelRead: () => { clearTimeout(this.reader); this.setState({ screen: s.readBack }); },
      finishRead: () => this.setState({ screen: s.readBack, two: true }),
      readDone: s.readDone,
      readTitle: s.readDone ? 'Passport added' : 'Hold your iPhone to their passport',
      airCode: this.qr(71),
      borderCode: this.qr(113),
      left: Math.floor(s.left / 3600) + ':' + two(Math.floor(s.left / 60) % 60) + ':' + two(s.left % 60),
      unanswered,
      declareNote: unanswered ? 'Answer all three to continue' : 'By submitting, you confirm your answers are true',
      submitBg: unanswered ? '#dfe1e2' : '#005ea2', submitFg: unanswered ? '#565c65' : '#ffffff',
      submit: () => { if (!unanswered) this.setState({ screen: 'border', sent: true }); },
      line: s.a.some((x) => x === true) ? 'Arrivals, see an officer' : 'Arrivals, mobile line'
    };
    s.a.forEach((value, i) => {
      const put = (v) => () => this.setState({ a: s.a.map((x, k) => (k === i ? v : x)) });
      const look = (v) => value === v ? ['#005ea2', '#ffffff'] : ['#f0f0f0', '#1b1b1b'];
      out['q' + i] = { no: put(false), yes: put(true), noOn: value === false, yesOn: value === true, noBg: look(false)[0], noFg: look(false)[1], yesBg: look(true)[0], yesFg: look(true)[1] };
    });
    return out;
  }
}
return Component;
})();
const C_checkpoint = (() => {
class Component extends Child {
  constructor(props) { super(props); this.state = { done: false }; }
  componentDidMount() { this.timer = setTimeout(() => this.setState({ done: true }), 3200); }
  componentWillUnmount() { clearTimeout(this.timer); }
  renderVals() {
    const done = this.state.done;
    return {
      done,
      title: done ? "You're through" : 'Look at the camera',
      scanning: !done
    };
  }
}
return Component;
})();
const C_activity = (() => {
class Component extends Child {
  constructor(props) { super(props); this.state = { screen: this.props.start || 'list', erased: {}, reported: {} }; }
  renderVals() {
    const s = this.state;
    const at = {}; ["list", "r0", "r1", "r2", "r3", "r4"].forEach((n) => { at[n] = this.state.screen === n; });
    const out = { at, goList: () => this.setState({ screen: 'list' }) };
    for (let n = 0; n < 5; n++) {
      out['open' + n] = () => this.setState({ screen: 'r' + n });
      out['erase' + n] = () => this.setState({ erased: Object.assign({}, s.erased, { [n]: true }) });
      out['report' + n] = () => this.setState({ reported: Object.assign({}, s.reported, { [n]: true }) });
      out['eraseLabel' + n] = s.erased[n] ? 'Deletion requested' : 'Ask to delete';
      out['reportLabel' + n] = s.reported[n] ? 'Report sent' : 'Report';
    }
    return out;
  }
}
return Component;
})();
const C_settings = (() => {
class Component extends Child {
  constructor(props) { super(props); this.state = { screen: this.props.start || 'profile', on: true, asking: false, two: false, readBack: 'profile', readDone: false, stage: 'current', digits: '', first: '', wrong: false }; }
  componentWillUnmount() { clearTimeout(this.timer); clearTimeout(this.reader); }
  beginRead(back) {
    clearTimeout(this.reader);
    this.setState({ screen: 'read', readBack: back, readDone: false });
    this.reader = setTimeout(() => this.setState({ readDone: true }), 2400);
  }
  type(d) {
    const { stage, digits } = this.state;
    if (stage === 'done' || digits.length >= 6) return;
    const next = digits + d;
    this.setState({ digits: next, wrong: false });
    if (next.length < 6) return;
    this.timer = setTimeout(() => {
      const s = this.state.stage;
      if (s === 'current') this.setState({ stage: 'create', digits: '' });
      else if (s === 'create') this.setState({ stage: 'confirm', first: next, digits: '' });
      else if (next === this.state.first) this.setState({ stage: 'done', digits: '' });
      else this.setState({ wrong: true, digits: '' });
    }, 320);
  }
  pinVals() {
    const { stage, digits, wrong } = this.state;
    const n = digits.length;
    const order = ["current", "create", "confirm", "done"];
    const at = order.indexOf(stage);
    const vals = {};
    order.forEach((name, i) => {
      vals[name + 'Opacity'] = i === at ? 1 : 0;
      vals[name + 'Shift'] = 'translateX(' + (i === at ? 0 : (i < at ? -40 : 40)) + 'px)';
    });
    const key = (label, name, press, show) => ({ label, name, press, show: show || 'visible', cls: 'key' });
    return Object.assign(vals, {
      done: stage === 'done',
      entered: n + ' of 6 digits entered',
      rowClass: wrong ? 'shake' : '',
      dotsOpacity: stage === 'done' ? 0 : 1,
      dots: Array.from({ length: 6 }, (_, i) => ({
        fill: i < n ? '#005ea2' : (wrong ? '#F1C9D3' : '#DCDCE1'),
        edge: i <= n && i < 6 ? '#005ea2' : (wrong ? '#F1C9D3' : '#DCDCE1'),
        scale: i < n ? 1.12 : 0.9,
        cls: i === n ? 'next' : ''
      })),
      padOpacity: stage === 'done' ? 0 : 1,
      padShift: stage === 'done' ? 'translateY(48px)' : 'translateY(0px)',
      padShow: stage === 'done' ? 'hidden' : 'visible',
      keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => key(d, d, () => this.type(d)))
        .concat([key('', 'empty', () => {}, 'hidden'), key('0', '0', () => this.type('0')), key('⌫', 'Delete', () => this.setState({ digits: digits.slice(0, -1), wrong: false }))])
    });
  }
  renderVals() {
    const s = this.state;
    const at = {}; ["profile", "pin", "read"].forEach((n) => { at[n] = this.state.screen === n; });
    const on = s.on;
    return Object.assign(this.pinVals(), {
      at,
      f: { on, track: on ? '#005ea2' : '#D6D6DC', knob: on ? 'translateX(20px)' : 'translateX(0px)', toggle: () => this.setState({ on: !on }) },
      goPin: () => this.setState({ screen: 'pin', stage: 'current', digits: '', wrong: false }),
      goProfile: () => { clearTimeout(this.timer); this.setState({ screen: 'profile' }); },
      pinFromProfile: true,
      asking: s.asking,
      ask: () => this.setState({ asking: true }),
      keep: () => this.setState({ asking: false }),
      one: !s.two, two: s.two,
      addPassport: () => this.beginRead('profile'),
      cancelRead: () => { clearTimeout(this.reader); this.setState({ screen: 'profile' }); },
      finishRead: () => this.setState({ screen: 'profile', two: true }),
      readDone: s.readDone,
      readTitle: s.readDone ? 'Passport added' : 'Hold your iPhone near the passport'
    });
  }
}
return Component;
})();
const CLASSES = { signin: C_signin, init: C_init, print: C_print, setup: C_setup, pin: C_pin, chipfail: C_chipfail, facefail: C_facefail, home: C_home, trips: C_trips, trip: C_trip, checkpoint: C_checkpoint, activity: C_activity, settings: C_settings };
const SCREENS = {"SignIn": ["signin", null], "Initiation": ["init", null], "PrintCard": ["print", null], "Scan": ["setup", "scan"], "Reveal": ["setup", "reveal"], "Chip": ["setup", "chip"], "FaceScan": ["setup", "face"], "Pin": ["pin", null], "ChipFailed": ["chipfail", null], "FaceFailed": ["facefail", null], "Welcome": ["init", null], "Home": ["home", null], "Trips": ["trips", "list"], "NewTrip": ["trips", "new"], "Travelers": ["trips", "travelers"], "Verify": ["trips", "verify"], "Trip": ["trip", "trip"], "Pass": ["trip", "pass"], "Declare": ["trip", "declare"], "BorderPass": ["trip", "border"], "Checkpoint": ["checkpoint", null], "Activity": ["activity", "list"], "Detail": ["activity", "r4"], "Settings": ["settings", "profile"], "ChangePin": ["settings", "pin"]};
const KEEP = { trips: ['added', 'two'], trip: ['two', 'a', 'sent'], settings: ['on', 'two'], activity: ['erased', 'reported'] };
const URLS = { page: 'assets/sample-photo-page.jpg', sign: 'assets/sample-signature-page.jpg' };
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { family: null, splash: true };
    this.go = {};
    Object.keys(SCREENS).forEach((name) => {
      this.go[name] = (event) => { if (event && event.preventDefault) event.preventDefault(); this.show(name); };
    });
    this.reset();
  }
  reset() { this.form = Object.assign({}, DEFAULTS); this.memory = {}; this.me = null; }
  componentDidMount() {
    const hold = new Promise((done) => setTimeout(done, 1400));
    Promise.all([this.build(), hold]).then(() => { this.setState({ splash: false }); this.mount('SignIn'); });
  }
  componentWillUnmount() { this.leave(); clearTimeout(this.next); }

  // prints your pages again, only when the details have changed
  build() {
    const key = JSON.stringify(this.form);
    if (this.me && this.built === key) return Promise.resolve();
    return identity(this.form, URLS).then((me) => { this.me = me; this.built = key; }).catch((error) => { console.error(error); this.me = person(this.form); });
  }

  leave() {
    const child = this.child;
    if (!child) return;
    const keep = KEEP[this.family];
    if (keep) {
      const saved = {};
      keep.forEach((k) => { saved[k] = child.state[k]; });
      this.memory[this.family] = saved;
      if ('two' in saved && (this.family === 'trips' || this.family === 'trip')) this.memory.travelers = saved.two;
    }
    child.host = null;
    child.dead = true;
    if (child.componentWillUnmount) child.componentWillUnmount();
    if (child.el && child.el.getContext) {
      const gl = child.el.getContext('webgl2');
      const lose = gl && gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
    }
    this.child = null;
  }

  show(name) {
    const from = this.family;
    this.leave();
    // removing the passport starts over
    if (name === 'Welcome') this.reset();
    this.family = null;
    this.setState({ family: null });
    const auto = from === 'print';
    clearTimeout(this.next);
    this.next = setTimeout(() => this.build().then(() => this.mount(name, auto)), 20);
  }

  mount(name, auto) {
    const [family, start] = SCREENS[name];
    const child = new CLASSES[family]({
      start, auto, me: this.me, form: this.form,
      save: (form) => { this.form = form; },
      exit: () => this.show('Initiation')
    });
    Object.assign(child.state, this.memory[family] || {});
    if ((family === 'trips' || family === 'trip') && this.memory.travelers !== undefined) child.state.two = this.memory.travelers;
    child.host = () => this.forceUpdate();
    this.child = child;
    this.family = family;
    this.setState({ family });
    this.next = setTimeout(() => { if (this.child === child && child.componentDidMount) child.componentDidMount(); }, 40);
  }

  renderVals() {
    const out = { splash: this.state.splash, on: {}, go: this.go, me: this.me || person(this.form) };
    Object.keys(CLASSES).forEach((family) => { out.on[family] = this.state.family === family; });
    if (this.child && this.state.family === this.family) out[this.family] = this.child.renderVals();
    return out;
  }
}
