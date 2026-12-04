(function () {
  var A = window.APP, ua = navigator.userAgent, d = A.downloads || {};
  var $ = function (i) { return document.getElementById(i); };
  var android = /Android/i.test(ua);
  var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var win = /Windows/i.test(ua);
  var webview = /; wv\)|FBAN|FBAV|Instagram|Line\//i.test(ua); // ilova ichidagi brauzerlar
  var own = android ? d.android : ios ? d.ios : win ? d.windows : "";
  var dl = own || d.other || "";

  // ?t=manhwa&s=nom&c=5 (404.html shu ko'rinishga o'tkazadi) yoki ?p=profile
  var q = new URLSearchParams(location.search);
  var T = (q.get("t") || "").toLowerCase(), id = q.get("s"), ch = q.get("c");
  id = /^(manga|manhwa|manhua|novella)$/.test(T) && /^[\w\-.%]+$/.test(id || "") ? id : null;
  var prof = q.get("p") === "profile";
  var path = id ? T + "/" + id + (ch ? "/" + ch : "") : prof ? "profile" : "";

  $("get").href = dl || "#";
  if (!dl) $("get").hidden = true;

  // ---- ilovani ochish ----
  function openApp(auto, p) {
    var pth = p || path;
    if (android) {
      var fb = dl || location.href;
      location.href = "intent://" + pth + "#Intent;scheme=" + A.scheme + ";package=" + A.androidPackage + ";S.browser_fallback_url=" + encodeURIComponent(fb) + ";end";
    } else location.href = A.scheme + "://" + pth;
  }
  function openCard(p) {
    if (android || (ios && d.ios)) return openApp(false, p); // ilova yo'q bo'lsa, Android o'zi yuklab olishga o'tkazadi
    if (win && own) { // Windows: ilova o'rnatilgan bo'lsa brauzer so'raydi; ochilmasa yuklab olish havolasi chiqadi
      var blurred = false;
      window.addEventListener("blur", function () { blurred = true; }, { once: true });
      location.href = A.scheme + "://" + p;
      setTimeout(function () { if (!blurred && !document.hidden) { $("hdl").href = own; $("hint").hidden = false; } }, 2500);
      return;
    }
    if (dl) location.href = dl;
  }

  // ================= havola sahifasi (manhwa/nom/5 yoki Profile) =================
  if (id || prof) {
    $("home").hidden = true; $("land").hidden = false;
    var nice = id ? decodeURIComponent(id).replace(/-/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); }) : "";
    $("label").textContent = id ? T.charAt(0).toUpperCase() + T.slice(1) : "Profil";
    $("title").textContent = id ? nice : A.name;
    $("sub").textContent = id ? (ch ? ch + "-bob ilovada ochiladi." : "Ilovada ochiladi.") : "Profilingiz ilovada ochiladi.";
    $("get2").href = dl || "#"; if (!dl) $("get2").hidden = true;
    if (!own && dl) $("get2").textContent = "Yangiliklar kanaliga o'tish";
    var canOpen = android || win || (ios && d.ios);
    if (canOpen) { $("open").hidden = false; $("open").onclick = function (e) { e.preventDefault(); openApp(false); }; }
    $("note").textContent = canOpen ? "Ilova o'rnatilgan bo'lsa, «Ilovada ochish» tugmasini bosing." : "Ilova telefon (Android) va Windows uchun.";
    if (android && !webview && !location.hash) openApp(true); // brauzer ruxsat bersa, o'zi ochadi
    return;
  }

  // ================= katalog =================
  var slug = function (t) { return String(t).toLowerCase().replace(/[ʻ'’‘`]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); };
  var all = [], gsel = "", qs = "";

  // yuklab olish tugmalari
  var dls = [["Android (APK)", d.android], ["Windows (.exe)", d.windows], ["Telegram kanal", d.other], ["iPhone (App Store)", d.ios]];
  $("dls").innerHTML = ""; dls.forEach(function (x) { if (!x[1]) return; var a = document.createElement("a"); a.className = "dl"; a.href = x[1]; a.textContent = "⬇ " + x[0]; $("dls").appendChild(a); });

  var norm = function (m) { // faqat kerakli maydonlar (kesh kichik bo'lsin)
    var cs = m.chapters || [], at = cs.reduce(function (a, c) { return Math.max(a, c.at || 0); }, m.at || 0);
    return { id: m.id, title: m.title, type: m.type, cover: (m.cover && m.cover.indexOf("data:") === 0 && m.cover.length > 40000) ? "" : m.cover, rating: m.rating || 0, n: cs.length || m.n || 0, at: at, genres: m.genres || [], age: +m.age || 0, fresh: m.status === "Ongoing" && cs.some(function (c) { return Date.now() - (c.at || 0) < 2592e5; }) || !!m.fresh };
  };
  var msg = function (t) { $("msg").textContent = t || ""; };
  function card(m) {
    var a = document.createElement("a"); a.className = "mc"; a.href = "#";
    var p = document.createElement("div"); p.className = "p";
    var im = document.createElement("img"); im.loading = "lazy"; im.alt = ""; im.src = m.cover || ""; p.appendChild(im);
    if (m.age >= 12) { var b = document.createElement("span"); b.className = "b" + (m.age >= 18 ? " x" : ""); b.textContent = m.age + "+"; p.appendChild(b); }
    if (m.fresh) { var n = document.createElement("span"); n.className = "n"; n.textContent = "YANGI BOB"; p.appendChild(n); }
    a.appendChild(p);
    var t = document.createElement("div"); t.className = "t"; t.textContent = m.title; a.appendChild(t);
    var s = document.createElement("div"); s.className = "s"; s.textContent = "★ " + (m.rating ? m.rating.toFixed(1) : "-") + " · " + m.n + " bob"; a.appendChild(s);
    a.onclick = function (e) { e.preventDefault(); openCard(String(m.type || "manga").toLowerCase() + "/" + (slug(m.title) || m.id)); };
    return a;
  }
  function showGrid() {
    var l = all.filter(function (m) { return (!gsel || m.genres.indexOf(gsel) > -1) && (!qs || String(m.title).toLowerCase().indexOf(qs) > -1); });
    var g = $("grid"); g.innerHTML = ""; l.forEach(function (m) { g.appendChild(card(m)); });
    if (all.length) msg(l.length ? "" : "Hech narsa topilmadi");
  }
  function showChips() {
    var cnt = {}; all.forEach(function (m) { m.genres.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; }); });
    var gs = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 14), c = $("chips"); c.innerHTML = "";
    [""].concat(gs).forEach(function (g) {
      var b = document.createElement("button"); b.className = "chip" + (g === gsel ? " on" : ""); b.textContent = g || "Hammasi";
      b.onclick = function () { gsel = g; showChips(); showGrid(); }; c.appendChild(b);
    });
  }
  function showCar() {
    var top = all.filter(function (m) { return m.cover; }).slice(0, 8), c = $("car"); if (top.length < 3) { c.hidden = true; return; }
    c.hidden = false; c.innerHTML = "";
    top.forEach(function (m) {
      var e = document.createElement("div"); e.className = "cc";
      var im = document.createElement("img"); im.src = m.cover; im.alt = ""; e.appendChild(im);
      var r = document.createElement("span"); r.className = "crt"; r.textContent = "★ " + (m.rating ? m.rating.toFixed(1) : "-"); e.appendChild(r);
      var t = document.createElement("div"); t.className = "ctt"; t.textContent = m.title; e.appendChild(t);
      e.onclick = function () { openCard(String(m.type || "manga").toLowerCase() + "/" + (slug(m.title) || m.id)); };
      c.appendChild(e);
    });
    carFx();
  }
  function carFx() {
    var c = $("car"); if (!c || !c.children.length) return;
    var mid = c.scrollLeft + c.clientWidth / 2, best = null, bd = 1e9;
    Array.prototype.forEach.call(c.children, function (k) { var x = Math.abs(k.offsetLeft + k.offsetWidth / 2 - mid); if (x < bd) { bd = x; best = k; } });
    Array.prototype.forEach.call(c.children, function (k) { k.classList.toggle("on", k === best); });
  }
  $("car").addEventListener("scroll", carFx);
  setInterval(function () {
    var c = $("car"); if (c.hidden || !c.children.length || document.hidden) return;
    var k = Array.prototype.slice.call(c.children), i = Math.max(0, k.findIndex(function (x) { return x.classList.contains("on"); })), n = k[(i + 1) % k.length];
    c.scrollTo({ left: n.offsetLeft + n.offsetWidth / 2 - c.clientWidth / 2, behavior: "smooth" });
  }, 3800);
  $("q").oninput = function () { qs = this.value.trim().toLowerCase(); showGrid(); };

  function apply(l) { all = l.sort(function (a, b) { return b.at - a.at; }); showCar(); showChips(); showGrid(); }

  // oldingi ro'yxat darrov ko'rinadi (server uxlab qolgan bo'lsa ham)
  var g0 = $("grid"); for (var i = 0; i < 6; i++) { var sk = document.createElement("div"); sk.className = "sk"; g0.appendChild(sk); }
  try { var c0 = JSON.parse(localStorage.getItem("axs") || "null"); if (Array.isArray(c0) && c0.length) apply(c0); } catch (e) { }

  if (!A.api) { g0.innerHTML = ""; return msg("Sayt hali sozlanmagan: config.js ichida api manzili yo'q."); }
  var api = A.api.replace(/\/+$/, "");
  (function load(n) {
    fetch(api + "/api/manga").then(function (r) { return r.json(); }).then(function (l) {
      if (!Array.isArray(l)) throw 0;
      var s = l.map(norm); try { localStorage.setItem("axs", JSON.stringify(s)); } catch (e) { }
      apply(s); if (!s.length) { g0.innerHTML = ""; msg("Hozircha mangalar yo'q."); }
    }).catch(function () {
      if (n < 6) { if (!all.length) msg("Server uyg'onmoqda, bir oz kuting..."); setTimeout(function () { load(n + 1); }, 6000); }
      else if (!all.length) { g0.innerHTML = ""; msg("Mangalarni yuklab bo'lmadi. Keyinroq urinib ko'ring."); }
    });
  })(0);
})();
