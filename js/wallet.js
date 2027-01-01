// ============================================================
// 玉国虚拟个人钱包
// - 首页大屏展示钱包卡片（点击进入「我的钱包」页）
// - 侧边栏「我的钱包」独立页面：余额、绑定状态、充值、玉币明细
// - 1 玉币 = 10 元人民币（站内换算展示）
// - 未绑定「玉国个人身份证明文件号码 + 使用密码」的用户首次进入会自动弹出绑定窗口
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

  function setBoundBadge(id, bound) {
    var badge = $(id);
    if (!badge) return;
    badge.textContent = bound ? "已绑定" : "未绑定";
    badge.classList.toggle("bound", bound);
  }

  // ---------- 渲染钱包（首页展示卡 + 钱包页） ----------
  function render(data) {
    var bound = !!(data && data.bound);
    _state.bound = bound;
    _state.data = data || null;
    var balance = bound ? (Number(data.balance) || 0) : 0;
    var rmb = bound ? (Number(data.rmb) || 0) : 0;

    // 钱包页
    setText("walletBalanceVal", fmt(balance));
    setText("walletRmbVal", fmt(rmb));
    setBoundBadge("walletBindBadge", bound);
    var idEl = $("walletIdStatus");
    if (idEl) {
      if (bound) {
        idEl.innerHTML = '<span>已绑定：</span>' + esc(data.docNoMasked || "-") +
          (data.holderName ? '（' + esc(data.holderName) + '）' : '');
      } else {
        idEl.textContent = "尚未绑定玉国个人身份证明";
      }
    }
    var btnBind = $("walletBtnBind");
    if (btnBind) btnBind.hidden = bound;
    var noteEl = $("walletRmbLine");
    if (noteEl) noteEl.style.opacity = bound ? "1" : "0.55";

    // 首页展示卡
    setText("dashWalletBalance", fmt(balance));
    setText("dashWalletRmb", fmt(rmb));
    setBoundBadge("dashWalletBadge", bound);
    var dashId = $("dashWalletId");
    if (dashId) {
      if (bound) {
        dashId.innerHTML = '<span>已绑定：</span>' + esc(data.docNoMasked || "-") +
          (data.holderName ? '（' + esc(data.holderName) + '）' : '');
      } else {
        dashId.textContent = "尚未绑定玉国个人身份证明";
      }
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
      html += '<div class="feed-item">' +
        '<div class="feed-item-icon" style="background:var(--accent-dim);color:var(--accent);">' + (dc >= 0 ? "＋" : "－") + '</div>' +
        '<div class="feed-item-body">' +
          '<div class="feed-item-title">' + esc(item.reason || "余额调整") + '</div>' +
          '<div class="feed-item-desc">' + esc(t) + '</div>' +
        '</div>' +
        '<div class="wallet-log-amt ' + cls + '">' + sign + fmt(Math.abs(dc) / 100) + ' <span style="font-size:11px;font-weight:500;color:var(--text-muted);">玉币</span></div>' +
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
    }).catch(function () {
      _state.loading = false;
      // 会话未就绪/网络失败时不强行弹窗，保持界面可用
      if (!silent) {
        ["walletBalanceVal", "dashWalletBalance"].forEach(function (id) {
          var el = $(id);
          if (el && el.textContent === "--") el.textContent = "0";
        });
        ["walletRmbVal", "dashWalletRmb"].forEach(function (id) {
          var el = $(id);
          if (el && el.textContent === "--") el.textContent = "0";
        });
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
    if (!docNo) { fail("请输入玉国个人身份证明文件号码"); docNoEl.focus(); return; }
    if (!pw) { fail("请输入玉国个人身份证明文件使用密码"); pwEl.focus(); return; }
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

  // ---------- 充值：联系在线客服 ----------
  function openRecharge() {
    if (!_state.bound) {
      openBindModal("请先绑定玉国个人身份证明后再充值");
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

    // 首页钱包展示卡的键盘可达性
    var hero = $("walletHero");
    if (hero) {
      hero.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (window.JITShell) window.JITShell.go("wallet");
        }
      });
    }

    // 切到首页或钱包页时刷新余额（客服充值后回来即可看到）
    ["navDashboard", "navWallet"].forEach(function (id) {
      var nav = $(id);
      if (nav) nav.addEventListener("click", function () { loadWallet(true); });
    });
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
