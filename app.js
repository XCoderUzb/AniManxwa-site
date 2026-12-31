(function () {
  var A = window.APP, ua = navigator.userAgent, d = A.downloads || {};
  var $ = function (i) { return document.getElementById(i); };
  // ---- umumiy kirish sessiyasi: zerion.uz va read.zerion.uz bir xil cookie'dan foydalanadi ----
  function ckGet() { var m = document.cookie.match(/(?:^|; )axs=([^;]*)/); if (!m) return null; try { return JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, "+").replace(/_/g, "/"))))); } catch (e) { return null; } }
  function ckSet(o) { try { var v = btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_"); document.cookie = "axs=" + v + "; Path=/; Max-Age=7776000; SameSite=Lax; Secure" + (/(^|\.)zerion\.uz$/.test(location.hostname) ? "; Domain=.zerion.uz" : ""); } catch (e) { } }
  function ckDel() { document.cookie = "axs=; Path=/; Max-Age=0; SameSite=Lax; Secure" + (/(^|\.)zerion\.uz$/.test(location.hostname) ? "; Domain=.zerion.uz" : ""); }
  var SES = ckGet(), android = /Android/i.test(ua);
  var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var win = /Windows/i.test(ua);
  var webview = /; wv\)|FBAN|FBAV|Instagram|Line\//i.test(ua); // ilova ichidagi brauzerlar
  var own = android ? d.android : ios ? d.ios : win ? d.windows : "";
  var dl = own || d.other || "";

  // ?t=manhwa&s=nom&c=5 (404.html shu ko'rinishga o'tkazadi) yoki ?p=profile
  var q = new URLSearchParams(location.search);
  var T = (q.get("t") || "").toLowerCase(), id = q.get("s"), ch = q.get("c");
  id = /^(manga|manhwa|manhua|novella)$/.test(T) && /^[\w\-.%]+$/.test(id || "") ? id : null;
  if (window.AXP) { T = window.AXP.t; id = window.AXP.s; ch = null; } // SEO sahifa (manhwa/nom/)
  var prof = q.get("p") === "profile";
  var path = id ? T + "/" + id + (ch ? "/" + ch : "") : prof ? "profile" : "";

  $("get").href = dl || "#";
  if (!dl) $("get").hidden = true;
  if ($("pfl")) { if (A.reader) { $("pfl").href = A.reader + "/?p=profile"; $("pfl").innerHTML = SES && SES.u && SES.u.picture ? '<img class="av" alt="Profil" referrerpolicy="no-referrer" src="' + String(SES.u.picture).replace(/"/g, "") + '">' : "👤"; } else $("pfl").hidden = true; }

  // ---- saytda hozir nechta foydalanuvchi bor (har 30 soniyada ping) ----
  (function () {
    if (!A.api) return;
    var api = A.api.replace(/\/+$/, ""), cid = "";
    try { cid = sessionStorage.getItem("axc") || ""; if (!cid) { cid = "w" + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); sessionStorage.setItem("axc", cid); } } catch (e) { cid = "w" + Math.random().toString(36).slice(2, 12); }
    function ping() {
      if (document.hidden) return;
      fetch(api + "/api/ping", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ c: cid, s: "site", m: 0 }) })
        .then(function (r) { return r.json(); }).then(function (j) { if (j && j.site) { var o = $("onl"); if (!o) return; o.hidden = false; o.innerHTML = "● <b>" + j.site + "</b><span class=\"lg\"> ta foydalanuvchi</span> onlayn"; } }).catch(function () { });
    }
    ping(); setInterval(ping, 30000); document.addEventListener("visibilitychange", function () { if (!document.hidden) ping(); });
  })();

  // ---- ilovani ochish ----
  function openApp(auto, p) {
    var pth = p || path;
    if (android) {
      var fb = (A.reader && pth.indexOf("profile") !== 0) ? A.reader + "/" + pth : (dl || location.href); // ilova yo'q bo'lsa saytda ochiladi
      location.href = "intent://" + pth + "#Intent;scheme=" + A.scheme + ";package=" + A.androidPackage + ";S.browser_fallback_url=" + encodeURIComponent(fb) + ";end";
    } else location.href = A.scheme + "://" + pth;
  }
  function openCard(p) { // ilova o'rnatilgan bo'lsa ilovada, bo'lmasa saytda (o'qish oynasi) ochiladi
    var web = A.reader ? A.reader + "/" + p + "/" : (dl || "#");
    if (android || (ios && d.ios)) return openApp(false, p); // ilova yo'q bo'lsa, brauzer saytga o'tadi
    if (win && own) { // Windows: ilova bo'lsa brauzer so'raydi; bo'lmasa pastda "Saytda ochish" chiqadi
      var blurred = false;
      window.addEventListener("blur", function () { blurred = true; }, { once: true });
      location.href = A.scheme + "://" + p;
      setTimeout(function () { if (!blurred && !document.hidden) { $("hweb").href = web; $("hdl").href = own; $("hint").hidden = false; } }, 2200);
      return;
    }
    location.href = web;
  }

  // ================= havola sahifasi (manhwa/nom/5 yoki Profile) =================
  var rid = q.get("r");
  if (rid && /^[a-f0-9]{6,20}$/.test(rid) && A.api) { // ulashilgan reels
    $("home").hidden = true; $("land").hidden = false; $("label").textContent = "Reels"; $("title").textContent = "Yuklanmoqda..."; $("sub").textContent = "";
    $("get2").href = dl || "#"; if (!dl) $("get2").hidden = true;
    fetch(A.api.replace(/\/+$/, "") + "/api/reel/" + rid).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw Error(j.error); return j; }); }).then(function (j) {
      var p = String(j.mty || "manga").toLowerCase() + "/" + slug(j.mt);
      $("title").textContent = j.mt; $("sub").textContent = j.title || j.text || "";
      var v = document.createElement("video"); v.src = j.src; v.controls = true; v.autoplay = true; v.muted = true; v.loop = true; v.setAttribute("playsinline", ""); if (j.cv) v.poster = j.cv; v.className = "rvid";
      $("sub").parentNode.insertBefore(v, $("sub").nextSibling);
      if (A.reader) { $("web").href = A.reader + "/" + p + "/"; $("web").hidden = false; }
      if (android || win || (ios && d.ios)) { $("open").hidden = false; $("open").textContent = "📖 Ilovada o'qish"; $("open").onclick = function (e) { e.preventDefault(); openApp(false, p); }; }
    }).catch(function (e) { $("title").textContent = "Reels topilmadi"; $("sub").textContent = e.message || ""; });
    return;
  }
  if (id || prof) {
    $("home").hidden = true; $("land").hidden = false;
    var nice = id ? decodeURIComponent(id).replace(/-/g, " ").replace(/\b\w/g, function (c) { return c.toUpperCase(); }) : "";
    if (!window.AXP) {
      $("label").textContent = id ? T.charAt(0).toUpperCase() + T.slice(1) : "Profil";
      $("title").textContent = id ? nice : A.name;
      $("sub").textContent = id ? (ch ? ch + "-bob ilovada ochiladi." : "Ilovada ochiladi.") : "Profilingiz ilovada ochiladi.";
    }
    $("get2").href = dl || "#"; if (!dl) $("get2").hidden = true;
    if (!own && dl) $("get2").textContent = "Yangiliklar kanaliga o'tish";
    if (A.reader && id && $("web")) { $("web").href = A.reader + "/" + T + "/" + id + (ch ? "/" + ch : ""); $("web").hidden = false; }
    var canOpen = android || win || (ios && d.ios);
    if (canOpen) { $("open").hidden = false; $("open").onclick = function (e) { e.preventDefault(); openApp(false); }; }
    $("note").textContent = canOpen ? "Ilova o'rnatilgan bo'lsa, «Ilovada ochish» tugmasini bosing." : "Ilova telefon (Android) va Windows uchun.";
    if (window.AXP && window.AXP.id) initComments();
    if (android && !webview && !location.hash && !window.AXP) openApp(true); // brauzer ruxsat bersa, o'zi ochadi
    return;
  }

  // ================= fikrlar (SEO sahifada) =================
  function initComments() {
    var box = $("cmx"); if (!box || !A.api) return;
    var api = A.api.replace(/\/+$/, ""), mid = window.AXP.id, tok = "", last = 0;
    try { var s0 = JSON.parse(localStorage.getItem("axg") || "null"); if (s0) tok = s0.t; } catch (e) { }
    var ss0 = ckGet(); if (ss0 && ss0.t) tok = ss0.t;
    var cidG = A.gclient; fetch(api + "/api/auth/cfg").then(function (r) { return r.json(); }).then(function (j) { if (j.gclient) cidG = j.gclient; }).catch(function () { });
    var gs = document.createElement("script"); gs.src = "https://accounts.google.com/gsi/client"; gs.async = true; document.head.appendChild(gs);
    var hd = function () { var o = { "Content-Type": "application/json" }; if (tok) o["X-Auth"] = tok; return o; };
    var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
    var ago = function (t) { var s = Math.max(0, (Date.now() - t) / 1e3); return s < 60 ? "hozirgina" : s < 3600 ? Math.floor(s / 60) + " daqiqa oldin" : s < 86400 ? Math.floor(s / 3600) + " soat oldin" : s < 2592e3 ? Math.floor(s / 86400) + " kun oldin" : new Date(t).toLocaleDateString(); };
    var jf = function (r) { return r.json().then(function (j) { if (!r.ok) throw Error(j.error || "Xato"); return j; }); };
    function signIn() {
      if (!window.google || !google.accounts) return alert("Google yuklanmadi, sahifani yangilang.");
      google.accounts.oauth2.initTokenClient({ client_id: cidG, scope: "openid email profile", callback: function (r) {
        if (!r || !r.access_token) return;
        fetch(api + "/api/auth/web", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: r.access_token }) }).then(jf)
          .then(function (j) { tok = j.token; localStorage.setItem("axg", JSON.stringify({ t: tok, u: j.user })); ckSet({ t: j.token, u: j.user, id: j.uid }); draw(); }).catch(function (e) { alert(e.message || "Kirib bo'lmadi"); });
      } }).requestAccessToken();
    }
    function item(x, sub) {
      var r = el("div", "cmi" + (sub ? " sub" : "")), a = el("div", "cma"), b = el("div", "cmb"), rp = el("div", "cmrp"), ac = el("div", "cmx"), pid = x.p || x.id;
      if (x.pic) { var im = el("img"); im.src = x.pic; im.referrerPolicy = "no-referrer"; im.alt = ""; a.appendChild(im); } else a.textContent = (x.name || "?").charAt(0).toUpperCase();
      b.appendChild(el("b", "", x.name)); b.appendChild(document.createTextNode(" ")); b.appendChild(el("small", "", ago(x.at)));
      if (x.mine) { var d = el("button", "cmd", "🗑"); d.onclick = function () { if (!confirm("Fikr o'chirilsinmi?")) return; fetch(api + "/api/comments/" + x.id, { method: "DELETE", headers: hd() }).then(function () { r.remove(); }); }; b.appendChild(d); }
      b.appendChild(el("p", "", x.text));
      var rb = el("button", "cmq", "Javob berish");
      rb.onclick = function () {
        if (!tok) return signIn(); if (rp.querySelector("textarea")) return;
        var f = el("div", "cmf"), ta = el("textarea"), sb = el("button", "btn main", "Yuborish"); ta.maxLength = 600; ta.rows = 2; ta.placeholder = "Javobingiz..."; if (sub) ta.value = "@" + x.name + " ";
        sb.onclick = function () { var t = ta.value.trim(); if (t.length < 2) return; sb.disabled = true;
          fetch(api + "/api/comments", { method: "POST", headers: hd(), body: JSON.stringify({ m: mid, c: 0, p: pid, text: t }) }).then(jf).then(function (y) { f.remove(); (sub ? r.parentNode : rp).appendChild(item(y, true)); }).catch(function (e) { alert(e.message); sb.disabled = false; }); };
        f.appendChild(ta); f.appendChild(sb); rp.insertBefore(f, rp.firstChild);
      };
      ac.appendChild(rb);
      if (!sub && x.rc) {
        var tb = el("button", "cmq", "▾ " + x.rc + " ta javob");
        tb.onclick = function () {
          if (rp.dataset.ok) { Array.prototype.slice.call(rp.querySelectorAll(".cmi.sub")).forEach(function (e) { e.remove(); }); delete rp.dataset.ok; tb.textContent = "▾ " + x.rc + " ta javob"; return; }
          fetch(api + "/api/comments?m=" + mid + "&c=0&p=" + x.id, { headers: hd() }).then(jf).then(function (j) { j.list.forEach(function (y) { rp.appendChild(item(y, true)); }); rp.dataset.ok = 1; tb.textContent = "▴ Yashirish"; }).catch(function () { });
        };
        ac.appendChild(tb);
      }
      b.appendChild(ac); b.appendChild(rp); r.appendChild(a); r.appendChild(b); return r;
    }
    function load(before, list, more) {
      fetch(api + "/api/comments?m=" + mid + "&c=0" + (before ? "&before=" + before : ""), { headers: hd() }).then(function (r) { return r.json(); }).then(function (j) {
        if (!before) list.textContent = ""; if (!before && !(j.list || []).length) list.appendChild(el("p", "note", "Hozircha fikr yo'q. Birinchi bo'ling!"));
        (j.list || []).forEach(function (x) { list.appendChild(item(x)); last = x.at; }); more.hidden = !j.more;
      }).catch(function () { });
    }
    function draw() {
      box.textContent = ""; box.appendChild(el("h2", "chh", "Fikrlar"));
      var list = el("div", "cml"), more = el("button", "btn", "Yana"); more.hidden = true; more.onclick = function () { load(last, list, more); };
      if (tok) {
        var f = el("div", "cmf"), ta = el("textarea"), b = el("button", "btn main", "Yuborish"); ta.maxLength = 600; ta.rows = 2; ta.placeholder = "Fikringizni yozing...";
        b.onclick = function () { var t = ta.value.trim(); if (t.length < 2) return; b.disabled = true;
          fetch(api + "/api/comments", { method: "POST", headers: hd(), body: JSON.stringify({ m: mid, c: 0, text: t }) }).then(jf)
            .then(function (x) { ta.value = ""; var p = list.querySelector("p.note"); if (p) p.remove(); list.insertBefore(item(x), list.firstChild); })
            .catch(function (e) { alert(e.message); }).then(function () { b.disabled = false; }); };
        f.appendChild(ta); f.appendChild(b); box.appendChild(f);
      } else { var lb = el("button", "btn", "Fikr yozish uchun Google orqali kiring"); lb.onclick = signIn; box.appendChild(lb); }
      box.appendChild(list); box.appendChild(more); load(0, list, more);
    }
    draw();
  }

  // ================= katalog =================
  function slug(t) { return String(t).toLowerCase().replace(/[ʻ'’‘`]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); } // funksiya e\'loni: fayl boshidan boshlab ishlaydi
  var all = [], gsel = "", tsel = "", qs = "", qjan = q.get("janr"), qteg = q.get("teg"), flt = ["muallif", "holat", "tur", "yil"].filter(function (k) { return q.get(k); }).map(function (k) { return [k, q.get(k).trim().toLowerCase()]; });
  var views = function (n) { n = n || 0; return n < 1 ? "" : " · 👁 " + (n < 1e3 ? n : n < 1e6 ? (n / 1e3).toFixed(n < 1e4 ? 1 : 0).replace(".0", "") + "K" : (n / 1e6).toFixed(1).replace(".0", "") + "M"); };

  // yuklab olish tugmalari
  var dls = [["Android (APK)", d.android], ["Windows (.exe)", d.windows], (d.bot && (android || win)) ? ["Telegram orqali yuklab olish", d.bot + "?start=" + (android ? "Android" : "Windows") + "_Yuklab-Olish"] : ["Telegram kanal", d.other], ["iPhone (App Store)", d.ios]];
  $("dls").innerHTML = ""; dls.forEach(function (x) { if (!x[1]) return; var a = document.createElement("a"); a.className = "dl"; a.href = x[1]; a.textContent = "⬇ " + x[0]; $("dls").appendChild(a); });

  var norm = function (m) { // faqat kerakli maydonlar (kesh kichik bo'lsin)
    var cs = m.chapters || [], at = cs.reduce(function (a, c) { return Math.max(a, c.at || 0); }, m.at || 0);
    return { id: m.id, title: m.title, type: m.type, cover: (m.cover && m.cover.indexOf("data:") === 0 && m.cover.length > 40000) ? "" : m.cover, rating: m.rating || 0, reads: m.reads || 0, n: cs.length || m.n || 0, at: at, author: m.author || "", status: m.status || "", year: m.year || "", genres: m.genres || [], tags: m.tags || [], alt: [m.titleEn, m.titleRu].filter(Boolean).join(" "), age: +m.age || 0, fresh: m.status === "Ongoing" && cs.some(function (c) { return Date.now() - (c.at || 0) < 2592e5; }) || !!m.fresh };
  };
  var msg = function (t) { $("msg").textContent = t || ""; };
  function card(m) {
    var a = document.createElement("a"); a.className = "mc"; a.href = "/" + String(m.type || "manga").toLowerCase() + "/" + (slug(m.title) || m.id) + "/";
    var p = document.createElement("div"); p.className = "p";
    var im = document.createElement("img"); im.loading = "lazy"; im.alt = m.title + " muqovasi";
    im.onerror = function () { this.remove(); var h = document.createElement("div"); h.className = "ph"; h.textContent = m.title; p.appendChild(h); };
    im.src = m.cover || ""; p.appendChild(im);
    if (m.age >= 12) { var b = document.createElement("span"); b.className = "b" + (m.age >= 18 ? " x" : ""); b.textContent = m.age + "+"; p.appendChild(b); }
    if (m.fresh) { var n = document.createElement("span"); n.className = "n"; n.textContent = "YANGI BOB"; p.appendChild(n); }
    a.appendChild(p);
    var t = document.createElement("div"); t.className = "t"; t.textContent = m.title; a.appendChild(t);
    var s = document.createElement("div"); s.className = "s"; s.textContent = "★ " + (m.rating ? m.rating.toFixed(1) : "-") + " · " + m.n + " bob" + views(m.reads); a.appendChild(s);
    a.onclick = function (e) { e.preventDefault(); openCard(String(m.type || "manga").toLowerCase() + "/" + (slug(m.title) || m.id)); };
    return a;
  }
  function showGrid() {
    var l = all.filter(function (m) { return flt.every(function (f) { var k = f[0], v = f[1]; if (k === "muallif") return String(m.author).toLowerCase().split(",").some(function (a) { return a.trim() === v; }); return String(k === "holat" ? m.status : k === "tur" ? m.type : m.year).toLowerCase() === v; }) && (!gsel || m.genres.some(function (x) { return slug(x) === slug(gsel); })) && (!tsel || m.tags.some(function (x) { return slug(x) === slug(tsel); })) && (!qs || String(m.title + " " + m.alt + " " + m.tags.join(" ")).toLowerCase().indexOf(qs) > -1); });
    $("gh").textContent = gsel ? "Janr: " + gsel : tsel ? "Teg: #" + tsel : flt.length ? flt.map(function (f) { return f[0] + ": " + f[1]; }).join(", ") : "Mangalar";
    var g = $("grid"); g.innerHTML = ""; l.forEach(function (m, i) { g.appendChild(card(m)); if (i === 11) adSlot(g); });
    if (all.length) msg(l.length ? "" : "Hech narsa topilmadi");
  }
  function showChips() {
    var cnt = {}; all.forEach(function (m) { m.genres.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; }); });
    var gs = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).slice(0, 14), c = $("chips"); c.innerHTML = "";
    [""].concat(gs).forEach(function (g) {
      var b = document.createElement("button"); b.className = "chip" + (g === gsel ? " on" : ""); b.textContent = g || "Hammasi";
      b.onclick = function () { gsel = g; tsel = ""; try { history.replaceState(null, "", g ? "/?janr=" + encodeURIComponent(g.replace(/ /g, "-")) : "/"); } catch (e) { } showChips(); showGrid(); }; c.appendChild(b);
    });
  }
  function showCar() {
    var top = all.filter(function (m) { return m.cover; }).slice(0, 8), c = $("car"); if (top.length < 3) { c.hidden = true; return; }
    c.hidden = false; c.innerHTML = "";
    top.forEach(function (m) {
      var e = document.createElement("div"); e.className = "cc";
      var im = document.createElement("img"); im.alt = m.title + " muqovasi"; im.onerror = function () { e.remove(); carFx(); }; im.src = m.cover; e.appendChild(im);
      var r = document.createElement("span"); r.className = "crt"; r.textContent = "★ " + (m.rating ? m.rating.toFixed(1) : "-") + views(m.reads); e.appendChild(r);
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

  function pick(key, val) { for (var i = 0; i < all.length; i++) { var a = all[i][key]; for (var j = 0; j < a.length; j++) if (slug(a[j]) === slug(val)) return a[j]; } return String(val).replace(/-/g, " "); }
  function apply(l) { all = l.sort(function (a, b) { return b.at - a.at; }); if (qjan) gsel = pick("genres", qjan); if (qteg) tsel = pick("tags", qteg); showCar(); showChips(); showGrid(); }

  // oldingi ro'yxat darrov ko'rinadi (server uxlab qolgan bo'lsa ham)
  var g0 = $("grid"); if (!g0.children.length) for (var i = 0; i < 6; i++) { var sk = document.createElement("div"); sk.className = "sk"; g0.appendChild(sk); }
  try { var c0 = JSON.parse(localStorage.getItem(SES && SES.t ? "axsa" : "axs") || "null"); if (Array.isArray(c0) && c0.length) apply(c0); } catch (e) { }

  // ---- reklama (ilovadagi bilan bir xil, serverdan) ----
  var ADS = [], AI = 0, adv = {}, api = "";
  function adEl() {
    if (!ADS.length) return null;
    var a = ADS[AI++ % ADS.length];
    if (!adv[a.id] || Date.now() - adv[a.id] > 6e4) { adv[a.id] = Date.now(); fetch(api + "/api/ad/" + a.id + "/view", { method: "POST" }).catch(function () { }); }
    var e = document.createElement("div"); e.className = "ad";
    var ai = document.createElement("div"); ai.className = "ai";
    var md = document.createElement(a.media === "video" ? "video" : "img"); md.src = a.src;
    if (a.media === "video") { md.muted = true; md.autoplay = true; md.loop = true; md.setAttribute("playsinline", ""); } else md.alt = a.title || "";
    ai.appendChild(md); e.appendChild(ai);
    var at = document.createElement("div"); at.className = "at"; var b = document.createElement("b"); b.textContent = a.title || ""; var s = document.createElement("span"); s.textContent = a.text || ""; at.appendChild(b); at.appendChild(s); e.appendChild(at);
    var tag = document.createElement("i"); tag.className = "adb"; tag.textContent = "AD"; e.appendChild(tag);
    e.onclick = function () { fetch(api + "/api/ad/" + a.id + "/click", { method: "POST" }).catch(function () { }); if (a.url) window.open(a.url, "_blank", "noopener"); };
    return e;
  }
  function adSlot(g) { var e = adEl(); if (e) { e.classList.add("full"); g.appendChild(e); } }
  function loadAds() {
    fetch(api + "/api/ads").then(function (r) { return r.json(); }).then(function (l) {
      ADS = (Array.isArray(l) ? l : []).filter(function (a) { return a.kind === "small" && a.src; });
      var t = $("adtop"); t.innerHTML = ""; var e = adEl(); if (e) t.appendChild(e); showGrid();
    }).catch(function () { });
  }
  if (A.yandex) { // Yandex reklama bloki (config.js dagi yandex ID to'ldirilganda)
    var yd = document.createElement("div"); yd.id = "yad"; $("home").insertBefore(yd, $("dls"));
    window.yaContextCb = window.yaContextCb || [];
    var ys = document.createElement("script"); ys.src = "https://yandex.ru/ads/system/context.js"; ys.async = true; document.head.appendChild(ys);
    window.yaContextCb.push(function () { Ya.Context.AdvManager.render({ blockId: A.yandex, renderTo: "yad" }); });
  }
  if (!A.api) { g0.innerHTML = ""; return msg("Sayt hali sozlanmagan: config.js ichida api manzili yo'q."); }
  api = A.api.replace(/\/+$/, "");
  (function load(n) {
    fetch(api + "/api/manga", { headers: SES && SES.t ? { "X-Auth": SES.t } : {} }).then(function (r) { return r.json(); }).then(function (l) {
      if (!Array.isArray(l)) throw 0;
      var s = l.map(norm); try { localStorage.setItem(SES && SES.t ? "axsa" : "axs", JSON.stringify(s)); } catch (e) { }
      apply(s); loadAds(); if (!s.length) { g0.innerHTML = ""; msg("Hozircha mangalar yo'q."); }
    }).catch(function () {
      if (n < 6) { if (!all.length) msg("Server uyg'onmoqda, bir oz kuting..."); setTimeout(function () { load(n + 1); }, 6000); }
      else if (!all.length) { g0.innerHTML = ""; msg("Mangalarni yuklab bo'lmadi. Keyinroq urinib ko'ring."); }
    });
  })(0);
})();
