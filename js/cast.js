/* cast.js: hand-built SVG portraits. Each character = skin + face shape + hair + clothes; expressions move brows, lids, eyes and mouth. */
const Cast = (() => {
  const skins = {
    fair: ['#f7d3b8', '#e3ab8a', '#b06f58', '#6d3a35', '#b4574f'], pale: ['#fbe2d2', '#e8bfa9', '#b38074', '#6f4247', '#b33a44'], ruddy: ['#f2bd9c', '#d58f70', '#9c5344', '#5c2a28', '#a3564a'],
    olive: ['#eec29a', '#cf9870', '#925c42', '#512c26', '#a35a4c'], brown: ['#c08a62', '#97623f', '#5f3828', '#311a18', '#8a4a40'], deep: ['#9a6345', '#71432e', '#42241c', '#210f0e', '#7a3a36'],
  };
  const f = n => +n.toFixed(1);
  /* expression table: brow inner/outer lift, lid opening, mouth name, look x/y */
  const EX = {
    neutral: [0, 0, 1, 'flat', 0, 0], warm: [3, 2, .86, 'smile', 0, 0], smile: [4, 4, .74, 'grin', 0, 0], sad: [10, -4, .76, 'down', 0, 2.5], worried: [11, -2, 1.08, 'down', -1, 0], angry: [-11, 5, .84, 'grit', 0, 0], cold: [-3, 3, .66, 'flat', 0, 0],
    smug: [-1, 8, .7, 'smirk', 1, 0], shock: [12, 10, 1.42, 'gape', 0, 0], shifty: [6, 0, .84, 'tight', 6, 1], think: [-2, 6, .78, 'flat', -4, -3], cry: [13, -5, .55, 'sob', 0, 3], stern: [-7, 2, .82, 'tight', 0, 0], tired: [2, -2, .6, 'flat', 0, 1],
  };

  function head(p) {
    const w = p.w, j = p.j, c = p.c, t = p.top || 132, ch = p.chin || 374;
    return `M300 ${t}C${300 - w * .72} ${t} ${300 - w - 3} ${t + 52} ${300 - w} 250C${300 - w + 1} 292 ${300 - j - 4} ${ch - 46} ${300 - j + 9} ${ch - 30}Q${300 - c - 8} ${ch - 8} ${300 - c} ${ch - 4}Q300 ${ch + 7} ${300 + c} ${ch - 4}Q${300 + c + 8} ${ch - 8} ${300 + j - 9} ${ch - 30}C${300 + j + 4} ${ch - 46} ${300 + w - 1} 292 ${300 + w} 250C${300 + w + 3} ${t + 52} ${300 + w * .72} ${t} 300 ${t}Z`;
  }

  /* static body: everything that does not animate */
  function body(id, p) {
    const s = skins[p.skin], nk = p.neck || 46, H = head(p), W = p.w, ch = p.chin || 374;
    const ear = x => { const d = x < 300 ? -1 : 1; return `<path d="M${x} 236c${d * 16}-14 ${d * 24} 2 ${d * 20} 24c${d * -3} 18 ${d * -10} 30 ${d * -20} 28z" fill="${d < 0 ? s[1] : s[2]}"/><path d="M${x + d * 4} 244c${d * 10}-6 ${d * 12} 6 ${d * 8} 22" fill="none" stroke="${s[2]}" stroke-width="3" opacity=".7"/>`; };
    return `<defs><linearGradient id="${id}sk" x1="0" x2="1" y1=".1" y2=".3"><stop offset="0" stop-color="${s[0]}"/><stop offset=".55" stop-color="${s[0]}"/><stop offset="1" stop-color="${s[1]}"/></linearGradient>
      <radialGradient id="${id}bl"><stop offset="0" stop-color="${s[4]}" stop-opacity=".42"/><stop offset="1" stop-color="${s[4]}" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}nk" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s[3]}"/><stop offset=".55" stop-color="${s[2]}"/><stop offset="1" stop-color="${s[1]}"/></linearGradient>
      <linearGradient id="${id}fd" x1="0" x2="1" y1="0" y2=".25"><stop offset=".3" stop-color="#04090b" stop-opacity="0"/><stop offset="1" stop-color="#04090b" stop-opacity=".6"/></linearGradient>
      <clipPath id="${id}hc"><path d="${H}"/></clipPath>
      <filter id="${id}rim" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="-7" dy="3" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="e"/><feGaussianBlur in="e" stdDeviation="1.3" result="eb"/><feFlood class="rimc" flood-opacity=".85"/><feComposite in2="eb" operator="in"/><feComposite in2="SourceAlpha" operator="in" result="r"/>
      <feOffset in="SourceAlpha" dx="5" dy="5" result="o2"/><feComposite in="SourceAlpha" in2="o2" operator="out" result="e2"/><feGaussianBlur in="e2" stdDeviation="2"/><feComposite in2="SourceAlpha" operator="in" result="k0"/><feFlood class="keyc" flood-opacity=".38"/><feComposite in2="k0" operator="in" result="k"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="k"/><feMergeNode in="r"/></feMerge></filter></defs>
    <g filter="url(#${id}rim)"><g transform="${HT}">${p.back || ''}
      <path d="M${300 - nk} 330L${300 - nk - 3} 424Q300 500 ${300 + nk + 3} 424L${300 + nk} 330Z" fill="url(#${id}nk)"/><path d="M${300 - nk} 350Q${290} ${ch + 50} ${300 + nk} 352L${300 + nk} 330H${300 - nk}Z" fill="${s[3]}" opacity=".55"/></g>
      <g transform="translate(0 -14) scale(1 1.03)">${p.cloth(s)}<path d="${BODY}" fill="url(#${id}fd)"/></g><g transform="${HT}">
      ${p.noEars ? '' : ear(300 - W + 3) + ear(300 + W - 3)}
      <path d="${H}" fill="url(#${id}sk)"/>
      <g clip-path="url(#${id}hc)">
        <path d="M352 120C352 170 372 196 366 226C360 240 352 246 356 266C362 288 352 306 340 322C332 340 330 356 318 392L420 400V120Z" fill="${s[1]}"/>
        <path d="M374 120C370 180 388 210 380 240C374 262 378 286 364 306C350 330 340 352 334 392L420 400V120Z" fill="${s[2]}" opacity=".62"/>
        <ellipse cx="248" cy="296" rx="36" ry="25" fill="url(#${id}bl)"/><ellipse cx="340" cy="298" rx="28" ry="24" fill="url(#${id}bl)"/>
        <path d="M${300 - 60} ${ch - 14}Q292 ${ch - 26} ${300 + 50} ${ch - 14}V${ch + 20}H240Z" fill="${s[2]}" opacity=".28"/>${p.skinX ? p.skinX(s) : ''}
        ${p.cast ? `<g transform="translate(5 11)" opacity=".5">${p.cast.replace(/FILL/g, s[2])}</g>` : ''}
      </g>${p.front || ''}</g></g>`;
  }
  const HT = 'translate(300 400) scale(1.17) translate(-300 -400)'; // heads are drawn a little larger than life
  const BODY = 'M252 398C238 442 140 452 98 500C62 552 46 690 40 800H560C554 690 538 552 502 500C460 452 362 442 348 398Q300 452 252 398Z';

  function eye(id, cx, cy, k, p, e, far) {
    const o = e[2] * (p.lid || 1), w = (p.ew || 21) * (far ? .9 : 1), up = 13.5 * o, dn = 7 + 2 * Math.min(1, o), n = `${id}e${far ? 1 : 0}`, d = far ? 1 : -1, tilt = p.tilt || 0;
    const ix = cx + e[4] - 1, iy = cy - 1 + e[5], a = `M${f(cx - w)} ${f(cy + 2 + (far ? 0 : -tilt))}`, shape = `${a}Q${f(cx - w * .35)} ${f(cy - up)} ${f(cx + w * .25)} ${f(cy - up * .86)}Q${f(cx + w * .8)} ${f(cy - up * .45)} ${f(cx + w)} ${f(cy + 2 + (far ? -tilt : 0))}Q${f(cx + w * .3)} ${f(cy + dn)} ${f(cx - w * .3)} ${f(cy + dn)}Q${f(cx - w * .8)} ${f(cy + dn * .7)} ${f(cx - w)} ${f(cy + 2 + (far ? 0 : -tilt))}Z`, s = skins[p.skin];
    const lash = p.lash ? `<path d="M${f(cx + d * w)} ${f(cy + 2 - tilt)}l${d * 9}-7M${f(cx + d * w * .84)} ${f(cy - 3)}l${d * 8}-8" stroke="#1a0f0e" stroke-width="2.6" stroke-linecap="round"/>` : '';
    return `<g><ellipse cx="${cx}" cy="${cy - 4}" rx="${w + 9}" ry="19" fill="${s[2]}" opacity="${far ? .34 : .24}"/>${p.shadow ? `<path d="M${cx - w - 3} ${cy + 1}Q${cx} ${cy - up * 1.9 - 8} ${cx + w + 3} ${cy + 1}Z" fill="${p.shadow}" opacity=".5"/>` : ''}
      <clipPath id="${n}"><path d="${shape}"/></clipPath><path d="${shape}" fill="#f1ece4"/><g clip-path="url(#${n})"><g class="iris"><circle cx="${f(ix)}" cy="${f(iy)}" r="10.6" fill="${p.iris[1]}"/><circle cx="${f(ix)}" cy="${f(iy + 2)}" r="8" fill="${p.iris[0]}"/><circle cx="${f(ix)}" cy="${f(iy)}" r="4.7" fill="#0b0808"/><circle cx="${f(ix - 3.6)}" cy="${f(iy - 4)}" r="2.7" fill="#fff"/><circle cx="${f(ix + 3.4)}" cy="${f(iy + 3.6)}" r="1.4" fill="#fff" opacity=".6"/></g><path d="M${cx - w - 2} ${f(cy - up - 4)}H${cx + w + 2}V${f(cy - up * .42)}Q${cx} ${f(cy - up * .72)} ${cx - w - 2} ${f(cy + 1)}Z" fill="#2a1a20" opacity=".34"/></g>
      <path d="${a}Q${f(cx - w * .35)} ${f(cy - up)} ${f(cx + w * .25)} ${f(cy - up * .86)}Q${f(cx + w * .8)} ${f(cy - up * .45)} ${f(cx + w)} ${f(cy + 2 + (far ? -tilt : 0))}" fill="none" stroke="#1b1010" stroke-width="${p.lash ? 5 : 4}" stroke-linecap="round" stroke-linejoin="round"/>${lash}
      <path d="M${f(cx - w * .8)} ${f(cy - up * .62 - 6)}Q${cx} ${f(cy - up - 9)} ${f(cx + w * .86)} ${f(cy - up * .5 - 6)}" fill="none" stroke="${s[2]}" stroke-width="2.4" opacity=".75" stroke-linecap="round"/><path d="M${f(cx - w * .6)} ${f(cy + dn + 1)}Q${cx} ${f(cy + dn + 3)} ${f(cx + w * .7)} ${f(cy + dn - 1)}" fill="none" stroke="${s[2]}" stroke-width="1.8" opacity=".7"/>${p.bags ? `<path d="M${cx - w * .7} ${cy + dn + 8}Q${cx} ${cy + dn + 15} ${cx + w * .8} ${cy + dn + 6}" fill="none" stroke="${s[2]}" stroke-width="2.4" opacity=".55" stroke-linecap="round"/>` : ''}
      <g class="lid"><path d="M${cx - w - 2} ${cy + 3}Q${cx - w * .3} ${f(cy - up - 3)} ${cx + w * .3} ${f(cy - up - 1)}Q${cx + w} ${cy - up * .5} ${cx + w + 2} ${cy + 3}Q${cx} ${cy + dn + 5} ${cx - w - 2} ${cy + 3}Z" fill="${far ? s[1] : s[0]}"/><path d="M${cx - w} ${cy + 3}Q${cx} ${cy + dn + 4} ${cx + w} ${cy + 3}" fill="none" stroke="#1b1010" stroke-width="4" stroke-linecap="round"/></g></g>`;
  }
  function brow(cx, cy, far, p, e) {
    const d = far ? 1 : -1, w = (p.bw || 25) * (far ? .9 : 1), th = p.bt || 7, y = cy - 25 - (e[2] > 1.1 ? 5 : 0), iy = y - e[0] * .75 + 3, oy = y - e[1] * .75 + 1, ix = cx - d * w * .9, ox = cx + d * w * 1.08, my = Math.min(iy, oy) * .5 + (iy + oy) * .25 - 6;
    return `<path d="M${f(ix)} ${f(iy + th * .55)}Q${f(ix)} ${f(iy - th * .5)} ${f(ix + d * 5)} ${f(iy - th * .6)}Q${f(cx + d * 4)} ${f(my - th * .5)} ${f(ox)} ${f(oy + 3)}Q${f(cx + d * 4)} ${f(my + th * .7)} ${f(ix)} ${f(iy + th * .55)}Z" fill="${p.browC || p.hair}"/>${e[0] < -5 && !far ? `<path d="M${cx + w + 8} ${y + 2}l4 13" stroke="${skins[p.skin][2]}" stroke-width="3" opacity=".7" stroke-linecap="round"/>` : ''}`;
  }
  function mouth(p, type, open) {
    const s = skins[p.skin], x = 290, y = p.my || 332, w = p.mw || 24, lip = p.lip || s[4], dk = '#3a1416';
    const L = (d, sw = 4) => `<path d="${d}" fill="none" stroke="${dk}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const lips = (c1, c2, u = 7, l = 10) => `<path d="M${x - w} ${y + c1}Q${x - w * .4} ${y - u + c2 * .3} ${x - 4} ${y - u + 1}L${x} ${y - u + 3}L${x + 4} ${y - u + 1}Q${x + w * .45} ${y - u + c2 * .3} ${x + w} ${y + c1}Q${x} ${y + c2} ${x - w} ${y + c1}Z" fill="${lip}"/><path d="M${x - w} ${y + c1}Q${x} ${y + c2} ${x + w} ${y + c1}Q${x + w * .4} ${y + l + c2 * .5} ${x} ${y + l + c2 * .5}Q${x - w * .4} ${y + l + c2 * .5} ${x - w} ${y + c1}Z" fill="${lip}" opacity=".78"/><path d="M${x - 8} ${y + l * .55 + c2 * .5}q7 3 14 0" stroke="#fff" stroke-width="2.6" opacity=".34" fill="none" stroke-linecap="round"/>`;
    const under = `<path d="M${x - 11} ${y + 21}q12 5 24 0" stroke="${s[2]}" stroke-width="4" opacity=".42" fill="none" stroke-linecap="round"/>`;
    const cave = (ww, h, c = 0) => `<path d="M${x - ww} ${y - 1 + c}Q${x} ${y - 9} ${x + ww} ${y - 1 + c}Q${x + ww * .7} ${y + h} ${x} ${y + h}Q${x - ww * .7} ${y + h} ${x - ww} ${y - 1 + c}Z" fill="${lip}" stroke="${lip}" stroke-width="5" stroke-linejoin="round"/><path d="M${x - ww} ${y - 1 + c}Q${x} ${y - 7} ${x + ww} ${y - 1 + c}Q${x + ww * .7} ${y + h - 2} ${x} ${y + h - 2}Q${x - ww * .7} ${y + h - 2} ${x - ww} ${y - 1 + c}Z" fill="#3b0f12"/><path d="M${x - ww * .78} ${y - 1 + c * .7}Q${x} ${y - 6} ${x + ww * .78} ${y - 1 + c * .7}L${x + ww * .6} ${y + 4}Q${x} ${y + 3} ${x - ww * .6} ${y + 4}Z" fill="#efe9dd"/>${h > 14 ? `<ellipse cx="${x}" cy="${y + h - 4}" rx="${ww * .5}" ry="5" fill="#a2474a"/>` : ''}`;
    if (open) return cave(type === 'smile' || type === 'grin' || type === 'smirk' ? w * .82 : w * .66, open * 15, type === 'smile' || type === 'grin' ? -4 : type === 'down' || type === 'sob' ? 4 : 0) + under;
    switch (type) {
      case 'smile': return lips(-3, 6) + L(`M${x - w - 3} ${y - 5}Q${x} ${y + 9} ${x + w + 3} ${y - 5}`) + under + `<path d="M${x - w - 9} ${y - 12}q-4 8 1 14M${x + w + 9} ${y - 12}q4 8 -1 14" stroke="${s[2]}" stroke-width="2.6" fill="none" opacity=".6" stroke-linecap="round"/>`;
      case 'grin': return cave(w * 1.02, 13, -5) + `<path d="M${x - w - 10} ${y - 16}q-5 10 1 18M${x + w + 10} ${y - 16}q5 10 -1 18" stroke="${s[2]}" stroke-width="3" fill="none" opacity=".65" stroke-linecap="round"/>`;
      case 'smirk': return lips(0, 2) + L(`M${x - w} ${y + 2}Q${x + 4} ${y + 6} ${x + w + 5} ${y - 7}`) + under + `<path d="M${x + w + 11} ${y - 14}q4 7 0 13" stroke="${s[2]}" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>`;
      case 'down': return lips(5, -2) + L(`M${x - w} ${y + 6}Q${x} ${y - 3} ${x + w} ${y + 6}`) + under;
      case 'tight': return lips(1, 1, 4, 6) + L(`M${x - w * .9} ${y + 2}Q${x} ${y - 1} ${x + w * .9} ${y + 1}`, 5) + under;
      case 'grit': return `<path d="M${x - w} ${y - 3}Q${x} ${y - 9} ${x + w} ${y - 3}L${x + w * .9} ${y + 9}Q${x} ${y + 5} ${x - w * .9} ${y + 9}Z" fill="#eee6d8" stroke="${lip}" stroke-width="5" stroke-linejoin="round"/>` + L(`M${x - w * .85} ${y + 2}Q${x} ${y - 2} ${x + w * .85} ${y + 2}`, 2) + under;
      case 'gape': return cave(w * .62, 25);
      case 'sob': return cave(w * .8, 11, 5) + under;
      default: return lips(1, 2) + L(`M${x - w} ${y + 1}Q${x} ${y + 3} ${x + w} ${y + 1}`, 3.4) + under;
    }
  }
  function face(id, p, exName, open = 0) {
    const e = EX[exName] || EX.neutral, s = skins[p.skin], ey = p.ey || 256, nl = p.nl || 0, nw = p.nw || 0;
    const nose = `<path d="M296 ${ey - 4}Q303 ${ey + 18} ${304 + nw} ${ey + 36 + nl}Q${312 + nw} ${ey + 44 + nl} ${305 + nw} ${ey + 51 + nl}Q296 ${ey + 55 + nl} 288 ${ey + 53 + nl}Q300 ${ey + 40 + nl} 291 ${ey + 14}Z" fill="${s[2]}" opacity=".5"/><path d="M${272 - nw} ${ey + 47 + nl}Q${267 - nw} ${ey + 40 + nl} ${273 - nw} ${ey + 34 + nl}M${276 - nw} ${ey + 51 + nl}Q288 ${ey + 59 + nl} ${304 + nw} ${ey + 51 + nl}" fill="none" stroke="${s[2]}" stroke-width="3.2" stroke-linecap="round" opacity=".95"/><path d="M${276 - nw} ${ey + 50 + nl}q4-4 8 0M${295 + nw * .5} ${ey + 50 + nl}q4-4 8 0" stroke="${s[3]}" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M284 ${ey + 6}Q283 ${ey + 24} 280 ${ey + 36 + nl}" stroke="#fff" stroke-width="5" opacity=".2" fill="none" stroke-linecap="round"/><ellipse cx="282" cy="${ey + 41 + nl}" rx="5" ry="3.6" fill="#fff" opacity=".28"/>`;
    const age = p.age ? `<g fill="none" stroke="${s[2]}" stroke-width="2.6" stroke-linecap="round" opacity="${.35 + p.age * .25}"><path d="M262 ${ey + 48}Q247 ${ey + 64} 246 ${ey + 82}M320 ${ey + 48}Q335 ${ey + 64} 334 ${ey + 82}"/>${p.age > 1 ? `<path d="M250 180Q288 172 332 181M256 194Q290 187 328 195M212 ${ey + 5}l-9-5M212 ${ey + 11}l-10 3"/>` : ''}</g>` : '';
    return nose + age + eye(id, 256, ey, 0, p, e, false) + eye(id, 332, ey, 0, p, e, true) + brow(256, ey, false, p, e) + brow(332, ey, true, p, e) + (p.beardOver ? p.beardOver(s) : '') + mouth(p, e[3], open) + (p.over ? p.over(s) : '')
      + (exName === 'cry' ? `<path d="M246 ${ey + 12}q-5 30 -2 52q3 8 6 0q0-24 2-50zM340 ${ey + 12}q5 26 3 44q-3 8 -6 0q-1-20 -3-42z" fill="#d7f0f5" opacity=".75"/>` : '') + (exName === 'shifty' || exName === 'shock' ? `<path d="M368 196q-8 15 0 20q9-4 0-20zM380 232q-5 10 0 13q6-3 0-13z" fill="#dff3f6" opacity=".85"/>` : '');
  }

  /* ---------- clothes ---------- */
  const g3 = (id, a, b, c) => `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2=".4"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  function suit(id, a, b, c, o = {}) {
    const sh = o.shirt || '#ece7dc', sd = o.shirtD || '#b9b6b0';
    return `${g3(id + 'su', a, b, c)}<path d="${BODY}" fill="url(#${id}su)"/>
      <path d="M252 404L300 640L352 404Q300 452 252 404Z" fill="${sh}"/><path d="M318 436L300 640L352 404Q340 424 318 436Z" fill="${sd}"/>
      ${o.vest ? `<path d="M226 470L300 660L378 470L410 800H190Z" fill="${o.vest[0]}"/><path d="M300 660L378 470L410 800H300Z" fill="${o.vest[1]}"/><circle cx="298" cy="690" r="5" fill="${o.vest[2]}"/><circle cx="298" cy="740" r="5" fill="${o.vest[2]}"/><path d="M252 404L300 600L352 404Q300 452 252 404Z" fill="${sh}"/><path d="M318 436L300 600L352 404Q340 424 318 436Z" fill="${sd}"/>` : ''}
      ${o.tie ? `<path d="M283 446L318 446L311 476L330 640L301 676L276 640L292 476Z" fill="${o.tie[0]}"/><path d="M306 446H318L311 476L330 640L301 676L302 476Z" fill="${o.tie[1]}"/><path d="M283 446L318 446L311 476H292Z" fill="${o.tie[1]}" opacity=".6"/>${o.tie[2] ? [500, 530, 560, 590, 620].map(y => `<path d="M284 ${y + 12}L320 ${y - 10}" stroke="${o.tie[2]}" stroke-width="5"/>`).join('') : ''}` : ''}
      <path d="M252 396L236 420L272 478L299 448Q268 432 252 396Z" fill="${sh}"/><path d="M349 396L366 420L330 478L300 448Q334 434 349 396Z" fill="${sd}"/><path d="M272 478L299 448M330 478L300 448" stroke="#0004" stroke-width="2.5"/>
      <path d="M236 414L176 450L196 520L170 536L292 720L300 660Q256 560 236 414Z" fill="${a}"/><path d="M366 414L424 450L404 520L430 536L306 720L300 660Q346 560 366 414Z" fill="${b}"/><path d="M236 414L176 450L196 520L170 536L292 720M366 414L424 450L404 520L430 536L306 720" fill="none" stroke="#0006" stroke-width="3"/><path d="M178 451L198 519L173 536" fill="none" stroke="#fff" stroke-width="2" opacity=".18"/>
      <path d="M112 560Q124 660 108 800M150 700Q180 730 176 800M486 560Q474 660 494 800M452 690Q430 730 436 800" stroke="#000" stroke-width="7" opacity=".2" fill="none" stroke-linecap="round"/>${o.x || ''}`;
  }
  const strands = (c, w, ...ds) => ds.map(d => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`).join('');

  /* ---------- the people ---------- */
  const P = {
    ines: {
      name: 'Ines Marlowe', w: 80, j: 64, c: 20, skin: 'olive', iris: ['#7a5a2c', '#3a2612'], hair: '#1d1417', bw: 24, bt: 7, lash: 1, tilt: 3, lip: '#9c3a3c', mw: 22, nw: -3,
      back: `<path d="M300 96C200 94 176 170 182 262C184 330 176 366 192 396Q236 414 262 380L340 380Q372 412 410 394C424 362 416 326 418 262C424 168 400 98 300 96Z" fill="#140d10"/>`,
      front: `<path d="M322 104C230 92 186 150 184 246C184 312 178 362 194 392C216 402 232 384 226 350C216 306 218 262 230 226C256 214 292 194 314 152C322 194 356 214 372 232C384 268 384 312 374 352C370 384 388 400 408 390C422 356 416 314 416 246C414 160 390 112 322 104Z" fill="#241a1e"/>${strands('#5a434a', 5, 'M300 120C250 126 214 170 206 240', 'M286 134C256 146 232 180 222 222', 'M338 126C372 140 396 180 398 250')}${strands('#0d080a', 4, 'M314 150C316 128 320 116 324 108', 'M204 260C200 310 198 350 204 384', 'M396 270C400 320 398 350 394 382')}`,
      cast: '<path d="M184 246C200 230 256 214 314 152C322 194 356 214 420 236V100H180Z" fill="FILL"/>',
      cloth: () => suit('ines', '#39474c', '#263236', '#151d20', { shirt: '#e9e3d6', x: `<path d="M236 404Q300 470 366 404L372 436Q330 482 308 484L322 640L288 660L262 632L284 486Q250 476 230 436Z" fill="#a3231f"/><path d="M300 452Q340 440 366 404L372 436Q330 482 308 484L322 640L288 660L296 486Z" fill="#6f1518"/><path d="M196 566l16 5-5 16-16-5z" fill="#d9b25c"/>` }),
    },
    amadi: {
      name: 'Det. Sgt. Ruth Amadi', w: 82, j: 68, c: 26, skin: 'deep', iris: ['#5a351c', '#25130a'], hair: '#120c0c', bw: 25, bt: 8, lash: 1, mw: 27, nw: 5, lip: '#8d4644', neck: 48,
      back: '<path d="M300 104C222 102 200 160 204 232H396C402 158 378 104 300 104Z" fill="#0d0909"/>',
      front: `<path d="M300 100C226 96 198 154 212 244C216 216 222 200 236 184C268 170 332 168 366 184C380 200 386 216 390 244C402 156 374 100 300 100Z" fill="#1b1313"/>${[...Array(46)].map((_, i) => { const a = Math.PI * (1.04 + .92 * ((i * 37) % 46) / 46), r = 62 + (i * 13) % 26; return `<circle cx="${f(300 + Math.cos(a) * r * 1.04)}" cy="${f(194 + Math.sin(a) * r)}" r="${5 + i % 4}" fill="${i % 3 ? '#2b1f1e' : '#40302c'}"/>`; }).join('')}<circle cx="213" cy="296" r="5" fill="#e4bb62"/><circle cx="388" cy="296" r="5" fill="#b98f3c"/>`,
      cast: '<path d="M204 200C268 168 332 168 396 200V90H204Z" fill="FILL"/>',
      cloth: () => suit('ama', '#b08d60', '#8a6a45', '#513c29', { shirt: '#3d4f55', shirtD: '#27353b', x: `<path d="M240 404L150 446L172 500L250 520L262 470Z" fill="#b8956a"/><path d="M362 404L452 446L430 500L352 520L340 470Z" fill="#7a5c3c"/><path d="M240 404L150 446L172 500L250 520M362 404L452 446L430 500L352 520" stroke="#0005" stroke-width="3" fill="none"/><path d="M120 520L190 470L200 500L132 560Z" fill="#9c7a50"/><circle cx="210" cy="640" r="9" fill="#3a281a"/><circle cx="210" cy="720" r="9" fill="#3a281a"/><circle cx="384" cy="640" r="9" fill="#2a1c12"/><path d="M430 610l24 0 2 14-14 20-14-20z" fill="#d9b25c"/><circle cx="442" cy="622" r="6" fill="#8a6a24"/>` }),
    },
    greta: {
      name: 'Greta Pell', w: 86, j: 74, c: 28, skin: 'fair', iris: ['#6f93a3', '#36505e'], hair: '#b9b4aa', browC: '#97908a', bw: 22, bt: 5, mw: 21, age: 2, bags: 1, lid: .92, ew: 19, chin: 370, nw: 2,
      back: '<path d="M300 58C254 58 240 92 256 116H346C362 90 346 58 300 58Z" fill="#a49e94"/><path d="M262 78Q300 98 340 78M256 98Q300 116 346 98" stroke="#7d776e" stroke-width="4" fill="none"/><path d="M300 108C214 104 198 170 206 250H394C404 168 384 106 300 108Z" fill="#8c867d"/>',
      front: `<path d="M300 104C220 102 196 164 210 258C214 236 218 220 226 208C250 200 280 178 296 152C314 180 350 200 376 208C384 220 388 238 390 258C404 162 380 104 300 104Z" fill="#c9c4ba"/>${strands('#efebe2', 5, 'M286 112C246 124 222 158 216 212', 'M270 122C246 140 236 168 234 196')}${strands('#8e887f', 3.5, 'M296 152C296 130 298 116 300 106', 'M322 114C352 128 374 160 380 204', 'M306 118C334 136 352 164 360 194', 'M252 130C236 150 226 178 222 206')}`,
      cast: '<path d="M200 236C218 210 280 184 296 152C314 184 372 206 400 240V96H200Z" fill="FILL"/>',
      over: () => '<g fill="none" stroke="#6e5530" stroke-width="4"><ellipse cx="255" cy="262" rx="32" ry="27" fill="#dff1f0" fill-opacity=".12"/><ellipse cx="333" cy="262" rx="29" ry="27" fill="#dff1f0" fill-opacity=".12"/><path d="M287 258Q295 251 304 258M223 256L212 250M362 256L386 250"/></g><path d="M238 246l14-8M320 246l12-7" stroke="#fff" stroke-width="4" opacity=".5" stroke-linecap="round"/>',
      cloth: () => `${g3('grc', '#7d8c78', '#5d6d5c', '#36443a')}<path d="${BODY}" fill="url(#grc)"/><path d="M246 402Q300 460 354 402L392 440L372 800H228L208 440Z" fill="#e6dfce"/><path d="M316 450Q340 436 354 402L392 440L372 800H316Z" fill="#b5ae9f"/><path d="M250 398Q222 420 222 452Q252 486 296 462Q344 486 378 452Q378 420 350 398Q300 446 250 398Z" fill="#f4efe2"/><path d="M296 462Q344 486 378 452Q378 420 350 398Q330 430 298 440Z" fill="#cbc4b5"/><path d="M222 452q18 20 37 14q18 12 37-4q20 16 41 5q22 5 41-15" fill="none" stroke="#a99f8c" stroke-width="3"/><ellipse cx="297" cy="462" rx="14" ry="17" fill="#6b8f8a" stroke="#b98a3e" stroke-width="5"/><path d="M208 440L190 800M392 440L412 800" stroke="#2a362e" stroke-width="5" opacity=".6"/>${[540, 610, 680, 750].map(y => `<circle cx="198" cy="${y}" r="7" fill="#c9b98f"/>`).join('')}<path d="M110 570Q126 670 112 800M150 520Q168 640 156 800M480 570Q470 670 490 800" stroke="#26332a" stroke-width="5" opacity=".35" fill="none"/>`,
    },
    daniel: {
      name: 'Daniel Marsh', w: 79, j: 62, c: 21, skin: 'fair', iris: ['#6e8f52', '#33452a'], hair: '#6e3219', bw: 25, bt: 8, mw: 23, ew: 22, neck: 42, bags: 1,
      back: '<path d="M300 92C208 84 178 150 190 234C188 280 200 300 214 300H388C404 296 414 270 410 232C420 148 392 90 300 92Z" fill="#4a1e10"/>',
      front: `<path d="M206 262C186 238 186 204 196 190C180 164 200 132 222 130C228 100 268 84 290 98C314 78 356 88 368 114C398 114 416 148 402 176C420 198 410 240 394 264C392 236 386 216 374 206C358 210 342 200 336 186C322 206 296 208 284 190C272 212 246 216 232 206C216 218 208 238 206 262Z" fill="#7d3a1d"/>${strands('#c4713c', 6, 'M222 150C240 124 268 122 282 138', 'M204 200C206 172 224 162 240 168', 'M296 116C318 100 346 106 354 126', 'M300 150C322 138 342 146 346 164', 'M248 190C252 172 270 164 284 170')}${strands('#42190c', 5, 'M236 206C230 190 240 176 256 176', 'M336 186C334 170 348 158 364 164', 'M374 206C372 188 384 180 396 184', 'M284 190C282 172 294 158 310 160', 'M262 116C272 108 284 108 290 112')}`,
      cast: '<path d="M200 262C206 218 246 224 284 196C322 214 356 212 400 262V90H200Z" fill="FILL"/>',
      skinX: s => `<path d="M212 290C222 340 262 380 300 384C340 380 376 340 388 290C380 320 350 330 332 318Q292 306 256 318C238 326 220 316 212 290Z" fill="#7d4a30" opacity=".26"/>${[[238, 290], [248, 298], [231, 301], [256, 289], [330, 293], [342, 299], [350, 288]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="2.2" fill="${s[2]}" opacity=".6"/>`).join('')}`,
      cloth: () => `${g3('dnc', '#7a8c92', '#55666d', '#2c383e')}<path d="${BODY}" fill="url(#dnc)"/><path d="M240 410Q300 490 360 410L368 446Q300 530 232 446Z" fill="#43545b"/>${[...Array(15)].map((_, i) => `<path d="M${238 + i * 9} ${440 + Math.sin(i / 14 * 3.14) * 42}l1 -22" stroke="#2c3a40" stroke-width="3"/>`).join('')}<path d="M100 530Q200 610 300 612Q410 610 500 530M84 620Q190 690 300 692Q420 690 516 620" stroke="#26333a" stroke-width="5" opacity=".28" fill="none"/><path d="M112 590Q134 700 118 800M486 590Q470 700 488 800" stroke="#1c272c" stroke-width="9" opacity=".32" fill="none"/><path d="M170 590q16-10 26 2q4 16-12 18q-18-2-14-20z" fill="#d8b13f" opacity=".85"/><path d="M210 640q10-6 18 2q2 10-8 11q-12-1-10-13z" fill="#b8452c" opacity=".85"/><path d="M382 570l30 14-4 8-30-12z" fill="#e2ddcc" opacity=".7"/>`,
    },
    clara: {
      name: 'Clara Hallow', w: 77, j: 57, c: 17, skin: 'pale', iris: ['#8fb2bd', '#41606e'], hair: '#e0c890', browC: '#94784a', bw: 25, bt: 5, lash: 1, tilt: 5, lip: '#a51c2c', mw: 21, nw: -4, neck: 38, shadow: '#5d5360', noEars: 0,
      back: '<path d="M300 100C216 98 194 158 206 240L224 300H378L394 240C406 156 384 100 300 100Z" fill="#a88a52"/><path d="M360 300C414 296 424 350 398 372C376 388 352 374 350 350Z" fill="#b89a60"/><path d="M368 312C398 314 404 346 386 362" stroke="#80662f" stroke-width="4" fill="none"/>',
      front: `<path d="M336 100C236 86 192 146 208 252C210 226 216 208 226 198C286 192 332 176 348 142C356 168 372 190 382 204C388 222 390 238 391 252C404 164 392 112 336 100Z" fill="#e6cf98"/>${strands('#fbf0cc', 6, 'M326 112C262 106 222 140 216 200', 'M322 126C278 126 244 150 236 186')}${strands('#a68749', 4, 'M348 142C350 124 344 110 336 102', 'M340 138C318 164 270 182 226 192', 'M356 122C378 146 386 180 386 214', 'M330 134C300 154 262 168 232 174')}<circle cx="221" cy="300" r="7" fill="#f6f1e6"/><circle cx="219" cy="298" r="2.4" fill="#fff"/><circle cx="380" cy="300" r="7" fill="#cfc8bd"/>`,
      cast: '<path d="M204 252C212 206 330 190 348 146C356 180 380 200 396 244V94H204Z" fill="FILL"/>',
      cloth: () => `${g3('clc', '#2c2f3a', '#1b1c25', '#0d0e14')}<path d="${BODY}" fill="url(#clc)"/><path d="M254 380Q300 436 346 380L356 440Q300 484 246 440Z" fill="#23252f"/><path d="M254 380Q300 436 346 380" stroke="#555a6a" stroke-width="4" fill="none"/><path d="M246 420L168 452L236 640L300 560L364 640L434 452L356 420Q300 500 246 420Z" fill="#343846"/><path d="M356 420L434 452L364 640L300 560Q336 500 356 420Z" fill="#1e2029"/><path d="M168 452L236 640L300 560L364 640L434 452" stroke="#08090c" stroke-width="3" fill="none"/><path d="M300 560V800" stroke="#06070a" stroke-width="4"/>${[[242, 470], [252, 483], [264, 494], [277, 501], [291, 505], [305, 505], [319, 501], [332, 494], [344, 483], [354, 470]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="7" fill="${q[0] < 310 ? '#f7f2e8' : '#bdb6ad'}"/>`).join('')}<path d="M190 560l12-20 13 20-13 22z" fill="#6bb3ab"/><path d="M190 560h25l-13 22z" fill="#2f6d68"/><path d="M116 560Q134 680 118 800M484 560Q470 680 486 800" stroke="#000" stroke-width="8" opacity=".4" fill="none"/>`,
    },
    julian: {
      name: 'Julian Ferris', w: 82, j: 69, c: 25, skin: 'olive', iris: ['#84602f', '#3d2914'], hair: '#2a1e1a', bw: 26, bt: 8, mw: 25, age: .6, nl: 2, chin: 378, neck: 47,
      back: '<path d="M300 108C216 104 200 164 208 246H392C402 160 380 106 300 108Z" fill="#17100e"/>',
      front: `<path d="M262 106C330 78 398 116 396 178C398 206 394 230 390 262C386 240 384 222 376 208C360 178 318 170 262 178C238 184 226 198 220 216C214 232 212 246 210 262C200 220 202 180 214 160C224 132 240 114 262 106Z" fill="#32251f"/>${strands('#6d5546', 5, 'M250 124C300 104 352 116 376 152', 'M240 142C290 122 344 132 372 168', 'M232 160C270 146 310 146 340 156')}<path d="M212 262C206 232 210 206 222 190C222 212 220 236 220 262ZM389 262C392 232 390 210 380 194C378 214 380 238 380 262Z" fill="#a49b92"/>`,
      cast: '<path d="M204 230C226 186 318 172 398 224V96H204Z" fill="FILL"/>',
      skinX: () => '<path d="M212 268C214 318 238 352 264 366Q300 384 334 366C362 350 384 316 388 268C380 300 366 312 346 314Q318 300 290 306Q262 300 238 314C224 310 216 296 212 268Z" fill="#2a1d18" opacity=".62"/>',
      beardOver: () => '<path d="M252 322Q290 300 330 322Q312 314 291 319Q268 314 252 322ZM278 354Q291 346 304 354L298 368H284Z" fill="#2a1d18" opacity=".9"/>',
      cloth: () => suit('jul', '#c49a66', '#9c7446', '#5c4028', { shirt: '#e7ecec', shirtD: '#aebabd', vest: ['#8b6840', '#694b2d', '#e0c078'], tie: ['#1f5c55', '#123a37', '#d9b25c'], x: '<path d="M392 566l62-10 2 14-62 12z" fill="#7a5936"/><path d="M398 566l8-32 14 18 10-24 12 28 8-4z" fill="#a3231f"/><path d="M420 552l10-24 12 28 8-4-30 10z" fill="#6f1518"/><circle cx="196" cy="560" r="8" fill="#1f5c55" stroke="#e0b45c" stroke-width="3"/>' }),
    },
    otis: {
      name: 'Otis Brandt', w: 90, j: 82, c: 36, skin: 'ruddy', iris: ['#5f7f8c', '#2c3f49'], hair: '#d9d4c8', browC: '#d3cdc0', bw: 28, bt: 12, mw: 22, age: 2, bags: 1, lid: .84, nw: 9, nl: 4, neck: 58, my: 340, chin: 380, ey: 258,
      back: '<path d="M208 230C200 280 206 320 220 330L236 230ZM392 230C402 280 396 320 382 330L366 230Z" fill="#bdb7aa"/>',
      front: `<path d="M206 262C212 300 214 330 226 330C232 306 226 280 222 248ZM394 262C388 300 386 330 376 330C370 306 374 280 378 248Z" fill="#d9d4c8"/><path d="M196 206C186 128 244 84 312 86C384 88 418 140 408 204C360 186 250 184 196 206Z" fill="#3d4b48"/><path d="M330 88C392 98 416 146 408 204C390 196 366 192 344 190C360 150 352 112 330 88Z" fill="#27322f"/><path d="M196 206C250 184 360 186 408 204C414 214 404 224 390 220C340 206 262 206 214 226C178 238 166 226 196 206Z" fill="#55655f"/><path d="M170 230Q196 238 224 224C270 208 340 208 390 220" stroke="#1c2422" stroke-width="5" fill="none" opacity=".7"/>${strands('#6c7d76', 4, 'M222 184C226 136 262 106 304 102', 'M258 178C262 140 284 112 310 98')}<path d="M302 88V74h14v14z" fill="#55655f"/>`,
      cast: '<path d="M190 240C250 214 350 212 410 232V90H190Z" fill="FILL"/>',
      skinX: s => `<ellipse cx="288" cy="302" rx="26" ry="16" fill="${s[4]}" opacity=".32"/>`,
      beardOver: () => `<path d="M210 288C208 346 226 398 262 426Q298 448 336 424C372 396 392 346 388 288C378 318 360 330 342 326C330 308 304 312 290 318C276 312 250 308 238 326C224 328 214 312 210 288Z" fill="#dcd7cb"/><path d="M340 326C330 380 324 420 300 440Q318 438 336 424C372 396 392 346 388 288C378 318 360 330 340 326Z" fill="#a49e93"/><path d="M238 330C254 312 278 312 290 322C304 312 330 312 346 330C326 338 304 338 290 332C274 338 254 338 238 330Z" fill="#efeade"/>${strands('#b3ada1', 3.5, 'M236 350Q244 390 268 414', 'M258 372Q268 402 286 424', 'M290 380V430', 'M322 374Q316 404 302 428')}`,
      cloth: () => `${g3('otc', '#cda83c', '#a07c26', '#5a4316')}<path d="${BODY}" fill="url(#otc)"/><path d="M230 410L160 440L200 540L298 500L400 540L444 440L370 410Q300 500 230 410Z" fill="#d9b548"/><path d="M370 410L444 440L400 540L298 500Q350 470 370 410Z" fill="#8a6a20"/><path d="M160 440L200 540L298 500L400 540L444 440" stroke="#0005" stroke-width="3" fill="none"/><path d="M244 408Q300 470 356 408L350 460Q300 500 250 460Z" fill="#6a3026"/><path d="M300 504V800" stroke="#4a3710" stroke-width="5"/>${[570, 650, 730].map(y => `<path d="M262 ${y}h72" stroke="#3a2a10" stroke-width="7"/><rect x="250" y="${y - 7}" width="26" height="14" rx="6" fill="#5a3c1a"/>`).join('')}<path d="M110 570Q130 690 114 800M168 560Q190 680 176 800M484 570Q470 690 490 800" stroke="#3a2a08" stroke-width="7" opacity=".32" fill="none"/>`,
    },
    crane: {
      name: 'Lucian Crane', w: 75, j: 61, c: 23, lip: '#ab6d63', skin: 'pale', iris: ['#7f8f7a', '#38453a'], hair: '#22232c', bw: 27, bt: 8, mw: 22, nl: 5, nw: -3, chin: 384, neck: 38, tilt: 3, my: 338, age: .4,
      back: '<path d="M300 96C208 92 190 160 200 246C200 320 176 400 150 452C196 470 236 450 250 420L350 420C364 450 404 470 448 452C424 400 402 320 402 246C412 158 392 94 300 96Z" fill="#14151c"/>',
      front: `<path d="M300 98C216 94 190 160 200 252C200 320 186 384 160 440C200 440 224 400 228 340C226 290 218 250 232 206C256 190 286 160 300 124C314 160 346 190 368 206C382 250 376 290 374 340C376 400 400 440 440 440C414 384 402 320 402 252C410 160 384 94 300 98Z" fill="#2a2c37"/>${strands('#626779', 5, 'M284 112C236 126 214 178 214 250', 'M268 136C238 160 226 196 220 236', 'M212 280C212 340 202 386 184 424', 'M330 114C368 134 388 182 388 250')}${strands('#0e0f14', 4, 'M300 124V102', 'M390 290C392 350 402 390 418 424')}`,
      cast: '<path d="M196 260C232 206 286 170 300 124C314 170 368 206 404 260V90H196Z" fill="FILL"/>',
      over: () => '<g fill="none" stroke="#c9a24d" stroke-width="3.4"><circle cx="255" cy="260" r="27" fill="#cfe8ea" fill-opacity=".14"/><circle cx="332" cy="260" r="25" fill="#cfe8ea" fill-opacity=".14"/><path d="M282 256Q294 249 307 256M228 256L216 252M357 256L374 252"/></g><path d="M238 250l12-10M318 250l11-9" stroke="#fff" stroke-width="4" opacity=".6" stroke-linecap="round"/>',
      cloth: () => suit('crn', '#363545', '#24232f', '#121219', { shirt: '#f1eeea', shirtD: '#bab6c0', vest: ['#6b2f52', '#46203a', '#d9b25c'], x: '<path d="M270 444Q300 462 332 444L340 474Q318 486 306 482L322 560L300 546L280 562L294 482Q276 486 262 474Z" fill="#e9e5df"/><path d="M302 454Q320 452 332 444L340 474Q318 486 306 482L322 560L300 546Z" fill="#aaa5b0"/><circle cx="301" cy="470" r="8" fill="#7e3a62" stroke="#d9b25c" stroke-width="3"/>' }),
    },
    judge: {
      name: 'Judge Okonjo', w: 84, j: 71, c: 28, skin: 'brown', iris: ['#5b3a20', '#28160c'], hair: '#cfcac0', browC: '#a9a298', bw: 25, bt: 7, mw: 25, age: 1.6, nw: 5, bags: 1, lid: .9, neck: 48, lash: 1,
      back: '<path d="M300 92C216 90 190 152 200 246C196 290 206 318 224 326H378C396 316 404 290 400 246C410 150 386 92 300 92Z" fill="#8f8a81"/>',
      front: `<path d="M208 268C188 262 186 236 196 222C182 204 188 176 204 168C202 138 228 112 252 114C274 90 324 88 346 110C374 110 398 136 396 166C412 176 416 206 404 222C414 238 410 262 392 268C392 236 388 212 370 200C332 186 266 186 230 200C212 212 208 236 208 268Z" fill="#d3cec4"/>${[[224, 150], [254, 128], [290, 116], [328, 122], [362, 142], [384, 176], [212, 186], [204, 226], [394, 214], [240, 176], [276, 158], [314, 156], [350, 174]].map((q, i) => `<path d="M${q[0] - 13} ${q[1] + 5}a14 14 0 1 1 22 8" fill="none" stroke="${i % 2 ? '#a39d92' : '#f0ece3'}" stroke-width="5" stroke-linecap="round"/>`).join('')}`,
      cast: '<path d="M204 250C216 196 380 196 398 250V90H204Z" fill="FILL"/>',
      cloth: () => `${g3('jdc', '#2a2a31', '#18181d', '#0a0a0d')}<path d="${BODY}" fill="url(#jdc)"/><path d="M248 400Q210 440 196 560L190 800M352 400Q392 440 406 560L412 800" stroke="#000" stroke-width="9" opacity=".6" fill="none"/>${[150, 172, 440, 462].map(x => `<path d="M${x} 490Q${x - 8} 640 ${x - 4} 800" stroke="#44444f" stroke-width="4" opacity=".5" fill="none"/>`).join('')}<path d="M252 400Q300 456 350 400L362 446Q300 492 240 446Z" fill="#7a1f24"/><path d="M302 456Q336 440 350 400L362 446Q330 474 302 478Z" fill="#4d1217"/><path d="M280 456L300 462L304 610L262 596Z" fill="#f2eee4"/><path d="M300 462L320 456L340 596L304 610Z" fill="#c4beb3"/>`,
    },
  };

  /* ---------- live portrait controller ---------- */
  function mount(el) {
    let id = null, ex = 'neutral', talking = false, tm = 0, blink = 0;
    const draw = o => { const g = el.querySelector('.face'); if (g) g.innerHTML = face(id, P[id], ex, o); };
    const api = {
      get id() { return id; },
      set(nid, nex = 'neutral') {
        if (!P[nid]) { api.clear(); return; } ex = nex;
        if (nid !== id) { id = nid; el.innerHTML = svg(id, ex); el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); el.dataset.who = id; } else draw(0);
        el.dataset.ex = ex;
      },
      clear() { id = null; el.innerHTML = ''; el.classList.remove('in'); el.dataset.who = ''; },
      talk(v) { if (v === talking) return; talking = v; clearInterval(tm); if (v && id) { let i = 0; const seq = [.5, 1, .3, .8, 0, .6, 1.1, .4]; tm = setInterval(() => draw(seq[i++ % seq.length]), 95); } else if (id) draw(0); },
    };
    (function loop() { blink = setTimeout(() => { el.classList.add('blink'); setTimeout(() => el.classList.remove('blink'), 120); loop(); }, (ex === 'shifty' ? 900 : 2400) + Math.random() * 2600); })();
    return api;
  }
  const svg = (id, ex = 'neutral', box = '0 0 600 800') => `<svg viewBox="${box}" aria-hidden="true" preserveAspectRatio="xMidYMax meet">${body(id, P[id])}<g class="face" transform="${HT}">${face(id, P[id], ex)}</g></svg>`;
  const mini = (id, ex) => svg(id, ex, '130 20 340 373').replaceAll(`${id}`, `m${id}`);
  return { P, EX, mount, svg, mini, name: id => P[id] && P[id].name };
})();
