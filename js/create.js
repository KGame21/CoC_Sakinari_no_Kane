// 探索者の作成：能力値 → 名前と職業 → 技能 → 持ち物とよりどころ。ダイスはすべて自分で振る。
(function () {
  const SK = globalThis.SK, R = SK.ruby, { $, el } = SK;
  const STEPS = ['能力《のうりょく》', '名前《なまえ》と職業《しょくぎょう》', '技能《ぎのう》', '持《も》ち物《もの》'];
  const DESC = {
    str: '力仕事《ちからしごと》', con: '頑丈《がんじょう》さ。耐久力《たいきゅうりょく》のもと', siz: '身体《からだ》の大《おお》きさ。耐久力《たいきゅうりょく》のもと', dex: '素早《すばや》さ。回避《かいひ》のもと',
    app: '人《ひと》に好《す》かれるか', int: 'ひらめき。興味技能点《きょうみぎのうてん》のもと', pow: '意志《いし》の強《つよ》さ。正気度《しょうきど》のもと', edu: '学《まな》んだ量《りょう》。職業技能点《しょくぎょうぎのうてん》のもと', luck: 'いざというときに消費《しょうひ》できる',
  };

  SK.create = (root) => new Promise((resolve) => {
    const pc = { name: '', kana: '', job: null, stats: {}, skills: null, anchor: null, items: [] };
    let reroll = 3, busy = false;
    const frame = (i, title, lead) => {
      root.className = 'create';
      root.innerHTML = `<ol class="steps">${STEPS.map((s, j) => `<li class="${j === i ? 'on' : j < i ? 'done' : ''}">${R(s)}</li>`).join('')}</ol><h1>${R(title)}</h1><p class="lead">${R(lead)}</p><div id="body"></div><footer id="foot"></footer>`;
      scrollTo(0, 0);
      return [$('#body', root), $('#foot', root)];
    };
    const next = (foot, text, fn) => { const b = el('button', 'main', R(text)); b.onclick = fn; foot.append(b); return b; };

    const stats = () => {
      const [body, foot] = frame(0, 'ダイスを振《ふ》って、能力値《のうりょくち》を決《き》める', '出《で》た目《め》の合計《ごうけい》を五倍《ごばい》した数《かず》が、そのまま能力値《のうりょくち》になります。振《ふ》り直《なお》しは、全部《ぜんぶ》で三回《さんかい》まで。');
      const rows = {};
      body.className = 'rolls';
      const info = el('p', 'info'); const all = el('button', '', R('残《のこ》りをまとめて振《ふ》る')); const go = next(foot, '次《つぎ》へ進《すす》む', () => (SK.finishStats(pc), who()));
      foot.prepend(info, all);
      const sync = () => {
        const n = Object.keys(pc.stats).length, full = n === 9;
        info.innerHTML = R(`振《ふ》り直《なお》し：残《のこ》り${reroll}回《かい》`) + (full ? `　${R('合計《ごうけい》')} ${Object.values(pc.stats).reduce((a, b) => a + b, 0)}` : '');
        all.hidden = full; go.disabled = !full || busy;
        for (const k in rows) { const b = $('button', rows[k]), has = k in pc.stats; b.innerHTML = R(has ? '振《ふ》り直《なお》す' : '振《ふ》る'); b.disabled = busy || (has && reroll < 1); b.classList.toggle('main', !has); }
      };
      const roll = async (k, ms) => {
        const r = SK.rollExpr(SK.STATS[k][1]), row = rows[k];
        $('output', row).textContent = '…';
        await SK.tumble($('.dice', row), r.dice.map((v) => ({ sides: 6, show: v, rand: () => SK.d(6) })), ms);
        pc.stats[k] = r.total * 5; $('output', row).textContent = pc.stats[k];
      };
      for (const [k, v] of Object.entries(SK.STATS)) {
        const row = rows[k] = el('div', 'stat', `<div class="nm"><b>${R(v[0])}</b><small>${R(DESC[k])}</small></div><span class="ex">(${v[1]})×5</span><span class="dice">${'<span class="die d6"><b>?</b></span>'.repeat(+v[1][0])}</span><output>―</output><button></button>`);
        $('button', row).onclick = async () => { if (busy) return; busy = true; if (k in pc.stats) reroll--; sync(); await roll(k, 750); busy = false; sync(); };
        body.append(row);
      }
      all.onclick = async () => { if (busy) return; busy = true; sync(); for (const k in rows) if (!(k in pc.stats)) await roll(k, 380); busy = false; sync(); };
      sync();
    };
    SK.finishStats = (p) => { p.skills = null; };

    const who = () => {
      const [body, foot] = frame(1, 'あなたは、何者《なにもの》ですか', '職業《しょくぎょう》によって、得意《とくい》な技能《ぎのう》と、物語《ものがたり》への入《い》り口《ぐち》が変《か》わります。');
      if (!pc.name) [pc.name, pc.kana] = SK.pick(SK.NAMES);
      body.innerHTML = `<div class="name"><label>${R('名前《なまえ》')}<input id="nm" maxlength="16" autocomplete="off"></label><label>ふりがな<input id="kn" maxlength="16" autocomplete="off"></label><button id="rnd">${R('別《べつ》の名前《なまえ》にする')}</button></div>
        <div class="jobs">${Object.entries(SK.JOBS).map(([k, j]) => `<button data-j="${k}" class="job-card"><b>${R(j.n)}</b><span>${R(j.d)}</span><small>${j.sk.map((x) => R(SK.SKILLS[x][0])).join('・')}</small></button>`).join('')}</div>`;
      const nm = $('#nm', body), kn = $('#kn', body), msg = el('p', 'info');
      const fill = () => { nm.value = pc.name; kn.value = pc.kana; };
      fill(); foot.append(msg);
      const go = next(foot, '次《つぎ》へ進《すす》む', () => {
        pc.name = SK.cleanInput(nm.value); pc.kana = SK.cleanInput(kn.value);
        if (!pc.name) { msg.innerHTML = R('名前《なまえ》を入力《にゅうりょく》してください。'); return nm.focus(); }
        if (SK.naked(pc.name).length && !pc.kana) { msg.innerHTML = R('漢字《かんじ》の名前《なまえ》には、ふりがなも入力《にゅうりょく》してください。'); return kn.focus(); }
        skills();
      });
      $('#rnd', body).onclick = () => { [pc.name, pc.kana] = SK.pick(SK.NAMES.filter((n) => n[0] !== nm.value)); fill(); };
      const sync = () => { body.querySelectorAll('[data-j]').forEach((b) => { b.classList.toggle('on', b.dataset.j === pc.job); b.setAttribute('aria-pressed', b.dataset.j === pc.job); }); go.disabled = !pc.job; };
      body.querySelectorAll('[data-j]').forEach((b) => (b.onclick = () => { pc.job = b.dataset.j; pc.skills = null; sync(); }));
      sync();
    };

    const skills = () => {
      const [body, foot] = frame(2, '技能《ぎのう》に、点数《てんすう》を割《わ》り振《ふ》る', '職業技能《しょくぎょうぎのう》は八十《はちじゅう》、それ以外《いがい》は六十《ろくじゅう》まで伸《の》ばせます。迷《まよ》ったら「おまかせ」でどうぞ。');
      const base = SK.baseSkills(pc.stats), job = SK.JOBS[pc.job].sk, isJob = (k) => job.includes(k);
      const maxA = pc.stats.edu * 4, maxB = pc.stats.int * 2;
      pc.skills = pc.skills || { ...base };
      const spent = (j) => Object.keys(base).filter((k) => isJob(k) === j).reduce((a, k) => a + pc.skills[k] - base[k], 0);
      const info = el('p', 'info'), auto = el('button', '', 'おまかせ'), zero = el('button', '', R('最初《さいしょ》に戻《もど》す'));
      foot.append(info, auto, zero); next(foot, '次《つぎ》へ進《すす》む', gear);
      const draw = () => {
        const a = maxA - spent(true), b = maxB - spent(false);
        info.innerHTML = R(`職業点《しょくぎょうてん》 残《のこ》り${a}　興味点《きょうみてん》 残《のこ》り${b}`);
        const keys = [...job, ...Object.keys(base).filter((k) => !isJob(k) && k !== 'myth')];
        body.className = 'alloc'; body.innerHTML = '';
        for (const k of keys) {
          const left = isJob(k) ? a : b, cap = isJob(k) ? 80 : 60;
          const row = el('div', 'al' + (isJob(k) ? ' own' : ''), `<span>${R(SK.SKILLS[k][0])}</span><button aria-label="へらす">−</button><output>${pc.skills[k]}</output><button aria-label="ふやす">＋</button>`);
          const [m, p] = row.querySelectorAll('button');
          m.disabled = pc.skills[k] - 5 < base[k]; p.disabled = left < 5 || pc.skills[k] + 5 > cap;
          const set = (n, i) => { pc.skills[k] += n; draw(); const f = body.children[keys.indexOf(k)].querySelectorAll('button')[i]; if (!f.disabled) f.focus(); };
          m.onclick = () => set(-5, 0); p.onclick = () => set(5, 1); body.append(row);
        }
      };
      auto.onclick = () => { pc.skills = SK.autoSkills(pc); draw(); };
      zero.onclick = () => { pc.skills = { ...base }; draw(); };
      draw();
    };

    const gear = () => {
      const [body, foot] = frame(3, '鞄《かばん》の中身《なかみ》と、心《こころ》のよりどころ', '最後《さいご》に八面《はちめん》ダイスを二回《にかい》。何《なに》を持《も》ち、何《なに》を支《ささ》えに生《い》きてきた人《ひと》なのかが決《き》まります。');
      body.className = 'gear';
      const go = next(foot, 'この探索者《たんさくしゃ》で、席《せき》につく', () => { SK.finishPc(pc); resolve(pc); });
      const sheet = el('div', 'paper');
      const sync = () => { go.disabled = !pc.anchor || !pc.items.length; if (!go.disabled) { const p = SK.finishPc(JSON.parse(JSON.stringify(pc))); sheet.innerHTML = SK.sheetHTML(p) + `<h3>${R('持《も》ち物《もの》')}</h3><p>${p.items.map((i) => R(SK.ITEMS[i][0])).join('、')}</p><h3>${R('心《こころ》のよりどころ')}</h3><p>${R(p.anchor)}</p>`; body.append(sheet); } };
      const card = (title, fn) => {
        const c = el('div', 'gc', `<h3>${R(title)}</h3><span class="dice"><span class="die d8"><b>?</b></span></span><p></p>`), b = el('button', 'main', R('振《ふ》る')); c.append(b); body.append(c);
        b.onclick = async () => { b.remove(); const v = SK.d(8); await SK.tumble($('.dice', c), [{ sides: 8, show: v, rand: () => SK.d(8) }]); $('p', c).innerHTML = R(fn(v - 1)); sync(); };
      };
      card('鞄《かばん》に入《はい》っていたもの', (i) => { const it = SK.POSSESSIONS[i]; pc.items = [it]; return `${SK.ITEMS[it][0]} ― ${SK.ITEMS[it][1]}`; });
      card('心《こころ》のよりどころ', (i) => (pc.anchor = SK.ANCHORS[i]));
      sync();
    };
    stats();
  });
})();
