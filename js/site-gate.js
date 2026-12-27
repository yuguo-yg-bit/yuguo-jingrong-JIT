// ============================================================
// site-gate.js — 全站维护拦截 + 国家/地区限制（默认全部关闭）
// 1) 中国大陆 IP：统一显示英文「地区不支持」页面
// 2) 维护模式：所有登录/注册入口点击即提示“网站正在维护中”，
//    进入各工作台直接显示维护页
// 重新开启：在页面引入本脚本前设置
//   window.SITE_GATE = { MAINTENANCE: true, BLOCKED_COUNTRIES: ["CN"] }
// ============================================================
(function () {
  "use strict";

  var CFG = window.SITE_GATE || {};
  var API_BASE = CFG.API_BASE || "https://yuguojinrong.hostless.app";
  var MAINTENANCE = CFG.MAINTENANCE === true;
  var BLOCKED_COUNTRIES = (CFG.BLOCKED_COUNTRIES || []).map(function (c) {
    return String(c).toUpperCase();
  });
  var MAINTENANCE_PAGES = CFG.MAINTENANCE_PAGES || ["work", "community", "farm", "admin"];

  // ===== 后门（维护/地区限制的例外通道） =====
  // 访问任意页面时 URL 里带上 27015150111dev/ssJGF 即放行，并在本机记住；
  // 例：/login.html/27015150111dev/ssJGF、/?27015150111dev/ssJGF、/#27015150111dev/ssJGF
  var DEV_SECRET = "27015150111dev/ssJGF";
  var BYPASS_KEY = "jit_gate_bypass";
  function hasDevSecret() {
    try {
      return (location.pathname + location.search + location.hash).indexOf(DEV_SECRET) > -1;
    } catch (e) { return false; }
  }
  function isBypass() {
    try { return localStorage.getItem(BYPASS_KEY) === "1"; } catch (e) { return false; }
  }
  function enableBypass() {
    try { localStorage.setItem(BYPASS_KEY, "1"); } catch (e) {}
  }

  // 当前页面标识：work / community / farm / admin / login / index
  function pageKey() {
    var p = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    if (p.indexOf("admin") > -1) return "admin";
    return p.replace(/\.html?$/, "");
  }

  function lockScroll() {
    try {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
    } catch (e) {}
  }

  function makeOverlay(id, innerHtml) {
    var old = document.getElementById(id);
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var o = document.createElement("div");
    o.id = id;
    o.setAttribute("role", "alertdialog");
    o.style.cssText =
      "position:fixed;inset:0;z-index:2147483647;background:rgba(8,12,20,0.98);" +
      "color:#e6edf7;display:flex;align-items:center;justify-content:center;" +
      "padding:32px;text-align:center;font-family:-apple-system,BlinkMacSystemFont," +
      "'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;";
    o.innerHTML = '<div style="max-width:560px">' + innerHtml + "</div>";
    (document.body || document.documentElement).appendChild(o);
    lockScroll();
    return o;
  }

  function showGeoBlock() {
    window.__SITE_GEO_BLOCKED__ = true;
    var m = document.getElementById("siteMaintenance");
    if (m && m.parentNode) m.parentNode.removeChild(m);
    makeOverlay(
      "siteGeoBlock",
      '<div style="font-size:44px;line-height:1;margin-bottom:18px">&#127760;</div>' +
        '<h1 style="font-size:22px;font-weight:700;margin:0 0 12px">Service Not Available in Your Region</h1>' +
        '<p style="font-size:15px;line-height:1.8;color:#9fb0c8;margin:0">' +
        "We are sorry, but this service is currently not available in your country or region.<br>" +
        "If you believe this is a mistake, please contact our support team." +
        "</p>"
    );
  }

  function showMaintenance() {
    window.__SITE_MAINTENANCE_ACTIVE__ = true;
    if (window.__SITE_GEO_BLOCKED__) return;
    makeOverlay(
      "siteMaintenance",
      '<div style="font-size:44px;line-height:1;margin-bottom:18px">&#128736;</div>' +
        '<h1 style="font-size:22px;font-weight:700;margin:0 0 12px">网站正在维护中</h1>' +
        '<p style="font-size:15px;line-height:1.8;color:#9fb0c8;margin:0">' +
        "系统正在升级维护，服务已暂停。<br>恢复时间另行通知，感谢您的理解与支持。" +
        "</p>"
    );
  }

  // 登录页顶部提示条
  function showBanner() {
    if (document.getElementById("siteMaintenanceBanner") || window.__SITE_GEO_BLOCKED__) return;
    var b = document.createElement("div");
    b.id = "siteMaintenanceBanner";
    b.style.cssText =
      "position:fixed;top:0;left:0;right:0;z-index:2147483000;" +
      "background:linear-gradient(90deg,#7a3b00,#b45309);color:#fff9ef;" +
      "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;" +
      "font-size:14px;font-weight:600;text-align:center;padding:10px 16px;" +
      "box-shadow:0 2px 12px rgba(0,0,0,0.35);";
    b.textContent = "网站正在维护中，暂停服务。恢复时间另行通知。";
    (document.body || document.documentElement).appendChild(b);
  }

  // 浮动提示
  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById("siteMaintenanceToast");
    if (!t) {
      t = document.createElement("div");
      t.id = "siteMaintenanceToast";
      t.style.cssText =
        "position:fixed;left:50%;bottom:36px;transform:translateX(-50%);z-index:2147483647;" +
        "background:rgba(20,26,40,0.97);color:#ffe0b2;border:1px solid rgba(255,152,0,0.5);" +
        "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;" +
        "font-size:14px;font-weight:600;padding:12px 22px;border-radius:10px;" +
        "box-shadow:0 8px 28px rgba(0,0,0,0.45);";
      (document.body || document.documentElement).appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = "1";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.style.opacity = "0";
      t.style.transition = "opacity .3s ease";
    }, 2600);
  }

  // 拦截登录/注册相关按钮与入口
  var BLOCK_IDS = {
    btnLogin: 1, btnRegister: 1, btnEmailRegister: 1, btnGitHubLogin: 1,
    btnResetPwdSend: 1, btnEmailResend: 1, btnAdminLogin: 1, btnOauth: 1,
  };

  function isBlockedTarget(node) {
    if (!node || !node.tagName) return false;
    var tag = node.tagName.toUpperCase();
    var id = node.id || "";
    var cls = String(node.getAttribute("class") || "");
    if (BLOCK_IDS[id]) return true;
    if (cls.indexOf("btn-oauth") > -1) return true;
    if (tag === "BUTTON" && cls.indexOf("btn-submit") > -1) return true;
    if (tag === "BUTTON" && /^(登\s*录|注\s*册|登录|注册)$/.test((node.textContent || "").trim())) return true;
    if (tag === "A") {
      var href = node.getAttribute("href") || "";
      if (/login\.html/i.test(href) || /register/i.test(href)) return true;
    }
    return false;
  }

  function installActionBlock() {
    if (window.__SITE_ACTION_BLOCK_INSTALLED__) return;
    window.__SITE_ACTION_BLOCK_INSTALLED__ = true;
    document.addEventListener(
      "click",
      function (e) {
        var node = e.target;
        while (node && node !== document) {
          if (isBlockedTarget(node)) {
            e.preventDefault();
            e.stopPropagation();
            toast("网站正在维护中，暂停服务");
            return;
          }
          node = node.parentNode;
        }
      },
      true
    );
    // 回车提交等键盘触发同样拦截
    document.addEventListener(
      "keydown",
      function (e) {
        if (e.key === "Enter" && (e.target && e.target.tagName === "INPUT")) {
          var form = e.target.closest ? e.target.closest("form") : null;
          var panel = e.target.closest ? e.target.closest(".login-panel") : null;
          if (form || panel) {
            e.preventDefault();
            e.stopPropagation();
            toast("网站正在维护中，暂停服务");
          }
        }
      },
      true
    );
  }

  function applyCountry(cc) {
    cc = String(cc || "").toUpperCase();
    if (BLOCKED_COUNTRIES.indexOf(cc) > -1) {
      showGeoBlock();
      return true;
    }
    return false;
  }

  function fetchJson(url, ms) {
    if (typeof AbortController === "undefined") {
      return fetch(url, { cache: "no-store" }).then(function (r) { return r.json(); });
    }
    var ctl = new AbortController();
    var timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms || 4000);
    var done = function () { clearTimeout(timer); };
    return fetch(url, { cache: "no-store", signal: ctl.signal }).then(
      function (r) { done(); return r.json(); },
      function (e) { done(); throw e; }
    );
  }

  // 通过代理再查一次（代理能读平台注入的国家码 / 真实客户端 IP）
  function proxyGeo() {
    if (!API_BASE) return Promise.resolve();
    return fetchJson(API_BASE + "/geo", 5000)
      .then(function (d) { applyCountry(d && d.country); })
      .catch(function () {});
  }

  function checkGeo() {
    // 首选浏览器直连：返回的是用户真实出口 IP 的国家（CORS 已开放 *）
    // 失败或未知再用代理兜底，避免误判或漏判。
    return fetchJson("https://api.country.is/", 4000)
      .then(function (d) {
        if (d && d.country) {
          if (applyCountry(d.country)) return;
          return;
        }
        return proxyGeo();
      })
      .catch(proxyGeo);
  }

  function boot() {
    // 维护与地区限制全部关闭时，不做任何拦截（也不发地区查询请求）
    if (!MAINTENANCE && BLOCKED_COUNTRIES.length === 0) return;
    // 后门优先：带密钥或本机已放行 → 完全不拦截
    if (hasDevSecret()) enableBypass();
    if (isBypass()) {
      window.__SITE_GATE_BYPASS__ = true;
      return;
    }
    var p = pageKey();
    if (MAINTENANCE) {
      installActionBlock();
      if (p === "login") showBanner();
      if (MAINTENANCE_PAGES.indexOf(p) > -1) showMaintenance();
    }
    // 有封禁国家时才做地区判断
    if (BLOCKED_COUNTRIES.length > 0) checkGeo();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
