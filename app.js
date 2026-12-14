/* 自律打卡 — 单文件应用逻辑（localStorage 本地存储） */
(function () {
  'use strict';

  var KEY = 'zilv.v1';
  var DAY = 86400000;

  var EMOJIS = ['☀️','🏃','📖','💧','🌙','🧘','✍️','🎸','🥗','🧹','💪','📵','💤','🧠','🎯','🧊','🚶','🍵','🪥','📝','🎧','🌱','⏰','🫁'];
  var MOODS = ['😞','😕','😐','🙂','😄'];
  var PRESETS = [
    { name:'早起', emoji:'☀️' },
    { name:'健身', emoji:'💪', type:'weekly', target:3 },
    { name:'运动 30 分钟', emoji:'🏃' },
    { name:'阅读 20 页', emoji:'📖' },
    { name:'喝水 8 杯', emoji:'💧' },
    { name:'早睡', emoji:'🌙' },
    { name:'不摄入糖', emoji:'🍬' },
    { name:'不刷短视频', emoji:'📵' },
    { name:'背单词', emoji:'🔤' },
    { name:'冥想 10 分钟', emoji:'🧘' }
  ];
  var BADGES = [
    { id:'first',  icon:'🌱', name:'初次打卡', test:function (t) { return t.checks >= 1; } },
    { id:'s3',     icon:'🔥', name:'连续 3 天', test:function (t) { return t.best >= 3; } },
    { id:'s7',     icon:'⭐', name:'连续 7 天', test:function (t) { return t.best >= 7; } },
    { id:'s14',    icon:'💫', name:'连续 14 天', test:function (t) { return t.best >= 14; } },
    { id:'s30',    icon:'👑', name:'连续 30 天', test:function (t) { return t.best >= 30; } },
    { id:'s66',    icon:'🧬', name:'养成期 66 天', test:function (t) { return t.best >= 66; } },
    { id:'perfect',icon:'💎', name:'完美一天', test:function (t) { return t.perfect >= 1; } },
    { id:'diary',  icon:'📔', name:'日记 ×7', test:function (t) { return t.diary >= 7; } },
    { id:'todo',   icon:'✅', name:'待办 ×30', test:function (t) { return t.todosDone >= 30; } },
    { id:'c50',    icon:'⚡', name:'打卡 ×50', test:function (t) { return t.checks >= 50; } },
    { id:'c100',   icon:'🏅', name:'打卡 ×100', test:function (t) { return t.checks >= 100; } },
    { id:'cnt100', icon:'🧮', name:'计数 ×100', test:function (t) { return t.counts >= 100; } },
    { id:'val30',  icon:'📈', name:'记录数值 ×30 天', test:function (t) { return t.valueDays >= 30; } },
    { id:'lv5',    icon:'🚀', name:'等级 5', test:function (t) { return t.level >= 5; } },
    { id:'lv10',   icon:'🛰️', name:'等级 10', test:function (t) { return t.level >= 10; } }
  ];

  // 中英双语激励语（按日期轮换）
  var QUOTES = [
    { cn: "你比你想象的更能扛。", en: "You're tougher than you think." },
    { cn: "别等有状态，先动起来。", en: "Stop waiting. Start moving." },
    { cn: "今天这一步，就是分水岭。", en: "This step today is the turning point." },
    { cn: "你不是在坚持，你是在变强。", en: "You're not enduring. You're getting stronger." },
    { cn: "想放弃的那一秒，才是真正的开始。", en: "The second you want to quit is where it starts." },
    { cn: "你能做到，只是还没做完。", en: "You can do this. You're just not done yet." },
    { cn: "干就完了。", en: "Just do it. No more talking." },
    { cn: "别人在睡，你在赢。", en: "They're sleeping. You're winning." },
    { cn: "今天的你，欠明天一个交代。", en: "Today owes tomorrow an answer." },
    { cn: "再撑 10 分钟，今天就是你的。", en: "Ten more minutes and today is yours." },
    { cn: "你已经在路上了，别回头。", en: "You're already on the way. Don't look back." },
    { cn: "没有动力？做了就有。", en: "No motivation? Action creates it." },
    { cn: "你比自己以为的更狠。", en: "You're fiercer than you think." },
    { cn: "一次不落，就是最强的天赋。", en: "Never missing is a talent." },
    { cn: "今天的苦，是明天的底气。", en: "Today's grind is tomorrow's confidence." },
    { cn: "别让未来的你，讨厌现在的你。", en: "Don't let future you resent present you." },
    { cn: "你已经赢过很多次了，这次也一样。", en: "You've won before. You'll win again." },
    { cn: "现在开始，永远不晚。", en: "Start now. It's never too late." },
    { cn: "你不需要完美，你需要完成。", en: "You don't need perfect. You need done." },
    { cn: "每一勾，都是给未来的自己投票。", en: "Every check is a vote for your future." },
    { cn: "你不是普通人，你是还没爆发的人。", en: "You're not ordinary. You're unexploded." },
    { cn: "今天多扛一点，明天就轻一点。", en: "Carry more today, lighter tomorrow." },
    { cn: "没人替你努力，也没人能拦你。", en: "Nobody can do it for you. Nobody can stop you." },
    { cn: "你欠自己一次全力以赴。", en: "You owe yourself one all-out effort." },
    { cn: "一次打卡，一次升级。", en: "One check-in, one level up." },
    { cn: "别停在这里，你才走到一半。", en: "Don't stop here. You're halfway." },
    { cn: "你的极限，比你想象得远。", en: "Your limit is further than you think." },
    { cn: "今天不动，明天更不想动。", en: "Move today or regret tomorrow." },
    { cn: "你不是在打卡，你在改命。", en: "You're not checking in. You're rewriting your life." },
    { cn: "做那个说到做到的人。", en: "Be the one who follows through." },
    { cn: "想变强？现在这一下就是。", en: "Want strength? This rep is it." },
    { cn: "坚持 21 天，你会认不出自己。", en: "21 days and you won't recognize yourself." },
    { cn: "你可以慢，但不能退。", en: "Go slow, never backward." },
    { cn: "让今天的自己，值得被骄傲。", en: "Make yourself proud today." },
    { cn: "别问能不能，先做。", en: "Don't ask if you can. Just go." },
    { cn: "你还在这儿——已经赢过 90% 的人。", en: "You're still here. You've beaten 90%." },
    { cn: "累，是因为你在往上走。", en: "Tired means you're climbing." },
    { cn: "一次不够，就再来一次。", en: "Not enough? Again." },
    { cn: "你的努力没有白费，它在攒。", en: "Your effort isn't wasted. It's compounding." },
    { cn: "今天赢一小局，明天赢一大局。", en: "Win small today, big tomorrow." },
    { cn: "别等明天，明天也有明天的借口。", en: "Don't wait. Tomorrow has its own excuses." },
    { cn: "你正在成为你想成为的人。", en: "You're becoming who you want to be." },
    { cn: "忍住这一下，你就赢了。", en: "Hold on one more second and you win." },
    { cn: "全世界都在等你放弃，别如他们所愿。", en: "The world expects you to quit. Don't." },
    { cn: "你不是没天赋，你是没坚持够。", en: "You're not untalented. You just haven't lasted." },
    { cn: "今天也要狠狠爱自己一次。", en: "Love yourself hard today." },
    { cn: "你比昨天强，这就够了。", en: "Stronger than yesterday. That's enough." },
    { cn: "别管别人，跟自己较劲。", en: "Ignore them. Beat yourself." },
    { cn: "现在不拼，什么时候拼？", en: "If not now, when?" },
    { cn: "你的坚持，正在变成你的盔甲。", en: "Your discipline is becoming your armor." },
    { cn: "一次到位，胜过十次打算。", en: "One done beats ten planned." },
    { cn: "你值得更好的自己。", en: "You deserve a better you." },
    { cn: "别怕慢，怕的是站住不动。", en: "Fear standing still, not going slow." },
    { cn: "今天再狠一点。", en: "Be a little more ruthless today." },
    { cn: "你不是在熬，你在锻造。", en: "You're not enduring. You're forging." },
    { cn: "做完了，你就是赢家。", en: "Finish it. You win." },
    { cn: "你的未来，正在看着你。", en: "Your future is watching." },
    { cn: "再难，也就今天。", en: "Hard? It's only today." },
    { cn: "你已经很厉害了，再厉害一点。", en: "You're already good. Be better." },
    { cn: "冲。", en: "Go." }
  ];

  // 每日随机挑战
  var CHALLENGES = [
    { cn:'今天多喝两杯水', en:'+2 glasses of water today' },
    { cn:'睡前把手机放远一点', en:'Put the phone away before bed' },
    { cn:'走满 6000 步', en:'Walk 6000 steps' },
    { cn:'认真吃一顿早饭', en:'Eat a proper breakfast' },
    { cn:'给自己十分钟发呆', en:'Take 10 quiet minutes' },
    { cn:'今天不喝含糖饮料', en:'No sugary drinks today' },
    { cn:'拉伸 5 分钟', en:'Stretch for 5 minutes' },
    { cn:'读完 10 页书', en:'Read 10 pages' },
    { cn:'23:30 前躺下', en:'Lights out before 23:30' },
    { cn:'对一个人说句谢谢', en:'Thank someone today' },
    { cn:'整理一件乱掉的东西', en:'Tidy one messy thing' },
    { cn:'出门晒 10 分钟太阳', en:'Get 10 minutes of sunlight' }
  ];

  // 里程碑奖励
  var MILESTONES = [
    { days:3,   coins:30,   name:'三日之约' },
    { days:7,   coins:80,   name:'一周连胜' },
    { days:14,  coins:160,  name:'半月不破' },
    { days:30,  coins:400,  name:'满月之心' },
    { days:66,  coins:1000, name:'习惯养成' },
    { days:100, coins:2000, name:'百日成金' }
  ];

  // 每次打卡的短提示
  var SPARKS = [
    { cn:'干得漂亮', en:'Nice.' },
    { cn:'继续', en:'Keep going.' },
    { cn:'就是这样', en:"That's it." },
    { cn:'又近一步', en:'One step closer.' },
    { cn:'稳住', en:'Stay steady.' },
    { cn:'再来一个', en:'Next one.' },
    { cn:'你在变强', en:"You're getting stronger." },
    { cn:'别停', en:"Don't stop." },
    { cn:'很好', en:'Good.' },
    { cn:'这就是态度', en:"That's the attitude." },
    { cn:'记下了', en:'Logged.' },
    { cn:'优秀', en:'Excellent.' }
  ];

  /* ---------------- 基础工具 ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function fmt(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseKey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function todayKey() { return fmt(new Date()); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c];
    });
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  /* ---------------- 状态 ---------------- */
  function blankState() {
    return {
      v: 1, createdAt: Date.now(), onboarded: false, name: '',
      habits: [], days: {}, xp: 0, badges: [], settings: {},
      coins: 0,
      shop: [
        { id: uid(), name: '一杯奶茶', emoji: '🧋', cost: 30 },
        { id: uid(), name: '看一集剧', emoji: '📺', cost: 20 },
        { id: uid(), name: '买本想看的书', emoji: '📚', cost: 120 }
      ],
      redeems: [],
      savings: { perDay: 5, goal: 200, total: 0 },
      lottery: {},
      draw: {},
      challenges: {},
      quotes: {},
      milestones: []
    };
  }
  var S = load();
  var storageOK = true;
  var prevOpenAt = 0;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return blankState();
      var o = JSON.parse(raw);
      return migrate(o);
    } catch (e) { return blankState(); }
  }
  function migrate(o) {
    var s = Object.assign(blankState(), o || {});
    if (!Array.isArray(s.habits)) s.habits = [];
    if (!s.days || typeof s.days !== 'object') s.days = {};
    if (!Array.isArray(s.badges)) s.badges = [];
    if (typeof s.xp !== 'number' || !isFinite(s.xp)) s.xp = 0;
    if (typeof s.coins !== 'number' || !isFinite(s.coins)) s.coins = 0;
    if (!Array.isArray(s.shop)) s.shop = [];
    if (!Array.isArray(s.redeems)) s.redeems = [];
    if (!Array.isArray(s.milestones)) s.milestones = [];
    if (!s.savings || typeof s.savings !== 'object') s.savings = { perDay: 5, goal: 200, total: 0 };
    if (typeof s.savings.perDay !== 'number') s.savings.perDay = 5;
    if (typeof s.savings.goal !== 'number') s.savings.goal = 200;
    if (typeof s.savings.total !== 'number') s.savings.total = 0;
    if (!s.lottery || typeof s.lottery !== 'object') s.lottery = {};
    if (!s.draw || typeof s.draw !== 'object') s.draw = {};
    if (!s.challenges || typeof s.challenges !== 'object') s.challenges = {};
    if (!s.quotes || typeof s.quotes !== 'object') s.quotes = {};
    s.habits.forEach(function (h) {
      if (!h.id) h.id = uid();
      if (!h.type) h.type = 'check';
      if (typeof h.target !== 'number' || !isFinite(h.target)) h.target = 1;
      if (typeof h.unit !== 'string') h.unit = '';
    });
    Object.keys(s.days).forEach(function (k) {
      var d = s.days[k];
      if (!d || typeof d !== 'object') { delete s.days[k]; return; }
      if (!d.checks) d.checks = {};
      if (!d.counts) d.counts = {};
      if (!d.values) d.values = {};
      if (!Array.isArray(d.todos)) d.todos = [];
    });
    return s;
  }
  function save() {
    var raw;
    S.savedAt = Date.now();
    try { raw = JSON.stringify(S); } catch (e) { return; }
    try { localStorage.setItem(KEY, raw); storageOK = true; }
    catch (e) {
      storageOK = false;
      if (!save.warned) { save.warned = true; toast('存储空间已满，本次修改可能没保存'); }
    }
    try { idbPut('state', raw); } catch (e) {}
    try { syncPush(); } catch (e) {}
  }

  /* ---------------- 云同步（GitHub 私有仓库） ---------------- */
  var SYNC = null;
  var syncTimer = null, syncing = false;
  var syncReady = true;
  var syncErrMsg = '';
  function b64uDecode(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    return decodeURIComponent(escape(atob(s)));
  }
  function parseSync() {
    var pm = /\/s\/([A-Za-z0-9_-]{20,})\/?$/.exec(location.pathname || '');
    if (pm) {
      try {
        var pcfg = JSON.parse(b64uDecode(pm[1]));
        if (pcfg && pcfg.r && pcfg.t) {
          try { localStorage.setItem('zilv.sync', JSON.stringify(pcfg)); } catch (e) {}
          return pcfg;
        }
      } catch (e) {}
    }
    var m = /[?#&]s=([^&]+)/.exec((location.search || '') + (location.hash || ''));
    if (m) {
      try {
        var cfg = JSON.parse(b64uDecode(m[1]));
        if (cfg && cfg.r && cfg.t) {
          try { localStorage.setItem('zilv.sync', JSON.stringify(cfg)); } catch (e) {}
          return cfg;
        }
      } catch (e) {}
    }
    try {
      var raw = localStorage.getItem('zilv.sync');
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return null;
  }
  function syncApi(method, path, body) {
    var opt = {
      method: method,
      headers: {
        'Authorization': 'Bearer ' + SYNC.t,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json'
      }
    };
    if (body) opt.body = JSON.stringify(body);
    return fetch('https://api.github.com' + path, opt).then(function (r) {
      return r.json().then(function (j) {
        if (!r.ok) syncErrMsg = 'HTTP ' + r.status + (j && j.message ? (' · ' + j.message) : '');
        return { ok: r.ok, status: r.status, data: j };
      }, function () {
        if (!r.ok) syncErrMsg = 'HTTP ' + r.status;
        return { ok: r.ok, status: r.status, data: {} };
      });
    }).catch(function (e) {
      syncErrMsg = '网络不通：' + (e && e.message ? e.message : 'fetch failed');
      throw e;
    });
  }
  function syncPull(force) {
    if (!SYNC) return Promise.resolve();
    return syncApi('GET', '/repos/' + SYNC.r + '/contents/state.json?t=' + Date.now()).then(function (res) {
      if (!res.ok || !res.data || !res.data.content) return;
      var txt = decodeURIComponent(escape(atob(String(res.data.content).replace(/\n/g, ''))));
      var o = JSON.parse(txt);
      if (!o || !Array.isArray(o.habits) || !o.habits.length) return;
      var localSaved = S.savedAt || 0;
      var cloudSaved = o.savedAt || 0;
      if (!force && cloudSaved <= localSaved) return;
      S = migrate(o);
      try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
      render();
      toast('已从云端恢复数据');
    }).catch(function () {});
  }
  function syncPush(delay) {
    if (!SYNC || !syncReady || syncing) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      if (syncing) { syncPush(1500); return; }
      syncing = true;
      syncApi('GET', '/repos/' + SYNC.r + '/contents/state.json?t=' + Date.now()).then(function (res) {
        var sha = res.ok && res.data ? res.data.sha : null;
        var body = {
          message: 'sync ' + new Date().toISOString(),
          content: btoa(unescape(encodeURIComponent(JSON.stringify(S)))),
          branch: 'main'
        };
        if (sha) body.sha = sha;
        return syncApi('PUT', '/repos/' + SYNC.r + '/contents/state.json', body);
      }).then(function (res) {
        syncing = false;
        if (res && res.ok) {
          S.settings = S.settings || {};
          S.settings.lastSync = Date.now();
          try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
        }
      }).catch(function () { syncing = false; });
    }, delay || 2500);
  }

  /* ---------------- 本机双保险：localStorage + IndexedDB ---------------- */
  var idbDb = null;
  function idbOpen(cb) {
    if (!('indexedDB' in window)) { cb(null); return; }
    if (idbDb) { cb(idbDb); return; }
    try {
      var req = indexedDB.open('zilv-data', 1);
      req.onupgradeneeded = function () { try { req.result.createObjectStore('kv'); } catch (e) {} };
      req.onsuccess = function () { idbDb = req.result; cb(idbDb); };
      req.onerror = function () { cb(null); };
      req.onblocked = function () { cb(null); };
    } catch (e) { cb(null); }
  }
  function idbPut(key, val) {
    idbOpen(function (db) {
      if (!db) return;
      try { db.transaction('kv', 'readwrite').objectStore('kv').put(val, key); } catch (e) {}
    });
  }
  function idbGet(key, cb) {
    idbOpen(function (db) {
      if (!db) { cb(null); return; }
      try {
        var req = db.transaction('kv').objectStore('kv').get(key);
        req.onsuccess = function () { cb(req.result || null); };
        req.onerror = function () { cb(null); };
      } catch (e) { cb(null); }
    });
  }
  function storageSelfCheck() {
    try {
      var t = '__ztest__';
      localStorage.setItem(t, '1');
      if (localStorage.getItem(t) !== '1') throw new Error('read');
      localStorage.removeItem(t);
      return true;
    } catch (e) { return false; }
  }
  function restoreFromIDB() {
    try { if (localStorage.getItem(KEY)) return; } catch (e) { return; }
    idbGet('state', function (raw) {
      if (!raw) return;
      try {
        var o = JSON.parse(raw);
        if (!o || !Array.isArray(o.habits) || !o.habits.length) return;
        S = migrate(o);
        try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
        render();
        toast('已从本机备份恢复数据');
      } catch (e) {}
    });
  }

  /* ---------------- 时间/习惯辅助 ---------------- */
  function activeHabits() { return S.habits.filter(function (h) { return !h.archived; }); }
  function day(k) {
    k = k || todayKey();
    var d = S.days[k];
    if (!d) { d = S.days[k] = { checks: {}, counts: {}, values: {}, todos: [], mood: 0, note: '' }; }
    if (!d.checks) d.checks = {};
    if (!d.counts) d.counts = {};
    if (!d.values) d.values = {};
    if (!Array.isArray(d.todos)) d.todos = [];
    if (typeof d.mood !== 'number') d.mood = 0;
    if (typeof d.note !== 'string') d.note = '';
    return d;
  }

  // 一个习惯当天是否算完成（三种类型统一口径）
  function habitDone(h, d) {
    if (!d || !h) return false;
    if (h.type === 'count') return (d.counts[h.id] || 0) >= (h.target || 1);
    if (h.type === 'value') return d.values[h.id] != null;
    return !!(d.checks && d.checks[h.id]);
  }
  function habitProgress(h, d) {
    if (!d) return 0;
    if (h.type === 'count') return clamp((d.counts[h.id] || 0) / (h.target || 1), 0, 1);
    if (h.type === 'value') return habitDone(h, d) ? 1 : 0;
    return d.checks && d.checks[h.id] ? 1 : 0;
  }

  // —— 每周 N 次 类型 ——
  function weekStart(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var wd = (x.getDay() + 6) % 7; // 0=周一
    x.setDate(x.getDate() - wd);
    return x;
  }
  function weekKey(d) { return fmt(weekStart(d || new Date())); }
  function weekSessions(h, ref) {
    var start = weekStart(ref || new Date()), n = 0;
    for (var i = 0; i < 7; i++) {
      var dt = new Date(start);
      dt.setDate(start.getDate() + i);
      var dd = S.days[fmt(dt)];
      if (dd && dd.counts && dd.counts[h.id]) n += dd.counts[h.id];
    }
    return n;
  }
  function weekGoalDone(h) { return weekSessions(h) >= (h.target || 1); }
  function weeklyStreak(h) {
    var n = 0, d = new Date();
    if (!weekGoalDone(h)) d.setDate(d.getDate() - 7); // 本周还没达成，从上周开始数
    for (var i = 0; i < 260; i++) {
      var start = weekStart(d);
      if (weekSessions(h, start) >= (h.target || 1)) { n++; d = new Date(start); d.setDate(d.getDate() - 7); }
      else break;
    }
    return n;
  }
  function dailyHabits() { return activeHabits().filter(function (h) { return h.type !== 'weekly'; }); }
  function doneCount(k) {
    var d = S.days[k || todayKey()];
    if (!d) return 0;
    return dailyHabits().filter(function (h) { return habitDone(h, d); }).length;
  }
  function ratio(k) {
    var n = dailyHabits().length;
    return n ? doneCount(k) / n : 0;
  }
  function hasAny(k) {
    var d = S.days[k];
    if (!d) return false;
    var anyCheck = Object.keys(d.checks || {}).some(function (id) { return d.checks[id]; });
    var anyCount = Object.keys(d.counts || {}).some(function (id) { return d.counts[id] > 0; });
    var anyVal = Object.keys(d.values || {}).length > 0;
    return anyCheck || anyCount || anyVal || (d.todos || []).some(function (t) { return t.done; });
  }
  function streakOf(pred) {
    var n = 0, d = new Date();
    if (!pred(fmt(d))) d.setDate(d.getDate() - 1);
    while (pred(fmt(d))) {
      n++; d.setDate(d.getDate() - 1);
      if (n > 4000) break;
    }
    return n;
  }
  function globalStreak() { return streakOf(hasAny); }
  function habitStreak(id) {
    var h = S.habits.filter(function (x) { return x.id === id; })[0];
    if (!h) return 0;
    return streakOf(function (k) { return habitDone(h, S.days[k]); });
  }
  function bestStreak(pred) {
    var keys = Object.keys(S.days).filter(pred).sort();
    var best = 0, run = 0, prev = null;
    for (var i = 0; i < keys.length; i++) {
      if (prev) {
        var diff = Math.round((parseKey(keys[i]) - parseKey(prev)) / DAY);
        run = diff === 1 ? run + 1 : 1;
      } else run = 1;
      if (run > best) best = run;
      prev = keys[i];
    }
    return best;
  }
  function weekCount(id) {
    var n = 0, d = new Date();
    var h = S.habits.filter(function (x) { return x.id === id; })[0];
    if (!h) return 0;
    var wd = (d.getDay() + 6) % 7; // 0=周一
    d.setDate(d.getDate() - wd);
    for (var i = 0; i < 7; i++) {
      var k = fmt(d);
      if (habitDone(h, S.days[k])) n++;
      d.setDate(d.getDate() + 1);
    }
    return n;
  }
  function levelInfo(xp) {
    var lvl = 1, need = 60, acc = 0;
    while (xp >= acc + need && lvl < 99) { acc += need; lvl++; need = Math.round(need * 1.18); }
    return { lvl: lvl, cur: xp - acc, need: need, pct: clamp(Math.round((xp - acc) / need * 100), 0, 100) };
  }
  function totals() {
    var t = { checks: 0, todosDone: 0, perfect: 0, diary: 0, counts: 0, valueDays: 0, level: levelInfo(S.xp).lvl };
    Object.keys(S.days).forEach(function (k) {
      var d = S.days[k];
      t.checks += S.habits.filter(function (h) { return h.type !== 'weekly' && habitDone(h, d); }).length;
      t.todosDone += (d.todos || []).filter(function (x) { return x.done; }).length;
      t.counts += Object.keys(d.counts || {}).reduce(function (a, id) { return a + (d.counts[id] || 0); }, 0);
      if (Object.keys(d.values || {}).length) t.valueDays++;
      if (d.perfectBonus) t.perfect++;
      if ((d.note || '').trim()) t.diary++;
    });
    return t;
  }
  function rateOfLastDays(n) {
    var total = 0, cnt = 0, d = new Date();
    for (var i = 0; i < n; i++) {
      total += ratio(fmt(d)); cnt++;
      d.setDate(d.getDate() - 1);
    }
    return cnt ? total / cnt : 0;
  }

  /* ---------------- 渲染：今日 ---------------- */
  var tab = 'today';
  var calOffset = 0;

  function habitRow(h, d) {
    var on = habitDone(h, d);
    var st = habitStreak(h.id);
    var wk = weekCount(h.id);
    var meta, right, act = 'habit-tap';

    if (h.type === 'count') {
      var cur = d.counts[h.id] || 0, tgt = h.target || 1;
      meta = cur + '/' + tgt + (h.unit ? ' ' + h.unit : '') + ' · 本周 ' + wk + '/7';
      right = (cur > 0 ? '<button class="count-dec" data-act="count-dec" data-id="' + h.id + '" aria-label="减一">−</button>' : '') +
        '<button class="counter ' + (on ? 'on' : '') + '" data-act="count-inc" data-id="' + h.id + '" style="--p:' +
        Math.round(clamp(cur / tgt, 0, 1) * 100) + '"><em>' + (on ? '✓' : cur) + '</em><small>/' + tgt + '</small></button>';
    } else if (h.type === 'value') {
      var v = d.values[h.id];
      meta = (v == null ? '还没记录' : '今天 ' + v + (h.unit || '')) + ' · 本周 ' + wk + '/7';
      right = '<button class="valbtn ' + (on ? 'on' : '') + '" data-act="value-open" data-id="' + h.id + '">' +
        (v == null ? '记录' : esc(String(v)) + (h.unit ? '<small>' + esc(h.unit) + '</small>' : '')) + '</button>';
    } else {
      meta = st > 0 ? ('🔥 连续 ' + st + ' 天 · 本周 ' + wk + '/7') : ('本周 ' + wk + '/7');
      right = '<div class="check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.4 4.4L19 7.5"/></svg></div>';
    }

    return '<div class="habit ' + (on ? 'done' : '') + '" data-act="' + act + '" data-id="' + h.id + '">' +
      '<div class="emoji">' + h.emoji + '</div>' +
      '<div class="hinfo"><div class="hname">' + esc(h.name) + '</div><div class="hmeta">' + meta + '</div></div>' +
      right + '</div>';
  }

  function weeklyRow(h) {
    var n = weekSessions(h), tgt = h.target || 1;
    var pct = Math.round(clamp(n / tgt, 0, 1) * 100);
    var todayN = (S.days[todayKey()] && S.days[todayKey()].counts[h.id]) || 0;
    return '<div class="habit ' + (n >= tgt ? 'done' : '') + '">' +
      '<div class="emoji">' + h.emoji + '</div>' +
      '<div class="hinfo"><div class="hname">' + esc(h.name) + '</div>' +
      '<div class="hmeta">本周 ' + n + '/' + tgt + ' 次 · ' + (n >= tgt ? '已达成 🎉' : '还差 ' + (tgt - n) + ' 次') + '</div>' +
      '<div class="wbar"><i style="width:' + pct + '%"></i></div></div>' +
      (todayN > 0 ? '<button class="count-dec" data-act="week-dec" data-id="' + h.id + '">−</button>' : '') +
      '<button class="plus" data-act="week-inc" data-id="' + h.id + '">＋1</button>' +
      '</div>';
  }

  function heatCard() {
    var end = new Date(), start = new Date();
    start.setDate(end.getDate() - 83);
    var wd = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - wd);
    var today = todayKey();
    var cursor = new Date(start);
    var cols = '';
    for (var w = 0; w < 13; w++) {
      cols += '<div class="heat-col">';
      for (var dd = 0; dd < 7; dd++) {
        var k = fmt(cursor);
        var future = k > today;
        var r = ratio(k), any = hasAny(k);
        var bg = future ? 'background:#FAF2E4'
          : any ? 'background:rgba(47,128,237,' + (0.18 + Math.pow(r, 1.3) * 0.78).toFixed(2) + ')'
          : '';
        cols += '<i style="' + bg + '" title="' + k + '"></i>';
        cursor.setDate(cursor.getDate() + 1);
      }
      cols += '</div>';
    }
    return cols;
  }

  function trendSVG(h) {
    var series = [], d = new Date();
    for (var i = 13; i >= 0; i--) {
      var dt = new Date();
      dt.setDate(d.getDate() - i);
      var k = fmt(dt);
      var day = S.days[k];
      series.push({ k: k, v: day && day.values ? day.values[h.id] : null });
    }
    var vals = series.filter(function (s) { return s.v != null; }).map(function (s) { return s.v; });
    if (vals.length < 2) return '<div class="empty" style="padding:14px 0 6px">记录两天以上就能看到趋势</div>';
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    if (max === min) { max = min + 1; min = min - 1; }
    var W = 300, H = 92, pad = 8;
    var x = function (i) { return pad + i * (W - pad * 2) / (series.length - 1); };
    var y = function (v) { return H - pad - (v - min) / (max - min) * (H - pad * 2); };
    var segs = [], cur = [];
    series.forEach(function (s, i) {
      if (s.v == null) { if (cur.length) { segs.push(cur); cur = []; } }
      else cur.push([x(i), y(s.v)]);
    });
    if (cur.length) segs.push(cur);
    var path = segs.map(function (seg) {
      return 'M' + seg.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
    }).join(' ');
    var dots = series.map(function (s, i) {
      return s.v == null ? '' : '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(s.v).toFixed(1) + '" r="3" fill="#2F80ED" stroke="#fff" stroke-width="1.4"/>';
    }).join('');
    var last = vals[vals.length - 1];
    var avg = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
    return '<svg class="trend" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' +
      '<path d="' + path + '" fill="none" stroke="url(#tg)" stroke-width="2.4" stroke-linecap="round"/>' +
      '<defs><linearGradient id="tg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7CC7FF"/><stop offset="1" stop-color="#2F80ED"/></linearGradient></defs>' +
      dots + '</svg>' +
      '<div class="trend-meta"><span>最新 <b>' + last + (h.unit || '') + '</b></span><span>均值 <b>' + (Math.round(avg * 10) / 10) + (h.unit || '') + '</b></span><span>最高 <b>' + Math.max.apply(null, vals) + '</b></span></div>';
  }

  function coinPill() {
    return '<button class="coinpill" data-act="tab" data-tab="rewards"><span>💰</span>' + (S.coins || 0) + '</button>';
  }

  function syncBanner() {
    if (!SYNC) {
      if (!storageOK) {
        return '<div class="syncbar bad" data-act="sync-help">⚠️ 这个浏览器无法长期保存数据（可能开了无痕） <b>点这里看怎么办 ›</b></div>';
      }
      return '';
    }
    if (syncErrMsg) {
      return '<div class="syncbar bad">⚠️ 同步失败：' + esc(syncErrMsg) + '</div>';
    }
    var ls = (S.settings && S.settings.lastSync) || 0;
    var txt = ls ? ('已同步 · ' + Math.max(0, Math.round((Date.now() - ls) / 60000)) + ' 分钟前') : '已连接 · 等待首次同步';
    return '<div class="syncbar ok">☁️ ' + txt + '</div>';
  }

  function renderToday() {
    var k = todayKey(), d = day(k), hs = dailyHabits();
    var done = hs.filter(function (h) { return habitDone(h, d); }).length;
    var pct = hs.length ? Math.round(done / hs.length * 100) : 0;
    var wkHabits = activeHabits().filter(function (h) { return h.type === 'weekly'; });
    var st = globalStreak(), lv = levelInfo(S.xp), now = new Date();
    var hh = now.getHours();
    var greet = hh < 5 ? '夜深了' : hh < 11 ? '早上好' : hh < 14 ? '中午好' : hh < 18 ? '下午好' : '晚上好';
    var out = '';

    out += syncBanner();

    out += '<div class="hi"><div><div class="date">' + (now.getMonth() + 1) + '月' + now.getDate() + '日 周' + '日一二三四五六'[now.getDay()] + '</div>' +
      '<div class="greet">' + greet + (S.name ? '，<em>' + esc(S.name) + '</em>' : '') + '</div></div>' + coinPill() + '</div>';

    out += '<div class="hero2">' +
      '<div class="hero2-row"><div><div class="h2k">连续打卡</div><div class="h2v">' + st + '<span>天</span></div></div>' +
      '<div class="ring2" style="--p:' + pct + '"><div class="ring2-in"><b>' + pct + '%</b><small>今天</small></div></div></div>' +
      '<div class="hero2-foot"><span>今天完成 ' + done + '/' + hs.length + ' 个</span><span>Lv.' + lv.lvl + ' · ' + lv.cur + '/' + lv.need + ' XP</span></div>' +
      '<div class="xpbar2"><i style="width:' + lv.pct + '%"></i></div></div>';

    var qIdx = S.quotes[k] != null ? S.quotes[k] : dayIndex(k, QUOTES.length);
    var dq = QUOTES[qIdx];
    out += '<div class="quote-card"><div class="q-k">TODAY · 今日一句<span class="q-next" data-act="quote-next">换一句 ›</span></div>' +
      '<div class="q-cn">' + esc(dq.cn) + '</div><div class="q-en">' + esc(dq.en) + '</div></div>';

    var ch = todayChallenge(), chState = S.challenges[k];
    var chDone = !!(chState && chState.done);
    out += '<div class="challenge' + (chDone ? ' done' : '') + '">' +
      '<div class="ch-e">' + (chDone ? '✅' : '🎲') + '</div>' +
      '<div class="ch-b"><div class="ch-t">今日挑战' + (chDone ? ' · 已完成' : '') + '</div>' +
      '<div class="ch-c">' + ch.cn + '</div><div class="ch-en">' + ch.en + '</div></div>' +
      (chDone ? '<div class="ch-reward">+15</div>' : '<button class="ch-btn" data-act="challenge-done">完成</button>') +
      '</div>';

    var dr = S.draw[k];
    out += '<div class="draw-card' + (dr ? ' done' : '') + '">' +
      '<div class="draw-e">' + (dr ? (dr.type === 'double' ? '⭐' : dr.type === 'coin' ? '💰' : '⚡') : '🃏') + '</div>' +
      '<div class="draw-b"><div class="draw-t">今日抽卡</div><div class="draw-c">' +
      (dr ? (dr.type === 'double' ? ('「' + esc(dr.name) + '」今天双倍金币')
        : dr.type === 'coin' ? '抽到 30 金币' : '抽到 50 经验') : '抽一张，看今天的彩蛋') +
      '</div></div>' +
      (dr ? '' : '<button class="ch-btn" data-act="draw">抽卡</button>') + '</div>';

    out += '<div class="sec"><h2>今日习惯</h2><span class="link" data-act="habit-new">＋ 添加</span></div>';
    out += hs.length
      ? hs.map(function (h) { return habitRow(h, d); }).join('')
      : '<div class="card"><div class="empty">还没有习惯。<br>点右上角「＋ 添加」，或去「我的 → 习惯管理」。</div></div>';

    if (wkHabits.length) {
      out += '<div class="sec"><h2>本周目标</h2><span class="link">每周几次</span></div>';
      out += wkHabits.map(function (h) { return weeklyRow(h); }).join('');
    }

    out += '<div class="sec"><h2>今日待办</h2><span class="link">' + d.todos.filter(function (t) { return t.done; }).length + '/' + d.todos.length + '</span></div>';
    out += '<div class="card"><div class="todo-add"><input id="todo-input" maxlength="60" placeholder="加一件今天要做的事" enterkeyhint="done">' +
      '<button data-act="todo-add" aria-label="添加">＋</button></div>' +
      (d.todos.length ? d.todos.map(function (t) {
        return '<div class="todo ' + (t.done ? 'done' : '') + '">' +
          '<div class="tick" data-act="todo-toggle" data-id="' + t.id + '"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.4 4.4L19 7.5"/></svg></div>' +
          '<div class="txt" data-act="todo-toggle" data-id="' + t.id + '">' + esc(t.text) + '</div>' +
          '<button class="del" data-act="todo-del" data-id="' + t.id + '">×</button></div>';
      }).join('') : '<div class="empty" style="padding:14px 4px">今天还没有待办</div>') + '</div>';

    out += '<div class="sec"><h2>今天怎么样</h2><span class="link">自动保存</span></div>';
    out += '<div class="card"><div class="moods">' + MOODS.map(function (m, i) {
      return '<button class="mood ' + (d.mood === i + 1 ? 'on' : '') + '" data-act="mood" data-v="' + (i + 1) + '">' + m + '</button>';
    }).join('') + '</div>' +
      '<textarea class="note" data-note maxlength="1000" placeholder="一句话记下今天…（自动保存）">' + esc(d.note) + '</textarea></div>';

    out += '<div style="height:8px"></div>';
    return out;
  }

  /* ---------------- 渲染：日志 ---------------- */
  function calendarCard() {
    var now = new Date();
    var base = new Date(now.getFullYear(), now.getMonth() + calOffset, 1);
    var yy = base.getFullYear(), mm = base.getMonth();
    var first = (new Date(yy, mm, 1).getDay() + 6) % 7;
    var days = new Date(yy, mm + 1, 0).getDate();
    var today = todayKey();
    var monthDays = 0, sum = 0, cnt = 0;
    var cells = '';

    for (var i = 0; i < first; i++) cells += '<div class="cal-cell blank"></div>';
    for (var dd = 1; dd <= days; dd++) {
      var key = yy + '-' + pad(mm + 1) + '-' + pad(dd);
      var r = ratio(key), any = hasAny(key);
      var future = key > today;
      if (!future) { sum += r; cnt++; if (any) monthDays++; }
      var style = any ? 'background:rgba(47,128,237,' + (0.20 + Math.pow(r, 1.35) * 0.72).toFixed(2) + ')' : '';
      cells += '<div class="cal-cell ' + (any ? 'has' : '') + (key === today ? ' today' : '') + (future ? ' future' : '') +
        '" style="' + style + '" data-act="cal-day" data-k="' + key + '">' + dd + '</div>';
    }
    var rate = cnt ? Math.round(sum / cnt * 100) : 0;

    return '<div class="card"><div class="cal-head"><b>' + yy + ' 年 ' + (mm + 1) + ' 月</b><div class="cal-nav">' +
      '<button data-act="cal-prev" aria-label="上个月">‹</button>' +
      '<button data-act="cal-next" aria-label="下个月" ' + (calOffset >= 0 ? 'disabled style="opacity:.35"' : '') + '>›</button></div></div>' +
      '<div class="cal-grid">' + ['一','二','三','四','五','六','日'].map(function (w) { return '<div class="cal-wd">' + w + '</div>'; }).join('') + cells + '</div>' +
      '<div class="cal-stats"><span>本月打卡 <b>' + monthDays + '</b> 天</span><span>完成率 <b>' + rate + '%</b></span></div></div>';
  }

  function barsCard() {
    var out = '<div class="card"><div class="bars">';
    var d = new Date();
    for (var i = 6; i >= 0; i--) {
      var dt = new Date(); dt.setDate(d.getDate() - i);
      var r = ratio(fmt(dt));
      var hgt = Math.round(r * 88) + 6;
      out += '<div class="bar"><i style="height:' + hgt + 'px"></i><span>' + ['日','一','二','三','四','五','六'][dt.getDay()] + '</span></div>';
    }
    return out + '</div></div>';
  }

  function monthStat(h) {
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth();
    var days = now.getDate();
    var cnt = 0;
    for (var d = 1; d <= days; d++) {
      var k = fmt(new Date(y, m, d));
      if (h.type === 'weekly') {
        var dd = S.days[k];
        if (dd && dd.counts && dd.counts[h.id]) cnt++;
      } else if (habitDone(h, S.days[k])) cnt++;
    }
    return { cnt: cnt, days: days, rate: days ? Math.round(cnt / days * 100) : 0 };
  }

  function habitOverview() {
    var hs = activeHabits();
    if (!hs.length) return '<div class="card"><div class="empty">还没有习惯</div></div>';
    var today = todayKey();
    return '<div class="card" style="padding:6px 14px">' + hs.map(function (h) {
      var st = monthStat(h);
      var doneToday = h.type === 'weekly'
        ? weekSessions(h) >= (h.target || 1)
        : habitDone(h, S.days[today]);
      return '<div class="ov-row" data-act="habit-history" data-id="' + h.id + '">' +
        '<div class="ov-em">' + h.emoji + '</div>' +
        '<div class="ov-b"><div class="ov-top"><b>' + esc(h.name) + '</b>' +
        '<span class="ov-today ' + (doneToday ? 'on' : '') + '">' + (doneToday ? '今天 ✓' : '今天未完成') + '</span></div>' +
        '<div class="ov-meta">本月 ' + st.cnt + '/' + st.days + ' 天 · ' + st.rate + '%</div>' +
        '<div class="ov-bar"><i style="width:' + st.rate + '%"></i></div></div>' +
        '<div class="ov-go">›</div></div>';
    }).join('') + '</div>';
  }

  function openHabitHistory(id) {
    var h = S.habits.filter(function (x) { return x.id === id; })[0];
    if (!h) return;
    var now = new Date(), y = now.getFullYear(), m = now.getMonth();
    var first = (new Date(y, m, 1).getDay() + 6) % 7;
    var days = new Date(y, m + 1, 0).getDate();
    var today = todayKey();
    var cells = '';
    for (var i = 0; i < first; i++) cells += '<div class="cal-cell blank"></div>';
    for (var d = 1; d <= days; d++) {
      var k = fmt(new Date(y, m, d));
      var done = h.type === 'weekly'
        ? !!(S.days[k] && S.days[k].counts && S.days[k].counts[h.id])
        : habitDone(h, S.days[k]);
      var style = done ? 'background:linear-gradient(140deg,#4FACFE,#2F80ED)' : '';
      cells += '<div class="cal-cell ' + (done ? 'has' : '') + (k === today ? ' today' : '') + (k > today ? ' future' : '') +
        '" style="' + style + '">' + d + '</div>';
    }
    var st = monthStat(h);
    var streakN = h.type === 'weekly' ? weeklyStreak(h) : habitStreak(h.id);
    openSheet(sheetTitle(h.emoji + ' ' + esc(h.name), null) +
      '<div class="ov-sum">' +
      '<div><b>' + st.cnt + '</b><span>本月完成</span></div>' +
      '<div><b>' + st.rate + '%</b><span>完成率</span></div>' +
      '<div><b>' + streakN + '</b><span>' + (h.type === 'weekly' ? '连续周' : '连续天') + '</span></div>' +
      '</div>' +
      '<div class="cal-grid" style="margin-top:16px">' +
      ['一', '二', '三', '四', '五', '六', '日'].map(function (w) { return '<div class="cal-wd">' + w + '</div>'; }).join('') +
      cells + '</div>' +
      '<div class="sheet-foot"><button class="btn primary block" data-act="sheet-close">知道了</button></div>');
  }

  function renderTimeline() {
    var keys = Object.keys(S.days).sort().reverse().slice(0, 30);
    if (!keys.length) return '<div class="card"><div class="empty">还没有记录，今天就开始吧。</div></div>';
    var total = dailyHabits().length;
    return keys.map(function (k) {
      var d = S.days[k], dt = parseKey(k);
      var done = doneCount(k);
      var todos = d.todos || [];
      var note = (d.note || '').trim();
      var q = S.quotes[k] != null ? QUOTES[S.quotes[k]] : QUOTES[dayIndex(k, QUOTES.length)];
      var isToday = k === todayKey();
      return '<div class="tl-item"><div class="tl-dot' + (hasAny(k) ? ' on' : '') + '"></div>' +
        '<div class="tl-body"><div class="tl-head"><b>' + (dt.getMonth() + 1) + '月' + dt.getDate() + '日</b>' +
        '<span>' + (isToday ? '今天' : '周' + '日一二三四五六'[dt.getDay()]) + '</span>' +
        '<em>' + done + '/' + total + '</em></div>' +
        (todos.length ? '<div class="tl-sub">✅ 待办 ' + todos.filter(function (t) { return t.done; }).length + '/' + todos.length + '</div>' : '') +
        (note ? '<div class="tl-note">' + esc(note) + '</div>' : '') +
        (q ? '<div class="tl-quote">“' + esc(q.cn) + '”<span>' + esc(q.en) + '</span></div>' : '') +
        '</div></div>';
    }).join('');
  }

  function renderLog() {
    var out = '<div class="hi"><div><div class="date">回顾</div><div class="greet">成长日志</div></div>' + coinPill() + '</div>';
    out += weeklyCard();
    out += '<div style="height:14px"></div>';
    out += '<div class="sec"><h2>各习惯总览</h2><span class="link">点开看详情</span></div>';
    out += habitOverview();
    out += calendarCard();
    out += '<div class="sec"><h2>过去 12 周</h2><span class="link">越亮打得越多</span></div>';
    out += '<div class="card"><div class="heat">' + heatCard() + '</div></div>';
    out += '<div class="sec"><h2>最近 7 天</h2></div>';
    out += barsCard();
    var vh = activeHabits().filter(function (h) { return h.type === 'value'; });
    if (vh.length) {
      out += '<div class="sec"><h2>数值趋势</h2><span class="link">最近 14 天</span></div>';
      vh.forEach(function (h) {
        out += '<div class="card" style="margin-bottom:12px"><div class="hbar-t"><b>' + h.emoji + ' ' + esc(h.name) + '</b>' +
          '<span>' + esc(h.unit || '') + '</span></div>' + trendSVG(h) + '</div>';
      });
    }
    out += '<div class="sec"><h2>冒险日志</h2><span class="link">最近 30 天</span></div>';
    out += '<div class="tl">' + renderTimeline() + '</div>';
    return out;
  }

  /* ---------------- 渲染：奖励 ---------------- */
  function lotteryCard() {
    var k = todayKey(), lot = S.lottery[k];
    if (lot) {
      var txt = lot.type === 'xp' ? (lot.v + ' 经验') : (lot.v + ' 金币');
      return '<div class="card lottery done"><div class="lot-big">🎉</div><div class="lot-txt">今天抽到了 <b>' + txt + '</b></div>' +
        '<div class="lot-sub">明天再来</div></div>';
    }
    return '<div class="card lottery"><div class="lot-big">🎁</div><div class="lot-sub">每天一次，可能抽到 10~100 金币或经验</div>' +
      '<button class="btn primary block" data-act="lottery">抽一次</button></div>';
  }

  function shopRows() {
    if (!S.shop.length) return '<div class="empty">还没有奖励，点右上角添加一个。</div>';
    return S.shop.map(function (it) {
      var can = (S.coins || 0) >= it.cost;
      return '<div class="shop-row"><div class="shop-em">' + it.emoji + '</div>' +
        '<div class="shop-b"><div class="shop-n">' + esc(it.name) + '</div><div class="shop-c">💰 ' + it.cost + '</div></div>' +
        '<button class="shop-go ' + (can ? '' : 'no') + '" data-act="redeem" data-id="' + it.id + '">' + (can ? '兑换' : '差币') + '</button>' +
        '<button class="shop-edit" data-act="shop-edit" data-id="' + it.id + '">✎</button></div>';
    }).join('');
  }

  function savingsCard() {
    var sv = S.savings;
    var pct = Math.round(clamp(sv.total / sv.goal, 0, 1) * 100);
    return '<div class="card savings"><div class="sv-top"><div><div class="sv-k">已存</div><div class="sv-v">¥' + sv.total + '</div></div>' +
      '<div class="sv-goal">目标 ¥' + sv.goal + '</div></div>' +
      '<div class="sv-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="sv-sub">每天完成全部习惯，自动存入 ¥' + sv.perDay + '</div></div>';
  }

  function milestonesRows() {
    var st = globalStreak();
    return MILESTONES.map(function (m) {
      var claimed = S.milestones.indexOf(m.days) >= 0;
      var reached = st >= m.days;
      return '<div class="ms-row ' + (claimed ? 'claimed' : reached ? 'ready' : '') + '">' +
        '<div class="ms-d">' + m.days + '<span>天</span></div>' +
        '<div class="ms-b"><div class="ms-n">' + m.name + '</div><div class="ms-c">💰 ' + m.coins + '</div></div>' +
        '<div class="ms-s">' + (claimed ? '已领取' : reached ? '可领取' : '未达成') + '</div></div>';
    }).join('');
  }

  function badgesHTML() {
    return BADGES.map(function (b) {
      var on = S.badges.indexOf(b.id) >= 0;
      return '<div class="badge ' + (on ? 'on' : '') + '" title="' + esc(b.name) + '"><em>' + b.icon + '</em><small>' + esc(b.name) + '</small></div>';
    }).join('');
  }

  function renderRewards() {
    var lv = levelInfo(S.xp);
    var out = '<div class="hi"><div><div class="date">奖励</div><div class="greet">努力有回报</div></div>' +
      '<button class="lvl" data-act="tab" data-tab="today"><i>⚡</i>Lv.' + lv.lvl + '</button></div>';

    out += '<div class="coin-hero"><div class="coin-num">💰 ' + (S.coins || 0) + '</div>' +
      '<div class="coin-txt">打卡 +5 · 挑战 +15 · 完美一天 +20</div></div>';

    out += '<div class="sec"><h2>每日转盘</h2><span class="link">一天一次</span></div>' + lotteryCard();

    out += '<div class="sec"><h2>奖励商店</h2><span class="link" data-act="shop-add">＋ 新奖励</span></div>' +
      '<div class="card list" style="padding:6px 14px">' + shopRows() + '</div>';

    out += '<div class="sec"><h2>兑换记录</h2><span class="link">' + S.redeems.length + ' 次</span></div>' +
      '<div class="card">' + (S.redeems.length ? S.redeems.slice(0, 30).map(function (r) {
        var dt = new Date(r.at);
        return '<div class="rd-row"><span class="rd-em">' + r.emoji + '</span><div class="rd-b">' +
          '<div class="rd-n">' + esc(r.name) + '</div><div class="rd-t">' +
          (dt.getMonth() + 1) + '月' + dt.getDate() + '日 ' + pad(dt.getHours()) + ':' + pad(dt.getMinutes()) + '</div></div>' +
          '<span class="rd-c">-' + r.cost + ' 币</span></div>';
      }).join('') : '<div class="empty">还没有兑换过，攒够金币来换一个</div>') + '</div>';

    out += '<div class="sec"><h2>存钱罐</h2><span class="link" data-act="savings-edit">设置</span></div>' + savingsCard();

    out += '<div class="sec"><h2>里程碑</h2><span class="link">' + S.milestones.length + '/' + MILESTONES.length + '</span></div>' +
      '<div class="card" style="padding:6px 14px">' + milestonesRows() + '</div>';

    out += '<div class="sec"><h2>成就</h2><span class="link">' + S.badges.length + '/' + BADGES.length + '</span></div>' +
      '<div class="card"><div class="badges">' + badgesHTML() + '</div></div>';
    return out;
  }

  /* ---------------- 渲染：我的 ---------------- */
  function renderMe() {
    var lv = levelInfo(S.xp), t = totals();
    var days = Object.keys(S.days).length;
    var out = '<div class="hi"><div><div class="date">设置</div><div class="greet">我的</div></div>' + coinPill() + '</div>';

    out += '<div class="card profile"><div class="avatar">' + (S.name ? '🙂' : '🌟') + '</div>' +
      '<div style="flex:1"><div class="n">' + (S.name ? esc(S.name) : '未命名') + '</div>' +
      '<div class="s">Lv.' + lv.lvl + ' · ' + S.xp + ' XP · 记录 ' + days + ' 天</div></div>' +
      '<button class="btn ghost" style="height:38px;padding:0 12px;font-size:13px" data-act="edit-name">改名</button></div>';

    out += '<div class="sec"><h2>习惯管理</h2><span class="link" data-act="habit-new">＋ 新建</span></div><div class="card list">';
    if (!activeHabits().length) out += '<div class="empty">还没有习惯</div>';
    activeHabits().forEach(function (h) {
      var hint = h.type === 'weekly' ? ('🔥 ' + weeklyStreak(h) + ' 周') : ('🔥 ' + habitStreak(h.id) + ' 天');
      var typeName = h.type === 'weekly' ? '每周 ' + (h.target || 1) + ' 次'
        : h.type === 'count' ? '每天 ' + (h.target || 1) + (h.unit || '') + ' ×'
        : h.type === 'value' ? '记录' + (h.unit || '数值') : '';
      out += '<div class="row" data-act="habit-edit" data-id="' + h.id + '"><span class="em">' + h.emoji + '</span>' +
        '<span class="g">' + esc(h.name) + (typeName ? '<div style="font-size:11px;color:#9c8b76;margin-top:2px">' + typeName + '</div>' : '') +
        '</span><span class="hint">' + hint + ' ›</span></div>';
    });
    out += '</div>';

    var lastExp = S.settings && S.settings.lastExport;
    var expTxt = !lastExp ? '建议每周导出一次' : (Math.floor((Date.now() - lastExp) / DAY) === 0 ? '今天已备份' : Math.floor((Date.now() - lastExp) / DAY) + ' 天前备份');
    out += '<div class="sec"><h2>数据</h2></div><div class="card list">' +
      '<div class="row" data-act="export"><span class="em">⬇️</span><span class="g">导出备份</span><span class="hint">JSON 文件</span></div>' +
      '<div class="row" data-act="copy-backup"><span class="em">📋</span><span class="g">复制备份</span><span class="hint">粘到微信/备忘录</span></div>' +
      '<div class="row" data-act="restore-backup"><span class="em">📥</span><span class="g">粘贴恢复</span><span class="hint">换手机用</span></div>' +
      '<div class="row" data-act="import"><span class="em">⬆️</span><span class="g">导入备份</span><span class="hint">覆盖当前数据</span></div>' +
      '<div class="row" data-act="reset"><span class="em">🗑️</span><span class="g" style="color:#D6335A">清空所有数据</span><span class="hint">不可恢复</span></div></div>' +
      '<div class="empty" style="padding:8px 4px 0;text-align:left">' + expTxt + '。数据只在这台手机的浏览器里，换手机或清缓存前记得先导出。</div>';

    var muted = !!(S.settings && S.settings.muted);
    out += '<div class="sec"><h2>设置</h2></div><div class="card list">' +
      '<div class="row" data-act="toggle-sound"><span class="em">' + (muted ? '🔇' : '🔊') + '</span>' +
      '<span class="g">音效</span><span class="hint">' + (muted ? '已关闭' : '已开启') + ' ›</span></div>' +
      '<div class="row" data-act="force-update"><span class="em">🔄</span><span class="g">检查更新</span>' +
      '<span class="hint">清缓存重载 ›</span></div></div>';

    var isiOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    out += '<div class="sec"><h2>装到桌面</h2></div><div class="card">' +
      (deferredPrompt ? '<button class="btn primary block" data-act="install">📲 添加到手机桌面</button>' : '') +
      '<div class="empty" style="text-align:left;padding:' + (deferredPrompt ? '12px 2px 2px' : '0') + '">' +
      (isiOS
        ? 'iPhone：用 Safari 打开 → 点底部「分享」→「添加到主屏幕」。'
        : '安卓 Chrome：右上角 ⋮ →「安装应用」／「添加到主屏幕」。') +
      '<br>装成 App 后可以离线打开，数据也不会被系统清掉。</div></div>';

    var syncHint = '未开启';
    if (SYNC) {
      var ls = (S.settings && S.settings.lastSync) || 0;
      syncHint = ls ? ('上次 ' + Math.max(0, Math.round((Date.now() - ls) / 60000)) + ' 分钟前') : '等待同步';
    }
    out += '<div class="sec"><h2>云同步</h2></div><div class="card list">' +
      '<div class="row"><span class="em">' + (SYNC ? '☁️' : '🌫️') + '</span><span class="g">云端备份</span>' +
      '<span class="hint">' + (SYNC ? '已连接' : '未开启') + '</span></div>' +
      '<div class="row"><span class="em">📡</span><span class="g">同步状态</span><span class="hint">' + syncHint + '</span></div>' +
      (SYNC ? '<div class="row" data-act="sync-now"><span class="em">🔄</span><span class="g">立即同步</span><span class="hint">手动上传一次 ›</span></div>' : '') +
      '</div>' +
      '<div class="empty" style="padding:8px 4px 0;text-align:left">' +
      (SYNC ? '数据自动存到你的 GitHub 私有仓库，浏览器清空后重新打开会自动拉回来。'
            : '用带 #s= 的专属链接打开即可开启云端备份。') + '</div>';

    var lastTxt;
    if (!prevOpenAt) lastTxt = '无记录（可能被浏览器清理过，或第一次打开）';
    else {
      var mins = Math.round((Date.now() - prevOpenAt) / 60000);
      lastTxt = mins < 1 ? '刚刚' : mins < 60 ? (mins + ' 分钟前') : (Math.round(mins / 60) + ' 小时前');
    }
    out += '<div class="sec"><h2>存储体检</h2></div><div class="card list">' +
      '<div class="row"><span class="em">' + (storageOK ? '✅' : '⚠️') + '</span><span class="g">存储状态</span>' +
      '<span class="hint">' + (storageOK ? '正常' : '不可用') + '</span></div>' +
      '<div class="row"><span class="em">🕒</span><span class="g">上次打开</span><span class="hint">' + lastTxt + '</span></div>' +
      '</div>' +
      '<div class="empty" style="padding:8px 4px 0;text-align:left">' +
      '如果每次打开这里都显示「无记录」，说明这个浏览器把网页数据清掉了——换浏览器或装到桌面才能解决。' +
      '</div>';

    out += '<div class="sec"><h2>关于</h2></div><div class="card"><div class="empty" style="text-align:left;padding:4px 2px">' +
      '自律打卡 v6.0<br>所有数据只存在这台手机的浏览器里，不上传任何服务器。<br>' +
      '</div></div>';
    return out;
  }

  /* ---------------- 渲染调度 ---------------- */
  var view = $('#view');
  function render() {
    var html = tab === 'today' ? renderToday()
      : tab === 'log' ? renderLog()
      : tab === 'rewards' ? renderRewards()
      : renderMe();
    view.innerHTML = html;
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-tab') === tab);
    });
  }
  function switchTab(t) {
    if (tab === t) return;
    tab = t;
    render();
    var v = $('#view');
    if (v) {
      v.classList.remove('switch');
      void v.offsetWidth;
      v.classList.add('switch');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- 交互：打卡 ---------------- */
  function vibrate(ms) { if (navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} } }

  function afterChange(prevLevel, opts) {
    var d = day(todayKey()), hs = dailyHabits();
    if (hs.length && hs.every(function (x) { return habitDone(x, d); }) && !d.perfectBonus) {
      d.perfectBonus = true;
      S.xp += 20;
      S.coins = (S.coins || 0) + 20;
      if (S.savings) S.savings.total = Math.round((S.savings.total + S.savings.perDay) * 100) / 100;
      sfx('goal');
      setTimeout(function () { toast('完美的一天 · +20 XP +20 币', true); }, 300);
    }
    if (opts && typeof opts.coins === 'number') {
      S.coins = Math.max(0, (S.coins || 0) + opts.coins);
    }
    save();
    if (opts && opts.el) {
      var r = opts.el.getBoundingClientRect();
      burst(r.right - 26, r.top + Math.min(r.height / 2, 28));
      if (opts.xp) floatXp(r.right - 46, r.top + 2, opts.xp);
      if (opts.coins > 0) floatXp(r.right - 96, r.top + 18, '+' + opts.coins + ' 币');
    }
    if (opts && opts.sound) sfx(opts.sound);
    if (opts && opts.spark) spark();
    if (opts && opts.msg) toast(opts.msg);
    if (opts && opts.quote) showDailyQuote();
    checkMilestones();
    awardBadges();
    var lv = levelInfo(S.xp);
    if (lv.lvl > prevLevel) setTimeout(function () { levelUpOverlay(lv.lvl); }, 520);
    render();
  }

  function toggleCheck(id, el) {
    var k = todayKey(), d = day(k);
    var h = S.habits.filter(function (x) { return x.id === id; })[0];
    if (!h) return;
    var prevLevel = levelInfo(S.xp).lvl;
    var was = !!d.checks[id];
    if (was) {
      delete d.checks[id];
      S.xp = Math.max(0, S.xp - 10);
    } else {
      d.checks[id] = true;
      S.xp += 10;
      vibrate(14);
    }
    var firstToday = S.quotes[todayKey()] == null;
    var draw = S.draw[todayKey()];
    var dbl = !!(draw && draw.type === 'double' && draw.habitId === id);
    afterChange(prevLevel, was
      ? { sound: 'undo', coins: -5 }
      : { el: el, msg: dbl ? '+10 XP · 双倍 +10 币' : '+10 XP · +5 币', xp: '+10', sound: 'check', coins: dbl ? 10 : 5, quote: firstToday, spark: true });
  }

  function incCount(id, delta, el) {
    var d = day(todayKey());
    var h = S.habits.filter(function (x) { return x.id === id; })[0];
    if (!h) return;
    var prevLevel = levelInfo(S.xp).lvl;
    var cur = d.counts[id] || 0;
    var nxt = Math.max(0, cur + delta);
    if (nxt === cur) return;
    var tgt = h.target || 1;
    var wasDone = cur >= tgt;
    d.counts[id] = nxt;
    if (delta > 0) { S.xp += 2; vibrate(10); }
    else { S.xp = Math.max(0, S.xp - 2); }
    var nowDone = nxt >= tgt;
    if (!wasDone && nowDone) {
      if (!d.countBonus) d.countBonus = {};
      d.countBonus[id] = 1;
      S.xp += 6;
      setTimeout(function () { toast('目标达成 +6 XP', true); }, 260);
    } else if (wasDone && !nowDone) {
      S.xp = Math.max(0, S.xp - 6);
    }
    afterChange(prevLevel, delta > 0
      ? { el: el, xp: '+2', sound: 'check', coins: 1, spark: true }
      : { sound: 'undo', coins: -1 });
  }

  function addSession(id, delta, el) {
    var d = day(todayKey());
    var h = S.habits.filter(function (x) { return x.id === id; })[0];
    if (!h) return;
    var prevLevel = levelInfo(S.xp).lvl;
    var cur = d.counts[id] || 0;
    var nxt = Math.max(0, cur + delta);
    if (nxt === cur) return;
    var before = weekSessions(h);
    d.counts[id] = nxt;
    if (delta > 0) { S.xp += 10; vibrate(14); }
    else { S.xp = Math.max(0, S.xp - 10); }
    var after = weekSessions(h), tgt = h.target || 1, wk = weekKey();
    if (!S.weekBonus) S.weekBonus = {};
    var bkey = wk + ':' + id;
    if (before < tgt && after >= tgt && !S.weekBonus[bkey]) {
      S.weekBonus[bkey] = 1; S.xp += 20;
      sfx('goal');
      setTimeout(function () { toast('本周目标达成 +20 XP', true); }, 280);
    } else if (before >= tgt && after < tgt && S.weekBonus[bkey]) {
      delete S.weekBonus[bkey];
      S.xp = Math.max(0, S.xp - 20);
    }
    afterChange(prevLevel, delta > 0
      ? { el: el, msg: '+10 XP · +10 币', xp: '+10', sound: 'check', coins: 10, spark: true }
      : { sound: 'undo', coins: -10 });
  }

  function openValueSheet(id) {
    var h = S.habits.filter(function (x) { return x.id === id; })[0];
    if (!h) return;
    var d = day(todayKey());
    var v = d.values[id];
    openSheet(sheetTitle(h.emoji + ' ' + esc(h.name), '记一笔今天的' + (h.unit || '数值') + '，之后可以随时改。') +
      '<div class="field"><label>数值' + (h.unit ? '（' + esc(h.unit) + '）' : '') + '</label>' +
      '<input id="v-input" type="number" step="any" inputmode="decimal" value="' + (v == null ? '' : v) + '" placeholder="例如 62.5"></div>' +
      '<div class="sheet-foot"><button class="btn ghost" data-act="sheet-close">取消</button>' +
      '<button class="btn primary" data-act="value-save" data-id="' + id + '">保存</button></div>');
    setTimeout(function () { var i = $('#v-input'); if (i) i.focus(); }, 240);
  }

  function saveValue(id) {
    var h = S.habits.filter(function (x) { return x.id === id; })[0];
    var el = $('#v-input');
    if (!h || !el) return;
    var raw = String(el.value).trim();
    var num = parseFloat(raw);
    if (!isFinite(num)) { toast('请填一个数字'); el.focus(); return; }
    var d = day(todayKey());
    var first = d.values[id] == null;
    var prevLevel = levelInfo(S.xp).lvl;
    d.values[id] = num;
    if (first) { S.xp += 10; vibrate(14); }
    closeSheet();
    afterChange(prevLevel, first ? { msg: '+10 XP · +5 币', sound: 'check', coins: 5, spark: true } : { sound: 'undo' });
  }

  function awardBadges() {
    var t = totals();
    var earned = BADGES.filter(function (b) { try { return b.test(t); } catch (e) { return false; } }).map(function (b) { return b.id; });
    var fresh = earned.filter(function (id) { return S.badges.indexOf(id) < 0; });
    if (fresh.length) {
      S.badges = S.badges.concat(fresh);
      save();
      fresh.forEach(function (id, i) {
        var b = BADGES.filter(function (x) { return x.id === id; })[0];
        setTimeout(function () { achievementPopup(b); }, 700 + i * 1600);
      });
    }
  }

  /* ---------------- 粒子 ---------------- */
  var cv = $('#fx'), ctx = cv.getContext('2d');
  var parts = [], raf = null;
  function sizeFx() {
    var dpr = window.devicePixelRatio || 1;
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  sizeFx(); addEventListener('resize', sizeFx);
  function burst(x, y) {
    var colors = ['#4FACFE', '#2F80ED', '#7CC7FF', '#34D399', '#F5A623', '#ffffff'];
    for (var i = 0; i < 26; i++) {
      var a = Math.random() * Math.PI * 2, sp = 1.5 + Math.random() * 4;
      parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5, l: 1, s: 2 + Math.random() * 3, c: colors[i % colors.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3 });
    }
    if (!raf) loop();
  }
  function loop() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.vy += 0.14; p.x += p.vx; p.y += p.vy; p.vx *= 0.99; p.l -= 0.014; p.rot += p.vr;
      if (p.l > 0) {
        ctx.save(); ctx.globalAlpha = Math.max(p.l, 0); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 1.7); ctx.restore();
      }
    }
    parts = parts.filter(function (p) { return p.l > 0; });
    if (parts.length) raf = requestAnimationFrame(loop);
    else { raf = null; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  /* ---------------- Toast ---------------- */
  function toast(msg, gold) {
    var root = $('#toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast' + (gold ? ' gold' : '');
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { el.remove(); }, 2500);
  }

  /* ---------------- 音效 ---------------- */
  var audioCtx = null;
  function ac() {
    if (S.settings && S.settings.muted) return null;
    try {
      if (!audioCtx) {
        var Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (e) { return null; }
  }
  function tone(freq, at, dur, type, vol) {
    var c = ac();
    if (!c) return;
    var t0 = c.currentTime + at;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol == null ? 0.15 : vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.03);
  }
  function sfx(kind) {
    if (kind === 'check') {
      tone(880, 0, 0.10, 'sine', 0.16);
      tone(1318.5, 0.055, 0.16, 'sine', 0.13);
    } else if (kind === 'undo') {
      tone(392, 0, 0.09, 'sine', 0.09);
      tone(294, 0.05, 0.12, 'sine', 0.08);
    } else if (kind === 'goal') {
      [523.3, 659.3, 784, 1046.5].forEach(function (f, i) { tone(f, i * 0.075, 0.22, 'triangle', 0.13); });
    } else if (kind === 'level') {
      [523.3, 659.3, 784, 1046.5, 1318.5].forEach(function (f, i) { tone(f, i * 0.085, 0.3, 'square', 0.06); });
    } else if (kind === 'achv') {
      [784, 987.8, 1174.7, 1568].forEach(function (f, i) { tone(f, i * 0.09, 0.28, 'triangle', 0.11); });
    } else if (kind === 'flip') {
      tone(600, 0, 0.06, 'square', 0.05);
      tone(900, 0.12, 0.06, 'square', 0.05);
      tone(1200, 0.24, 0.08, 'square', 0.05);
    } else if (kind === 'spin') {
      for (var i = 0; i < 14; i++) tone(1200 - i * 55, i * 0.09, 0.05, 'square', 0.035);
    } else if (kind === 'win') {
      [659.3, 784, 987.8, 1318.5].forEach(function (f, i) { tone(f, i * 0.07, 0.3, 'triangle', 0.13); });
    }
  }

  /* ---------------- 升级 / 成就 / 飘字 ---------------- */
  function floatXp(x, y, text) {
    var el = document.createElement('div');
    el.className = 'floatxp';
    el.textContent = text;
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 950);
  }
  function levelUpOverlay(lvl) {
    var el = document.createElement('div');
    el.className = 'levelup';
    el.innerHTML = '<div class="lu-card"><div class="lu-title">LEVEL UP</div>' +
      '<div class="lu-num">' + lvl + '</div><div class="lu-sub">等级提升 · 继续保持</div></div>';
    document.body.appendChild(el);
    sfx('level');
    burst(innerWidth / 2, innerHeight / 2);
    setTimeout(function () { el.classList.add('out'); }, 1500);
    setTimeout(function () { el.remove(); }, 1950);
  }
  function achievementPopup(b) {
    var el = document.createElement('div');
    el.className = 'achv';
    el.innerHTML = '<div class="achv-card"><div class="achv-icon">' + b.icon + '</div>' +
      '<div class="achv-k">解锁成就</div><div class="achv-name">' + esc(b.name) + '</div></div>';
    document.body.appendChild(el);
    sfx('achv');
    burst(innerWidth / 2, innerHeight / 2);
    setTimeout(function () { el.remove(); }, 2400);
  }

  function dayIndex(key, len) {
    var h = 0;
    for (var i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
    return h % len;
  }
  function todayChallenge() { return CHALLENGES[dayIndex('c' + todayKey(), CHALLENGES.length)]; }

  var lastSpark = -1;
  function spark() {
    var i = Math.floor(Math.random() * SPARKS.length);
    if (i === lastSpark) i = (i + 1) % SPARKS.length;
    lastSpark = i;
    var s = SPARKS[i];
    var el = document.createElement('div');
    el.className = 'spark';
    el.innerHTML = '<b>' + s.cn + '</b><span>' + s.en + '</span>';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 1500);
  }

  function showDailyQuote() {
    var k = todayKey();
    if (S.quotes[k] == null) { S.quotes[k] = dayIndex(k, QUOTES.length); save(); }
    var q = QUOTES[S.quotes[k]];
    var old = document.querySelector('.qm');
    if (old) old.remove();
    var el = document.createElement('div');
    el.className = 'qm';
    el.innerHTML = '<div class="qm-card"><div class="qm-k">TODAY · 今日一句</div>' +
      '<div class="qm-cn">' + esc(q.cn) + '</div><div class="qm-en">' + esc(q.en) + '</div>' +
      '<button class="btn primary block" data-act="quote-close">收下</button></div>';
    document.body.appendChild(el);
    sfx('achv');
  }

  function checkMilestones() {
    var st = globalStreak();
    var fresh = MILESTONES.filter(function (m) { return st >= m.days && S.milestones.indexOf(m.days) < 0; });
    if (!fresh.length) return;
    fresh.forEach(function (m) { S.milestones.push(m.days); S.coins = (S.coins || 0) + m.coins; });
    save();
    fresh.forEach(function (m, i) {
      setTimeout(function () {
        achievementPopup({ icon: '🏅', name: m.name + ' · +' + m.coins + ' 币' });
      }, 800 + i * 1800);
    });
  }

  /* ---------------- 弹层 ---------------- */
  var sheetRoot = $('#sheet-root');
  function closeSheet() { sheetRoot.innerHTML = ''; document.body.style.overflow = ''; }
  function openSheet(html) {
    sheetRoot.innerHTML = '<div class="mask" data-act="sheet-close"></div><div class="sheet">' + html + '</div>';
    document.body.style.overflow = 'hidden';
  }
  function sheetTitle(t, d) {
    return '<div class="handle"></div><h3>' + t + '</h3>' + (d ? '<p class="desc">' + d + '</p>' : '');
  }

  var sheetEmoji = '🎯';
  var sheetType = 'check';
  function typeSeg() {
    var opts = [['check', '✔ 每天一次'], ['count', '＋ 每天计数'], ['weekly', '🗓 每周 N 次'], ['value', '# 记数字']];
    return '<div class="seg">' + opts.map(function (o) {
      return '<button class="seg-item ' + (sheetType === o[0] ? 'on' : '') + '" data-act="h-type" data-t="' + o[0] + '">' + o[1] + '</button>';
    }).join('') + '</div>';
  }
  function syncTypeFields() {
    var ft = $('#f-target'), fu = $('#f-unit');
    var isCountish = sheetType === 'count' || sheetType === 'weekly';
    if (ft) ft.hidden = !isCountish;
    if (fu) fu.hidden = sheetType === 'check' || sheetType === 'weekly';
    var lbl = $('#f-target-label');
    if (lbl) lbl.textContent = sheetType === 'weekly' ? '每周目标次数' : '每天目标次数';
  }
  function openHabitSheet(id) {
    var h = id ? S.habits.filter(function (x) { return x.id === id; })[0] : null;
    sheetEmoji = h ? h.emoji : '🎯';
    sheetType = h ? (h.type || 'check') : 'check';
    var html = sheetTitle(h ? '编辑习惯' : '新习惯', '名字取得具体一点：运动 30 分钟，比「多运动」更容易做到。') +
      '<div class="field"><label>打卡方式</label>' + typeSeg() + '</div>' +
      '<div class="field"><label>习惯名称</label><input id="h-name" maxlength="18" value="' + (h ? esc(h.name) : '') + '" placeholder="例如：阅读 20 页"></div>' +
      '<div class="field" id="f-target" ' + ((sheetType === 'count' || sheetType === 'weekly') ? '' : 'hidden') + '><label id="f-target-label">' + (sheetType === 'weekly' ? '每周目标次数' : '每天目标次数') + '</label>' +
      '<input id="h-target" type="number" min="1" step="1" inputmode="numeric" value="' + (h && h.target ? h.target : 1) + '"></div>' +
      '<div class="field" id="f-unit" ' + ((sheetType === 'check' || sheetType === 'weekly') ? 'hidden' : '') + '><label>单位（可不填）</label>' +
      '<input id="h-unit" maxlength="6" value="' + (h && h.unit ? esc(h.unit) : '') + '" placeholder="例如 杯 / kg / 小时"></div>' +
      '<div class="field"><label>选个图标</label><div class="emoji-grid">' +
      EMOJIS.map(function (e) { return '<button class="emoji-cell ' + (e === sheetEmoji ? 'on' : '') + '" data-act="pick-emoji" data-e="' + e + '">' + e + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="sheet-foot">' +
      (h ? '<button class="btn danger" data-act="habit-del" data-id="' + h.id + '">删除</button>' : '') +
      '<button class="btn primary" data-act="habit-save" data-id="' + (h ? h.id : '') + '">保存</button></div>';
    openSheet(html);
    setTimeout(function () { var i = $('#h-name'); if (i && !h) i.focus(); }, 220);
  }
  function saveHabit(id) {
    var nameEl = $('#h-name');
    var name = (nameEl ? nameEl.value : '').trim();
    if (!name) { toast('先写个习惯名字'); if (nameEl) nameEl.focus(); return; }
    var tgtEl = $('#h-target'), unitEl = $('#h-unit');
    var target = (sheetType === 'count' || sheetType === 'weekly') ? Math.max(1, Math.round(parseFloat(tgtEl && tgtEl.value) || 1)) : 1;
    var unit = (unitEl && unitEl.value || '').trim().slice(0, 6);
    if (id) {
      var h = S.habits.filter(function (x) { return x.id === id; })[0];
      if (h) { h.name = name; h.emoji = sheetEmoji; h.type = sheetType; h.target = target; h.unit = unit; }
    } else {
      S.habits.push({ id: uid(), name: name, emoji: sheetEmoji, type: sheetType, target: target, unit: unit, createdAt: Date.now(), archived: false });
    }
    save(); closeSheet(); render(); toast(id ? '已保存' : '已添加');
  }
  function deleteHabit(id) {
    S.habits = S.habits.filter(function (x) { return x.id !== id; });
    save(); closeSheet(); render(); toast('已删除');
  }

  var shopEmoji = '🎁';
  var SHOP_ICONS = ['🎁','🧋','📺','📚','🍰','🎮','🎬','🛍️','🍔','☕','🎧','🏖️'];
  function openShopSheet(id) {
    var it = id ? S.shop.filter(function (x) { return x.id === id; })[0] : null;
    shopEmoji = it ? it.emoji : '🎁';
    openSheet(sheetTitle(it ? '编辑奖励' : '新奖励', '给自己设一个想买、想做的事，用金币来兑换。') +
      '<div class="field"><label>奖励名称</label><input id="s-name" maxlength="16" value="' + (it ? esc(it.name) : '') + '" placeholder="例如：一杯奶茶"></div>' +
      '<div class="field"><label>需要多少金币</label><input id="s-cost" type="number" min="1" step="1" inputmode="numeric" value="' + (it ? it.cost : 30) + '"></div>' +
      '<div class="field"><label>图标</label><div class="emoji-grid">' +
      SHOP_ICONS.map(function (e) { return '<button class="emoji-cell ' + (e === shopEmoji ? 'on' : '') + '" data-act="pick-emoji" data-e="' + e + '">' + e + '</button>'; }).join('') +
      '</div></div>' +
      '<div class="sheet-foot">' + (it ? '<button class="btn danger" data-act="shop-del" data-id="' + it.id + '">删除</button>' : '') +
      '<button class="btn primary" data-act="shop-save" data-id="' + (it ? it.id : '') + '">保存</button></div>');
    setTimeout(function () { var i = $('#s-name'); if (i && !it) i.focus(); }, 220);
  }
  function saveShop(id) {
    var n = $('#s-name'), c = $('#s-cost');
    var name = (n ? n.value : '').trim();
    var cost = Math.max(1, Math.round(parseFloat(c && c.value) || 1));
    if (!name) { toast('先写一个奖励名字'); if (n) n.focus(); return; }
    if (id) {
      var it = S.shop.filter(function (x) { return x.id === id; })[0];
      if (it) { it.name = name; it.cost = cost; it.emoji = shopEmoji; }
    } else {
      S.shop.push({ id: uid(), name: name, emoji: shopEmoji, cost: cost });
    }
    save(); closeSheet(); render(); toast('已保存');
  }
  function openSavingsSheet() {
    openSheet(sheetTitle('存钱罐设置', '每完成一天的全部习惯，就自动往罐子里存一笔；攒到目标就去兑现。') +
      '<div class="field"><label>每天存多少（元）</label><input id="sv-day" type="number" min="1" step="1" inputmode="numeric" value="' + S.savings.perDay + '"></div>' +
      '<div class="field"><label>目标金额（元）</label><input id="sv-goal" type="number" min="10" step="10" inputmode="numeric" value="' + S.savings.goal + '"></div>' +
      '<div class="sheet-foot"><button class="btn ghost" data-act="sheet-close">取消</button><button class="btn primary" data-act="savings-save">保存</button></div>');
  }
  function saveSavings() {
    var dEl = $('#sv-day'), gEl = $('#sv-goal');
    S.savings.perDay = Math.max(1, Math.round(parseFloat(dEl && dEl.value) || 5));
    S.savings.goal = Math.max(10, Math.round(parseFloat(gEl && gEl.value) || 200));
    save(); closeSheet(); render(); toast('已保存');
  }
  function doLottery() {
    var k = todayKey();
    if (S.lottery[k]) { toast('今天抽过了，明天再来'); return; }
    var prizes = [
      { type: 'coin', v: 10 }, { type: 'coin', v: 20 }, { type: 'coin', v: 30 }, { type: 'coin', v: 50 },
      { type: 'xp', v: 30 }, { type: 'coin', v: 100 }, { type: 'coin', v: 15 }, { type: 'xp', v: 20 }
    ];
    var idx = Math.floor(Math.random() * prizes.length);
    var prize = prizes[idx];
    var el = document.createElement('div');
    el.className = 'wheelwrap';
    el.innerHTML = '<div class="stage"><div class="wheel" id="wheel"></div><div class="needle">▼</div></div>' +
      '<div class="whl-tip">转动中…</div>';
    document.body.appendChild(el);
    var wheel = el.querySelector('#wheel');
    var target = 360 * 5 + (360 - (idx * 45 + 22.5));
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { wheel.style.transform = 'rotate(' + target + 'deg)'; });
    });
    sfx('spin');
    setTimeout(function () {
      S.lottery[k] = prize;
      if (prize.type === 'coin') S.coins = (S.coins || 0) + prize.v;
      else S.xp += prize.v;
      save();
      sfx('win');
      burst(innerWidth / 2, innerHeight / 2);
      el.querySelector('.whl-tip').textContent = '抽到 ' + (prize.type === 'coin' ? prize.v + ' 金币' : prize.v + ' 经验') + '！';
      setTimeout(function () {
        el.remove();
        toast(prize.type === 'coin' ? ('抽到 ' + prize.v + ' 金币！') : ('抽到 ' + prize.v + ' 经验！'), true);
        render();
      }, 1300);
    }, 3350);
  }
  function redeemShop(id) {
    var it = S.shop.filter(function (x) { return x.id === id; })[0];
    if (!it) return;
    if ((S.coins || 0) < it.cost) { sfx('undo'); toast('还差 ' + (it.cost - (S.coins || 0)) + ' 金币'); return; }
    S.coins -= it.cost;
    S.redeems.unshift({ id: uid(), name: it.name, emoji: it.emoji, cost: it.cost, at: Date.now() });
    save(); sfx('goal');
    burst(innerWidth / 2, innerHeight * 0.45);
    toast('兑现成功：' + it.name, true);
    render();
  }

  function drawCard() {
    var k = todayKey();
    if (S.draw[k]) { toast('今天已经抽过了'); return; }
    var N = 5;
    var overlay = document.createElement('div');
    overlay.className = 'pickfx';
    overlay.innerHTML = '<div class="pick-tip">洗牌中…</div><div class="pick-stage" id="pickstage"></div>';
    document.body.appendChild(overlay);
    var stage = overlay.querySelector('#pickstage');
    var tip = overlay.querySelector('.pick-tip');
    var cards = [];

    for (var i = 0; i < N; i++) {
      (function (i) {
        var c = document.createElement('div');
        c.className = 'pcard';
        c.innerHTML = '<div class="pface pback">🃏</div><div class="pface pfront"></div>';
        c.style.transform = 'translate(0px,0px) rotate(' + (Math.random() * 8 - 4) + 'deg)';
        c.style.zIndex = i;
        c.addEventListener('click', function () { pick(c); });
        stage.appendChild(c);
        cards.push(c);
      })(i);
    }
    sfx('flip');
    cards.forEach(function (c, i) {
      setTimeout(function () { c.classList.add('shaking'); }, i * 80);
      setTimeout(function () { c.classList.remove('shaking'); }, i * 80 + 520);
    });
    setTimeout(function () {
      cards.forEach(function (c, i) {
        var off = (i - (N - 1) / 2) * 54;
        var rot = (i - (N - 1) / 2) * 8;
        c.style.transform = 'translateX(' + off + 'px) rotate(' + rot + 'deg)';
      });
      tip.textContent = '选一张，翻开它';
    }, 1200);

    function pick(card) {
      if (stage.dataset.picked) return;
      stage.dataset.picked = '1';
      cards.forEach(function (c) { if (c !== card) c.classList.add('dim'); });
      var hs = activeHabits(), r = Math.random(), res;
      if (hs.length && r < 0.6) {
        var h = hs[Math.floor(Math.random() * hs.length)];
        res = { type: 'double', habitId: h.id, name: h.name, emoji: h.emoji };
      } else if (r < 0.9) {
        res = { type: 'coin', v: 30 };
        S.coins = (S.coins || 0) + 30;
      } else {
        res = { type: 'xp', v: 50 };
        S.xp += 50;
      }
      S.draw[k] = res;
      save();
      var icon = res.type === 'double' ? '⭐' : res.type === 'coin' ? '💰' : '⚡';
      var title = res.type === 'double' ? '双倍卡' : res.type === 'coin' ? ('+' + res.v + ' 金币') : ('+' + res.v + ' 经验');
      var sub = res.type === 'double' ? ('「' + res.name + '」今天金币翻倍') : '已到账';
      card.querySelector('.pfront').innerHTML = '<div class="f-e">' + icon + '</div><b>' + title + '</b><span>' + esc(sub) + '</span>';
      card.classList.add('picked');
      sfx('flip');
      setTimeout(function () { burst(innerWidth / 2, innerHeight / 2 - 40); sfx('win'); }, 500);
      setTimeout(function () {
        tip.textContent = '';
        var btn = document.createElement('button');
        btn.className = 'pick-done';
        btn.textContent = res.type === 'double' ? ('收下：' + res.name + ' 双倍') : ('收下 ' + title);
        btn.addEventListener('click', function () {
          overlay.remove();
          toast(title, true);
          render();
        });
        overlay.appendChild(btn);
      }, 850);
    }
  }

  function weekInfo() {
    var start = weekStart(new Date());
    var today = todayKey();
    var cnt = 0, sum = 0, perfect = 0, checks = 0, bestK = '', bestR = -1;
    for (var i = 0; i < 7; i++) {
      var dt = new Date(start); dt.setDate(start.getDate() + i);
      var k = fmt(dt);
      if (k > today) break;
      var r = ratio(k);
      cnt++; sum += r;
      if (r > bestR) { bestR = r; bestK = k; }
      var dd = S.days[k];
      if (dd && dd.perfectBonus) perfect++;
      checks += doneCount(k);
    }
    var per = activeHabits().map(function (h) {
      var n = 0;
      for (var j = 0; j < 7; j++) {
        var dt2 = new Date(start); dt2.setDate(start.getDate() + j);
        var k2 = fmt(dt2); if (k2 > today) break;
        if (habitDone(h, S.days[k2])) n++;
      }
      return { h: h, n: n };
    }).sort(function (a, b) { return b.n - a.n; });
    var endD = new Date(start); endD.setDate(start.getDate() + 6);
    var pStart = new Date(start); pStart.setDate(pStart.getDate() - 7);
    var pSum = 0;
    for (var p = 0; p < 7; p++) {
      var pd = new Date(pStart); pd.setDate(pStart.getDate() + p);
      pSum += ratio(fmt(pd));
    }
    return {
      start: start, end: endD, rate: cnt ? Math.round(sum / cnt * 100) : 0, days: cnt,
      perfect: perfect, checks: checks, bestK: bestK, bestR: Math.max(bestR, 0), per: per,
      prevRate: Math.round(pSum / 7 * 100)
    };
  }

  function weeklyCard() {
    var w = weekInfo();
    var bestTxt = w.bestK ? ((parseKey(w.bestK).getMonth() + 1) + '月' + parseKey(w.bestK).getDate() + '日 · ' + Math.round(w.bestR * 100) + '%') : '—';
    var topHabit = w.per[0] && w.per[0].n > 0 ? w.per[0] : null;
    var tail = w.rate >= 80 ? '这个节奏已经很稳，别停。' : w.rate >= 50 ? '中段有点松，明后天补回来。' : '本周还在热身，明天算新的一天。';
    return '<div class="card weekly"><div class="wk-top"><b>本周战报</b><span>' +
      (w.start.getMonth() + 1) + '.' + w.start.getDate() + ' – ' + (w.end.getMonth() + 1) + '.' + w.end.getDate() + '</span></div>' +
      '<div class="wk-grid">' +
      '<div class="wk-cell"><b>' + w.rate + '%</b><span>完成率</span></div>' +
      '<div class="wk-cell"><b>' + w.checks + '</b><span>打卡次数</span></div>' +
      '<div class="wk-cell"><b>' + w.perfect + '</b><span>完美天数</span></div>' +
      '<div class="wk-cell"><b>' + w.days + '</b><span>已过天数</span></div>' +
      '</div>' +
      '<div class="wk-line">最佳一天：' + bestTxt + '</div>' +
      (topHabit ? '<div class="wk-line">最稳习惯：' + topHabit.h.emoji + ' ' + esc(topHabit.h.name) + '（' + topHabit.n + '/7）</div>' : '') +
      '<div class="wk-cmp">比上周 ' + (w.rate - w.prevRate >= 0 ? '+' : '') + (w.rate - w.prevRate) + '%' +
      '<span>上周 ' + w.prevRate + '%</span></div>' +
      '<div class="wk-quote">' + tail + '</div></div>';
  }

  function openNameSheet() {
    openSheet(sheetTitle('怎么称呼你', '只用来在首页打招呼，可以随便写。') +
      '<div class="field"><label>名字</label><input id="name-input" maxlength="12" value="' + esc(S.name) + '" placeholder="例如：小王"></div>' +
      '<div class="sheet-foot"><button class="btn ghost" data-act="sheet-close">取消</button><button class="btn primary" data-act="name-save">保存</button></div>');
    setTimeout(function () { var i = $('#name-input'); if (i) i.focus(); }, 220);
  }

  function openDaySheet(k) {
    var d = S.days[k];
    var dt = parseKey(k);
    var title = (dt.getMonth() + 1) + '月' + dt.getDate() + '日 · 周' + '日一二三四五六'[dt.getDay()];
    var hs = activeHabits();
    var html = sheetTitle(title, null);
    if (!d || !hasAny(k)) {
      html += '<div class="empty" style="padding:16px 0 22px">这天没有记录。</div>';
    } else {
      html += '<div style="margin-bottom:14px">' + hs.map(function (h) {
        var on = habitDone(h, d) || (h.type === 'weekly' && (d.counts[h.id] || 0) > 0);
        var detail = on ? '✓ 完成' : '未完成';
        if (h.type === 'count') detail = (d.counts[h.id] || 0) + '/' + (h.target || 1) + (on ? ' ✓' : '');
        else if (h.type === 'weekly') detail = (d.counts[h.id] || 0) + ' 次';
        else if (h.type === 'value') detail = d.values[h.id] != null ? d.values[h.id] + (h.unit || '') : '未记录';
        return '<div class="row"><span class="em">' + h.emoji + '</span><span class="g" style="' + (on ? '' : 'color:#5f6478') + '">' + esc(h.name) + '</span><span class="hint">' + detail + '</span></div>';
      }).join('') + '</div>';
      var td = (d.todos || []);
      if (td.length) {
        html += '<div class="sec" style="margin:6px 0 8px"><h2>待办</h2></div><div class="card">' + td.map(function (t) {
          return '<div class="todo ' + (t.done ? 'done' : '') + '"><div class="tick' + (t.done ? '' : '') + '">' + (t.done ? '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.4 4.4L19 7.5"/></svg>' : '') + '</div><div class="txt">' + esc(t.text) + '</div></div>';
        }).join('') + '</div>';
      }
      if (d.mood) html += '<div class="sec" style="margin:16px 0 8px"><h2>心情</h2></div><div class="card" style="font-size:26px">' + MOODS[d.mood - 1] + '</div>';
      if ((d.note || '').trim()) html += '<div class="sec" style="margin:16px 0 8px"><h2>日记</h2></div><div class="card" style="white-space:pre-wrap;font-size:14px;line-height:1.7;color:#c9cbdb">' + esc(d.note) + '</div>';
    }
    html += '<div class="sheet-foot"><button class="btn ghost" data-act="sheet-close">关闭</button></div>';
    openSheet(html);
  }

  /* ---------------- 首次引导 ---------------- */
  var onbSel = [];
  function openOnboarding() {
    onbSel = ['早起', '健身', '不摄入糖'];
    var html = '<div class="handle"></div><h3>你好，欢迎 👋</h3>' +
      '<p class="desc">这是只属于你一个人的打卡本。先挑几个想坚持的习惯，之后随时能改。</p>' +
      '<div class="field"><label>怎么称呼你（可跳过）</label><input id="onb-name" maxlength="12" placeholder="你的名字"></div>' +
      '<div class="field"><label>先选几个（建议 2–4 个）</label><div class="chips">' +
      PRESETS.map(function (p, i) {
        var on = onbSel.indexOf(p.name) >= 0;
        return '<button class="chip ' + (on ? 'on' : '') + '" data-act="onb-pick" data-i="' + i + '"><em>' + p.emoji + '</em>' + p.name + '</button>';
      }).join('') + '</div></div>' +
      '<div class="sheet-foot"><button class="btn primary block" data-act="onb-done">开始自律</button></div>' +
      '<div class="empty" style="padding:12px 0 0"><span data-act="onb-empty" style="color:var(--a2)">先什么都不要，直接进去看看</span></div>';
    openSheet(html);
  }
  function finishOnboarding(empty) {
    var nameEl = $('#onb-name');
    S.name = (nameEl ? nameEl.value : '').trim();
    if (!empty) {
      onbSel.forEach(function (n) {
        var p = PRESETS.filter(function (x) { return x.name === n; })[0];
        if (p) S.habits.push({
          id: uid(), name: p.name, emoji: p.emoji,
          type: p.type || 'check', target: p.target || 1, unit: p.unit || '',
          createdAt: Date.now(), archived: false
        });
      });
    }
    S.onboarded = true;
    save(); closeSheet(); render();
    toast('开始吧，今天就算第一天');
  }

  /* ---------------- 数据导入导出 ---------------- */
  var fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'application/json,.json';
  fileInput.style.display = 'none';
  document.body.appendChild(fileInput);
  fileInput.addEventListener('change', function () {
    var f = fileInput.files && fileInput.files[0];
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var o = JSON.parse(rd.result);
        if (!o || !Array.isArray(o.habits) || !o.days) throw new Error('bad');
        S = migrate(o);
        save(); render(); toast('已导入备份');
      } catch (e) { toast('这个文件不是有效的备份'); }
      fileInput.value = '';
    };
    rd.readAsText(f);
  });

  function exportData() {
    var blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'zilv-backup-' + todayKey() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
    if (!S.settings) S.settings = {};
    S.settings.lastExport = Date.now();
    save();
    toast('备份已导出');
  }

  /* ---------------- 复制备份 / 粘贴恢复 ---------------- */
  function encodeState() {
    var json = JSON.stringify(S);
    var b64 = btoa(unescape(encodeURIComponent(json)));
    return 'ZILV1:' + b64;
  }
  function decodeState(str) {
    str = String(str || '').trim().replace(/\s+/g, '');
    var i = str.indexOf('ZILV1:');
    if (i >= 0) str = str.slice(i + 6);
    return JSON.parse(decodeURIComponent(escape(atob(str))));
  }
  function copyText(text, cb) {
    var done = false;
    function ok(v) { if (!done) { done = true; cb(v); } }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.focus(); ta.select();
      try { ok(document.execCommand('copy')); } catch (e) { ok(false); }
      ta.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { ok(true); }, fallback);
    } else fallback();
  }
  function copyBackup() {
    var txt;
    try { txt = encodeState(); } catch (e) { toast('生成备份失败'); return; }
    copyText(txt, function (ok) {
      if (ok) {
        if (!S.settings) S.settings = {};
        S.settings.lastExport = Date.now();
        save();
        toast('已复制！去粘到微信文件传输助手或备忘录');
      } else {
        openSheet(sheetTitle('手动复制备份', '长按下面的文字全选复制，粘到微信或备忘录里保存。') +
          '<textarea class="backup-ta" readonly>' + esc(txt) + '</textarea>' +
          '<div class="sheet-foot"><button class="btn primary block" data-act="sheet-close">知道了</button></div>');
      }
    });
  }
  function openRestoreSheet() {
    openSheet(sheetTitle('粘贴恢复', '把之前保存的整段备份文字粘进来，点「恢复」。会覆盖当前手机上的数据。') +
      '<textarea id="restore-ta" class="backup-ta" placeholder="粘到这里：ZILV1:..."></textarea>' +
      '<div class="sheet-foot"><button class="btn ghost" data-act="sheet-close">取消</button>' +
      '<button class="btn primary" data-act="restore-do">恢复</button></div>');
  }
  function doRestore() {
    var ta = $('#restore-ta');
    if (!ta) return;
    try {
      var o = decodeState(ta.value);
      if (!o || !Array.isArray(o.habits) || !o.days) throw new Error('bad');
      S = migrate(o);
      save(); closeSheet(); render();
      toast('已恢复备份');
    } catch (e) {
      toast('这段文字不是有效的备份');
    }
  }

  /* ---------------- 安装 ---------------- */
  var deferredPrompt = null;
  addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferredPrompt = e;
    if (tab === 'me') render();
  });

  /* ---------------- 事件 ---------------- */
  var noteTimer = null;
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.hasAttribute && t.hasAttribute('data-note')) {
      var k = todayKey();
      clearTimeout(noteTimer);
      noteTimer = setTimeout(function () {
        day(k).note = t.value;
        save();
      }, 350);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'todo-input') {
      e.preventDefault(); addTodo();
    }
  });

  function addTodo() {
    var inp = $('#todo-input');
    if (!inp) return;
    var v = inp.value.trim();
    if (!v) { inp.focus(); return; }
    var d = day(todayKey());
    d.todos.push({ id: uid(), text: v, done: false, at: Date.now() });
    save(); render();
    var ni = $('#todo-input'); if (ni) ni.focus();
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!btn) return;
    var act = btn.getAttribute('data-act');

    if (act === 'tab') { switchTab(btn.getAttribute('data-tab')); return; }
    if (act === 'habit-tap') {
      var hid = btn.getAttribute('data-id');
      var hh = S.habits.filter(function (x) { return x.id === hid; })[0];
      if (!hh) return;
      if (hh.type === 'count') { incCount(hid, 1, btn); return; }
      if (hh.type === 'value') { openValueSheet(hid); return; }
      toggleCheck(hid, btn); return;
    }
    if (act === 'count-inc') { incCount(btn.getAttribute('data-id'), 1, btn); return; }
    if (act === 'count-dec') { incCount(btn.getAttribute('data-id'), -1, btn); return; }
    if (act === 'week-inc') { addSession(btn.getAttribute('data-id'), 1, btn); return; }
    if (act === 'week-dec') { addSession(btn.getAttribute('data-id'), -1, btn); return; }
    if (act === 'value-open') { openValueSheet(btn.getAttribute('data-id')); return; }
    if (act === 'value-save') { saveValue(btn.getAttribute('data-id')); return; }
    if (act === 'todo-add') { addTodo(); return; }
    if (act === 'todo-toggle') {
      var d = day(todayKey());
      var t = d.todos.filter(function (x) { return x.id === btn.getAttribute('data-id'); })[0];
      if (t) { t.done = !t.done; if (t.done) { S.xp += 2; vibrate(8); } save(); awardBadges(); render(); }
      return;
    }
    if (act === 'todo-del') {
      var dd = day(todayKey());
      dd.todos = dd.todos.filter(function (x) { return x.id !== btn.getAttribute('data-id'); });
      save(); render(); return;
    }
    if (act === 'mood') {
      var m = +btn.getAttribute('data-v');
      var dk = day(todayKey());
      dk.mood = dk.mood === m ? 0 : m;
      save(); render(); return;
    }
    if (act === 'habit-new') { openHabitSheet(''); return; }
    if (act === 'habit-edit') { openHabitSheet(btn.getAttribute('data-id')); return; }
    if (act === 'habit-save') { saveHabit(btn.getAttribute('data-id')); return; }
    if (act === 'habit-del') { deleteHabit(btn.getAttribute('data-id')); return; }
    if (act === 'challenge-done') {
      var ck = todayKey();
      if (S.challenges[ck] && S.challenges[ck].done) return;
      S.challenges[ck] = { done: true, at: Date.now() };
      S.coins = (S.coins || 0) + 15;
      save(); sfx('goal');
      burst(innerWidth / 2, innerHeight * 0.35);
      toast('挑战完成 · +15 币', true);
      render();
      return;
    }
    if (act === 'draw') { drawCard(); return; }
    if (act === 'lottery') { doLottery(); return; }
    if (act === 'redeem') { redeemShop(btn.getAttribute('data-id')); return; }
    if (act === 'shop-add') { openShopSheet(''); return; }
    if (act === 'shop-edit') { openShopSheet(btn.getAttribute('data-id')); return; }
    if (act === 'shop-save') { saveShop(btn.getAttribute('data-id')); return; }
    if (act === 'shop-del') {
      S.shop = S.shop.filter(function (x) { return x.id !== btn.getAttribute('data-id'); });
      save(); closeSheet(); render(); toast('已删除'); return;
    }
    if (act === 'savings-edit') { openSavingsSheet(); return; }
    if (act === 'savings-save') { saveSavings(); return; }
    if (act === 'quote-close') { var qm = document.querySelector('.qm'); if (qm) qm.remove(); return; }
    if (act === 'quote-next') {
      var qk = todayKey();
      var cur = S.quotes[qk] != null ? S.quotes[qk] : dayIndex(qk, QUOTES.length);
      S.quotes[qk] = (cur + 1) % QUOTES.length;
      save();
      render();
      return;
    }
    if (act === 'pick-emoji') {
      sheetEmoji = btn.getAttribute('data-e');
      shopEmoji = sheetEmoji;
      Array.prototype.forEach.call(document.querySelectorAll('.emoji-cell'), function (c) { c.classList.remove('on'); });
      btn.classList.add('on');
      return;
    }
    if (act === 'h-type') {
      sheetType = btn.getAttribute('data-t');
      Array.prototype.forEach.call(document.querySelectorAll('.seg-item'), function (c) { c.classList.remove('on'); });
      btn.classList.add('on');
      syncTypeFields();
      return;
    }
    if (act === 'edit-name') { openNameSheet(); return; }
    if (act === 'name-save') {
      var ni = $('#name-input'); S.name = (ni ? ni.value : '').trim(); save(); closeSheet(); render(); return;
    }
    if (act === 'cal-prev') { calOffset--; render(); return; }
    if (act === 'cal-next') { if (calOffset < 0) { calOffset++; render(); } return; }
    if (act === 'cal-day') { openDaySheet(btn.getAttribute('data-k')); return; }
    if (act === 'habit-history') { openHabitHistory(btn.getAttribute('data-id')); return; }
    if (act === 'sheet-close') { if (!S.onboarded) return; closeSheet(); return; }
    if (act === 'export') { exportData(); return; }
    if (act === 'copy-backup') { copyBackup(); return; }
    if (act === 'restore-backup') { openRestoreSheet(); return; }
    if (act === 'restore-do') { doRestore(); return; }
    if (act === 'sync-now') {
      if (!SYNC) { toast('未开启云同步'); return; }
      toast('正在同步…');
      syncPush(50);
      return;
    }
    if (act === 'sync-help') {
      var cur = '';
      try { cur = location.href; } catch (e) {}
      var info = '<div class="empty" style="text-align:left;padding:0 0 10px">' +
        '当前地址：<br><span style="word-break:break-all;font-size:11px">' + esc(cur.length > 120 ? cur.slice(0, 120) + '…' : cur) + '</span><br><br>' +
        '同步配置：<b>' + (SYNC ? '已读取' : '没有读取到') + '</b></div>';
      openSheet(sheetTitle('怎么开启云端备份', '只要一次：用手机扫我发的二维码，或打开那个带 <b>/s/</b> 的长链接，然后把它「添加到桌面」。之后清后台、关机、换浏览器都不会再丢数据。') +
        info +
        '<div class="empty" style="text-align:left;padding:0 0 8px">判断有没有开启：<br>· 首页顶部显示「☁️ 已同步」= 开了<br>· 显示橙黄色警告 = 还没开</div>' +
        '<div class="sheet-foot"><button class="btn primary block" data-act="sheet-close">知道了</button></div>');
      return;
    }
    if (act === 'import') { fileInput.click(); return; }
    if (act === 'reset') {
      if (confirm('清空所有打卡、日记和待办？此操作不可恢复。\n建议先导出备份。')) {
        var keepName = S.name;
        S = blankState(); S.name = keepName; S.onboarded = true;
        save(); render(); toast('已清空');
      }
      return;
    }
    if (act === 'install') {
      if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; }
      return;
    }
    if (act === 'toggle-sound') {
      if (!S.settings) S.settings = {};
      S.settings.muted = !S.settings.muted;
      save();
      render();
      toast(S.settings.muted ? '音效已关闭' : '音效已开启');
      if (!S.settings.muted) sfx('check');
      return;
    }
    if (act === 'force-update') {
      toast('正在清理缓存…');
      var done = function () { location.reload(); };
      try {
        caches.keys().then(function (ks) {
          return Promise.all(ks.map(function (k) { return caches.delete(k); }));
        }).then(function () {
          return navigator.serviceWorker.getRegistrations ? navigator.serviceWorker.getRegistrations() : [];
        }).then(function (rs) {
          return Promise.all((rs || []).map(function (r) { return r.unregister(); }));
        }).then(done).catch(done);
      } catch (e) { done(); }
      return;
    }
    if (act === 'onb-pick') {
      var i = +btn.getAttribute('data-i');
      var nm = PRESETS[i].name;
      var idx = onbSel.indexOf(nm);
      if (idx >= 0) onbSel.splice(idx, 1); else onbSel.push(nm);
      btn.classList.toggle('on');
      return;
    }
    if (act === 'onb-done') { finishOnboarding(false); return; }
    if (act === 'onb-empty') { finishOnboarding(true); return; }
  });

  /* ---------------- 启动 ---------------- */
  // 预览用：?demo=1 且本地还没有数据时，灌一份示例数据（只在没有真实数据时生效）
  function demoState() {
    var st = blankState();
    st.onboarded = true;
    st.name = '小林';
    var seeds = [
      { name: '早起', emoji: '☀️', type: 'check' },
      { name: '健身', emoji: '💪', type: 'weekly', target: 3 },
      { name: '阅读 20 页', emoji: '📖', type: 'check' },
      { name: '喝水', emoji: '💧', type: 'count', target: 8, unit: '杯' },
      { name: '体重', emoji: '⚖️', type: 'value', unit: 'kg' }
    ];
    seeds.forEach(function (s, i) {
      st.habits.push({
        id: 'demo' + i, name: s.name, emoji: s.emoji, type: s.type,
        target: s.target || 1, unit: s.unit || '',
        createdAt: Date.now() - 40 * DAY, archived: false
      });
    });
    var notes = ['今天状态一般，但还是动了。', '读完一章，比预期快。', '差点放弃，最后坚持住了。', '早睡以后早上真的不一样。'];
    var xp = 0;
    for (var back = 39; back >= 0; back--) {
      var dt = new Date();
      dt.setDate(dt.getDate() - back);
      var k = fmt(dt);
      var gap = (back < 30 && back > 0 && back % 11 === 3) ? true : false; // 制造一两个断点
      if (gap) continue;
      var d = st.days[k] = { checks: {}, counts: {}, values: {}, todos: [], mood: 0, note: '' };
      st.habits.forEach(function (h, i) {
        if (h.type === 'value') {
          if (Math.random() < 0.7) d.values[h.id] = Math.round((71 + Math.sin(i + back / 3) * 1.6 + Math.random()) * 10) / 10;
          return;
        }
        if (h.type === 'count') {
          var n = Math.floor(Math.random() * (h.target + 1));
          if (n > 0) d.counts[h.id] = n;
          return;
        }
        if (h.type === 'weekly') {
          if (Math.random() < 0.42) d.counts[h.id] = 1;
          return;
        }
        var p = 0.92 - i * 0.05;
        if (Math.random() < p) d.checks[h.id] = true;
      });
      xp += st.habits.filter(function (h) { return habitDone(h, d); }).length * 10;
      d.mood = 3 + (back % 3 === 0 ? 1 : 0);
      if (back % 4 === 0) d.note = notes[back % notes.length];
      if (back % 5 === 0) d.todos = [{ id: 't' + back, text: '整理桌面 10 分钟', done: true }];
      if (back % 7 === 0) d.todos = [{ id: 'u' + back, text: '给家里打个电话', done: false }];
      var all = st.habits.filter(function (h) { return h.type !== 'weekly'; }).every(function (h) { return habitDone(h, d); });
      if (all) { d.perfectBonus = true; xp += 20; }
    }
    var today = st.days[todayKey()];
    if (!today) {
      today = st.days[todayKey()] = { checks: {}, counts: {}, values: {}, todos: [], mood: 0, note: '' };
    }
    if (!today.counts) today.counts = {};
    if (!today.values) today.values = {};
    today.checks['demo0'] = true;
    today.checks['demo2'] = true;
    today.counts['demo1'] = 1;
    today.counts['demo3'] = 5;
    today.values['demo4'] = 71.4;
    today.todos = [
      { id: 'x1', text: '把简历改完', done: false },
      { id: 'x2', text: '回邮件', done: true }
    ];
    today.mood = 4;
    today.note = '晚上还有两件事没做，但今天没白过。';
    st.xp = xp;
    st.badges = BADGES.map(function (b) { return b.id; }); // 预览时不再弹成就
    st.coins = 320;
    st.savings = { perDay: 5, goal: 200, total: 85 };
    st.milestones = [3, 7];
    st.redeems = [
      { id: 'r1', name: '一杯奶茶', emoji: '🧋', cost: 30, at: Date.now() - 2 * DAY },
      { id: 'r2', name: '看一集剧', emoji: '📺', cost: 20, at: Date.now() - 5 * DAY }
    ];
    return st;
  }

  (function () {
    var q = new URLSearchParams(location.search);
    if (q.get('demo') && !localStorage.getItem(KEY)) S = demoState();
    var t = q.get('tab');
    if (t === 'today' || t === 'log' || t === 'rewards' || t === 'me') tab = t;
  })();

  render();
  if (!S.onboarded) setTimeout(openOnboarding, 260);
  awardBadges();
  storageOK = storageSelfCheck();
  prevOpenAt = (S.settings && S.settings.lastOpen) || 0;
  if (!S.settings) S.settings = {};
  S.settings.lastOpen = Date.now();
  save();
  if (!storageOK) setTimeout(function () { toast('当前浏览器无法长期保存数据，请勿用无痕模式'); }, 1200);
  restoreFromIDB();
  SYNC = parseSync();
  if (SYNC) {
    var hadLocal = false;
    try { hadLocal = !!localStorage.getItem(KEY); } catch (e) {}
    syncReady = false;
    syncPull(!hadLocal).then(function () {
      syncReady = true;
      if (hadLocal) syncPush(3000);
    }, function () { syncReady = true; });
  }
  if (navigator.storage && navigator.storage.persist) {
    try { navigator.storage.persist().catch(function () {}); } catch (e) {}
  }

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    var reloading = false;
    var basePath = (function () {
      var p = location.pathname || '/';
      var i = p.indexOf('/s/');
      if (i >= 0) return p.slice(0, i + 1);
      return p.replace(/[^/]*$/, '');
    })();
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (reloading) return;
      if (window.top !== window.self) return;
      reloading = true;
      location.reload();
    });
    addEventListener('load', function () {
      navigator.serviceWorker.register(basePath + 'sw.js', { updateViaCache: 'none', scope: basePath }).then(function (reg) {
        try { reg.update(); } catch (e) {}
      }).catch(function () {});
    });
  }

  // 午夜自动刷新“今天”
  setInterval(function () {
    var cur = todayKey();
    if (cur !== renderToday.lastDay) {
      renderToday.lastDay = cur;
      if (tab === 'today') render();
    }
  }, 60000);
  renderToday.lastDay = todayKey();
})();
