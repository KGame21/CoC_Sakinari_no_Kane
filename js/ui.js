// 画面。Game から呼ばれる io（文章・選択・ダイス・挿絵）の実装
(function () {
  const SK = (globalThis.SK = globalThis.SK || {});
  const $ = (s, r = document) => r.querySelector(s);
  const R = SK.ruby;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('sakinari.' + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('sakinari.' + k, JSON.stringify(v)); } catch { /* 保存できない環境でも遊べるようにする */ } },
    del(k) { try { localStorage.removeItem('sakinari.' + k); } catch { /* 同上 */ } },
  };
  const opt = Object.assign({ vol: 0.5, size: 18, flow: false, auto: false, glitch: true }, store.get('opt', {}));
  const applyOpt = () => { document.documentElement.style.setProperty('--fs', opt.size + 'px'); SK.audio.volume(opt.vol); store.set('opt', opt); };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  Object.assign(SK, { $, el, store, opt, applyOpt, sleep });

  // ---- ダイス表示（探索者作成でも使う） ----
  const face = (sides, v) => `<span class="die d${sides}"><b>${v}</b></span>`;
  SK.tumble = async (box, dice, ms = 900) => { // dice: [{sides, show, rand}]
    SK.audio.dice(4 + dice.length);
    const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    if (!quiet) while (performance.now() - t0 < ms) { box.innerHTML = dice.map((x) => face(x.sides, x.rand())).join(''); box.classList.add('roll'); await sleep(85); }
    box.classList.remove('roll'); box.innerHTML = dice.map((x) => face(x.sides, x.show)).join('');
  };
  const r10 = (n) => Math.floor(Math.random() * n);

  // ---- 探索者シート ----
  const bar = (label, v, max, cls) => `<div class="bar ${cls}"><span>${R(label)}</span><i><em style="width:${Math.max(0, Math.min(100, (v / max) * 100))}%"></em></i><b>${Math.max(0, v)}<small>/${max}</small></b></div>`;
  SK.sheetHTML = (pc, s) => `
    <h2>${R(SK.nameRuby(pc))}</h2><p class="job">${R(SK.JOBS[pc.job].n)}</p>
    ${bar('耐久力《たいきゅうりょく》', pc.hp, pc.maxhp, 'hp')}${bar('正気度《しょうきど》', pc.san, pc.san0, 'san')}${s ? bar('共鳴《きょうめい》', Math.min(10, s.res), 10, 'res') : ''}${bar('幸運《こううん》', pc.luck, 99, 'luck')}
    ${s && s.cond.length ? `<ul class="cond">${s.cond.map((c) => `<li><b>${R(c.n)}</b> ${R(c.d)}</li>`).join('')}</ul>` : ''}
    <dl class="stats">${Object.entries(SK.STATS).filter(([k]) => k !== 'luck').map(([k, v]) => `<div><dt>${R(v[0])}</dt><dd>${pc.stats[k]}</dd></div>`).join('')}</dl>
    <h3>${R('技能《ぎのう》')}</h3><dl class="skills">${Object.entries(SK.SKILLS).map(([k, v]) => `<div class="${SK.JOBS[pc.job].sk.includes(k) ? 'own' : ''}"><dt>${R(v[0])}</dt><dd>${pc.skills[k]}</dd></div>`).join('')}</dl>`;

  // ---- 卓 ----
  SK.table = (root) => {
    root.className = 'table';
    root.innerHTML = `
      <section class="stage"><div id="art"></div><div id="time"></div><div id="mini"></div>
        <div class="tools"><button id="bsheet" class="ghost">${R('探索者《たんさくしゃ》シート')}</button><button id="bopt" class="ghost">${R('設定《せってい》')}</button></div></section>
      <section id="log" tabindex="0" aria-live="polite" aria-label="ものがたり"></section>
      <section id="act"></section>
      <aside id="side"><nav role="tablist"><button data-t="pc" class="on">${R('探索者《たんさくしゃ》')}</button><button data-t="note">${R('手帳《てちょう》')}<sup id="nn"></sup></button><button data-t="item">${R('持《も》ち物《もの》')}</button><button id="bclose" class="ghost">${R('閉《と》じる')}</button></nav><div id="pane"></div></aside>`;
    const log = $('#log', root), act = $('#act', root), side = $('#side', root);
    let game = null, tab = 'pc', gate = false, nextArt = null, curArt = null, wake = null, readClues = 0;

    const drawSide = () => {
      if (!game) return;
      const s = game.s, pc = s.pc;
      side.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
      if (tab === 'note') readClues = s.clues.length;
      $('#nn', side).textContent = s.clues.length > readClues ? '●' : '';
      $('#pane', side).innerHTML = tab === 'pc' ? SK.sheetHTML(pc, s)
        : tab === 'note' ? (s.clues.length ? s.clues.slice().reverse().map((c) => { const [h, b] = SK.CLUES[c](s); return `<article><h3>${R(h)}</h3><p>${R(b)}</p></article>`; }).join('') : `<p>${R('まだ、何《なに》も書《か》かれていない。')}</p>`)
          : `<article><h3>${R('心《こころ》のよりどころ')}</h3><p>${R(pc.anchor)}${s.anchorUsed ? R('（もう思《おも》い返《かえ》した）') : ''}</p></article>` + pc.items.map((i) => `<article><h3>${R(SK.ITEMS[i][0])}</h3><p>${i === 'gun' ? R(`残《のこ》り${pc.ammo}発《ぱつ》。大《おお》きな音《おと》がする。`) : R(SK.ITEMS[i][1])}</p></article>`).join('');
      $('#mini', root).innerHTML = R(`耐久《たいきゅう》 ${Math.max(0, pc.hp)}　正気《しょうき》 ${pc.san}　共鳴《きょうめい》 ${Math.min(10, s.res)}`);
      SK.audio.tension(s.res);
      root.style.setProperty('--dread', Math.min(1, (s.res / 10) * 0.6 + (1 - pc.san / Math.max(1, pc.san0)) * 0.5));
    };
    side.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { tab = b.dataset.t; drawSide(); }));
    $('#bsheet', root).onclick = () => side.classList.toggle('open');
    $('#bclose', root).onclick = () => side.classList.remove('open');
    $('#bopt', root).onclick = () => SK.options(true);

    const flushArt = () => { if (nextArt && nextArt !== curArt) { curArt = nextArt; const a = $('#art', root), n = el('div', 'pic', SK.scene(curArt)); a.append(n); setTimeout(() => { while (a.children.length > 1) a.firstChild.remove(); }, 1300); } };
    // つづける：ボタン・Enter・Space・本文クリックのいずれか
    const cont = () => new Promise((res) => {
      if (opt.flow) return setTimeout(res, 380);
      act.innerHTML = '';
      const b = el('button', 'next', 'つづける'); act.append(b);
      const done = () => { b.remove(); log.removeEventListener('click', clk); wake = null; res(); };
      const clk = () => { if (!String(getSelection())) done(); };
      b.onclick = done; log.addEventListener('click', clk); wake = done; b.focus({ preventScroll: true });
    });
    SK.wake = () => wake && wake();
    const scroll = () => log.scrollTo({ top: log.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

    // 正気を失うほど、ふりがなが別のことを囁く（数秒で元に戻る。設定で切れる）
    const glitch = (p) => {
      if (!opt.glitch || !game) return;
      const s = game.s, x = s.res * 3 + (1 - s.pc.san / Math.max(1, s.pc.san0)) * 45;
      if (s.res < 4 && x < 22) return;
      if (Math.random() * 100 > x) return;
      const rts = [...p.querySelectorAll('rt')]; if (!rts.length) return;
      const t = rts[r10(rts.length)], keep = t.textContent;
      t.textContent = SK.pick(['きこえる', 'おかえり', 'うしろ', 'さきに', 'よんでる', 'まってた', 'それは うそ', 'もうおわった']); t.classList.add('whisper');
      setTimeout(() => { t.textContent = keep; t.classList.remove('whisper'); }, 4500);
    };

    const io = {
      attach(g) { game = g; readClues = g.s.clues.length; drawSide(); },
      async para(kind, text, who) {
        if (['n', 'gm', 'npc', 'time'].includes(kind)) { if (gate) await cont(); gate = true; flushArt(); }
        act.innerHTML = '';
        if (kind === 'time') { $('#time', root).innerHTML = R(text); [...log.children].slice(0, -40).forEach((x) => x.remove()); }
        const p = el('div', 'p ' + kind), body = R(text).replace(/\n/g, '<br>');
        if (kind === 'gm') p.innerHTML = `<span class="tag">GM ${R(game.s.ghost || SK.GMS[game.s.gm].n)}</span><p>${body}</p>`;
        else if (kind === 'npc') p.innerHTML = `<div class="face">${SK.portrait(who)}</div><div><span class="tag">${R(SK.NPCS[who].n)}</span><p>「${body}」</p></div>`;
        else p.innerHTML = `<p>${body}</p>`;
        log.append(p); scroll(); glitch(p);
      },
      choose(opts, { free, fore, anchor }) {
        gate = false; flushArt();
        return new Promise((res) => {
          act.innerHTML = '';
          const done = (v) => { document.removeEventListener('keydown', key); act.innerHTML = ''; SK.audio.start(); res(v); };
          const list = el('div', 'opts' + (opts.length > 6 ? ' many' : ''));
          opts.forEach((o, i) => {
            const b = el('button', 'opt', `<span class="no">${i + 1}</span><span class="tx">${R(o.t)}</span>` + (o.k ? `<span class="sk">${R(SK.label(o.k))} ${game.chance(o.k, o.diff || 1)}<small>%</small></span>` : ''));
            b.onclick = () => done(i); list.append(b);
          });
          act.append(list);
          if (free || fore || anchor) {
            const row = el('form', 'free');
            if (free) {
              row.innerHTML = `<input maxlength="60" placeholder="じゆうに せんげんする（れい：ゆかしたを しらべる）" aria-label="じゆうせんげん" autocomplete="off"><button>${R('宣言《せんげん》')}</button>`;
              row.onsubmit = (e) => { e.preventDefault(); const v = $('input', row).value.trim(); if (v) done({ text: v }); };
            }
            const ex = (h, v, tip) => { const b = el('button', 'ex', R(h)); b.type = 'button'; b.title = tip; b.onclick = () => done(v); row.append(b); };
            if (fore) ex('先触《さきぶ》れを聞《き》く', { fore: true }, 'つぎの ひゃくめんダイスの でめを しる（きょうめい +1）');
            if (anchor) ex('よりどころを思《おも》う', { anchor: true }, 'しょうきどを かいふく（いちどだけ）');
            act.append(row);
          }
          const key = (e) => { if (e.target.tagName === 'INPUT' || $('#dlg').open || e.ctrlKey || e.metaKey || e.altKey) return; const n = +e.key; if (n >= 1 && n <= opts.length) { e.preventDefault(); done(n - 1); } };
          document.addEventListener('keydown', key);
          requestAnimationFrame(scroll);
        });
      },
      async roll(r) {
        gate = false; flushArt(); act.innerHTML = '';
        const hundred = r.kind === 'd100';
        const dice = hundred
          ? [{ sides: 10, show: String(Math.floor((r.v % 100) / 10) * 10).padStart(2, '0'), rand: () => String(r10(10) * 10).padStart(2, '0') }, { sides: 10, show: r.v % 10, rand: () => r10(10) }]
          : r.dice.map((v) => ({ sides: r.sides, show: v, rand: () => 1 + r10(r.sides) }));
        const t = el('div', 'tray'), blank = dice.map((x) => face(x.sides, '?')).join('');
        t.innerHTML = `<div class="what">${R(r.label)}${hundred ? `<span>${R('目標《もくひょう》')} <b>${r.target}</b> ${R('以下《いか》')}</span>` : `<span>${r.expr}</span>`}${r.bonus ? `<span class="${r.bonus > 0 ? 'plus' : 'minus'}">${r.bonus > 0 ? 'ボーナス' : 'ペナルティ'}ダイス ${Math.abs(r.bonus)}</span>` : ''}${r.fated ? `<span class="minus">${R('先触《さきぶ》れの出目《でめ》')}</span>` : ''}</div><div class="dice">${blank}</div>`;
        act.append(t); requestAnimationFrame(scroll);
        if (!opt.auto) await new Promise((res) => { const b = el('button', 'throw', R('ダイスを振《ふ》る')); t.append(b); b.onclick = () => { b.remove(); wake = null; res(); }; wake = b.onclick; b.focus({ preventScroll: true }); });
        await SK.tumble($('.dice', t), dice, opt.auto ? 500 : 900);
        t.append(el('strong', 'sum' + (hundred ? (r.v <= r.target ? ' ok' : ' ng') : ''), hundred ? r.v : r.total));
        await sleep(opt.auto ? 500 : 850);
      },
      art(id) { nextArt = id; },
      secret() { SK.audio.dice(3); },
      bell() { SK.audio.bell(); },
      update: drawSide,
      save(s) { store.set('save', s); },
      finish: () => (gate ? cont() : Promise.resolve()),
    };
    return io;
  };

  // ---- 設定・説明 ----
  const dlg = () => $('#dlg');
  SK.dialog = (html) => { const d = dlg(); d.innerHTML = html + `<form method="dialog"><button class="main">${R('閉《と》じる')}</button></form>`; if (!d.open) d.showModal(); return d; };
  SK.options = (inGame) => {
    const chk = (k, t) => `<label class="ck"><input type="checkbox" data-k="${k}" ${opt[k] ? 'checked' : ''}><span>${R(t)}</span></label>`;
    const d = SK.dialog(`<h2>${R('設定《せってい》')}</h2>
      <label class="rg"><span>${R('音量《おんりょう》')}</span><input type="range" min="0" max="1" step="0.05" data-k="vol" value="${opt.vol}"></label>
      <label class="rg"><span>${R('文字《もじ》の大《おお》きさ')}</span><input type="range" min="15" max="26" step="1" data-k="size" value="${opt.size}"></label>
      ${chk('flow', '文章《ぶんしょう》を自動《じどう》で進《すす》める')}${chk('auto', 'ダイスを自動《じどう》で振《ふ》る')}${chk('glitch', 'ふりがなの怪異《かいい》（正気《しょうき》が揺《ゆ》らぐと、読《よ》みがなが一瞬《いっしゅん》変《か》わる）')}
      ${inGame ? `<p class="note">${R('進行《しんこう》は、場面《ばめん》の変《か》わり目《め》ごとに自動《じどう》で保存《ほぞん》されます。')}</p><button id="quit">${R('表紙《ひょうし》へ戻《もど》る')}</button>` : ''}`);
    d.querySelectorAll('[data-k]').forEach((i) => (i.oninput = () => { opt[i.dataset.k] = i.type === 'checkbox' ? i.checked : +i.value; applyOpt(); }));
    const q = $('#quit', d); if (q) q.onclick = () => location.reload();
  };
  SK.help = () => SK.dialog(`<h2>${R('遊《あそ》びかた')}</h2><div class="help">
    <p>${R('ゲームマスター（GM）が語《かた》る物語《ものがたり》に、探索者《たんさくしゃ》として参加《さんか》します。')}</p>
    <h3>${R('判定《はんてい》')}</h3><p>${R('百面《ひゃくめん》ダイスを振《ふ》り、技能《ぎのう》の値《あたい》以下《いか》が出《で》れば成功《せいこう》。1は決定的成功《けっていてきせいこう》、100（技能《ぎのう》が低《ひく》いと96以上《いじょう》）は大失敗《だいしっぱい》です。失敗《しっぱい》しても、幸運《こううん》を使《つか》うか、代償《だいしょう》を覚悟《かくご》で振《ふ》り直《なお》せることがあります。')}</p>
    <h3>${R('正気度《しょうきど》と共鳴《きょうめい》')}</h3><p>${R('恐《おそ》ろしいものを見《み》るたび、正気度《しょうきど》が減《へ》ります。共鳴《きょうめい》は「向《む》こう」との近《ちか》さ。10に届《とど》くと、よくないことが起《お》こります。')}</p>
    <h3>${R('先触《さきぶ》れ')}</h3><p>${R('最初《さいしょ》の夜《よる》を越《こ》えると、次《つぎ》の出目《でめ》を先《さき》に知《し》ることができます。悪《わる》い目《め》は、どうでもいい判定《はんてい》で使《つか》い切《き》りましょう。')}</p>
    <h3>${R('自由宣言《じゆうせんげん》')}</h3><p>${R('選択肢《せんたくし》のほかに、したいことを言葉《ことば》で書《か》き込《こ》めます。技能《ぎのう》の名前《なまえ》や「ヒント」にも、GMが応《こた》えてくれます。')}</p>
    <h3>${R('操作《そうさ》')}</h3><p>${R('クリック、またはスペース・Enterで進《すす》みます。数字《すうじ》キーで選択肢《せんたくし》を選《えら》べます。')}</p></div>`);
  document.addEventListener('keydown', (e) => { if (e.key === ' ' && SK.wake && !['INPUT', 'BUTTON'].includes(e.target.tagName) && !dlg().open) { e.preventDefault(); SK.wake(); } });
})();
