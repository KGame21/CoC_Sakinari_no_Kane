// 読み上げ。ブラウザ内蔵の音声合成（Web Speech API）を使う。
// 端末の中の声を優先し、文章が外へ送られる声（オンライン音声）は自分で選んだときだけ使う。
(function () {
  const SK = (globalThis.SK = globalThis.SK || {});
  const S = globalThis.speechSynthesis;
  // 声ごとの高さと速さ
  const CAST = {
    n: [0.95, 1], gm_oboro: [0.8, 0.95], gm_kuro: [0.62, 1.12], gm_sayo: [1.25, 0.96],
    shino: [1.12, 0.92], kurobe: [0.6, 1], chizuru: [1.2, 1.08], gencho: [0.55, 0.86], suzu: [1.5, 1], kaoru: [0.9, 1.05], me: [1, 1],
  };
  const LOW = ['gm_oboro', 'gm_kuro', 'kurobe', 'gencho', 'kaoru'];
  // 読み間違えやすい語は、かなで渡す。それ以外は漢字のまま渡すほうが抑揚が自然になる
  const HARD = /[谺撞窟蝋榊朧薫]|音無|志乃|千鶴|黒部|玄澄|九郎|小夜|女将|水城|環|返し|庫裏|名主|過去帳|声納|音ノ|故ニ|喰|龕|出目|目星|先触|何処|辺り|身体|後ろ|其|己/; // noruby
  const ODD = { 音: 'ね', 人: 'ひと', 家: 'うち', 中: 'なか', 何: 'なに', 前: 'まえ', 後: 'あと', 方: 'かた', 上: 'うえ', 下: 'した', 頁: 'ページ', 他: 'ほか', 主: 'ぬし', 手: 'て', 目: 'め', 間: 'ま', 外: 'そと', 内: 'うち', 底: 'そこ', 縁: 'ふち', 一: 'ひと', 二: 'ふた', 三: 'みっ', 四: 'よっ', 声: 'こえ' }; // noruby
  const text = (t) => String(t).replace(new RegExp('｜([^《｜]+)《([^》]+)》|([' + SK.KANJI + ']+)《([^》]+)》', 'g'), (_, a, b, c, d) => (a ? b : HARD.test(c) || ODD[c] === d ? d : c)).replace(/[『』「」【】（）]/g, '、').replace(/[―…＿]+/g, '、').replace(/、{2,}/g, '、').replace(/^、|\n/g, '');
  let voices = [], mute = 0, busy = 0, wait = [], keep = [], gen = 0;
  const load = () => { voices = S ? S.getVoices().filter((v) => /^ja/i.test(v.lang)) : []; };
  if (S) { load(); S.addEventListener && S.addEventListener('voiceschanged', load); }
  const settle = () => { SK.audio.duck(busy > 0); if (!busy) { wait.splice(0).forEach((f) => f()); keep = []; } };
  const local = () => voices.filter((v) => v.localService);
  const pickVoice = (who) => {
    const fixed = voices.find((v) => v.voiceURI === SK.opt.voiceURI);
    const pool = local();
    if (fixed && !fixed.localService) return fixed;
    const male = pool.find((v) => /ichiro|otoya|keita|hattori|male/i.test(v.name) && !/female/i.test(v.name));
    if (male && LOW.includes(who)) return male;
    return fixed || pool.find((v) => v !== male) || pool[0] || null;
  };
  SK.speak = {
    ok: () => !!pickVoice('n'),
    // 声の一覧はあるのに、始まりの知らせなしに終わってしまう（音の出ない）環境か
    silent: () => mute >= 2,
    voices: () => voices, text,
    stop() { gen++; busy = 0; if (S) S.cancel(); settle(); },
    // who: 話者。いま読んでいる文の後ろに続けて読む
    say(t, who = 'n', force = false) {
      if (!S || (!SK.opt.speak && !force) || !SK.opt.vvol) return;
      const v = pickVoice(who); if (!v) return;
      const all = text(t);
      // 長い文は句点で区切って渡す（途中で声が切れるブラウザがあるため）
      (all.match(/[^。？！]+[。？！]*/g) || []).filter((s) => /[^、。？！\s]/.test(s)).forEach((s) => {
      const u = new SpeechSynthesisUtterance(s), c = CAST[who] || CAST.n, my = gen;
      const oneMale = /ichiro|otoya|keita/i.test(v.name);
      u.voice = v; u.lang = 'ja-JP'; u.volume = SK.opt.vvol; u.pitch = oneMale && LOW.includes(who) ? c[0] + 0.25 : c[0]; u.rate = c[1] * SK.opt.vrate;
      let over = false; const end = () => { if (over || my !== gen) return; over = true; clearTimeout(guard); busy = Math.max(0, busy - 1); settle(); };
      let guard = setTimeout(end, 90000); // 終了の知らせが来ない環境への備え
      let begun = false; u.onstart = () => { begun = true; mute = 0; clearTimeout(guard); guard = setTimeout(end, 5000 + (s.length * 420) / SK.opt.vrate); }; u.onend = () => { if (!begun) mute++; end(); }; u.onerror = end; busy++; keep.push(u); SK.audio.duck(true); S.speak(u);
      });
    },
    done: () => (busy ? new Promise((r) => wait.push(r)) : Promise.resolve()),
  };
  addEventListener('pagehide', () => S && S.cancel());
})();
