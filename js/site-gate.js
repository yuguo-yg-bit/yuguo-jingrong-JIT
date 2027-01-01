// ============================================================
// site-gate.js — 全站门禁展示层（所有判定均由后端决定）
// 前端只调用 /gate/status 获取后端裁决结果并渲染提示 UI；
// 维护、地区封禁、白名单、黑名单、登录锁定等决定性逻辑全部在后端。
// 本机调试放行开关 jit_gate_bypass 仅影响本页展示，不能绕过后端接口鉴权。
// ============================================================
(function () {
  "use strict";

  var API_BASE = (window.SITE_GATE && window.SITE_GATE.API_BASE) || "https://yuguojinrong.hostless.app";
  var MAINTENANCE_PAGES = ["work", "community", "farm", "admin"];
  var BYPASS_KEY = "jit_gate_bypass";

  function isBypass() {
    try { return localStorage.getItem(BYPASS_KEY) === "1"; } catch (e) { return false; }
  }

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
    document.addEventListener("click", function (e) {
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
    }, true);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && (e.target && e.target.tagName === "INPUT")) {
        var form = e.target.closest ? e.target.closest("form") : null;
        var panel = e.target.closest ? e.target.closest(".login-panel") : null;
        if (form || panel) {
          e.preventDefault();
          e.stopPropagation();
          toast("网站正在维护中，暂停服务");
        }
      }
    }, true);
  }

  function fetchJson(url, ms) {
    if (typeof AbortController === "undefined") {
      return fetch(url, { cache: "no-store" }).then(function (r) { return r.json(); });
    }
    var ctl = new AbortController();
    var timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, ms || 5000);
    var done = function () { clearTimeout(timer); };
    return fetch(url, { cache: "no-store", signal: ctl.signal }).then(
      function (r) { done(); return r.json(); },
      function (e) { done(); throw e; }
    );
  }

  function boot() {
    if (isBypass()) {
      window.__SITE_GATE_BYPASS__ = true;
      return;
    }
    if (!API_BASE) return;
    fetchJson(API_BASE + "/gate/status", 5000).then(function (d) {
      if (!d || !d.ok) return;
      var p = pageKey();
      if (d.geoBlocked) {
        showGeoBlock();
        return;
      }
      if (d.maintenance) {
        installActionBlock();
        if (p === "login") showBanner();
        if (MAINTENANCE_PAGES.indexOf(p) > -1) showMaintenance();
      }
    }).catch(function () {
      // 后端不可达时不前端臆断维护状态；后端接口本身仍会拒绝所有访问
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
