'use strict';

// ボタンのアイコンは文字色に合わせて描画する。
const icons = {
  "spark": "M9 3Q10 12 17 14Q10 15 9 22Q8 15 1 14Q8 12 9 3ZM18 1V9M14 5H22M19 17V21M17 19H21",
  "crown": "M4 17 2 6 8 11 12 4 16 11 22 6 20 17ZM5 21H19",
  "calendar": "M5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 5 5 5ZM3 10H21M7 3V7M17 3V7M8 14H9M12 14H13M8 17H9",
  "left": "M15 6 9 12 15 18",
  "right": "M9 6 15 12 9 18",
  "x": "M6 6 18 18M6 18 18 6",
  "heart": "M12 21C11 20 2 14 2 8.5C2 2 9 1.5 12 6C15 1.5 22 2 22 8.5C22 14 13 20 12 21Z",
  "list": "M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z",
  "work": "M4 7H20Q22 7 22 9V19Q22 21 20 21H4Q2 21 2 19V9Q2 7 4 7M8 7V4Q8 3 9 3H15Q16 3 16 4V7M2 12Q12 17 22 12M12 13V16",
  "money": "M12 2a10 10 0 1 0 .01 0M8 7 12 12 16 7M8 12H16M8 15H16M12 12V18"
};

const $ = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const signs = zodiacData.map(sign => sign.name);
const starts = zodiacData.map(sign => sign.start);
const storageKey = 'hoshibiyori-v1';
const pad = n => String(n).padStart(2, '0');
const key = date => [String(date.getFullYear()).padStart(4, '0'), pad(date.getMonth()+1), pad(date.getDate())].join('-');

function today() {
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  return now;
}

let date = today();
let selected = -1;
let ranking = false;
let favorite = -1;
try {
  const saved = localStorage.getItem(storageKey);
  if (saved !== null && signs[Number(saved)]) favorite = selected = Number(saved);
} catch {
  // 保存を許可していないブラウザでも利用できる。
}

function nameOf(md) {
  return Math.floor(md / 100) + '/' + (md % 100);
}

function range(i) {
  const end = starts[(i + 1) % 12] - 1;
  return nameOf(starts[i]) + ' 〜 ' + nameOf(end);
}

function zodiac(m, d) {
  const start = Math.max(...starts.filter(s => s <= m * 100 + d));
  return start === -Infinity ? 9 : starts.indexOf(start);
}

// もとのHTML版と同じ日付・星座で、同じ結果になるようにする。
function rng(n) {
  return () => {
    n = Math.imul(n ^ n >>> 16, 0x21f0aaad);
    n = Math.imul(n ^ n >>> 15, 0x735a2d97);
    return ((n ^ n >>> 15) >>> 0) / 4294967296;
  };
}

function fortunes() {
  const seed = Number(key(date).replaceAll('-', ''));
  const random = rng(seed);
  const order = signs.map((_, i) => i);
  for (let i = 11; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  const pool = [Array.from({length: 12}, (_, k) => k), Array.from({length: 6}, (_, k) => k + 12)];
  return order.map((i, n) => {
    const r = rng(seed * 17 + i + 37);
    const pick = a => a[Math.floor(r() * a.length)];
    const level = [5, 5, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2][n];
    const group = pool[n < 9 ? 0 : 1];
    const index = group.splice(Math.floor(r() * group.length), 1)[0];
    const scores = [0, 1, 2].map(() => Math.max(1, Math.min(5, level + Math.floor(r() * 3) - 1)));
    scores[Math.floor(r() * 3)] = level;
    return {
      i, n, level, index, scores,
      advice: scores.map((s, k) => pick(tips[k][s < 3 ? 0 : s === 3 ? 1 : 2])),
      color: pick(colors),
      number: Math.floor(r() * 9) + 1,
      item: pick(items)
    };
  });
}

// 画面で共用する小さな部品
function icon(name, fill = false, cls = 'icon') {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" class="${cls}" stroke="currentColor"
    stroke-width="1.75" fill="${fill ? 'currentColor' : 'none'}" stroke-linecap="round"
    stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
}

function art(i) {
  return `<img class="art" src="./image/${zodiacData[i].image}.svg" alt="">`;
}

function caption(text) {
  const sparkle = '<img src="./image/sparkles.svg" alt="">';
  return `<h2 class="title">${sparkle}${text}${sparkle}</h2>`;
}

function label(i) {
  return `<span class="label">${signs[i]}</span><span class="range">${range(i)}</span>`;
}

function stars(n) {
  const marks = [1, 2, 3, 4, 5].map(i =>
    `<img src="./image/${i <= n ? 'star' : 'star-empty'}.svg" alt="">`
  );
  return `<span class="stars" role="img" aria-label="5段階中${n}">${marks.join('')}</span>`;
}

const favIcon = i => i === favorite ? icon('heart', true, 'favorite icon') : '';
const badge = n => `<span class="rank">${icon('crown')}${n + 1}位</span>`;

// 星座一覧
function signPage() {
  const cards = zodiacData.map(({glyph}, i) => `
    <button data-sign="${i}" class="card">
      <svg class="glyph" aria-hidden="true" viewBox="0 0 24 24">
        <path d="${glyph}" fill="none" stroke="currentColor" stroke-width="1.85"
          stroke-linejoin="round" stroke-linecap="round"/>
      </svg>
      ${favIcon(i)}${art(i)}${label(i)}
    </button>`);
  return caption('あなたの星座を選んでください') + `<div class="grid">${cards.join('')}</div>`;
}

function rankingPage(when, data) {
  const cards = data.map(({i, n, level}) => `
    <button data-sign="${i}" class="card ${n >= 3 ? 'minor' : ''}">
      ${favIcon(i)}${n < 3 ? badge(n) : '<b>' + (n+1) + '位</b>'}${art(i)}
      <span><span class="label">${signs[i]}</span><br>${stars(level)}</span>
    </button>`);
  return `<div id="ranking">${caption(when + 'の運勢ランキング')}
    <div class="rankings">${cards.join('')}</div></div>`;
}

function resultPage({i, n, level, index, scores, advice, color, number, item}) {
  const picked = i === favorite;
  const topics = ['恋愛運', '仕事運', '金運'].map((t, k) => `
    <article class="topic panel">
      <h3>${icon(['heart', 'work', 'money'][k])}${t}</h3>
      ${stars(scores[k])}
      <p>${advice[k]}</p>
    </article>`);
  return `
    <div class="result">
      <div class="tools">
        <button id="back" class="pill">${icon('list')}${ranking ? 'ランキングに戻る' : '星座を選び直す'}</button>
        <button id="fav" aria-pressed="${picked}" class="pill ${picked ? 'picked' : ''}">
          ${icon('heart', picked)}${picked ? 'マイ星座を解除' : 'マイ星座に設定'}
        </button>
      </div>
      <article class="overview panel">
        <div class="portrait">${art(i)}${label(i)}</div>
        <div class="reading">
          <div class="score">総合運${stars(level)}${badge(n)}</div>
          <h2>${readings[index][0]}</h2>
          <p>${readings[index][1]}</p>
        </div>
      </article>
      <div class="topics">${topics.join('')}</div>
      <div class="lucky">
        <section><h3>ラッキーカラー</h3><b><span class="swatch" style="background:${color[1]}"></span>${color[0]}</b></section>
        <section><h3>ラッキーアイテム</h3><b>${item}</b></section>
        <section><h3>ラッキーナンバー</h3><b>${number}</b></section>
      </div>
    </div>`;
}

function toggleFavorite() {
  favorite = favorite === selected ? -1 : selected;
  try {
    if (favorite < 0) localStorage.removeItem(storageKey);
    else localStorage.setItem(storageKey, String(favorite));
  } catch {
    // このページを開いている間だけ設定を保持する。
  }
  render();
  $('#fav').focus({preventScroll: true});
}

function render() {
  const delta = Math.round((date - today()) / 86400000);
  const shortDate = `${date.getMonth() + 1}月${date.getDate()}日`;
  const when = ['昨日', '今日', '明日'][delta + 1] || shortDate;
  const week = '日月火水木金土'[date.getDay()];
  const showRanking = ranking && selected < 0;
  $('#heading').classList.toggle('long', Math.abs(delta) > 1 && !showRanking);
  $('#heading').textContent = showRanking ? '星座ランキング' : when + 'の星占い';
  $('#cal').setAttribute('aria-label', key(date) + ' 日付を選ぶ');
  $('#cal').innerHTML = icon('calendar') + `<span>${date.getFullYear()}年${shortDate}（${week}）</span>`;
  $('#today').hidden = !delta;
  $('#prev').disabled = key(date) === '0001-01-01';
  $('#next').disabled = key(date) === '9999-12-31';
  $('#rankNav').classList.toggle('on', ranking);
  $('#signNav').classList.toggle('on', !ranking);

  const main = $('#main');
  if (selected < 0) {
    main.innerHTML = ranking ? rankingPage(when, fortunes()) : signPage();
    all('[data-sign]').forEach(b => b.onclick = () => go(+b.dataset.sign, ranking));
  } else {
    main.innerHTML = resultPage(fortunes().find(a => a.i === selected));
    $('#back').onclick = () => go(-1, ranking);
    $('#fav').onclick = toggleFavorite;
  }
}

function go(id = -1, rank = false) {
  selected = id;
  ranking = rank;
  render();
  window.scrollTo(0, 0);
}

// ナビゲーションと日付選択
for (const [id, name] of Object.entries({
  signNav: 'spark', rankNav: 'crown', birth: 'calendar', prev: 'left', next: 'right'
})) {
  $('#' + id).insertAdjacentHTML('afterbegin', icon(name));
}
$('#home').onclick = () => { date = today(); go(); };
$('#signNav').onclick = () => go();
$('#rankNav').onclick = () => go(-1, true);
$('#prev').onclick = () => { date.setDate(date.getDate() - 1); render(); };
$('#next').onclick = () => { date.setDate(date.getDate() + 1); render(); };
$('#today').onclick = () => { date = today(); render(); };
$('#cal').onclick = () => {
  $('#dayInput').value = key(date);
  $('#picker').showModal();
};
$('#dateForm').onsubmit = event => {
  event.preventDefault();
  date = new Date($('#dayInput').value + 'T12:00:00');
  $('#picker').close();
  render();
};

// 誕生日から星座を判定する。うるう日の選択にも対応。
const month = $('#month');
const day = $('#day');
const options = n => Array.from({length: n}, (_, i) => `<option>${i+1}</option>`).join('');
const guess = () => zodiac(+month.value, +day.value);

function preview() {
  const i = guess();
  $('#birthPreview').innerHTML = art(i) + signs[i];
}

function days() {
  const old = +day.value || 1;
  const len = new Date(2000, +month.value, 0).getDate();
  day.innerHTML = options(len);
  day.value = Math.min(old, len);
  preview();
}

month.innerHTML = options(12);
month.onchange = days;
day.onchange = preview;
days();
$('#birth').onclick = () => $('#birthday').showModal();
$('#reveal').onclick = () => { $('#birthday').close(); go(guess()); };
all('.close').forEach(button => {
  button.innerHTML = icon('x');
  button.onclick = () => button.closest('dialog').close();
});
all('dialog').forEach(dialog => {
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    const {clientX: x, clientY: y} = event;
    if (x < box.left || x > box.right || y < box.top || y > box.bottom) dialog.close();
  };
});
render();
