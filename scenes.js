// Small animated pictures for the research items. Each <figure data-scene="name"> gets one.
// A scene draws static SVG and lists, per element, what happens at which millisecond.
// "say" is the line under the picture: what is happening, from which millisecond.
// Scenes loop while they are on screen. A click pauses or resumes one.
(() => {
  const r = (n) => Math.round(n * 10) / 10;
  const kit = (ox, oy, u = 20) => {
    const P = (x, y, z = 0) => [r(ox + (x - y) * .866 * u), r(oy + (x + y) * .5 * u - z * u)];
    const face = (cls, ...pts) => `<path class="${cls}" d="M${pts.map((p) => P(...p).join(' ')).join('L')}Z"/>`;
    const box = (x, y, z, w, d, h) => face('l', [x, y + d, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x, y + d, z])
      + face('r', [x + w, y, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x + w, y, z])
      + face('t', [x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]);
    return {
      P, face, box,
      g: (cls, body, id = '') => `<g class="${cls}"${id && ` data-k="${id}"`}>${body}</g>`,
      plate: (x, y, w, d) => {
        let lines = '';
        for (let i = 1; i < w; i++) lines += `M${P(x + i, y).join(' ')}L${P(x + i, y + d).join(' ')}`;
        for (let i = 1; i < d; i++) lines += `M${P(x, y + i).join(' ')}L${P(x + w, y + i).join(' ')}`;
        return `<g class="plate">${box(x, y, -.2, w, d, .2)}<path class="grid" d="${lines}"/></g>`;
      },
      text: (x, y, z, s, { cls = '', id = '', dx = 0, dy = 0, at = 'middle' } = {}) => {
        const [a, b] = P(x, y, z);
        return `<text class="${cls}"${id && ` data-k="${id}"`} x="${r(a + dx)}" y="${r(b + dy)}" text-anchor="${at}">${s}</text>`;
      },
      ground: (x, y, s) => { const [e, f] = P(x, y); return `<text transform="matrix(.866 .5 -.866 .5 ${e} ${f})">${s}</text>`; },
      by: (x, y, z = 0) => ({ transform: `translate(${r((x - y) * .866 * u)}px,${r((x + y) * .5 * u - z * u)}px)` }),
    };
  };
  const hide = { opacity: 0 }, show = { opacity: 1 }, home = { transform: 'translate(0px,0px)' };
  const appear = (t, d = 300) => [[t, hide], [t + d, show]];
  const drop = (t, h = 40) => [[t, { ...hide, transform: `translate(0px,${-h}px)` }], [t + 150, { ...show }], [t + 480, home]];

  const scenes = {
    // Poisoned client updates disguise themselves, pass the defense and mark the shared model.
    spectra() {
      const k = kit(133, 40, 22), move = {}; let clients = '', updates = '';
      for (let i = 0; i < 5; i++) {
        const bad = i === 1 || i === 3, t = 250 + i * 130, c = k.box(.3, i + .28, .5, .42, .42, .42);
        clients += k.g(bad ? 'hot' : 'mid', k.box(.12, i + .12, 0, .76, .76, .5));
        updates += k.g('', k.g(bad ? 'hot' : 'low', c) + (bad ? k.g('low', c, `mask${i}`) : ''), `up${i}`);
        move[`up${i}`] = [[t, home], [t + 1150, k.by(2.9, 0, .1)], [t + 1450, k.by(2.9, 0, .1)], [t + 2350, { ...show, ...k.by(6.1, 2.2 - i, 1.1) }], [t + 2550, hide]];
        if (bad) move[`mask${i}`] = appear(t + 350, 450);
      }
      const [mx, my] = k.P(6.4, 2.5, 1.5);
      return { say: [[0, 'Five clients train one model'], [550, 'Two disguise a poisoned update'], [1500, 'The defense lets them pass'], [3000, 'The trigger is in the model']],
        T: 4300, move: { ...move, mark: [[3050, { ...hide, transform: 'scale(.2)' }], [3450, { ...show, transform: 'scale(1)' }]] },
        svg: k.plate(0, 0, 8, 5) + clients + k.g('high', k.box(5.6, 1.7, 0, 1.6, 1.6, 1.5)) + `<g transform="translate(${mx} ${my})"><ellipse class="dot" data-k="mark" rx="11" ry="6.4"/></g>` + updates
          + k.g('gate', k.box(3.9, 0, 0, .14, 5, 1.7)) + k.text(4, 0, 1.7, 'Defense', { dx: 4, dy: -7 }) + k.text(0, 2.5, 0, 'Clients', { at: 'end', dx: -12, dy: -14 }) + k.ground(4, 5.8, 'Shared model') };
    },
    // Filter the forbidden region, rank what is left, place the pod.
    buraq() {
      const k = kit(160, 30, 24), at = (list, tag) => list.map(([x, y, h], i) => k.g('', k.g(h < .6 ? 'low' : h < 1.1 ? 'mid' : 'high', k.box(x + .12, y + .12, 0, .76, .76, h)), tag + i)).join('');
      const us = [[0, 4, 1.3], [2, 4, .8], [0, 6, .7], [2, 6, 1]], eu = [[4, 0, 1.5], [6, 0, .9], [4.6, 2, .5]];
      const num = (i, n) => k.text(eu[i][0] + .5, eu[i][1] + .5, eu[i][2], n, { cls: 'big', id: `n${n}`, dy: -9 });
      return { say: [[0, 'A pod must stay in the EU'], [600, 'Filter: US nodes are out'], [1600, 'Rank the nodes that are left'], [2600, 'Place the pod on number 1']],
        T: 4400, move: { us: [[600, show], [1100, { opacity: .2 }]], n1: [[1700, hide], [1900, show], [2900, show], [3050, hide]], n2: appear(1950, 200), n3: appear(2200, 200),
        pod: [[2500, home], [2850, k.by(0, 0, .6)], [3500, k.by(3.36, .9, .3)], [3800, k.by(3.36, .9, -1.1)]] },
        svg: k.g('', k.plate(0, 4, 3, 3) + at(us, 'u') + k.text(0, 7, 0, 'US', { dx: 2, dy: 24 }), 'us') + k.plate(4, 0, 3, 3) + at(eu, 'e') + k.text(7, 0, 0, 'EU', { dx: 0, dy: 24 })
          + num(2, 1) + num(1, 2) + num(0, 3) + k.g('hot', k.box(1.36, 1.22, 1.6, .56, .56, .5), 'pod') };
    },
    // The proxy lets clean requests through and stops attacks.
    rest() {
      const k = kit(100, 46, 23), list = [[1, 0], [0, 1, 'SQL injection'], [1, 0], [2, 1, 'XSS'], [1, 0]], move = {};
      const req = list.map(([y, bad, tag], i) => {
        const t = 200 + i * 480, id = `q${i}`;
        move[id] = bad ? [[t, { ...hide, ...home }], [t + 150, show], [t + 1000, k.by(3.5, 0)], [t + 1200, k.by(2.5, 0, .3)], [t + 1400, k.by(2.1, 0)]]
          : [[t, { ...hide, ...home }], [t + 150, show], [t + 1900, { ...show, ...k.by(7.2, 1 - y) }], [t + 2050, hide]];
        return k.g('', k.g(bad ? 'hot' : 'low', k.box(.2, y + .25, 0, .5, .5, .5)) + (tag ? k.text(.45, y + .5, .5, tag, y ? { cls: 'tag', at: 'end', dx: -16, dy: 6 } : { cls: 'tag', at: 'end', dx: 10, dy: -13 }) : ''), id);
      }).join('');
      return { say: [[0, 'Requests arrive'], [900, 'The proxy checks each one'], [1900, 'Attacks are stopped here'], [3100, 'Clean requests reach the API']],
        T: 4300, move,
        svg: k.plate(0, 0, 9, 3) + k.g('mid', k.box(7.3, .7, 0, 1.5, 1.6, 1.3)) + req + k.g('high', k.box(4.3, 0, 0, .35, 3, 1.2)) + k.text(4.5, 0, 1.2, 'Proxy', { dx: 8, dy: -7 }) + k.text(8, 1.5, 1.3, 'API', { dy: -21 }) };
    },
    // Reports land on the map, go into the chain, and the map heats up.
    dengue() {
      const k = kit(134, 30, 23), hits = [[1, 1], [2, 1], [1, 2], [3, 3]], heat = { '1,1': .95, '2,1': .8, '1,2': .8, '3,3': .6, '2,2': .5, '0,1': .3, '1,0': .3, '3,2': .25, '2,3': .25 }, move = {}; let tiles = '', pins = '', chain = '';
      for (const [key, o] of Object.entries(heat)) {
        const [x, y] = key.split(',').map(Number), id = `h${x}${y}`, n = hits.findIndex((h) => h[0] === x && h[1] === y);
        tiles += `<g class="heat" data-k="${id}">${k.face('t', [x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1])}</g>`;
        move[id] = n < 0 ? [[3100, hide], [3700, { opacity: o }]] : [[700 + n * 600, hide], [1000 + n * 600, { opacity: o * .5 }], [3100, { opacity: o * .5 }], [3700, { opacity: o }]];
      }
      hits.forEach(([x, y], i) => {
        const t = 250 + i * 600;
        pins += k.g('hot', k.box(x + .3, y + .3, 0, .4, .4, .4), `p${i}`); move[`p${i}`] = [...drop(t), [t + 1400, show], [t + 1700, hide]];
        chain += (i ? k.g('', `<path class="link" d="M${k.P(6.9, i * 1.25 + .1, .35).join(' ')}L${k.P(6.9, i * 1.25 - .5, .35).join(' ')}"/>`, `l${i}`) : '') + k.g(i % 2 ? 'mid' : 'high', k.box(6.5, i * 1.25, 0, .75, .75, .7), `b${i}`);
        move[`b${i}`] = drop(t + 450, 26); if (i) move[`l${i}`] = appear(t + 850, 150);
      });
      return { say: [[0, 'People report likely sites'], [1200, 'Each report joins the chain'], [3050, 'The map shows where to act']],
        T: 4400, move, svg: k.plate(0, 0, 5, 5) + tiles + pins + chain + k.ground(.5, 5.85, 'Heatmap') + k.text(6.9, 0, .7, 'Blockchain', { at: 'end', dx: 44, dy: -12 }) };
    },
    // An app asks for three kinds of data and may reach only one.
    android() {
      const k = kit(106, 40), rows = [[.35, 'Location'], [1.6, 'Contacts'], [2.85, 'Camera']], move = {};
      let data = '', walls = '', asks = '';
      rows.forEach(([y, name], i) => {
        const t = 500 + i * 550;
        data += k.g(i ? 'mid' : 'low', k.box(6.1, y, .25, .85, .85, .35)) + k.ground(7.75, y + .7, name);
        asks += k.g('hot', k.box(1.6, 1.85, .25, .32, .32, .32), `a${i}`);
        if (i) { walls += k.g('high', k.box(4.9, y - .1, .25, .16, 1.05, 1), `w${i}`); move[`w${i}`] = drop(t + 350, 22); }
        move[`a${i}`] = [[t, { ...hide, ...home }], [t + 120, show], [t + 600, k.by(1.2, y - 1.6)], [t + 1100, k.by(i ? 2.75 : 4.75, y - 1.6, i ? 0 : .35)], [t + 1500, show], [t + 1750, { opacity: i ? 0 : 1 }]];
      });
      return { say: [[0, 'An app asks for data'], [1500, 'Location: allowed'], [2150, 'Contacts: blocked'], [2750, 'Camera: blocked']],
        T: 3900, move: { ...move, ok: [[1750, { ...hide, transform: 'scale(.3)' }], [2050, { ...show, transform: 'scale(1)' }]] },
        svg: k.g('high', k.box(0, 0, 0, 7.4, 4.05, .25)) + k.g('screen', k.face('t', [.25, .25, .25], [7.15, .25, .25], [7.15, 3.8, .25], [.25, 3.8, .25])) + k.g('hot', k.box(.6, 1.55, .25, .95, .95, .7)) + data + walls + asks
          + k.text(1.1, 2, .95, 'App', { at: 'end', dx: -14, dy: -8 }) };
    },
    // Time comes down from GPS to the servers, then over NTP to every machine.
    clock() {
      const k = kit(122, 66), move = {}, sat = [156, 16]; let blocks = '', faces = '', rays = '', dots = '';
      const add = (id, x, y, h, cls, off, t) => {
        const [cx, cy] = k.P(x + .5, y + .5, h);
        blocks += k.g(cls, k.box(x + .1, y + .1, 0, .8, .8, h));
        faces += `<g transform="translate(${cx} ${cy - 17})"><circle class="face" r="11.5"/><path class="hand" data-k="${id}" d="M0 1.5V-8"/><path class="hand short" data-k="${id}s" d="M0 0H5"/></g>`;
        move[id] = [[t, { transform: `rotate(${off}deg)` }], [t + 550, { transform: 'rotate(0deg)' }]]; move[`${id}s`] = [[t, { transform: `rotate(${off / 3}deg)` }], [t + 550, { transform: 'rotate(0deg)' }]];
        return [cx, cy - 17];
      };
      const send = (id, a, b, t) => {
        rays += `<path class="ray" d="M${a.map(r).join(' ')}L${b.map(r).join(' ')}"/>`; dots += `<g data-k="${id}"><circle class="dot" cx="${r(a[0])}" cy="${r(a[1])}" r="3.6"/></g>`;
        move[id] = [[t, { ...hide, ...home }], [t + 100, show], [t + 750, { ...show, transform: `translate(${r(b[0] - a[0])}px,${r(b[1] - a[1])}px)` }], [t + 850, hide]];
      };
      const s1 = add('s1', 1.3, .2, 1, 'high', 130, 1150), s2 = add('s2', 5.3, .2, 1, 'high', -100, 1150);
      const m = [[.2, 3.3, 200], [2.4, 3.3, -70], [4.6, 3.3, 95], [6.8, 3.3, -160]].map(([x, y, o], i) => add(`m${i}`, x, y, .4, 'low', o, 2550));
      send('g1', sat, s1, 400); send('g2', sat, s2, 400); m.forEach((p, i) => send(`n${i}`, i < 2 ? s1 : s2, p, 1800));
      return { say: [[0, 'Every clock is different'], [500, 'GPS sets the servers'], [1800, 'Servers pass it on over NTP'], [3050, 'Now the clocks agree']],
        T: 3700, move, svg: k.plate(0, 0, 8, 4.4) + rays + blocks + faces + dots + `<g transform="translate(${sat})"><g class="mid"><path class="l" d="M-30-5h18v10h-18zM12-5h18v10H12z"/></g><g class="hot"><path class="l" d="M-9-8H9V8H-9z"/></g></g>`
        + `<text x="${sat[0] + 38}" y="${sat[1] + 4}">GPS</text>` + k.text(6.3, .2, 0, 'NTP servers', { at: 'start', dx: 11, dy: -8 }) };
    },
    // The pod is about to land when the node's label changes, so it goes to another EU node.
    recheck() {
      const k = kit(124, 62, 23), nodes = [[.8, .7], [3, 1.2], [5.2, .5]];
      const tag = (i, s, cls, id) => { const [x, y] = k.P(nodes[i][0] + .5, 3.5, 0); return `<g class="${cls}"${id ? ` data-k="${id}"` : ''}><rect x="${r(x - 15)}" y="${r(y + 3)}" width="30" height="18" rx="5"/><text x="${x}" y="${r(y + 16)}" text-anchor="middle">${s}</text></g>`; };
      const [ex, ey] = k.P(5.7, 2, .5);
      return { say: [[0, 'The pod heads for an EU node'], [1400, 'The node is checked again'], [2050, 'It is no longer in the EU'], [2950, 'Another EU node takes the pod']],
        T: 4600, move: { pod: [[300, home], [1200, k.by(4.4, 0, .4)], [1500, k.by(4.4, 0, -.4)], [2700, k.by(4.4, 0, -.4)], [2950, k.by(4.4, 0, .4)], [3700, k.by(0, 0, .2)], [4050, k.by(0, 0, -1.3)]],
        ring: [[1500, hide], [1700, show], [2700, show], [2900, hide]], bad: appear(1900, 250), dim: [[1900, show], [2300, { opacity: .3 }]] },
        svg: k.plate(0, 0, 7, 3.4) + nodes.map(([x, h], i) => k.g(h < .6 ? 'low' : h < 1 ? 'mid' : 'high', k.box(x + .1, 1.6, 0, .8, .8, h), i === 2 ? 'dim' : '')).join('') + tag(0, 'EU', 'pill') + tag(1, 'US', 'pill') + tag(2, 'EU', 'pill') + tag(2, 'US', 'pill alert', 'bad')
          + `<g data-k="ring"><ellipse class="halo" cx="${ex}" cy="${ey}" rx="22" ry="12.700"/></g>` + k.g('hot', k.box(.96, 1.66, 2, .68, .68, .6), 'pod') };
    },
    // The picture looks the same after the trigger, but the answer changes.
    trigger() {
      const k = kit(144, 34, 21), on = ['11111', '00011', '00011', '00110', '01100', '01100'], move = {}; let px = '', wave = '';
      on.forEach((row, y) => [...row].forEach((v, x) => {
        px += k.g(v === '1' ? 'high' : 'low', k.face('t', [x + .04, y + .04], [x + .96, y + .04], [x + .96, y + .96], [x + .04, y + .96]));
      }));
      for (let i = 0; i < 6; i++) { let cells = ''; for (let y = 0; y < 6; y++) for (let x = 0; x < 5; x++) if ((x + y) % 6 === i) cells += k.face('t', [x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]); wave += k.g('hot', cells, `v${i}`); const t = 1300 + i * 110; move[`v${i}`] = [[t, hide], [t + 250, { opacity: .55 }], [t + 700, hide]]; }
      const [bx, by] = k.P(8, 2, 1.5), say = (s, cls, id) => `<text class="big ${cls}" data-k="${id}" x="${bx}" y="${by - 24}" text-anchor="middle">${s}</text>`;
      return { say: [[0, 'The model reads a 7'], [1300, 'The hidden trigger is added'], [2150, 'The picture looks the same'], [3000, 'But the model now says 2']],
        T: 4000, move: { ...move, d1: [[250, { ...hide, ...home }], [350, show], [850, { ...show, ...k.by(1.9, -.9, .3) }], [950, hide]], d2: [[2250, { ...hide, ...home }], [2350, show], [2850, { ...show, ...k.by(1.9, -.9, .3) }], [2950, hide]],
        a7: [[950, hide], [1100, show], [2850, show], [2950, hide]], a2: appear(3000, 200) },
        svg: `<g class="plate">${k.box(0, 0, -.2, 5, 6, .2)}</g>` + px + wave + k.g('mid', k.box(7.2, 1.2, 0, 1.6, 1.6, 1.5)) + k.g('low', k.box(5.2, 2.4, 0, .4, .4, .4), 'd1') + k.g('hot', k.box(5.2, 2.4, 0, .4, .4, .4), 'd2')
          + say('“7”', '', 'a7') + say('“2”', 'red', 'a2') + k.text(8.8, 2.8, 0, 'Model', { dy: 18 }) + k.ground(1.4, 6.8, 'Image') };
    },
    // Every event leaves a receipt. The audit walks along both rows and finds the gap.
    receipts() {
      const k = kit(123, 24, 24), move = {}, X = (i) => 1.2 + i * 1.35; let slots = '', recs = '', slips = '';
      for (let i = 0; i < 5; i++) {
        const t = 250 + i * 330, x = X(i), lost = i === 3;
        slots += k.face('slot', [x, 1.6], [x + .8, 1.6], [x + .8, 2.4], [x, 2.4]);
        recs += k.g('mid', k.box(x + .05, 1.65, 0, .7, .7, .6), `e${i}`);
        slips += k.g('paper', k.box(x, 3.1, 0, .8, .8, .06) + `<ellipse class="dot" cx="${k.P(x + .4, 3.5, .06)[0]}" cy="${k.P(x + .4, 3.5, .06)[1]}" rx="4" ry="2.300"/>`, `r${i}`);
        move[`e${i}`] = lost ? [[t, { ...hide, transform: 'translate(0px,-44px)' }], [t + 150, show], [t + 420, { ...show, transform: 'translate(0px,-16px)' }], [t + 620, hide]] : drop(t, 44);
        move[`r${i}`] = drop(t + 220, 20);
      }
      const x = X(3), sweep = [[2450, { ...hide, ...home }], [2600, show]]; for (let i = 1; i < 4; i++) sweep.push([2600 + i * 380 - 120, k.by((i - 1) * 1.35, 0)], [2600 + i * 380, k.by(i * 1.35, 0)]);
      return { say: [[0, 'Every event gets a receipt'], [2450, 'The audit compares both rows'], [3800, 'One record is missing']],
        T: 4600, move: { ...move, sweep, gap: appear(3850, 250) },
        svg: k.plate(.8, 1, 7.2, 3.4) + slots + k.g('heat', k.face('t', [x, 1.6], [x + .8, 1.6], [x + .8, 2.4], [x, 2.4]) + k.text(x + .4, 2, 0, 'Missing', { cls: 'red', dx: 30, dy: -34 }) + `<path class="ray red" d="M${k.P(x + .4, 2).join(' ')}l22-29"/>`, 'gap') + recs + slips
          + k.g('gate', k.box(X(0) - .15, 1.35, 0, 1.1, 2.8, .9), 'sweep') + k.text(.8, 2, 0, 'Log', { at: 'end', dx: -12, dy: 0 }) + k.text(.8, 3.5, 0, 'Receipts', { at: 'end', dx: -12, dy: 4 }) };
    },
    // Cases rise week by week. A stricter and a looser rule raise their alerts at different times.
    alerts() {
      const k = kit(50, 60, 23), h = [.3, .45, .35, .6, .9, 1.35, 1.9, 2.5], move = {}; let bars = '';
      h.forEach((v, i) => { bars += k.g(v < .6 ? 'low' : v < 1.2 ? 'mid' : 'high', k.box(i * 1.1 + .15, .6, 0, .75, .75, v), `b${i}`); move[`b${i}`] = [[250 + i * 360, { ...hide, transform: 'translate(0px,14px)' }], [600 + i * 360, { ...show, ...home }]]; });
      const rule = (z, s) => `<path class="ray red" d="M${k.P(0, 1.35, z).join(' ')}L${k.P(9.7, 1.35, z).join(' ')}"/>` + k.text(9.7, 1.35, z, s, { at: 'start', dx: 11, dy: 9 });
      const flag = (i, id) => { const [x, y] = k.P(i * 1.1 + .525, .975, h[i]); return `<g transform="translate(${x} ${y})"><g data-k="${id}"><path class="pole" d="M0 0V-20"/><path class="flag" d="M0-20 14-15.500 0-11Z"/></g></g>`; };
      const pop = (t) => [[t, { ...hide, transform: 'translate(0px,8px)' }], [t + 260, { ...show, ...home }]];
      return { say: [[0, 'Cases rise week by week'], [2450, 'Rule A raises an alert'], [3170, 'Rule B raises one later']],
        T: 3900, move: { ...move, f1: pop(2450), f2: pop(3170) }, svg: k.plate(0, 0, 9, 2) + bars + rule(1.1, 'Rule A') + rule(2.1, 'Rule B') + flag(5, 'f1') + flag(7, 'f2') + k.ground(.3, 2.8, 'Weeks') };
    },
  };

  const still = matchMedia('(prefers-reduced-motion:reduce)');
  // On arrival a scene joins the queue. They start one after another from the top, and leave the queue when scrolled away.
  const queue = new Map(); let timer = 0, next = 0;
  const pump = () => {
    if (timer || !queue.size) return;
    timer = setTimeout(() => {
      timer = 0;
      const play = [...queue.keys()].sort((a, b) => queue.get(a) - queue.get(b))[0];
      if (play) { queue.delete(play); play(); next = performance.now() + 1200; }
      pump();
    }, Math.max(80, next - performance.now()));
  };
  const PACE = 1.45, HOLD = 2200, SEAM = 260;
  const build = (box, order) => {
    const { T, move, svg, say } = scenes[box.dataset.scene](), length = T * PACE + HOLD;
    const lines = say.map(([t, line], i) => {
      move[`say${i}`] = [...(t ? appear(t, 150) : [[0, show]]), ...(say[i + 1] ? [[say[i + 1][0] - 130, show], [say[i + 1][0], hide]] : [])];
      return `<text class="step" data-k="say${i}" x="160" y="211" text-anchor="middle">${line}</text>`;
    }).join('');
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = `<svg class="stage" viewBox="0 0 320 218" aria-hidden="true">${svg}${lines}</svg><span class="toggle" aria-hidden="true"><svg viewBox="0 0 24 24"><path class="bars" d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/><path class="tri" d="M8 5l11 7-11 7z"/></svg></span>`;
    box.append(button);
    const run = (el, steps, easing) => {
      // Each property starts at its first value and holds its last one through the pause at the end.
      const first = {}, final = {};
      for (const [, p] of steps) for (const key in p) { first[key] ??= p[key]; final[key] = p[key]; }
      const a = el.animate([{ offset: 0, ...first }, ...steps.map(([t, p]) => ({ offset: t / length, ...p })), { offset: 1, ...final }].map((f) => ({ easing, ...f })), { duration: length, iterations: Infinity });
      a.pause();
      return a;
    };
    const runs = [...button.querySelectorAll('[data-k]')].filter((el) => move[el.dataset.k]).map((el) => run(el, move[el.dataset.k].map(([t, p]) => [t * PACE, p]), 'cubic-bezier(.4,0,.3,1)'));
    // A short fade hides the jump back to the start.
    runs.push(run(button.firstChild, [[0, hide], [SEAM, show], [length - SEAM, show], [length, hide]], 'linear'));
    const seek = (t) => runs.forEach((a) => { a.currentTime = t; });
    let started = false, stopped = still.matches;
    const label = () => { box.classList.toggle('stopped', stopped); button.setAttribute('aria-label', `${stopped ? 'Play' : 'Pause'} the animation`); };
    const play = () => { started = true; runs.forEach((a) => a.play()); };
    const pause = () => runs.forEach((a) => a.pause());
    button.addEventListener('click', () => { stopped = !stopped; label(); queue.delete(play); if (stopped) pause(); else play(); });
    label();
    seek(still.matches ? length - HOLD / 2 : SEAM);
    new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { queue.delete(play); pause(); } else if (!stopped && e.intersectionRatio >= .5) { if (started) play(); else { queue.set(play, order); pump(); } }
    }, { threshold: [0, .5] }).observe(box);
  };
  document.querySelectorAll('[data-scene]').forEach(build);
})();
