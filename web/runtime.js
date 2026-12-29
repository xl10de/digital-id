// A tiny renderer for the screen templates: {{ holes }}, <sc-if>, <sc-for>, events and refs.
let K = null, ROOT = null, queued = false;
class DCLogic {
  constructor(p) { this.props = p || {}; this.state = {}; }
  setState(s) { Object.assign(this.state, typeof s === 'function' ? s(this.state) : s); update(); }
  forceUpdate() { update(); }
}
const get = (path, scope) => path.trim().split('.').reduce((o, p) => (o == null ? o : o[p]), scope);
const HOLE = /\{\{([^}]+)\}\}/g;
const fill = (text, scope) => text.replace(HOLE, (m, k) => { const v = get(k, scope); return v == null ? '' : v; });
const whole = (text) => { const m = text.match(/^\{\{([^}]+)\}\}$/); return m && m[1]; };

function build(tpl, parent, before) {
  // returns { nodes, update(scope) } for one template node
  if (tpl.nodeType === 3) {
    const n = document.createTextNode(tpl.textContent);
    parent.insertBefore(n, before);
    const live = tpl.textContent.includes('{{');
    return { nodes: () => [n], update: (sc) => { if (live) { const t = fill(tpl.textContent, sc); if (n.textContent !== t) n.textContent = t; } } };
  }
  if (tpl.nodeType !== 1) return { nodes: () => [], update: () => {} };
  const tag = tpl.localName;
  if (tag === 'sc-if' || tag === 'sc-for') {
    const anchor = document.createComment(tag);
    parent.insertBefore(anchor, before);
    let groups = [];
    const make = () => {
      const frag = document.createDocumentFragment();
      const kids = [...tpl.childNodes].map((c) => build(c, frag, null));
      return { kids, frag };
    };
    const drop = (g) => g.kids.forEach((k) => k.nodes().forEach((n) => n.remove()));
    const update = (sc) => {
      let scopes;
      if (tag === 'sc-if') scopes = get(whole(tpl.getAttribute('value')), sc) ? [sc] : [];
      else scopes = (get(whole(tpl.getAttribute('list')), sc) || []).map((it) => Object.assign({}, sc, { [tpl.getAttribute('as')]: it }));
      while (groups.length > scopes.length) drop(groups.pop());
      scopes.forEach((s, i) => {
        if (!groups[i]) {
          const g = make();
          groups[i] = g;
          g.kids.forEach((k) => k.update(s));
          anchor.parentNode.insertBefore(g.frag, anchor);
        } else groups[i].kids.forEach((k) => k.update(s));
      });
    };
    return { nodes: () => groups.flatMap((g) => g.kids.flatMap((k) => k.nodes())).concat([anchor]), update };
  }
  const n = tpl.namespaceURI === 'http://www.w3.org/2000/svg' ? document.createElementNS(tpl.namespaceURI, tag) : document.createElement(tag);
  const bound = [], events = {};
  let ref = null, refDone = false;
  for (const a of tpl.attributes) {
    const name = a.name, value = a.value, path = whole(value);
    if (name.startsWith('on') && path) {
      n.addEventListener(name.slice(2), (e) => { const f = events[name]; if (f) f(e); });
      bound.push((sc) => { events[name] = get(path, sc); });
    } else if (name === 'ref') ref = path;
    else if (value.includes('{{')) {
      let last;
      bound.push((sc) => {
        const v = path ? get(path, sc) : fill(value, sc);
        if (v === last) return;
        last = v;
        if (name === 'disabled') n.disabled = !!v;
        else if (name === 'value') queueMicrotask(() => { n.value = v; });
        else n.setAttribute(name, v == null ? '' : v);
      });
    } else n.setAttributeNS(a.namespaceURI, a.name, value);
  }
  const kids = [...tpl.childNodes].map((c) => build(c, n, null));
  parent.insertBefore(n, before);
  return {
    nodes: () => [n],
    update: (sc) => {
      bound.forEach((f) => f(sc));
      kids.forEach((k) => k.update(sc));
      if (ref && !refDone) { refDone = true; const f = get(ref, sc); if (f) queueMicrotask(() => f(n)); }
    }
  };
}
let TREE = null;
function update() {
  if (!TREE || queued) return;
  queued = true;
  queueMicrotask(() => { queued = false; const v = K.renderVals(); TREE.forEach((t) => t.update(v)); });
}
function mount() {
  K = new Component({});
  ROOT = document.getElementById('r');
  TREE = [...document.getElementById('tpl').content.childNodes].map((c) => build(c, ROOT, null));
  const v = K.renderVals();
  TREE.forEach((t) => t.update(v));
  if (K.componentDidMount) K.componentDidMount();
}
