// ============================================================
// 玉国虚拟个人钱包（工作台首页大屏）
// - 玉币为玉国虚拟国度内的虚构虚拟币（1 玉币 = 10 元人民币仅作站内换算展示，非真实货币）
// - 未绑定「玉果个人身份证明文件号码 + 使用密码」的用户首次进入会自动弹出绑定窗口
// - 充值按钮：打开在线客服并预填充值咨询内容（由客服在后台调整余额）
// ============================================================
(function () {
  "use strict";

  var _state = { loaded: false, loading: false, bound: false, data: null, autoPrompted: false };

  function $(id) { return document.getElementById(id); }

  function currentUser() {
    try {
      return localStorage.getItem("jit_current_user") || localStorage.getItem("jit_session_user") || "";
    } catch (e) { return ""; }
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function fmt(n) {
    var v = Number(n);
    if (!isFinite(v)) return "--";
    return String(Math.round(v * 100) / 100);
  }

  function showToast(msg, type) {
    var toast = $("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.className = "toast " + (type || "");
    toast.classList.add("show");
    clearTimeout(toast._walletToastTimer);
    toast._walletToastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 3200);
  }

  function setText(id, text) {
    var el = $(id);
    if (el) el.textContent = text;
  }

  // ---------- 渲染钱包大屏 ----------
  function render(data) {
    var bound = !!(data && data.bound);
    _state.bound = bound;
    _state.data = data || null;
    var balance = bound ? (Number(data.balance) || 0) : 0;
    var rmb = bound ? (Number(data.rmb) || 0) : 0;
    setText("walletBalanceVal", fmt(balance));
    setText("walletRmbVal", fmt(rmb));

    var badge = $("walletBindBadge");
    if (badge) {
      badge.textContent = bound ? "已绑定" : "未绑定";
      badge.classList.toggle("bound", bound);
    }

    var idEl = $("walletIdStatus");
    if (idEl) {
      if (bound) {
        idEl.innerHTML = '<span>已绑定：</span>' + esc(data.docNoMasked || "-") +
          (data.holderName ? '（' + esc(data.holderName) + '）' : '');
      } else {
        idEl.textContent = "尚未绑定玉果个人身份证明";
      }
    }

    var btnBind = $("walletBtnBind");
    if (btnBind) btnBind.hidden = bound;
    var btnLogs = $("walletBtnLogs");
    if (btnLogs) btnLogs.hidden = !bound;
    if (!bound) hideLogs();

    var noteEl = $("walletRmbLine");
    if (noteEl) {
      // 未绑定时把折算行置灰但仍显示 0，避免误解
      noteEl.style.opacity = bound ? "1" : "0.55";
    }

    renderLogs(data && data.logs);
  }

  function renderLogs(logs) {
    var list = $("walletLogsList");
    if (!list) return;
    if (!logs || !logs.length) {
      list.innerHTML = '<div class="wallet-logs-empty">暂无玉币明细</div>';
      return;
    }
    var html = "";
    logs.forEach(function (item) {
      var dc = Number(item.deltaCents) || 0;
      var cls = dc >= 0 ? "plus" : "minus";
      var sign = dc >= 0 ? "+" : "-";
      var t = String(item.createdAt || "").replace("T", " ").slice(0, 16);
      html += '<div class="wallet-log-row">' +
        '<span class="wallet-log-reason">' + esc(item.reason || "余额调整") + '</span>' +
        '<span class="wallet-log-time">' + esc(t) + '</span>' +
        '<span class="wallet-log-amt ' + cls + '">' + sign + fmt(Math.abs(dc) / 100) + '</span>' +
        '<span class="wallet-log-unit">玉币</span>' +
        '</div>';
    });
    list.innerHTML = html;
  }

  // ---------- 加载 ----------
  function loadWallet(silent) {
    if (_state.loading) return;
    if (!window.JITApi || !JITApi.walletInfo) return;
    if (!currentUser()) return;
    _state.loading = true;
    JITApi.walletInfo().then(function (res) {
      _state.loading = false;
      _state.loaded = true;
      render(res);
      if (res && res.bound === false && !_state.autoPrompted) {
        _state.autoPrompted = true;
        // 首次进入工作台：未绑定则自动弹出绑定窗口
        setTimeout(function () { openBindModal(); }, 450);
      }
    }).catch(function (err) {
      _state.loading = false;
      // 会话未就绪/网络失败时不强行弹窗，保持界面可用
      if (!silent) {
        var balEl = $("walletBalanceVal");
        if (balEl && balEl.textContent === "--") balEl.textContent = "0";
        var rmbEl = $("walletRmbVal");
        if (rmbEl && rmbEl.textContent === "--") rmbEl.textContent = "0";
      }
    });
  }

  // ---------- 绑定弹窗 ----------
  function openBindModal(errMsg) {
    var overlay = $("walletBindOverlay");
    if (!overlay) return;
    var errEl = $("walletBindErr");
    if (errEl) {
      errEl.textContent = errMsg || "";
      errEl.style.display = errMsg ? "block" : "none";
    }
    overlay.classList.add("active");
    setTimeout(function () {
      var input = $("walletDocNo");
      if (input) input.focus();
    }, 120);
  }

  function closeBindModal() {
    var overlay = $("walletBindOverlay");
    if (overlay) overlay.classList.remove("active");
    var errEl = $("walletBindErr");
    if (errEl) { errEl.style.display = "none"; errEl.textContent = ""; }
  }

  function submitBind() {
    var docNoEl = $("walletDocNo");
    var pwEl = $("walletDocPw");
    var errEl = $("walletBindErr");
    var btn = $("walletBindSubmit");
    if (!docNoEl || !pwEl || !btn) return;
    var docNo = (docNoEl.value || "").trim();
    var pw = pwEl.value || "";

    function fail(msg) {
      if (errEl) { errEl.textContent = msg; errEl.style.display = "block"; }
    }
    if (!docNo) { fail("请输入玉果个人身份证明文件号码"); docNoEl.focus(); return; }
    if (!pw) { fail("请输入玉果个人身份证明文件使用密码"); pwEl.focus(); return; }
    if (btn.disabled) return;
    if (errEl) { errEl.style.display = "none"; errEl.textContent = ""; }
    btn.disabled = true;
    btn.textContent = "绑定中...";

    JITApi.walletBind(docNo, pw).then(function (res) {
      btn.disabled = false;
      btn.textContent = "确认绑定";
      render(res);
      closeBindModal();
      docNoEl.value = "";
      pwEl.value = "";
      _state.autoPrompted = true;
      showToast("绑定成功，玉国个人钱包已开通");
    }).catch(function (err) {
      btn.disabled = false;
      btn.textContent = "确认绑定";
      fail((err && err.message) || "绑定失败，请稍后重试");
    });
  }

  // ---------- 玉币明细 ----------
  function toggleLogs(forceShow) {
    var panel = $("walletLogsPanel");
    if (!panel) return;
    var willShow = forceShow != null ? forceShow : panel.hidden;
    panel.hidden = !willShow;
    if (willShow && _state.data && _state.data.logs) renderLogs(_state.data.logs);
  }
  function hideLogs() {
    var panel = $("walletLogsPanel");
    if (panel) panel.hidden = true;
  }

  // ---------- 充值：联系在线客服 ----------
  function openRecharge() {
    if (!_state.bound) {
      openBindModal("请先绑定玉果个人身份证明后再充值");
      return;
    }
    var csBtn = $("topbarCustomerService");
    if (csBtn) csBtn.click();
    var user = currentUser();
    setTimeout(function () {
      var input = $("chatInput");
      if (input && !input.value.trim()) {
        input.value = "您好，我想充值玉币（1 玉币 = 10 元）。我的用户名：" + (user || "") + "，请帮我充值，谢谢！";
      }
      if (input) input.focus();
    }, 380);
    showToast("已为您打开在线客服，发送消息即可联系客服充值");
  }

  // ---------- 事件绑定 ----------
  function bindEvents() {
    var btnRecharge = $("walletBtnRecharge");
    if (btnRecharge) btnRecharge.addEventListener("click", openRecharge);

    var btnBind = $("walletBtnBind");
    if (btnBind) btnBind.addEventListener("click", function () { openBindModal(); });

    var btnLogs = $("walletBtnLogs");
    if (btnLogs) btnLogs.addEventListener("click", function () { toggleLogs(); });

    var logsClose = $("walletLogsClose");
    if (logsClose) logsClose.addEventListener("click", function () { toggleLogs(false); });

    var bindClose = $("walletBindClose");
    if (bindClose) bindClose.addEventListener("click", closeBindModal);

    var overlay = $("walletBindOverlay");
    if (overlay) {
      overlay.addEventListener("click", function (e) {
        if (e.target === overlay) closeBindModal();
      });
    }

    var submit = $("walletBindSubmit");
    if (submit) submit.addEventListener("click", submitBind);

    ["walletDocNo", "walletDocPw"].forEach(function (id) {
      var el = $(id);
      if (el) {
        el.addEventListener("keydown", function (e) {
          if (e.key === "Enter") submitBind();
        });
      }
    });

    // 切回首页时刷新余额（客服充值后回来即可看到）
    var navDash = $("navDashboard");
    if (navDash) {
      navDash.addEventListener("click", function () {
        loadWallet(true);
      });
    }
  }

  function init() {
    bindEvents();
    loadWallet(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
