// ============================================================
// 玉国个人钱包
// - 首页大屏展示钱包卡片（点击进入「我的钱包」页）
// - 侧边栏「我的钱包」独立页面：余额、绑定状态、充值、玉币明细
// - 1 玉币 = 10 元人民币（站内换算展示）
// - 未绑定「玉国个人身份证明文件号码 + 使用密码」的用户首次进入会自动弹出绑定窗口
// - 充值按钮：打开充值申请表单（金额 + 玉国金融卡号 + 使用密码），提交后由管理员审核入账
// ============================================================
(function () {
  "use strict";

  // 参考汇率：1 单位货币 ≈ 多少人民币（基准：1 玉币 = 10 元人民币）
  var CURRENCIES = [
    { code: "CNY", name: "人民币 CNY", symbol: "¥", rateToCny: 1, decimals: 2 },
    { code: "USD", name: "美元 USD", symbol: "$", rateToCny: 7.14, decimals: 2 },
    { code: "EUR", name: "欧元 EUR", symbol: "€", rateToCny: 7.8, decimals: 2 },
    { code: "GBP", name: "英镑 GBP", symbol: "£", rateToCny: 9.2, decimals: 2 },
    { code: "JPY", name: "日元 JPY", symbol: "JP¥", rateToCny: 0.0475, decimals: 0 },
    { code: "KRW", name: "韩元 KRW", symbol: "₩", rateToCny: 0.005, decimals: 0 },
    { code: "HKD", name: "港币 HKD", symbol: "HK$", rateToCny: 0.917, decimals: 2 },
    { code: "AUD", name: "澳元 AUD", symbol: "A$", rateToCny: 4.65, decimals: 2 },
    { code: "CAD", name: "加元 CAD", symbol: "C$", rateToCny: 5.1, decimals: 2 },
    { code: "SGD", name: "新加坡元 SGD", symbol: "S$", rateToCny: 5.3, decimals: 2 }
  ];
  var CCY_STORAGE_KEY = "jit_wallet_currency";

  var _state = { loaded: false, loading: false, bound: false, data: null, autoPrompted: false, currency: getSavedCurrency() };

  function $(id) { return document.getElementById(id); }

  function getSavedCurrency() {
    var code = "";
    try { code = localStorage.getItem(CCY_STORAGE_KEY) || ""; } catch (e) {}
    for (var i = 0; i < CURRENCIES.length; i++) {
      if (CURRENCIES[i].code === code) return code;
    }
    return "CNY";
  }

  function currencyOf(code) {
    for (var i = 0; i < CURRENCIES.length; i++) {
      if (CURRENCIES[i].code === code) return CURRENCIES[i];
    }
    return CURRENCIES[0];
  }

  function groupNumber(str) {
    var parts = String(str).split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return parts.join(".");
  }

  // 将人民币金额换算为当前所选货币（1 玉币 = 10 元人民币）
  function formatConverted(rmbAmount) {
    var cur = currencyOf(_state.currency);
    var v = Number(rmbAmount);
    if (!isFinite(v)) v = 0;
    var converted = v / cur.rateToCny;
    return cur.symbol + groupNumber(converted.toFixed(cur.decimals)) + " " + cur.code;
  }

  function fillCurrencySelects() {
    var selects = document.querySelectorAll(".wallet-ccy-select");
    for (var i = 0; i < selects.length; i++) {
      var sel = selects[i];
      if (sel.options.length) continue;
      var html = "";
      for (var j = 0; j < CURRENCIES.length; j++) {
        html += '<option value="' + CURRENCIES[j].code + '">' + esc(CURRENCIES[j].name) + '</option>';
      }
      sel.innerHTML = html;
    }
    syncCurrencySelects();
  }

  function syncCurrencySelects() {
    var selects = document.querySelectorAll(".wallet-ccy-select");
    for (var i = 0; i < selects.length; i++) selects[i].value = _state.currency;
  }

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
    setText("walletRmbVal", formatConverted(rmb));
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
    setText("dashWalletRmb", formatConverted(rmb));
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
          if (el && el.textContent === "--") el.textContent = formatConverted(0);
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

  // ---------- 充值申请：直接提交，管理员后台审核 ----------
  function openRechargeModal(errMsg) {
    var overlay = $("walletRechargeOverlay");
    if (!overlay) {
      showToast("当前版本不支持在线充值申请，请更新页面后重试", "error");
      return;
    }
    var errEl = $("walletRechargeErr");
    if (errEl) {
      errEl.textContent = errMsg || "";
      errEl.style.display = errMsg ? "block" : "none";
    }
    overlay.classList.add("active");
    setTimeout(function () {
      var input = $("walletRechargeAmount");
      if (input) input.focus();
    }, 120);
  }

  function closeRechargeModal() {
    var overlay = $("walletRechargeOverlay");
    if (overlay) overlay.classList.remove("active");
    var errEl = $("walletRechargeErr");
    if (errEl) { errEl.style.display = "none"; errEl.textContent = ""; }
  }

  function submitRecharge() {
    var amountEl = $("walletRechargeAmount");
    var cardEl = $("walletRechargeCard");
    var pwEl = $("walletRechargePw");
    var btn = $("walletRechargeSubmit");
    var errEl = $("walletRechargeErr");
    if (!amountEl || !cardEl || !pwEl || !btn) return;
    var amount = (amountEl.value || "").trim();
    var cardNo = (cardEl.value || "").trim();
    var pw = pwEl.value || "";

    function fail(msg) {
      if (errEl) { errEl.textContent = msg; errEl.style.display = "block"; }
    }
    if (!amount) { fail("请输入充值金额"); amountEl.focus(); return; }
    if (!(Number(amount) > 0)) { fail("充值金额必须大于 0"); amountEl.focus(); return; }
    if (!cardNo) { fail("请输入玉国金融卡号"); cardEl.focus(); return; }
    if (!pw) { fail("请输入玉国个人身份证明文件使用密码"); pwEl.focus(); return; }
    if (btn.disabled) return;
    if (errEl) { errEl.style.display = "none"; errEl.textContent = ""; }
    btn.disabled = true;
    btn.textContent = "提交中...";

    JITApi.walletRechargeRequest(amount, cardNo, pw).then(function () {
      btn.disabled = false;
      btn.textContent = "提交充值申请";
      closeRechargeModal();
      amountEl.value = "";
      cardEl.value = "";
      pwEl.value = "";
      showToast("充值申请已提交，等待管理员审核，审核通过后玉币自动到账");
    }).catch(function (err) {
      btn.disabled = false;
      btn.textContent = "提交充值申请";
      fail((err && err.message) || "提交失败，请稍后重试");
    });
  }

  // ---------- 事件绑定 ----------
  function bindEvents() {
    var btnRecharge = $("walletBtnRecharge");
    if (btnRecharge) btnRecharge.addEventListener("click", function () {
      if (!_state.bound) {
        openBindModal("请先绑定玉国个人身份证明后再充值");
        return;
      }
      openRechargeModal();
    });

    var rcClose = $("walletRechargeClose");
    if (rcClose) rcClose.addEventListener("click", closeRechargeModal);

    var rcOverlay = $("walletRechargeOverlay");
    if (rcOverlay) {
      rcOverlay.addEventListener("click", function (e) {
        if (e.target === rcOverlay) closeRechargeModal();
      });
    }

    var rcSubmit = $("walletRechargeSubmit");
    if (rcSubmit) rcSubmit.addEventListener("click", submitRecharge);

    ["walletRechargeAmount", "walletRechargeCard", "walletRechargePw"].forEach(function (id) {
      var el = $(id);
      if (el) {
        el.addEventListener("keydown", function (e) {
          if (e.key === "Enter") submitRecharge();
        });
      }
    });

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

    // 首页钱包展示卡的键盘可达性（忽略卡片内下拉框的按键）
    var hero = $("walletHero");
    if (hero) {
      hero.addEventListener("keydown", function (e) {
        if (e.target !== hero) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (window.JITShell) window.JITShell.go("wallet");
        }
      });
    }

    // 货币下拉切换（首页卡与钱包页同步，记住选择）
    var ccySelects = document.querySelectorAll(".wallet-ccy-select");
    for (var i = 0; i < ccySelects.length; i++) {
      ccySelects[i].addEventListener("click", function (e) { e.stopPropagation(); });
      ccySelects[i].addEventListener("change", function () {
        var code = this.value;
        var cur = currencyOf(code);
        if (!cur || cur.code !== code) return;
        _state.currency = code;
        try { localStorage.setItem(CCY_STORAGE_KEY, code); } catch (e) {}
        syncCurrencySelects();
        if (_state.data) {
          render(_state.data);
        } else {
          setText("walletRmbVal", formatConverted(0));
          setText("dashWalletRmb", formatConverted(0));
        }
      });
    }

    // 切到首页或钱包页时刷新余额（充值申请审核通过后回来即可看到）
    ["navDashboard", "navWallet"].forEach(function (id) {
      var nav = $(id);
      if (nav) nav.addEventListener("click", function () { loadWallet(true); });
    });
  }

  function init() {
    fillCurrencySelects();
    bindEvents();
    loadWallet(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
