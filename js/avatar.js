// 探索者の肖像。部品の組み合わせを SVG で描く。村人には口がないが、あなたにはある。
(function () {
  const SK = (globalThis.SK = globalThis.SK || {});
  const INK = '#1b1f1e';
  // 髪型: [後ろ髪, 前髪]
  const HAIR = [
    ['七三分《しちさんわ》け', '', '<path d="M64 98C58 52 82 36 106 38C134 40 144 62 136 98C134 84 131 76 126 70C108 74 92 70 82 60C78 74 68 80 64 98Z"/>'],
    ['くせ毛《げ》', '<path d="M60 104C48 92 54 74 62 68C60 48 82 38 92 42C104 32 130 38 134 54C148 62 148 88 140 104Z"/>', '<path d="M66 92C62 76 70 62 78 60C84 48 116 46 122 58C132 62 138 76 134 92C130 82 126 80 122 74C116 82 108 74 104 72C98 82 90 74 86 72C82 82 72 80 66 92Z"/>'],
    ['短髪《たんぱつ》', '', '<path d="M65 92C62 54 80 42 100 42C122 42 138 56 135 92C132 80 130 74 126 68C112 62 88 62 74 68C70 74 68 80 65 92Z"/>'],
    ['おかっぱ', '<path d="M56 138C52 104 50 42 100 40C150 42 148 104 144 138C134 142 126 138 124 132H76C74 138 66 142 56 138Z"/>', '<path d="M64 92C64 62 78 52 100 52C122 52 136 62 136 92L130 88H70Z"/>'],
    ['長《なが》い髪《かみ》', '<path d="M56 196C46 150 44 42 100 40C156 42 154 150 144 196C132 200 122 196 120 186H80C78 196 68 200 56 196Z"/>', '<path d="M64 108C62 64 82 50 102 52C126 52 138 70 136 108C132 88 122 78 108 62C100 78 78 82 64 108Z"/>'],
    ['まとめ髪《がみ》', '<circle cx="100" cy="34" r="17"/><path d="M62 100C56 60 74 42 100 42C126 42 144 60 138 100Z"/>', '<path d="M65 100C62 66 78 52 100 52C122 52 138 66 135 100C130 80 122 72 100 62C78 72 70 80 65 100Z"/>'],
    ['三《み》つ編《あ》み', '<path d="M60 112C52 60 74 40 100 40C126 40 148 60 140 112Z"/><g><ellipse cx="58" cy="120" rx="10" ry="12"/><ellipse cx="54" cy="138" rx="10" ry="12"/><ellipse cx="52" cy="156" rx="9" ry="12"/><ellipse cx="52" cy="174" rx="7" ry="11"/><ellipse cx="142" cy="120" rx="10" ry="12"/><ellipse cx="146" cy="138" rx="10" ry="12"/><ellipse cx="148" cy="156" rx="9" ry="12"/><ellipse cx="148" cy="174" rx="7" ry="11"/></g>', '<path d="M65 98C62 66 78 50 100 50C122 50 138 66 135 98C130 82 116 74 102 60C88 74 70 82 65 98Z"/>'],
    ['耳《みみ》かくし', '<path d="M58 124C46 100 52 44 100 40C148 44 154 100 142 124C134 134 124 130 124 120H76C76 130 66 134 58 124Z"/>', '<path d="M60 118C54 72 74 48 104 50C130 50 144 74 140 118C130 116 132 96 130 86C116 88 100 78 94 64C86 80 72 84 70 90C70 100 70 114 60 118Z"/>'],
    ['後《うし》ろへなでつけ', '<path d="M63 104C56 62 76 40 100 40C124 40 144 62 137 104Z"/>', '<path d="M66 88C64 62 78 48 100 48C122 48 136 62 134 88C128 72 118 62 100 60C82 62 72 72 66 88Z"/>'],
    ['坊主《ぼうず》', '', '<path d="M67 84C68 58 82 48 100 48C118 48 132 58 133 84C126 70 114 66 100 66C86 66 74 70 67 84Z" opacity=".34"/>'],
  ];
  const c2 = (d, m) => `<path d="${d}" fill="${m}"/>`;
  const BODY = 'M14 236C14 194 44 178 78 170L100 182L122 170C156 178 186 194 186 236Z';
  // 服: c は服の色。d は暗い色
  const CLOTH = [
    ['背広《せびろ》', (c, d) => c2(BODY, c) + '<path d="M80 170L100 206L120 170L112 164H88Z" fill="#e6e2d3"/><path d="M95 178H105L108 214L100 226L92 214Z" fill="#7a2f28"/>' + c2('M80 169L62 186L78 196L70 202L98 236L100 206Z', d) + c2('M120 169L138 186L122 196L130 202L102 236L100 206Z', d)],
    ['着物《きもの》', (c, d) => c2(BODY, c) + '<path d="M84 168L102 200L118 168Z" fill="#e6e2d3"/>' + c2('M76 170L88 164L122 236H100Z', d) + c2('M124 170L112 164L70 236H92Z', c) + `<path d="M124 170L112 164L70 236" fill="none" stroke="${d}" stroke-width="5"/>`],
    ['白衣《はくい》', (c, d) => c2(BODY, '#dfe2d8') + c2('M82 169L100 212L118 169L110 164H90Z', c) + '<path d="M80 169L60 190L80 200L98 236M120 169L140 190L120 200L102 236" fill="#cdd2c6" stroke="#a9b0a4" stroke-width="2"/><path d="M134 214h22v6h-22z" fill="#a9b0a4"/>'],
    ['外套《がいとう》', (c, d) => c2('M10 236C10 190 44 172 76 164L100 186L124 164C156 172 190 190 190 236Z', c) + c2('M76 160L52 178L86 206L100 190Z', d) + c2('M124 160L148 178L114 206L100 190Z', d) + '<circle cx="90" cy="218" r="4" fill="#c9a24d"/><circle cx="112" cy="218" r="4" fill="#c9a24d"/>'],
    ['洋装《ようそう》', (c, d) => c2(BODY, c) + '<path d="M70 172C78 204 122 204 130 172L120 166C114 184 86 184 80 166Z" fill="#ece7d8"/><path d="M100 194l-14-7v15zM100 194l14-7v15z" fill="' + d + '"/><circle cx="100" cy="194" r="4" fill="' + d + '"/>'],
    ['立襟《たてえり》の上着《うわぎ》', (c, d) => c2(BODY, c) + c2('M78 158H122V178H78Z', d) + `<path d="M100 178V236" stroke="${d}" stroke-width="3"/>` + [192, 208, 224].map((y) => `<circle cx="100" cy="${y}" r="4" fill="#c9a24d"/>`).join('')],
    ['書生服《しょせいふく》', (c, d) => c2(BODY, c) + '<path d="M80 162H120V180L100 192L80 180Z" fill="#e6e2d3"/>' + c2('M76 168L86 164L114 236H92Z', d) + c2('M124 168L114 164L86 236H108Z', c) + `<path d="M124 168L114 164L86 236" fill="none" stroke="${d}" stroke-width="5"/>`],
  ];
  const HAT = [
    ['なし', ''],
    ['中折《なかお》れ帽《ぼう》', '<path d="M40 70C60 58 140 58 160 70C150 82 50 82 40 70Z" fill="#2e2a26"/><path d="M64 66C62 34 78 20 92 26C100 30 110 22 120 26C134 32 138 48 136 66Z" fill="#3b352f"/><path d="M64 66C80 58 120 58 136 66L136 56C118 50 82 50 64 56Z" fill="#7a2f28"/>'],
    ['鳥打帽《とりうちぼう》', '<path d="M58 68C52 40 84 26 108 30C140 34 148 52 140 68C118 60 82 60 58 68Z" fill="#6b5a44"/><path d="M56 70C80 58 116 60 132 70C112 80 76 82 50 78Z" fill="#4f4232"/>'],
    ['学帽《がくぼう》', '<path d="M50 48C70 26 130 26 150 48L136 58H64Z" fill="#20272b"/><path d="M64 56H136V70H64Z" fill="#161b1e"/><path d="M66 70C84 78 116 78 134 70L128 82C112 88 88 88 72 82Z" fill="#0f1315"/><circle cx="100" cy="62" r="6" fill="#c9a24d"/>'],
    ['釣鐘帽《つりがねぼう》', '<path d="M56 84C50 40 74 26 100 26C126 26 150 40 144 84C120 70 80 70 56 84Z" fill="#7d5060"/><path d="M57 78C80 62 120 62 143 78L143 68C120 54 80 54 57 68Z" fill="#4e2f3b"/><circle cx="134" cy="66" r="9" fill="#d9b8a8"/>'],
    ['リボン', '<path d="M128 52L156 34V66ZM128 52L104 36V66Z" fill="#a33b32"/><circle cx="128" cy="51" r="6" fill="#7d2a23"/>'],
  ];
  const EXTRA = [
    ['なし', ''],
    ['丸眼鏡《まるめがね》', `<g fill="#dfe9e4" fill-opacity=".16" stroke="${INK}" stroke-width="2.4"><circle cx="85" cy="102" r="12.5"/><circle cx="115" cy="102" r="12.5"/><path d="M97.500 101q2.500-2 5 0M72.500 100L66 97M127.500 100L134 97" fill="none"/></g>`],
    ['片眼鏡《かためがね》', '<g fill="#dfe9e4" fill-opacity=".18" stroke="#c9a24d" stroke-width="2.400"><circle cx="115" cy="102" r="12.500"/><path d="M127 106C132 126 130 150 124 172" fill="none" stroke-width="1.400"/></g>'],
    ['眼帯《がんたい》', `<path d="M66 82L134 96" stroke="${INK}" stroke-width="3"/><path d="M103 92H128C130 106 122 114 115 114C108 114 102 106 103 92Z" fill="${INK}"/>`],
    ['頬《ほお》の傷《きず》', '<path d="M74 110L84 128M73 121L82 116M77 127L85 122" stroke="#9a4c3c" stroke-width="2.200" stroke-linecap="round"/>'],
    ['そばかす', '<g fill="#9b6245" opacity=".7"><circle cx="80" cy="115" r="1.400"/><circle cx="85" cy="117" r="1.400"/><circle cx="76" cy="118" r="1.400"/><circle cx="120" cy="115" r="1.400"/><circle cx="115" cy="117" r="1.400"/><circle cx="124" cy="118" r="1.400"/></g>'],
    ['口《くち》ひげ', '<path d="M100 120C94 116 84 119 80 126C88 127 96 127 100 123C104 127 112 127 120 126C116 119 106 116 100 120Z" fill="HAIR"/>'],
  ];
  const EYES = [
    ['すずしい', (x, f) => `<path d="M${x - 9} 103Q${x} ${95} ${x + 9} 102" stroke="${INK}" stroke-width="2.600" fill="none" stroke-linecap="round"/><ellipse cx="${x}" cy="103" rx="4" ry="4.600" fill="IRIS"/><circle cx="${x}" cy="103" r="2" fill="#0d1010"/><circle cx="${x + 1.500}" cy="101" r="1.200" fill="#fff"/>`],
    ['大《おお》きい', (x) => `<ellipse cx="${x}" cy="103" rx="8.500" ry="7.500" fill="#f4f1e6"/><path d="M${x - 10} 101Q${x} 91 ${x + 10} 101" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="103" r="5.600" fill="IRIS"/><circle cx="${x}" cy="103" r="3" fill="#0d1010"/><circle cx="${x + 2}" cy="100.500" r="1.800" fill="#fff"/>`],
    ['するどい', (x, f) => `<path d="M${x - 9} ${f > 0 ? 101 : 98}L${x + 9} ${f > 0 ? 98 : 101}Q${x} 109 ${x - 9} ${f > 0 ? 101 : 98}Z" fill="#f4f1e6"/><path d="M${x - 10} ${f > 0 ? 101 : 97}L${x + 10} ${f > 0 ? 97 : 101}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="102" r="3.600" fill="IRIS"/><circle cx="${x}" cy="102" r="1.800" fill="#0d1010"/>`],
    ['たれ目《め》', (x, f) => `<path d="M${x - 9} ${f > 0 ? 99 : 104}Q${x} 94 ${x + 9} ${f > 0 ? 104 : 99}" stroke="${INK}" stroke-width="2.800" fill="none" stroke-linecap="round"/><ellipse cx="${x}" cy="103" rx="4.600" ry="5" fill="IRIS"/><circle cx="${x}" cy="103" r="2.200" fill="#0d1010"/><circle cx="${x + 1.600}" cy="101" r="1.300" fill="#fff"/>`],
    ['糸目《いとめ》', (x) => `<path d="M${x - 9} 102Q${x} 106 ${x + 9} 102" stroke="${INK}" stroke-width="2.800" fill="none" stroke-linecap="round"/>`],
  ];
  const FACE = [['卵形《たまごがた》', 'M66 90C66 58 134 58 134 90C134 122 116 144 100 144S66 122 66 90Z'], ['丸顔《まるがお》', 'M65 92C64 58 136 58 135 92C136 124 118 141 100 141S64 124 65 92Z'], ['面長《おもなが》', 'M68 88C68 58 132 58 132 88C132 124 116 150 100 150S68 124 68 88Z'], ['角《かく》ばった顔《かお》', 'M65 88C66 58 134 58 135 88L131 122C124 138 112 145 100 145S76 138 69 122Z']];
  const SKIN = ['#f1dcc6', '#e6c6a6', '#d6aa82', '#b98660', '#8d5f43'], HC = ['#1d1b1c', '#3d2a20', '#6a4327', '#8c8b86', '#d8d5cb', '#6e2c22'], IC = ['#4a3324', '#2f4a4a', '#5c6b3c', '#3d4b6b', '#7a5426'], CC = ['#2f3a45', '#4a3b34', '#35544b', '#6d3b3a', '#7b6a45', '#51476a', '#8b8f88'];
  SK.LOOK = {
    face: ['顔《かお》の形《かたち》', FACE.map((x) => x[0])], skin: ['肌《はだ》の色《いろ》', SKIN, 1], hair: ['髪型《かみがた》', HAIR.map((x) => x[0])], hc: ['髪《かみ》の色《いろ》', HC, 1],
    eye: ['目《め》', EYES.map((x) => x[0])], ic: ['瞳《ひとみ》の色《いろ》', IC, 1], brow: ['眉《まゆ》', ['自然《しぜん》', '太《ふと》い', '困《こま》り眉《まゆ》', 'きりり']], mouth: ['口元《くちもと》', ['静《しず》か', 'ほほえみ', 'への字《じ》', '不敵《ふてき》']],
    cloth: ['服《ふく》', CLOTH.map((x) => x[0])], cc: ['服《ふく》の色《いろ》', CC, 1], hat: ['帽子《ぼうし》・飾《かざ》り', HAT.map((x) => x[0])], extra: ['小物《こもの》・特徴《とくちょう》', EXTRA.map((x) => x[0])],
  };
  SK.randomLook = () => { const o = {}; for (const [k, v] of Object.entries(SK.LOOK)) o[k] = Math.floor(Math.random() * v[1].length); o.skin = Math.floor(Math.random() * 3); if (Math.random() < 0.55) o.hat = 0; if (Math.random() < 0.45) o.extra = 0; return o; };
  // 職業に似合う服から始める
  SK.jobLook = (job) => Object.assign(SK.randomLook(), { cloth: { reporter: 0, doctor: 2, scholar: 6, detective: 3, musician: 4, soldier: 5 }[job] || 0 });
  const dark = (h, k = 0.68) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  let uid = 0;
  // mood: 判定の結果で表情が変わる。san: 正気度の割合。低いほど顔色と目の下に出る
  SK.avatar = (look, { mood = '', san = 1 } = {}) => {
    const L = Object.assign({ face: 0, skin: 0, hair: 0, hc: 0, eye: 0, ic: 0, brow: 0, mouth: 0, cloth: 0, cc: 0, hat: 0, extra: 0 }, look), at = (a, i) => a[i] || a[0];
    const skin = at(SKIN, L.skin), sh = dark(skin, 0.84), hc = at(HC, L.hc), cc = at(CC, L.cc), [, hb, hf] = at(HAIR, L.hair), id = 'av' + ++uid, worn = L.hat > 0 && L.hat < 5;
    const bad = mood === 'ng' || mood === 'fumble', good = mood === 'crit' || mood === 'ok', by = { ng: -1, fumble: -4, crit: -3 }[mood] || 0;
    const brow = (x, f) => { const inn = x - f * 9, out = x + f * 10, t = bad ? 2 : L.brow; const [a, b] = t === 2 ? [83, 90] : t === 3 ? [91, 84] : [87, 87]; return `<path d="M${inn} ${a + by}Q${x} ${Math.min(a, b) - 4 + by} ${out} ${b + by}" stroke="${hc === '#d8d5cb' ? '#a5a297' : hc}" stroke-width="${L.brow === 1 ? 5.4 : 3.2}" fill="none" stroke-linecap="round"/>`; };
    const eye = mood === 'fumble' ? (x) => `<ellipse cx="${x}" cy="103" rx="9" ry="9" fill="#f4f1e6" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="103" r="2.6" fill="#0d1010"/>` : mood === 'crit' ? (x) => `<path d="M${x - 9} 104Q${x} 93 ${x + 9} 104" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>` : (x, f) => at(EYES, L.eye)[1](x, f);
    const mouth = mood === 'fumble' ? `<ellipse cx="100" cy="130" rx="6" ry="7.500" fill="#4a1f1b"/>` : mood === 'crit' ? '<path d="M88 125Q100 141 112 125Z" fill="#6b2a24"/>' : `<path d="${good ? 'M89 127Q100 135 111 127' : bad ? 'M91 131Q100 125 109 131' : ['M92 129H108', 'M90 127Q100 134 110 127', 'M91 131Q100 126 109 131', 'M91 130Q102 131 111 125'][L.mouth] || 'M92 129H108'}" stroke="#8a4336" stroke-width="2.600" fill="none" stroke-linecap="round"/>`;
    const tired = san < 0.75 ? `<path d="M77 113Q85 118 93 113M107 113Q115 118 123 113" stroke="#5b4a5c" stroke-width="${2 + (0.75 - san) * 5}" fill="none" opacity="${Math.min(0.75, 0.3 + (0.75 - san))}" stroke-linecap="round"/>` : '';
    const ex = at(EXTRA, L.extra)[1].replace('HAIR', hc), face = at(FACE, L.face)[1];
    return `<svg class="avatar" viewBox="0 0 200 236" aria-hidden="true"><defs><clipPath id="${id}"><path d="${face}"/></clipPath><clipPath id="${id}h"><rect x="0" y="66" width="200" height="180"/></clipPath></defs><rect width="200" height="236" fill="#8c9a8f"/><path d="M0 236V96Q100 20 200 96V236Z" fill="#7b8a7f"/>
      <g fill="${dark(hc, 0.8)}" ${worn ? `clip-path="url(#${id}h)"` : ''}>${hb}</g><path d="M86 130H114V170L100 184L86 170Z" fill="${sh}"/>${at(CLOTH, L.cloth)[1](cc, dark(cc))}
      <ellipse cx="66" cy="104" rx="6" ry="10" fill="${sh}"/><ellipse cx="134" cy="104" rx="6" ry="10" fill="${sh}"/><path d="${face}" fill="${skin}"/><path d="M118 50H150V150H104C124 136 130 100 118 50Z" fill="${sh}" opacity=".45" clip-path="url(#${id})"/>
      ${tired}<g>${eye(85, -1)}${eye(115, 1)}</g>`.replace(/IRIS/g, at(IC, L.ic)) + `${brow(85, -1)}${brow(115, 1)}<path d="M100 106L97 117H102" stroke="${dark(skin, 0.68)}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${mouth}${L.extra === 6 ? ex : ''}<g fill="${hc}" ${worn ? `clip-path="url(#${id}h)"` : ''}>${hf}</g>${L.extra === 6 ? '' : ex}${at(HAT, L.hat)[1]}${san < 0.6 || mood === 'fumble' ? `<rect class="chill" width="200" height="236" fill="#35505a" opacity="${mood === 'fumble' ? 0.24 : (0.6 - san) * 0.4}"/>` : ''}</svg>`;
  };
})();
