// 挿絵。すべてその場で組み立てる SVG（外部画像なし）。乱数は固定種なので毎回同じ絵になる。
(function () {
  const SK = (globalThis.SK = globalThis.SK || {});
  const rng = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const W = 960, H = 320;
  let uid = 0;

  const grad = (a, b, c) => { const id = 'g' + ++uid; return [`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".62" stop-color="${b}"/><stop offset="1" stop-color="${c || b}"/></linearGradient></defs>`, `url(#${id})`]; };
  const sky = (a, b, c) => { const [d, u] = grad(a, b, c); return `${d}<rect width="${W}" height="${H}" fill="${u}"/>`; };
  const glow = (x, y, r, col, o = 0.5) => { const id = 'g' + ++uid; return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${o}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`; };
  const ridge = (y, amp, col, seed) => {
    const r = rng(seed); let p = `M0 ${H}L0 ${y}`, h = y;
    for (let x = 0; x <= W; x += 24) { h += (r() - 0.5) * amp; h += (y - h) * 0.12; p += `L${x} ${h.toFixed(1)}`; }
    return `<path d="${p}L${W} ${H}Z" fill="${col}"/>`;
  };
  const cedars = (y, col, seed, n = 40, s = 1) => {
    const r = rng(seed); let o = '';
    for (let i = 0; i < n; i++) { const x = r() * W, h = (50 + r() * 60) * s, w = h * 0.2, b = y + r() * 16; o += `<path d="M${x} ${b - h}l${w} ${h * 0.5}h${-w * 0.4}l${w * 0.6} ${h * 0.5}h${-w * 2.4}l${w * 0.6} ${-h * 0.5}h${-w * 0.4}z" fill="${col}"/>`; }
    return o;
  };
  const mist = (y, h, col = '#9fb8ae', o = 0.22) => { const id = 'g' + ++uid; return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset=".5" stop-color="${col}" stop-opacity="${o}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs><rect class="mist" y="${y}" width="${W}" height="${h}" fill="url(#${id})"/>`; };
  const house = (x, y, w, h, lit, col = '#0b1110') => `<path d="M${x - w * 0.14} ${y - h * 0.5}L${x + w * 0.2} ${y - h}H${x + w * 0.8}L${x + w * 1.14} ${y - h * 0.5}Z" fill="${col}"/><rect x="${x}" y="${y - h * 0.52}" width="${w}" height="${h * 0.54}" fill="${col}"/>` + (lit ? [0.14, 0.42, 0.7].map((f, i) => (i < lit ? `<rect x="${x + w * f}" y="${y - h * 0.36}" width="${w * 0.17}" height="${h * 0.24}" fill="#d9a95b" opacity=".85"/><path d="M${x + w * (f + 0.085)} ${y - h * 0.36}v${h * 0.24}M${x + w * f} ${y - h * 0.24}h${w * 0.17}" stroke="${col}" stroke-width="2"/>` : '')).join('') : '');
  const bell = (x, y, s, col = '#3f6a5e', hi = '#79b8a4') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 -84a9 9 0 0118 0v8h-18z" fill="none" stroke="${col}" stroke-width="7"/><path d="M-38 60C-36 10-40-30-30-58C-22-80 22-80 30-58C40-30 36 10 38 60Z" fill="${col}"/><path d="M-41 52H41V66H-41Z" fill="${col}"/><path d="M-37 22H37M-34 -26H34M-9 -26V52M9 -26V52" stroke="${hi}" stroke-opacity=".45" stroke-width="2" fill="none"/>${[-28, -21, 21, 28].map((a) => [-50, -42, -34].map((b) => `<circle cx="${a}" cy="${b}" r="2.4" fill="${hi}" opacity=".55"/>`).join('')).join('')}<circle cx="0" cy="32" r="7" fill="none" stroke="${hi}" stroke-opacity=".6" stroke-width="2"/><path d="M-30 50C-29 8-33-28-24-54" stroke="${hi}" stroke-opacity=".5" stroke-width="4" fill="none"/></g>`;
  const tower = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-128 -150Q-60 -170 -44 -212H44Q60 -170 128 -150L112 -140H-112Z" fill="#090e0d"/><path d="M-78 -142L-90 30h14L-62 -142ZM78 -142L90 30h-14L62 -142Z" fill="#090e0d"/><rect x="-74" y="-124" width="148" height="9" fill="#090e0d"/><rect x="-104" y="28" width="208" height="16" fill="#0c1312"/>${bell(0, -38, 0.86)}<path d="M52 -24H150" stroke="#1c2422" stroke-width="13"/><path d="M80 -24V-118M128 -24V-140" stroke="#1c2422" stroke-width="3"/></g>`;
  const EAR = ['M-6-48C32-56 46-16 31 8C21 24 23 44 5 50C-11 54-19 38-14 24', 'M-5-34C19-38 28-12 15 5C7 15 9 25-1 30', 'M0-18C11-17 11-3 2 3'];
  const ear = (x, y, s, rot, fill, line, flip = 1, o = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s * flip} ${s})" opacity="${o}"><path d="${EAR[0]}C-22 0-26-40-6-48Z" fill="${fill}"/>${EAR.map((e) => `<path d="${e}" fill="none" stroke="${line}" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>`;
  const person = (x, y, s, col = '#080c0b') => `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-62" r="10" fill="${col}"/><path d="M-17 0C-18-36-14-50 0-52C14-50 18-36 17 0Z" fill="${col}"/></g>`;
  const room = (wall, floor) => `<rect width="${W}" height="${H}" fill="${wall}"/><path d="M0 ${H}L170 226H790L${W} ${H}Z" fill="${floor}"/><path d="M170 0V226H790V0M170 226L0 ${H}M790 226L${W} ${H}" stroke="#070b0a" stroke-width="5" fill="none"/>`;
  const shoji = (x, y, w, h, c = '#5c6a5f') => { let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`; for (let i = 0; i <= 4; i++) o += `<path d="M${x + (w * i) / 4} ${y}v${h}" stroke="#0a0f0e" stroke-width="4"/>`; for (let i = 0; i <= 5; i++) o += `<path d="M${x} ${y + (h * i) / 5}h${w}" stroke="#0a0f0e" stroke-width="3"/>`; return o; };
  const night = () => sky('#0a1114', '#1d3334', '#31504a');
  const valley = () => ridge(150, 42, '#1a2c2c', 11) + mist(120, 110) + ridge(190, 34, '#13211f', 29) + mist(170, 90);

  const entity = () => {
    const r = rng(77); let o = sky('#050708', '#0e1a1c', '#172c2a');
    for (let i = 0; i < 90; i++) o += `<circle cx="${r() * W}" cy="${r() * H}" r="${r() * 1.3}" fill="#c9d0c4" opacity=".5"/>`;
    o += '<g class="breathe">';
    for (let ring = 8; ring >= 1; ring--) { const n = 5 + ring * 3; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + ring * 0.7, R = ring * ring * 4.6 + 14; const x = 480 + Math.cos(a) * R * 1.35, y = 138 + Math.sin(a) * R * 0.62; const k = 0.12 + ring * 0.11; o += ear(x, y, k, (a * 180) / 3.1416 + 90 + r() * 24, ring % 2 ? '#26423d' : '#1d3532', '#79b8a4', i % 2 ? 1 : -1, 0.35 + ring * 0.07); } }
    return o + '</g><ellipse cx="480" cy="138" rx="13" ry="8" fill="#000"/>' + ridge(290, 18, '#050808', 5) + tower(480, 306, 0.34) + [250, 292, 330, 640, 682, 730].map((x, i) => person(x, 308 + (i % 2) * 6, 0.42, '#030505')).join('');
  };
  const beast = () => {
    let o = `<rect width="${W}" height="${H}" fill="#070b0b"/>` + glow(500, 200, 330, '#7d9a8e', 0.34);
    const C = ['#cbd2c4', '#b4beb0', '#97a598', '#77877d', '#586860'];
    // 折りたたまれた翅のような耳。左右で枚数も大きさも違う
    for (let k = 4; k >= 0; k--) o += ear(430 - k * 33, 176 + k * 17, 1.25 + k * 0.1, -(34 + k * 21), C[k], '#26322e', -1);
    for (let k = 3; k >= 0; k--) o += ear(556 + k * 40, 188 + k * 24, 1.0 + k * 0.17, 52 + k * 25, C[k], '#26322e', 1);
    // 首のあるべき場所にも、耳がある
    return o + '<path d="M420 320C404 250 440 176 486 152C540 160 582 232 570 320Z" fill="#aab4a7"/><path d="M446 250q46 20 98-2M440 274q56 22 114-2M438 300q60 20 124-2" stroke="#6b7a70" stroke-width="3" fill="none"/><path d="M438 236C372 236 352 276 330 320M556 240C626 226 650 270 700 320" stroke="#97a598" stroke-width="10" fill="none"/>' + ear(486, 112, 1.45, -16, '#d5dacf', '#26322e') + '<ellipse cx="490" cy="112" rx="8" ry="11" fill="#000"/>';
  };

  const S = {
    title: () => night() + glow(700, 80, 150, '#c9d0c4', 0.25) + valley() + cedars(292, '#0c1514', 3, 60) + tower(300, 282, 0.92) + ridge(302, 10, '#070b0a', 8),
    desk: () => `<rect width="${W}" height="${H}" fill="#0b100f"/>` + glow(330, 120, 300, '#d9a95b', 0.42) + '<path d="M0 236H960V320H0Z" fill="#1d1712"/><path d="M0 236H960" stroke="#3a2c1e" stroke-width="3"/><path d="M300 236h60l-12-14h-36zM326 222V150" stroke="#0a0c0b" stroke-width="6" fill="#0a0c0b"/><path d="M286 150L304 96H356L374 150Z" fill="#d9a95b" opacity=".85"/><g transform="translate(590 214)"><rect x="-70" y="-6" width="140" height="34" fill="#2c2118"/><rect x="-46" y="-30" width="72" height="22" rx="4" fill="#8a7450"/><path d="M-40-30v22M-30-30v22M-20-30v22M-10-30v22M0-30v22M10-30v22" stroke="#5c4c33" stroke-width="2"/><path d="M26-20L60-40C70-90 120-120 150-120C134-84 136-40 150-14C116-24 84-28 60-34Z" fill="#3f6a5e"/><path d="M150-120C134-84 136-40 150-14C160-50 160-90 150-120Z" fill="#1c332e"/></g><path d="M400 250l92-8 10 34-96 8z" fill="#c9d0c4" opacity=".85"/><path d="M414 256l66-6M416 264l70-6M420 272l48-4" stroke="#39443f" stroke-width="2"/>',
    road: () => sky('#141c22', '#42514c', '#8a7a5a') + valley() + ridge(236, 22, '#101a18', 41) + house(560, 262, 90, 60, 1) + house(690, 268, 76, 50, 0) + house(430, 270, 70, 46, 0) + tower(810, 214, 0.3) + '<path d="M300 320C380 290 470 292 520 262L534 262C520 296 470 300 430 320Z" fill="#36433c"/>' + cedars(316, '#0a1110', 9, 26, 1.2),
    inn: () => night() + valley() + glow(480, 230, 260, '#d9a95b', 0.35) + house(330, 286, 300, 190, 3) + '<rect x="452" y="222" width="56" height="64" fill="#1a2422"/><path d="M438 204H522V228H438Z" fill="#2b4a43"/><path d="M466 204V228M494 204V228" stroke="#0b1110" stroke-width="2"/>' + ridge(290, 6, '#080d0c', 14),
    room: () => room('#18211e', '#2c3226') + shoji(300, 44, 170, 182) + shoji(480, 44, 170, 182) + glow(720, 214, 190, '#d9a95b', 0.4) + '<rect x="700" y="176" width="38" height="54" fill="#d9a95b" opacity=".75"/><path d="M700 176h38v54h-38zM719 176v54" stroke="#120f0a" stroke-width="3" fill="none"/><path d="M210 236h150v12H210zM222 248v24M348 248v24" stroke="#0b0f0d" stroke-width="8" fill="#0b0f0d"/><path d="M240 232l44-6 6 9-46 3z" fill="#c9d0c4"/>',
    temple: () => night() + valley() + cedars(280, '#0d1716', 21, 40, 1.3) + '<path d="M200 178Q320 158 390 92H570Q640 158 760 178L730 192H230Z" fill="#080d0c"/><rect x="272" y="190" width="416" height="92" fill="#0d1413"/>' + [300, 380, 540, 620].map((x) => `<rect x="${x}" y="206" width="44" height="70" fill="#d9a95b" opacity=".22"/>`).join('') + '<rect x="452" y="200" width="56" height="82" fill="#050807"/><path d="M400 320L436 282H524L560 320Z" fill="#26332f"/><path d="M428 292H532M418 304H542" stroke="#0d1413" stroke-width="3"/>' + mist(230, 90),
    school: () => sky('#3a4a4a', '#6d7f74', '#8d9482') + ridge(170, 30, '#33463f', 13) + mist(130, 80) + house(250, 280, 460, 170, 0, '#1a2321') + [280, 350, 420, 560, 630].map((x) => `<rect x="${x}" y="206" width="48" height="44" fill="#93a598" opacity=".5"/><path d="M${x + 24} 206v44M${x} 228h48" stroke="#1a2321" stroke-width="3"/>`).join('') + '<rect x="494" y="200" width="44" height="82" fill="#0c1211"/>' + bell(516, 118, 0.2) + '<rect y="280" width="960" height="40" fill="#2c3630"/>',
    police: () => sky('#26302f', '#4a5a54', '#6a6d5c') + ridge(180, 30, '#22312d', 17) + house(340, 284, 280, 170, 1, '#111918') + '<rect x="452" y="206" width="60" height="78" fill="#050807"/>' + glow(482, 184, 70, '#d0553f', 0.55) + '<circle cx="482" cy="184" r="10" fill="#d0553f"/><rect x="632" y="196" width="18" height="90" fill="#c9d0c4" opacity=".7"/><rect y="282" width="960" height="40" fill="#1d2724"/>',
    well: () => sky('#0f1819', '#2b403c', '#3d5148') + cedars(236, '#101b19', 51, 50, 1.4) + mist(150, 120) + '<rect y="250" width="960" height="70" fill="#121b18"/><ellipse cx="480" cy="226" rx="108" ry="26" fill="#4d5b53"/><path d="M372 226V286C400 312 560 312 588 286V226Z" fill="#35423c"/><ellipse cx="480" cy="226" rx="86" ry="19" fill="#020303"/><path d="M384 250h42M440 262h50M510 262h48M392 276h50M462 288h48M536 280h36" stroke="#1a2420" stroke-width="3"/><path d="M430 206L566 184L590 200L456 224Z" fill="#241d15"/>',
    grave: () => sky('#1a2526', '#41534c', '#59655a') + cedars(210, '#15211e', 61, 44, 2) + mist(120, 140) + ridge(256, 12, '#18221e', 63) + [[120, 270, 1], [220, 262, 0.8], [330, 276, 1.1], [640, 272, 1], [750, 262, 0.85], [850, 280, 1.15]].map(([x, y, s]) => `<path d="M${x - 24 * s} ${y + 14}V${y - 40 * s}Q${x} ${y - 66 * s} ${x + 24 * s} ${y - 40 * s}V${y + 14}Z" fill="#33423b"/>`).join('') + '<path d="M452 290V190Q486 168 520 190V290Z" fill="#a9b4a8"/><path d="M478 200h16M486 200v14M476 222h20M480 222v12M492 222v12M478 244h16M478 252h16M486 260v14" stroke="#35423c" stroke-width="3"/>' + person(552, 292, 0.72),
    manor: () => night() + ridge(170, 30, '#1b2b29', 71) + '<path d="M150 160L262 84L640 70L800 168L760 176L196 178Z" fill="#090e0d"/><rect x="210" y="172" width="520" height="120" fill="#101716"/><path d="M420 82L470 112L520 78" fill="#1d3334"/><rect x="260" y="200" width="90" height="70" fill="#050707"/><rect x="400" y="196" width="110" height="96" fill="#040606"/><path d="M400 196L470 292" stroke="#1a2321" stroke-width="9"/><rect x="580" y="200" width="100" height="70" fill="#050707"/><rect x="620" y="110" width="30" height="24" fill="#79b8a4" opacity=".45"/>' + cedars(318, '#080d0c', 73, 14, 1.5) + mist(220, 90),
    cave: () => { let o = `<rect width="${W}" height="${H}" fill="#0b1010"/>`; for (let i = 9; i >= 0; i--) { const k = i / 9; o += `<g transform="translate(${480 + (1 - k) * 26} ${168 - (1 - k) * 12}) rotate(${(1 - k) * 34}) scale(${0.35 + k * 5.4} ${0.3 + k * 2.9})"><path d="${EAR[0]}C-30 0-30-40-6-48Z" fill="rgb(${20 + (i % 2) * 14 + k * 20},${30 + (i % 2) * 16 + k * 24},${28 + (i % 2) * 14 + k * 22})"/></g>`; } return o + '<ellipse cx="504" cy="156" rx="22" ry="20" fill="#000"/>' + person(300, 312, 0.9) + glow(322, 270, 120, '#d9a95b', 0.4); },
    bell: () => sky('#04070a', '#10201f', '#1b302b') + ridge(220, 26, '#0a1211', 81) + glow(480, 230, 330, '#d9a95b', 0.22) + tower(480, 272, 1.12) + [90, 160, 230, 300, 670, 740, 810, 880].map((x, i) => person(x, 316, 0.8) + (i % 2 ? `<path d="M${x + 22} 306V240" stroke="#080c0b" stroke-width="5"/>` + glow(x + 22, 232, 46, '#e08a3c', 0.7) + `<circle cx="${x + 22}" cy="234" r="5" fill="#f0c070"/>` : '')).join(''),
    entity, beast,
    dawn: () => S.dawn1() + person(560, 284, 0.68, '#111a17'),
    dawn1: () => sky('#4a6470', '#c99a6b', '#e6c48a') + glow(640, 178, 260, '#f3dca6', 0.7) + ridge(170, 40, '#5b6a62', 11) + mist(130, 110, '#f3e3bf', 0.5) + ridge(210, 34, '#37483f', 29) + tower(300, 220, 0.3) + ridge(270, 16, '#1c2824', 91) + person(520, 282, 0.7, '#111a17'),
  };
  SK.scene = (id) => `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(S[id] || S.road)()}</svg>`;
  SK.SCENES = Object.keys(S);

  // 肖像。この村の人物には、誰にも口が描かれていない。
  const P = {
    shino: ['#3b5a52', '<path d="M17 38C14 12 58 12 55 38C58 30 56 14 46 12C48 4 26 2 27 12C15 14 14 30 17 38Z"/>', '<path d="M27 8h19" stroke="#d0553f" stroke-width="3"/>'],
    kurobe: ['#2a3238', '<path d="M16 26L20 13H52L56 26ZM12 26H60V31H12Z"/>', '<circle cx="36" cy="20" r="3.4" fill="#d9a95b"/><path d="M27 44q9-6 18 0" stroke="#17211f" stroke-width="4" fill="none"/>'],
    chizuru: ['#5b4a55', '<path d="M17 46C10 10 62 10 55 46C54 30 48 24 36 24C24 24 18 30 17 46Z"/>', '<path d="M22 35h11v8H22zM39 35h11v8H39zM33 38h6" stroke="#17211f" stroke-width="1.6" fill="none"/>'],
    gencho: ['#6a5a34', '', '<path d="M22 32l10 2M50 32l-10 2" stroke="#6d756d" stroke-width="2.4"/><path d="M20 84L48 58" stroke="#c9a24d" stroke-width="7"/>'],
    suzu: ['#8a3c34', '<path d="M15 48V26C15 6 57 6 57 26V48H50V30H22V48Z"/>', '<rect x="24" y="66" width="24" height="17" fill="#2a3331" stroke="#8a7450" stroke-width="2"/>'],
    kaoru: ['#46544e', '<path d="M17 36C12 12 30 6 42 10C58 10 58 26 55 36C52 26 44 24 38 22C30 28 20 26 17 36Z"/>', '<circle cx="28" cy="39" r="6" stroke="#17211f" stroke-width="1.6" fill="none"/><circle cx="44" cy="39" r="6" stroke="#17211f" stroke-width="1.6" fill="none"/><path d="M34 39h4" stroke="#17211f" stroke-width="1.6"/>'],
  };
  SK.portrait = (id) => { const [c, hair, x] = P[id]; return `<svg viewBox="0 0 72 84" aria-hidden="true"><rect width="72" height="84" fill="#93a598"/><path d="M4 84C6 64 24 60 36 60S66 64 68 84Z" fill="${c}"/><path d="M30 50h12v12l-6 6-6-6z" fill="#c4c5b2"/><path d="M19 34C19 14 53 14 53 34C53 50 44 58 36 58S19 50 19 34Z" fill="#d6d6c4"/><g fill="#1b2422">${hair}</g><path d="M25 40h6M41 40h6" stroke="#17211f" stroke-width="2.4" stroke-linecap="round"/>${x}</svg>`; };
})();
