// 持ち物と書き物のアイコン（SVG）と、手紙を開いて見せる画面
(function () {
  const SK = (globalThis.SK = globalThis.SK || {});
  const R = (t) => SK.ruby(t);
  const I = {
    gun: '<path d="M6 17H40V25H27L25 30H19L16 41H7L11 25H6Z" fill="#59656a"/><path d="M6 17H40V20H6Z" fill="#8b979b"/><path d="M11 26L7 41H16L19 30" fill="#6b4a30"/>',
    lantern: '<path d="M16 8H32V13H16Z" fill="#5a4630"/><path d="M12 13H36L40 38H8Z" fill="#8a6b3c"/><ellipse cx="24" cy="26" rx="9" ry="9" fill="#f3cd7c"/><ellipse cx="24" cy="27" rx="4" ry="5.500" fill="#fff1c4"/><path d="M8 38H40V42H8Z" fill="#5a4630"/><path d="M17 8Q24 0 31 8" stroke="#5a4630" stroke-width="2.500" fill="none"/>',
    rope: '<g fill="none" stroke="#c39a5f" stroke-width="5"><ellipse cx="24" cy="24" rx="16" ry="13"/><ellipse cx="24" cy="24" rx="9" ry="7"/><path d="M36 33Q42 38 38 44"/></g><g stroke="#7d5c30" stroke-width="1.500"><path d="M10 18l4 3M18 10l3 5M31 10l-2 5M39 20l-5 2M37 31l-4-3M26 38v-5M14 34l3-4"/></g>',
    tools: '<path d="M7 20H41V41H7Z" fill="#7a4f2f"/><path d="M7 20H41V26H7Z" fill="#5b3820"/><path d="M14 20V8M12 8h4" stroke="#aeb8b6" stroke-width="3"/><path d="M24 20V11M20 6v5h8V6" stroke="#aeb8b6" stroke-width="3" fill="none"/><path d="M34 20V6" stroke="#c98d4a" stroke-width="5"/><rect x="21" y="24" width="6" height="6" fill="#d9b25e"/>',
    flute: '<path d="M5 37L38 8L43 13L10 42Z" fill="#b98848"/><path d="M5 37L38 8L40 10L7 39Z" fill="#dcb473"/><g fill="#3a2412"><circle cx="18" cy="30" r="2"/><circle cx="23" cy="25.500" r="2"/><circle cx="28" cy="21" r="2"/><circle cx="33" cy="16.500" r="2"/></g><path d="M11 32l5 5M34 11l5 5" stroke="#8a2f22" stroke-width="3"/>',
    plug: '<path d="M8 22C8 14 20 14 20 22L18 38Q14 42 10 38Z" fill="#e0b557"/><path d="M28 22C28 14 40 14 40 22L38 38Q34 42 30 38Z" fill="#e0b557"/><path d="M11 21Q14 17 17 20M31 21Q34 17 37 20" stroke="#fbe6ac" stroke-width="2.500" fill="none"/>',
    charm: '<path d="M15 14L24 9L33 14V41H15Z" fill="#a0463a"/><path d="M15 14L24 9L33 14V18H15Z" fill="#7a2f28"/><rect x="21" y="21" width="6" height="15" fill="#eadfbd"/><path d="M24 9C18 2 30 2 24 9" stroke="#eadfbd" stroke-width="2" fill="none"/><path d="M24 23v11" stroke="#7a2f28" stroke-width="1.600"/>',
    knife: '<path d="M22 28L38 6Q43 16 28 33Z" fill="#c4cfcd"/><path d="M22 28L38 6L26 31Z" fill="#8e9b99"/><path d="M18 26L30 36L27 39L15 29Z" fill="#b38b45"/><path d="M19 31L25 36L15 45L8 39Z" fill="#5a3a24"/>',
    brandy: '<path d="M19 5H29V13H19Z" fill="#8a5a34"/><path d="M19 13H29V18Q37 21 37 27V43H11V27Q11 21 19 18Z" fill="#5f3417"/><path d="M14 30H34V40H14Z" fill="#e6d6ab"/><path d="M18 34h12M18 37h8" stroke="#6b4a30" stroke-width="1.500"/><path d="M15 25q1-3 4-4" stroke="#b9824f" stroke-width="2" fill="none"/>',
    key: '<g fill="none" stroke="#b79a5a" stroke-width="4.500"><circle cx="15" cy="15" r="8"/><path d="M21 21L40 40M33 33l5-5M38 38l5-5"/></g><circle cx="15" cy="15" r="3" fill="#b79a5a"/>',
    tube: '<path d="M10 14V36A14 5 0 0038 36V14Z" fill="#7a5a34"/><g stroke="#4d3518" stroke-width="1.200" fill="none"><path d="M10 19a14 5 0 0028 0M10 24a14 5 0 0028 0M10 29a14 5 0 0028 0M10 33a14 5 0 0028 0"/></g><ellipse cx="24" cy="14" rx="14" ry="5" fill="#a5814f"/><ellipse cx="24" cy="14" rx="7" ry="2.400" fill="#2a1c0e"/>',
    gramo: '<path d="M8 34H34V43H8Z" fill="#6b4527"/><rect x="12" y="27" width="16" height="7" rx="2" fill="#a5814f"/><path d="M25 27L30 18C32 10 38 6 44 5C41 13 41 20 44 27C38 25 34 24 31 23Z" fill="#5a9583"/><path d="M44 5C41 13 41 20 44 27C47 20 47 12 44 5Z" fill="#284a41"/><path d="M34 38h6v4" stroke="#aeb8b6" stroke-width="2.200" fill="none"/>',
    letter: '<path d="M5 12H43V38H5Z" fill="#dcd3b6"/><path d="M5 12L24 27L43 12" fill="#efe8d0" stroke="#8e825f" stroke-width="1.800"/><path d="M5 38L19 24M43 38L29 24" stroke="#8e825f" stroke-width="1.600"/><circle cx="24" cy="27" r="4.500" fill="#a0382b"/>',
    memo: '<path d="M10 5H36V43H10Z" fill="#e6dfc6"/><path d="M10 5H16V43H10Z" fill="#6a4a3a"/><g stroke="#77705a" stroke-width="1.700"><path d="M32 10V37M28 10V31M24 10V35M20 10V26"/></g>',
    book: '<path d="M10 5H38V43H10Z" fill="#2f3d4c"/><path d="M30 8H35V30H30Z" fill="#e6dfc6"/><path d="M10 5v38M10 11h5M10 19h5M10 28h5M10 37h5" stroke="#d8cfa9" stroke-width="1.700"/><path d="M32.500 11v14" stroke="#38332a" stroke-width="1.600"/>',
    slip: '<path d="M9 13L38 7L41 34L30 42L12 40Z" fill="#e4ddc3"/><path d="M30 42L29 34L41 34Z" fill="#b9af8c"/><path d="M15 20l20-4M16 26l20-3M16 32l10-1" stroke="#6a6350" stroke-width="1.800"/>',
    map: '<path d="M5 10L17 6L31 11L43 7V38L31 42L17 37L5 41Z" fill="#dccfa4"/><path d="M17 6V37M31 11V42" stroke="#a7976a" stroke-width="1.600"/><path d="M10 32q8-12 14-8t12-9" stroke="#6b7a52" stroke-width="2" fill="none" stroke-dasharray="3 2"/><path d="M33 12l6 6M39 12l-6 6" stroke="#a0382b" stroke-width="2.600"/>',
    slate: '<path d="M7 9H41V39H7Z" fill="#8a6540"/><path d="M11 13H37V35H11Z" fill="#26312f"/><path d="M15 19h16M15 24h12M15 29h15" stroke="#dfe6dd" stroke-width="1.800"/>',
    note: '<path d="M9 6H35Q39 6 39 10V38Q39 42 35 42H9Z" fill="#3f6a5e"/><path d="M9 6H14V42H9Z" fill="#274840"/><path d="M19 13H34V20H19Z" fill="#dfe6d3"/><path d="M36 26L42 20L45 23L39 29L35 30Z" fill="#d9b25e"/>',
    anchor: '<path d="M24 41C6 28 7 11 17 11C21 11 24 14 24 18C24 14 27 11 31 11C41 11 42 28 24 41Z" fill="#a95a4c"/><path d="M13 21c0-4 2-6 5-6" stroke="#e8b7a6" stroke-width="2.500" fill="none" stroke-linecap="round"/>',
  };
  SK.icon = (id) => `<svg class="icon" viewBox="0 0 48 48" aria-hidden="true">${I[id] || I.slip}</svg>`;

  // 裏山の地図の絵
  const MAP = '<svg class="mapart" viewBox="0 0 360 240" aria-hidden="true"><g fill="none" stroke="#6d5f3c" stroke-width="2"><path d="M20 210Q90 176 150 196T340 178"/><path d="M70 176Q120 80 176 96T300 60"/><path d="M96 172Q140 104 184 116T284 82" opacity=".6"/><path d="M122 168Q154 128 192 136T268 104" opacity=".45"/></g><g fill="#5d6b48">' + [[60, 150], [84, 134], [230, 150], [252, 140], [276, 134], [300, 122], [210, 168], [320, 146]].map(([x, y]) => `<path d="M${x} ${y - 22}l9 22h-18z"/>`).join('') + '</g><path d="M84 214h44l-8-14H92zM92 214v14h28v-14" fill="#4b3f2a"/><path d="M106 200C130 160 150 150 168 146S214 120 226 92" stroke="#a0382b" stroke-width="3" stroke-dasharray="7 6" fill="none"/><path d="M216 78l20 20M236 78l-20 20" stroke="#a0382b" stroke-width="5"/><path d="M262 70c14-14 28 2 18 14-6 8-4 14-12 16" fill="none" stroke="#4b3f2a" stroke-width="3"/></svg>';

  // 手紙・書き物を開く。閉じたら resolve
  SK.openDoc = (id, v, s) => new Promise((done) => {
    const D = SK.DOCS[id](s, v), d = document.querySelector('#doc'), nar = matchMedia('(max-width:640px)').matches;
    d.className = 'doc k-' + D.kind + (nar || ['map', 'slate'].includes(D.kind) ? '' : ' tate');
    d.setAttribute('aria-label', SK.kana(D.t));
    d.innerHTML = `${D.kind === 'letter' ? '<svg class="envelope" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60L200 0L400 60V120H0Z" fill="#b8a878"/><path d="M0 60L200 8L400 60" fill="#d6c899"/><path d="M0 120V60L200 116L400 60V120Z" fill="#c7b888"/></svg>' : ''}
      <div class="sheet" tabindex="0"><h2>${R(D.t)}</h2>${D.kind === 'map' ? MAP : ''}${D.b.map((p) => `<p>${R(p)}</p>`).join('')}${D.sign ? `<p class="sign">${R(D.sign)}</p>` : ''}</div>
      <div class="doc-act"><button type="button" class="read">${R('読《よ》み上《あ》げる')}</button><button type="button" class="main">${R(D.kind === 'letter' ? 'たたんで、しまう' : '閉《と》じる')}</button></div>`;
    const read = (force) => { SK.speak.stop(); D.b.forEach((p) => SK.speak.say(p, D.who || 'n', force)); };
    const rb = d.querySelector('.read'); rb.hidden = !SK.speak.ok(); rb.onclick = () => read(true);
    d.querySelector('.main').onclick = () => d.close();
    d.onclick = (e) => { if (e.target === d) d.close(); };
    d.addEventListener('close', () => { SK.speak.stop(); done(); }, { once: true });
    SK.audio.paper(); d.showModal(); const sh = d.querySelector('.sheet'); sh.scrollTop = 0; d.querySelector('.main').focus({ preventScroll: true }); read(false);
  });
  SK.docHTML = (id, v, s) => { const D = SK.DOCS[id](s, v); return [D.t, D.b.concat(D.sign || []).join('\n'), D.kind]; };
})();
