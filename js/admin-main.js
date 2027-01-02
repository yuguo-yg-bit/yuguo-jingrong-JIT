var JITAdmin = (function() {
  // 管理后台使用独立的会话 Cookie，避免被同浏览器的普通账号登录覆盖
  window.__JIT_ADMIN_SESSION__ = true;
  // 口令校验、哈希派生、会话签发全部在后端完成；前端不保存任何密码盐或令牌
  var MAX_ATTEMPTS = 5;
  var LOCKOUT_MINUTES = 15;
  var currentIssue = null;
  var allIssues = [];
  var currentChatUser = null;
  var _isLoggedIn = false;

  var _attemptsKey = "jit_admin_attempts";
  var _lockoutKey = "jit_admin_lockout";

  // ===== 快捷：重置管理员密码（浏览器 console 调用） =====
  window.resetAdminPassword = function(newPassword) {
    if (!newPassword || newPassword.length < 3) {
      console.log("用法: resetAdminPassword('新密码')");
      return;
    }
    console.log("正在重置管理员密码...");
    JITApi.updateUserPassword("admin", newPassword).then(function(r) {
      console.log("✅ 管理员密码已重置为:", newPassword, r);
      alert("管理员密码已重置为: " + newPassword);
    }).catch(function(e) {
      console.error("❌ 重置失败:", e);
      alert("重置失败: " + e.message);
    });
  };

  // ===== 快捷：清除管理员锁定（浏览器 console 调用） =====
  window.clearAdminLockout = function() {
    localStorage.removeItem(_lockoutKey);
    localStorage.removeItem(_attemptsKey);
    var passField = document.getElementById("adminPassword");
    if (passField) {
      passField.disabled = false;
      passField.placeholder = "请输入管理员密码";
      passField.focus();
    }
    var errEl = document.getElementById("loginError");
    if (errEl) { errEl.style.display = "none"; errEl.textContent = ""; }
    var btnEl = document.getElementById("btnAdminLogin");
    if (btnEl) { btnEl.disabled = false; btnEl.textContent = "登录"; }
    var remainEl = document.getElementById("remainAttempts");
    if (remainEl) remainEl.textContent = String(5);
    console.log("✅ 已清除管理员锁定，剩余5次尝试");
    alert("已解除锁定！请刷新页面后登录");
  };
  console.log("🔧 管理工具已加载: clearAdminLockout() 解除锁定 | resetAdminPassword('新密码') 重置密码");

  var _showToast = function(msg) {
    var el = document.getElementById("adminToast");
    if (el) {
      el.textContent = msg;
      el.classList.add("show");
      setTimeout(function() { el.classList.remove("show"); }, 3000);
    }
  };

  // textContent → innerHTML 只转义 <、>、&，【不转义引号】；
  // 而本函数结果被拼进 data-user="..." 等 HTML 属性，用户名带一个双引号
  // 就能闭合属性并注入新属性/事件。这里手工补引号转义。
  var _escapeHtml = function(str) {
    if (!str) return "";
    var div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  };

  var _translatePaymentMethod = function(method) {
    if (!method) return "";
    var map = {
      "userFirst": "用户先支付",
      "unionFirst": "工会先支付",
      "chat": "聊天消息",
      "电汇": "电汇",
      "现金": "现金",
      "微信": "微信",
      "支付宝": "支付宝"
    };
    return map[method] || method;
  };

  var _parseIssueBody = function(body) {
    var data = {};
    if (!body) return data;
    var lines = String(body).split(/\r?\n/);
    lines.forEach(function(line) {
      var trimmed = line.trim();
      var match;
      if ((match = trimmed.match(/^｜?\s*用户ID：(.+)/))) data.userId = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*店铺名称：(.+)/))) data.shopName = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*消费日期：(.+)/))) data.date = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*消费金额：(.+)/))) data.amount = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*中奖打折：(.+)/))) data.discount = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*支付方式：(.+)/))) data.paymentMethod = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*备注：(.+)/))) data.note = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*定位：(.+)/))) data.location = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*店铺照片：(.+)/))) data.shopPhoto = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*商品订单照片：(.+)/))) data.orderPhotos = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*(签字|签名)：(.+)/))) data.signature = match[2].trim();
      else if ((match = trimmed.match(/^｜?\s*状态：(.+)/))) data.status = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*不通过原因：(.+)/))) data.rejectReason = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*创建时间：(.+)/))) data.createTime = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*标题：(.+)/))) data.title = match[1].trim();
      else if ((match = trimmed.match(/^｜?内容：店铺：(.+)/))) data.shopName = data.shopName || match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*中奖打折：(.+)/))) data.discount = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*金额：(.+)/))) data.amount = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*凭证类型：(.+)/))) data.voucherType = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*购物平台：(.+)/))) data.platform = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*订单号：(.+)/))) data.orderNo = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*支付方式：(.+)/))) data.paymentMethod = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*用户名：(.+)/))) data.username = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*姓名：(.+)/))) data.fullName = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*出生日期：(.+)/))) data.birthdate = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*国家：(.+)/))) data.country = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*省份：(.+)/))) data.province = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*城市：(.+)/))) data.city = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*注册时间：(.+)/))) data.registerTime = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*邀请人：(.+)/))) data.referrer = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*审核状态：(.+)/))) data.reviewStatus = match[1].trim();
      // ===== 大额电器补贴字段 =====
      else if ((match = trimmed.match(/^｜?\s*模式标识：(.+)/))) {
        var s = match[1].trim();
        if (s.indexOf("电器补贴") !== -1) data.electric = true;
      }
      else if ((match = trimmed.match(/^｜?\s*电器分类：(.+)/))) data.electricCategory = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*品牌名称：(.+)/))) data.electricBrand = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*申请基数金额：(.+)/))) data.electricApplyAmount = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*补贴比例：(.+)/))) data.electricSubsidyRate = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*补贴金额：(.+)/))) data.electricSubsidyAmount = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*补贴结果：(.+)/))) data.subsidyResult = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*审核结果：(.+)/))) data.reviewResult = match[1].trim();
      else if ((match = trimmed.match(/^｜?\s*最终实付：(.+)/))) {
        data.finalPrice = match[1].trim();
        if (typeof data.discount === "undefined" || !data.discount) {
          data.discount = "补贴模式";
        }
      }
    });
    return data;
  };

  var _getIssueStatus = function(issue) {
    var labels = (issue.labels || []).map(function(l) { return l.name; });
    if (labels.indexOf("completed") > -1) return "completed";
    if (labels.indexOf("paid") > -1) return "paid";
    if (labels.indexOf("approved") > -1) return "approved";
    if (labels.indexOf("rejected") > -1) return "rejected";
    return "pending";
  };

  // 凭证列表内存缓存：首次加载后不再自动重新请求，点「刷新」传 force=true 才重新拉取
  var _issuesLoaded = false;
  var loadIssues = function(force) {
    if (_issuesLoaded && !force) {
      renderTable();
      return Promise.resolve();
    }
    return JITApi.getAllVoucherIssueObjects().then(function(issueObjects) {
      allIssues = issueObjects;
      _issuesLoaded = true;
      renderTable();
    }).catch(function(e) {
      var tbody = document.getElementById("adminTableBody");
      if (tbody) {
        tbody.innerHTML = '<tr><td colspan="8" class="loading-cell" style="color:#ef5350;">加载失败：'
          + _escapeHtml(e.message || "未知错误") + '，请点「刷新」重试</td></tr>';
      }
    });
  };

  // ===== 列表懒加载：按「每页条数」分批渲染，点「加载更多」追加下一批 =====
  var _getPageSize = function() {
    var n = parseInt(localStorage.getItem("jit_per_page") || "10", 10);
    if (isNaN(n) || n < 1) n = 10;
    return n;
  };

  var _statusTextMap = {
    pending: "待审核",
    approved: "已通过",
    rejected: "已拒绝",
    paid: "已付款·待确认",
    completed: "已完成交易"
  };

  var _filteredIssues = [];   // 当前筛选结果
  var _renderedRows = 0;      // 已渲染行数（懒加载游标）

  // 构建单行 HTML
  var _buildRow = function(issue) {
    var data = _parseIssueBody(issue.body);
    var status = _getIssueStatus(issue);
    var statusText = _statusTextMap[status] || "待审核";
    var isElectric = !!(data.electric || data.voucherType === "电器凭证" || data.electricCategory);
    var isUrgent = issue.isUrgent || (issue.labels || []).some(function(l) { return l.name === "urgent"; });

    // ===== 金额列：电器显示申请基数 =====
    var amtDisplay = data.amount || "—";
    if (isElectric && data.electricApplyAmount) {
      amtDisplay = data.electricApplyAmount + " 元🎁";
    }
    // ===== 折扣/补贴列：电器显示补贴率 =====
    var discountDisplay = data.discount || "未抽奖";
    var discountStyle = "";
    if (isElectric) {
      if (data.electricSubsidyRate) {
        discountDisplay = "补贴 " + data.electricSubsidyRate;
        if (data.electricSubsidyAmount) discountDisplay += " ≈" + data.electricSubsidyAmount;
      } else {
        discountDisplay = "⏳ 待设补贴";
      }
      discountStyle = ' style="background:rgba(255,112,67,0.15);color:#ff7043;border-color:rgba(255,112,67,0.4);"';
    }

    var html = '<tr>';
    html += '<td>' + (isUrgent ? '<span style="display:inline-block;font-size:10px;padding:1px 5px;margin-right:4px;border-radius:3px;background:#f44336;color:#fff;font-weight:700;animation:pulse 1.5s infinite;">⚡加急</span>' : '') + _escapeHtml((issue.userId || data.userId || data.title || (issue.user && issue.user.login) || "—").substring(0, 15)) + '</td>';
    // 店铺列：电器附小标签
    var shopCell = (issue.shopName || data.shopName || "—").substring(0, 12);
    if (isElectric) {
      shopCell = '<span style="display:inline-block;font-size:10px;padding:1px 4px;margin-right:4px;border-radius:3px;background:rgba(255,112,67,0.15);color:#ff7043;">🎁电器</span>' + _escapeHtml(shopCell);
    } else {
      shopCell = _escapeHtml(shopCell);
    }
    html += '<td>' + shopCell + '</td>';
    html += '<td>' + _escapeHtml(data.date || data.createTime || "—") + '</td>';
    html += '<td>' + _escapeHtml(amtDisplay) + '</td>';
    html += '<td><span class="discount-badge"' + discountStyle + '>' + _escapeHtml(discountDisplay) + '</span></td>';
    html += '<td>' + _escapeHtml(_translatePaymentMethod(data.paymentMethod) || "—") + '</td>';
    html += '<td><span class="status-badge ' + status + '">' + statusText + '</span></td>';
    // ===== 操作列：审核 + 加急切换 + 加急黑名单 =====
    var urgentBtn = '';
    if (isUrgent) {
      urgentBtn = '<button class="action-btn urgent-toggle-btn" data-issue="' + issue.number + '" data-urgent="1" title="取消加急标记" style="background:#fff3e0;color:#e65100;border-color:#ffab91;">⚡ 取消加急</button>';
    } else {
      urgentBtn = '<button class="action-btn urgent-toggle-btn" data-issue="' + issue.number + '" data-urgent="0" title="标记为加急凭证" style="background:#ffebee;color:#b71c1c;border-color:#ef9a9a;">⚡ 设为加急</button>';
    }
    var blBtn = '<button class="action-btn urgent-bl-btn" data-issue="' + issue.number + '" data-user="' + _escapeHtml(data.userId || data.title || '') + '" title="将此用户加入加急黑名单" style="background:#f3e5f5;color:#6a1b9a;border-color:#ce93d8;">🚫 加黑</button>';
    html += '<td style="white-space:nowrap;">'
      + '<button class="action-btn" data-issue="' + issue.number + '">审核</button>'
      + urgentBtn
      + blBtn
      + '</td>';
    html += '</tr>';
    return html;
  };

  // 绑定单行按钮事件（只对新增行调用，避免重复绑定）
  var _bindRowActions = function(row) {
    row.querySelectorAll(".action-btn[data-issue]").forEach(function(btn) {
      if (btn.classList.contains("urgent-toggle-btn") || btn.classList.contains("urgent-bl-btn")) return;
      btn.addEventListener("click", function() {
        openReview(this.getAttribute("data-issue"));
      });
    });
    row.querySelectorAll(".urgent-toggle-btn").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var num = parseInt(this.getAttribute("data-issue"));
        var isUrg = this.getAttribute("data-urgent") === "1";
        _toggleUrgentOnRow(num, !isUrg);
      });
    });
    row.querySelectorAll(".urgent-bl-btn").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var user = this.getAttribute("data-user");
        if (!user) { _showToast("未能读取用户", "error"); return; }
        _currentUGBanUser = user;
        document.getElementById("urgentBlBanUser").value = user;
        document.getElementById("urgentBlBanReason").value = "管理员从审核列表快捷加入（加急理由不合理）";
        document.getElementById("urgentBlPermBan").checked = true;
        _onUrgBanPermToggle.call(document.getElementById("urgentBlPermBan"));
        document.getElementById("urgentBlacklistOverlay").style.display = "flex";
      });
    });
  };

  // 分批追加渲染
  var _appendRows = function(count) {
    var tbody = document.getElementById("adminTableBody");
    var oldMore = tbody.querySelector(".load-more-row");
    if (oldMore) oldMore.remove();

    var slice = _filteredIssues.slice(_renderedRows, _renderedRows + count);
    if (slice.length === 0) return;
    var html = "";
    slice.forEach(function(issue) { html += _buildRow(issue); });

    var start = tbody.children.length;
    tbody.insertAdjacentHTML("beforeend", html);
    for (var i = start; i < tbody.children.length; i++) {
      _bindRowActions(tbody.children[i]);
    }
    _renderedRows += slice.length;

    if (_renderedRows < _filteredIssues.length) {
      var remaining = _filteredIssues.length - _renderedRows;
      var tr = document.createElement("tr");
      tr.className = "load-more-row";
      tr.innerHTML = '<td colspan="8" style="text-align:center;padding:14px;">'
        + '<button class="action-btn" id="btnLoadMoreRows">加载更多（剩余 ' + remaining + ' 条）</button>'
        + '</td>';
      tbody.appendChild(tr);
      document.getElementById("btnLoadMoreRows").addEventListener("click", function() {
        _appendRows(_getPageSize());
      });
    }
  };

  var renderTable = function() {
    var filter = document.getElementById("filterStatus").value;
    var tbody = document.getElementById("adminTableBody");
    var pendingCount = 0, approvedCount = 0, rejectedCount = 0, completedCount = 0;

    var filtered = allIssues.filter(function(issue) {
      if (issue.body && issue.body.indexOf("【聊天专用】") > -1) return false;
      var status = _getIssueStatus(issue);
      if (status === "pending") pendingCount++;
      if (status === "approved") approvedCount++;
      if (status === "rejected") rejectedCount++;
      if (status === "completed") completedCount++;
      return filter === "all" || status === filter;
    });

    // ===== 加急凭证排到最前面 =====
    filtered.sort(function(a, b) {
      var aUrgent = a.isUrgent || (a.labels || []).some(function(l) { return l.name === "urgent"; });
      var bUrgent = b.isUrgent || (b.labels || []).some(function(l) { return l.name === "urgent"; });
      if (aUrgent && !bUrgent) return -1;
      if (!aUrgent && bUrgent) return 1;
      return 0;
    });

    document.getElementById("statPending").textContent = "待审核: " + pendingCount;
    document.getElementById("statApproved").textContent = "已通过: " + approvedCount;
    document.getElementById("statRejected").textContent = "已拒绝: " + rejectedCount;
    var statCompleted = document.getElementById("statCompleted");
    if (statCompleted) statCompleted.textContent = "已完成: " + completedCount;

    _filteredIssues = filtered;
    _renderedRows = 0;

    if (filtered.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" class="loading-cell">暂无数据</td></tr>';
      return;
    }

    tbody.innerHTML = "";
    _appendRows(_getPageSize());  // 首批只渲染「每页条数」条
  };

  // 列表行快捷切换加急状态
  var _toggleUrgentOnRow = function(issueNumber, setUrgent) {
    var issue = allIssues.find(function(i) { return i.number === issueNumber; });
    if (!issue) return;
    if (setUrgent) {
      JITApi.markUrgent(issueNumber, "【管理员手动加急】从列表操作列直接标记", "admin").then(function() {
        _showToast("✅ 已设为加急");
        loadIssues(true);
      }).catch(function(e) { _showToast("操作失败: " + e.message, "error"); });
    } else {
      JITApi.removeUrgent(issueNumber).then(function() {
        _showToast("已取消加急标记");
        loadIssues(true);
      }).catch(function(e) { _showToast("操作失败: " + e.message, "error"); });
    }
  };

  var openReview = function(issueNumber, _fullLoaded) {
    var issue = allIssues.find(function(i) { return String(i.number) === String(issueNumber); });
    if (!issue) return;
    if (!_fullLoaded && typeof JITApi.getVoucherIssueById === "function") {
      // 列表接口为性能隐去了 base64 图片/签名字段；打开审核详情时按需补拉单条完整凭证
      JITApi.getVoucherIssueById(issueNumber).then(function(full) {
        if (full && full.body && full.body !== issue.body) {
          issue.body = full.body;
          openReview(issueNumber, true);
        }
      }).catch(function() {});
    }
    currentIssue = issue;
    var data = _parseIssueBody(issue.body);
    var status = _getIssueStatus(issue);
    var isElectric = !!(data.electric || data.voucherType === "电器凭证" || data.electricCategory || data.electricBrand);

    var body = document.getElementById("reviewBody");
    var html = '<div class="review-info-row">';
    html += _infoItem("用户", data.userId || data.title || (issue.user && issue.user.login) || "—");
    html += _infoItem("凭证类型", isElectric ? ("🎁 " + (data.voucherType || "电器凭证（大额补贴）")) : (data.voucherType || "普通凭证"));
    html += _infoItem("店铺名称", data.shopName || "—");
    html += _infoItem("消费日期", data.date || data.createTime || "—");
    var applyAmt = data.electricApplyAmount || "";
    var amt = data.amount || applyAmt || "—";
    if (applyAmt) {
      try { var n = parseFloat(applyAmt); if (!isNaN(n)) amt = n.toFixed(2) + " 元（申请基数 ≥ 3000 元）"; } catch(e) {}
    }
    html += _infoItem("消费金额", amt);
    if (isElectric) {
      html += _infoItem("电器分类", data.electricCategory || "—");
      html += _infoItem("品牌", data.electricBrand || "—");
      if (data.electricSubsidyRate) {
        var txt = "补贴 " + data.electricSubsidyRate + "%";
        if (data.electricSubsidyAmount) txt += " （≈ " + data.electricSubsidyAmount + " 元）";
        html += _infoItem("🎁 审核补贴比例", txt, false, "color:#ff7043;font-weight:700;");
      } else {
        html += _infoItem("补贴状态", (status === "pending") ? "待审核设置" : "—", false, "color:#ffb74d;");
      }
      html += _infoItem("最终实付", data.finalPrice || data.originalPrice || "—");
    } else {
      html += _infoItem("中奖折扣", data.discount || "未抽奖");
    }
    html += _infoItem("支付方式", _translatePaymentMethod(data.paymentMethod) || data.paymentMethodText || "—");
    html += _infoItem("定位", data.location || "未提供");
    html += _infoItem("创建时间", data.createTime || "—");
    // 线上购物额外字段
    if (data.voucherType === "线上购物") {
      html += _infoItem("购物平台", data.platform || "—");
      html += _infoItem("订单号", data.orderNo || "—");
    }
    if (data.note || data.remark) html += _infoItem("备注", data.remark || data.note, true);
    if (data.rejectReason && status === "rejected") html += _infoItem("不通过原因", data.rejectReason, true, "color:#f44336;");
    html += '</div>';

    html += '<div class="review-images-section">';
    if (data.voucherType === "线上购物") {
      // 线上购物：商品截图 + 购物截图
      if (data.shopPhoto) {
        html += '<div class="review-images-title">商品截图</div>';
        html += '<div class="review-image-grid"><div class="review-image-wrap"><img src="' + _escapeHtml(encodeURI(data.shopPhoto)) + '" onclick="JITAdmin._previewImage(this.src)" loading="lazy"><div class="review-image-label">商品截图</div></div></div>';
      }
      var orderPhotoStr = data.orderPhotos || "";
      if (orderPhotoStr) {
        var orderUrls = orderPhotoStr.split("|").map(function(s) { return s.trim(); }).filter(Boolean);
        if (orderUrls.length > 0) {
          html += '<div class="review-images-title">购物截图</div><div class="review-image-grid">';
          orderUrls.forEach(function(url, idx) {
            html += '<div class="review-image-wrap"><img src="' + _escapeHtml(encodeURI(url)) + '" onclick="JITAdmin._previewImage(this.src)" loading="lazy"><div class="review-image-label">购物截图 ' + (idx + 1) + '</div></div>';
          });
          html += '</div>';
        }
      }
    } else {
      // 普通 / 电器凭证：店铺照片(或商品实物照) + 订单照片
      var shopLabel = isElectric ? "商品实物照片" : "店铺照片";
      if (data.shopPhoto) {
        html += '<div class="review-images-title">' + shopLabel + '</div>';
        html += '<div class="review-image-grid"><div class="review-image-wrap"><img src="' + _escapeHtml(encodeURI(data.shopPhoto)) + '" onclick="JITAdmin._previewImage(this.src)" loading="lazy"><div class="review-image-label">' + shopLabel + '</div></div></div>';
      }
      var orderPhotoStr2 = data.orderPhotos || "";
      if (orderPhotoStr2) {
        var orderUrls2 = orderPhotoStr2.split("|").map(function(s) { return s.trim(); }).filter(Boolean);
        var orderLabel = isElectric ? "订单 / 付款截图" : "订单照片";
        if (orderUrls2.length > 0) {
          html += '<div class="review-images-title">' + orderLabel + '</div><div class="review-image-grid">';
          orderUrls2.forEach(function(url, idx) {
            html += '<div class="review-image-wrap"><img src="' + _escapeHtml(encodeURI(url)) + '" onclick="JITAdmin._previewImage(this.src)" loading="lazy"><div class="review-image-label">' + orderLabel + ' ' + (idx + 1) + '</div></div>';
          });
          html += '</div>';
        }
      }
    }
    if (data.signature) {
      html += '<div class="review-images-title">用户签字</div>';
      html += '<div class="signature-wrap"><img src="' + _escapeHtml(encodeURI(data.signature)) + '" onclick="JITAdmin._previewImage(this.src)" loading="lazy"></div>';
    }
    html += '</div>';

    body.innerHTML = html;
    document.getElementById("rejectReasonWrap").style.display = "none";
    document.getElementById("rejectReason").value = "";
    document.getElementById("btnApprove").style.display = (status === "pending") ? "inline-block" : "none";
    document.getElementById("btnReject").style.display = (status === "pending") ? "inline-block" : "none";
    document.getElementById("btnDelete").style.display = "inline-block";
    // ===== 加急标识 / 加急理由 / 加入黑名单按钮 =====
    var isUrgentIssue = issue.isUrgent || (issue.labels || []).some(function(l) { return l.name === "urgent"; });
    var banBtn = document.getElementById("btnUrgentBlackBan");
    var userId = (data.userId || data.title || (issue.user && issue.user.login) || "");
    // 存储用于加黑弹窗的上下文
    window.__currentUrgentBanTarget = {
      username: userId,
      issueNumber: issue.number,
      voucherDesc: (data.shopName || "—") + " · " + (data.date || "—")
    };
    if (banBtn) {
      // 只要有用户名就可以加黑（但加急时更显眼）
      banBtn.style.display = userId ? "inline-block" : "none";
    }
    if (isUrgentIssue) {
      // 在 body 最后插入醒目的加急区块
      JITApi.getUrgentReason(issue.number).then(function(reasonInfo) {
        var rHtml = '<div style="margin-top:16px;padding:14px 16px;border-radius:12px;background:linear-gradient(90deg,rgba(244,67,54,0.12),rgba(255,152,0,0.12));border:1.5px solid rgba(244,67,54,0.4);animation:pulse 1.5s infinite;">';
        rHtml += '<div style="font-size:15px;font-weight:800;color:#f44336;margin-bottom:6px;">⚡ 该凭证已申请加急审核，请优先处理</div>';
        if (reasonInfo) {
          rHtml += '<div style="font-size:12px;color:var(--text-muted);margin-bottom:6px;">申请人：' + _escapeHtml(reasonInfo.username || "—") + ' · 时间：' + _escapeHtml((reasonInfo.time || "").replace("T"," ").slice(0,16)) + '</div>';
          rHtml += '<div style="padding:10px 12px;border-radius:8px;background:rgba(0,0,0,0.04);border:1px solid var(--border-color);font-size:13px;line-height:1.6;color:var(--text-primary);white-space:pre-wrap;word-break:break-word;">💬 ' + _escapeHtml(reasonInfo.reason || "") + '</div>';
        } else {
          rHtml += '<div style="font-size:13px;color:var(--text-secondary);">（未获取到加急理由，可能为旧版申请）</div>';
        }
        rHtml += '</div>';
        var existing = document.getElementById("__urgentBanner");
        if (existing) existing.remove();
        var wrap = document.createElement("div");
        wrap.id = "__urgentBanner";
        wrap.innerHTML = rHtml;
        body.appendChild(wrap.firstChild);
      }).catch(function() {});
    }
    // 电器补贴：打开/关闭补贴比例选择器
    var subWrap = document.getElementById("subsidyRateWrap");
    var subInput = document.getElementById("inputSubsidyRate");
    var subHint = document.getElementById("subsidyAmountHint");
    if (subWrap) {
      if (isElectric && status === "pending") {
        subWrap.style.display = "block";
        // 计算申请金额
        var applyN = parseFloat(applyAmt || (amt || "").replace(/元|,/g, ""));
        if (isNaN(applyN)) applyN = 0;
        // 回填已有比例（如果有）
        subInput.value = data.electricSubsidyRate || "";
        _updateSubsidyHint(applyN);
      } else {
        subWrap.style.display = "none";
        if (subInput) subInput.value = "";
        if (subHint) subHint.textContent = "";
      }
    }
    document.getElementById("reviewOverlay").classList.add("active");
  };

  var _updateSubsidyHint = function(applyN) {
    var input = document.getElementById("inputSubsidyRate");
    var hint = document.getElementById("subsidyAmountHint");
    if (!hint) return;
    if (!applyN) { hint.textContent = "（无法识别申请金额）"; return; }
    var rate = parseFloat(input ? input.value : "");
    if (isNaN(rate) || rate <= 0) { hint.textContent = "申请基数：¥" + applyN.toFixed(2); return; }
    var amount = applyN * rate / 100;
    hint.innerHTML = '¥' + applyN.toFixed(2) + ' × <b style="color:#ff7043;">' + rate.toFixed(1).replace(/\.0$/,"") + '%</b><br>≈ 补贴 <b style="color:#ff7043;">¥' + amount.toFixed(2) + "</b>";
  };

  var _infoItem = function(label, value, fullWidth, style) {
    var col = fullWidth ? ' style="grid-column:1/-1;"' : '';
    var vs = style ? ' style="' + style + '"' : '';
    return '<div class="review-info-item"' + col + '><div class="review-info-label">' + label + '</div><div class="review-info-value"' + vs + '>' + _escapeHtml(value) + '</div></div>';
  };

  // ========= 管理员代用户添加凭证 =========
  var _loadRegisteredUsersForVoucher = function() {
    var sel = document.getElementById("adminVoucherUser");
    if (!sel) return;
    sel.innerHTML = '<option value="">— 请选择用户 —</option>';

    var seen = {};
    var addOption = function(username) {
      if (!username || seen[username]) return;
      seen[username] = true;
      var opt = document.createElement("option");
      opt.value = username;
      opt.textContent = username;
      sel.appendChild(opt);
    };

    // 1. 从 allIssues（凭证issue）中提取用户，这是最可靠的来源
    (allIssues || []).forEach(function(issue) {
      var data = _parseIssueBody(issue.body);
      var userId = data.userId || data.username;
      if (!userId && data.title) userId = data.title.replace(/\d+$/, "");
      if (!userId) userId = issue.user ? issue.user.login : "";
      addOption(userId);
    });

    // 2. 从 Turso users 表补充（已审核通过的注册用户）
    var help = JITApi.getTursoHelpers();
    help("SELECT id FROM users WHERE review_status='approved' ORDER BY created_at DESC", []).then(function(result) {
      var objs = help.rowsToObjects(result.columns, result.rows);
      (objs || []).forEach(function(row) {
        if (row.id) addOption(row.id);
      });
    }).catch(function() {});
  };

  // ========= 管理员代用户添加凭证（与用户端表单完全一致） =========
  var _adminAddShopPhoto = {file: null};
  var _adminAddOrderPhotos = {files: []};
  var _adminAddOnlineProduct = {file: null};
  var _adminAddOnlineShopping = {files: []};
  var _adminAddElectricProduct = {file: null};
  var _adminAddElectricOrder = {files: []};
  var _adminSignatureNormal = {data: null};
  var _adminSignatureOnline = {data: null};
  var _adminSignatureElectric = {data: null};

  // ========= 管理员编辑凭证（与用户端表单完全一致） =========
  var _editShopPhoto = {file: null};
  var _editOrderPhotos = {files: []};
  var _editOnlineProduct = {file: null};
  var _editOnlineShopping = {files: []};
  var _editElectricProduct = {file: null};
  var _editElectricOrder = {files: []};
  var _editSignatureNormal = {data: null};
  var _editSignatureOnline = {data: null};
  var _editSignatureElectric = {data: null};

  // ===== 签名 Canvas 初始化 =====
  var _initSignatureCanvas = function(canvasId, clearBtnId, storageRef) {
    var canvas = document.getElementById(canvasId);
    if (!canvas) return;
    var parent = canvas.parentElement;
    if (parent && parent.clientWidth > 0) {
      canvas.width = parent.clientWidth;
      canvas.height = 150;
    }
    var ctx = canvas.getContext("2d");
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#ffffff";
    var drawing = false, lastX = 0, lastY = 0;
    function pos(e) {
      var rect = canvas.getBoundingClientRect();
      var t = e.touches && e.touches[0] ? e.touches[0] : e;
      return { x: t.clientX - rect.left, y: t.clientY - rect.top };
    }
    function start(e) { e.preventDefault(); drawing = true; var p = pos(e); lastX = p.x; lastY = p.y; }
    function move(e) {
      if (!drawing) return; e.preventDefault();
      var p = pos(e);
      ctx.beginPath(); ctx.moveTo(lastX, lastY); ctx.lineTo(p.x, p.y); ctx.stroke();
      lastX = p.x; lastY = p.y;
    }
    function end() { if (drawing) { drawing = false; storageRef.data = canvas.toDataURL(); } }
    canvas.onmousedown = start; canvas.onmousemove = move; canvas.onmouseup = end; canvas.onmouseleave = end;
    canvas.ontouchstart = start; canvas.ontouchmove = move; canvas.ontouchend = end;

    // 清除按钮
    var clearBtn = document.getElementById(clearBtnId);
    if (clearBtn) {
      clearBtn.onclick = function() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        storageRef.data = null;
      };
    }

    // 如果已有签名数据，加载
    if (storageRef.data) {
      var img = new Image();
      img.onload = function() { ctx.drawImage(img, 0, 0); };
      img.src = storageRef.data;
    }
  };

  // ===== 上传区域事件绑定 =====
  var _bindUploadArea = function(areaId, inputId, previewId, storageRef, isMulti) {
    var area = document.getElementById(areaId);
    var input = document.getElementById(inputId);
    if (!area || !input) return;

    var clickHandler = function(e) {
      if (e.target === area || e.target.closest(".upload-placeholder") || e.target.closest(".upload-preview") || (isMulti && e.target.closest(".upload-preview-list"))) {
        input.click();
      }
    };
    area.addEventListener("click", clickHandler);

    input.addEventListener("change", function(e) {
      var files = Array.prototype.slice.call(e.target.files || []);
      if (!files.length) return;
      if (isMulti) {
        storageRef.files = (storageRef.files || []).concat(files);
        var list = document.getElementById(previewId);
        if (!list) return;
        files.forEach(function(f) {
          var reader = new FileReader();
          reader.onload = function(ev) {
            var wrap = document.createElement("div");
            wrap.className = "upload-preview-item";
            var img = document.createElement("img");
            img.src = ev.target.result;
            var rm = document.createElement("button");
            rm.className = "remove-preview";
            rm.textContent = "×";
            rm.onclick = function(ev2) {
              ev2.stopPropagation();
              var idx = Array.prototype.indexOf.call(list.children, wrap);
              if (idx >= 0) storageRef.files.splice(idx, 1);
              wrap.remove();
            };
            wrap.appendChild(img);
            wrap.appendChild(rm);
            list.appendChild(wrap);
          };
          reader.readAsDataURL(f);
        });
      } else {
        storageRef.file = files[0];
        var preview = document.getElementById(previewId);
        if (!preview) return;
        var reader = new FileReader();
        reader.onload = function(ev) { preview.src = ev.target.result; preview.style.display = "block"; };
        reader.readAsDataURL(files[0]);
      }
      input.value = "";
    });
  };

  // ===== 清除上传区域 =====
  var _clearUploadArea = function(previewId, storageRef, isMulti) {
    if (isMulti) {
      storageRef.files = [];
      var list = document.getElementById(previewId);
      if (list) list.innerHTML = "";
    } else {
      storageRef.file = null;
      var preview = document.getElementById(previewId);
      if (preview) { preview.src = ""; preview.style.display = "none"; }
    }
  };

  // ===== 隐藏所有错误 =====
  var _hideAllAdminErrors = function(prefix) {
    var errors = document.querySelectorAll("#" + prefix + " .form-error, [id^='error" + prefix + "'], [id^='errorAdmin'], [id^='errorEdit']");
    errors.forEach(function(el) {
      el.classList.remove("visible");
      el.textContent = "";
    });
  };

  var _showAdminError = function(id, msg) {
    var el = document.getElementById(id);
    if (el) { el.textContent = msg; el.classList.add("visible"); }
  };

  // ===== 打开添加凭证弹窗 =====
  var _openAdminAddVoucherModal = function() {
    _loadRegisteredUsersForVoucher();

    // 重置所有字段
    document.getElementById("adminVoucherType").value = "普通凭证";
    document.getElementById("adminVoucherShop").value = "";
    document.getElementById("adminVoucherAmount").value = "";
    document.getElementById("adminOnlinePlatform").value = "";
    document.getElementById("adminOnlineOrderNo").value = "";
    document.getElementById("adminOnlineAmount").value = "";
    document.getElementById("adminElectricOrderType").value = "";
    document.getElementById("adminElectricCategory").value = "";
    document.getElementById("adminElectricBrand").value = "";
    document.getElementById("adminElectricAmount").value = "";
    document.getElementById("adminVoucherRemark").value = "";
    document.querySelectorAll('input[name="adminPaymentMethod"]').forEach(function(r) { r.checked = false; });

    // 清除上传
    _adminAddShopPhoto.file = null;
    _adminAddOrderPhotos.files = [];
    _adminAddOnlineProduct.file = null;
    _adminAddOnlineShopping.files = [];
    _adminAddElectricProduct.file = null;
    _adminAddElectricOrder.files = [];
    _clearUploadArea("adminPreviewShopPhoto", _adminAddShopPhoto, false);
    _clearUploadArea("adminPreviewOrderPhotos", _adminAddOrderPhotos, true);
    _clearUploadArea("adminPreviewOnlineProduct", _adminAddOnlineProduct, false);
    _clearUploadArea("adminPreviewOnlineShopping", _adminAddOnlineShopping, true);
    _clearUploadArea("adminPreviewElectricProduct", _adminAddElectricProduct, false);
    _clearUploadArea("adminPreviewElectricOrder", _adminAddElectricOrder, true);

    // 清除签名
    _adminSignatureNormal.data = null;
    _adminSignatureOnline.data = null;
    _adminSignatureElectric.data = null;

    // 显示默认类型字段
    _toggleAdminVoucherFields();
    document.getElementById("adminAddVoucherOverlay").classList.add("active");

    // 延迟初始化签名 canvas
    setTimeout(function() {
      _initSignatureCanvas("adminSignatureCanvasNormal", "btnAdminClearSignatureNormal", _adminSignatureNormal);
    }, 200);
  };

  // ===== 切换凭证类型字段 =====
  var _toggleAdminVoucherFields = function() {
    var type = document.getElementById("adminVoucherType").value;
    var isNormal = (type === "普通凭证");
    var isOnline = (type === "线上购物");
    var isElec = (type === "电器凭证");

    document.getElementById("adminAddNormalFields").style.display = isNormal ? "block" : "none";
    document.getElementById("adminAddOnlineFields").style.display = isOnline ? "block" : "none";
    document.getElementById("adminAddElectricFields").style.display = isElec ? "block" : "none";

    // 隐藏所有错误
    _hideAllAdminErrors("adminAddVoucherOverlay");

    // 初始化对应类型的签名 canvas
    setTimeout(function() {
      if (isNormal) _initSignatureCanvas("adminSignatureCanvasNormal", "btnAdminClearSignatureNormal", _adminSignatureNormal);
      if (isOnline) _initSignatureCanvas("adminSignatureCanvasOnline", "btnAdminClearSignatureOnline", _adminSignatureOnline);
      if (isElec) _initSignatureCanvas("adminSignatureCanvasElectric", "btnAdminClearSignatureElectric", _adminSignatureElectric);
    }, 200);
  };

  // ===== 提交添加凭证 =====
  var _submitAdminAddVoucher = function() {
    var username = document.getElementById("adminVoucherUser").value;
    var type = document.getElementById("adminVoucherType").value;
    var payRadio = document.querySelector('input[name="adminPaymentMethod"]:checked');
    var payVal = payRadio ? payRadio.value : "";
    var payText = payVal === "unionFirst" ? "工会先代替支付，再让用户支付优惠差价" : (payVal === "userFirst" ? "用户先支付全额，工会再给用户差价" : "");
    var shop = document.getElementById("adminVoucherShop").value.trim();
    var remark = document.getElementById("adminVoucherRemark").value.trim();

    _hideAllAdminErrors("adminAddVoucherOverlay");
    var hasError = false;

    if (!username) { _showToast("请选择用户"); return; }
    if (!payVal) { _showAdminError("errorAdminPaymentMethod", "请选择支付方式"); hasError = true; }
    if (!shop) { _showAdminError("errorAdminShopName", "请输入店铺名称"); hasError = true; }

    var voucherData = {
      username: username,
      voucherType: type,
      shopName: shop,
      date: new Date().toISOString().split("T")[0],
      paymentMethod: payVal,
      paymentMethodText: payText,
      paymentNote: payText,
      remark: remark || "",
      status: "待审核",
      statusType: "pending",
      discount: "",
      discountValue: 0,
      shopPhoto: "",
      orderPhotos: [],
      signature: "",
      latitude: "",
      longitude: "",
      _issueNumber: null,
      _createdAt: Date.now()
    };

    var amountVal = "";
    var shopPhotoFile = null;
    var orderPhotoFiles = [];
    var productFile = null;
    var shoppingFiles = [];

    if (type === "普通凭证") {
      amountVal = document.getElementById("adminVoucherAmount").value.trim();
      shopPhotoFile = _adminAddShopPhoto.file;
      orderPhotoFiles = _adminAddOrderPhotos.files.slice();
      if (!amountVal) { _showAdminError("errorAdminAmount", "请输入余额金额"); hasError = true; }
      if (!shopPhotoFile) { _showAdminError("errorAdminShopPhoto", "请上传店铺照片"); hasError = true; }
      if (!orderPhotoFiles.length) { _showAdminError("errorAdminOrderPhoto", "请上传商品订单截图"); hasError = true; }
      if (!_adminSignatureNormal.data) { _showAdminError("errorAdminSignatureNormal", "请手写签名"); hasError = true; }
      voucherData.amount = amountVal.replace("元", "");
      voucherData.originalPrice = voucherData.amount;
      voucherData.finalPrice = voucherData.amount;
      voucherData.signature = _adminSignatureNormal.data || "";
    } else if (type === "线上购物") {
      amountVal = document.getElementById("adminOnlineAmount").value.trim();
      voucherData.platform = document.getElementById("adminOnlinePlatform").value;
      voucherData.orderNo = document.getElementById("adminOnlineOrderNo").value.trim();
      productFile = _adminAddOnlineProduct.file;
      shoppingFiles = _adminAddOnlineShopping.files.slice();
      if (!voucherData.platform) { _showAdminError("errorAdminOnlinePlatform", "请选择购物平台"); hasError = true; }
      if (!voucherData.orderNo) { _showAdminError("errorAdminOnlineOrderNo", "请输入订单号"); hasError = true; }
      if (!amountVal) { _showAdminError("errorAdminOnlineAmount", "请输入余额金额"); hasError = true; }
      if (!productFile) { _showAdminError("errorAdminOnlineProduct", "请上传商品截图"); hasError = true; }
      if (!shoppingFiles.length) { _showAdminError("errorAdminOnlineShopping", "请上传购物截图"); hasError = true; }
      if (!_adminSignatureOnline.data) { _showAdminError("errorAdminSignatureOnline", "请手写签名"); hasError = true; }
      voucherData.amount = amountVal.replace("元", "");
      voucherData.originalPrice = voucherData.amount;
      voucherData.finalPrice = voucherData.amount;
      voucherData.signature = _adminSignatureOnline.data || "";
      // 线上购物用 shopPhoto 存商品截图，orderPhotos 存购物截图
      shopPhotoFile = productFile;
      orderPhotoFiles = shoppingFiles;
    } else if (type === "电器凭证") {
      amountVal = document.getElementById("adminElectricAmount").value.trim();
      voucherData.electric = true;
      voucherData.electricCategory = document.getElementById("adminElectricCategory").value;
      voucherData.electricBrand = document.getElementById("adminElectricBrand").value.trim();
      voucherData.electricSubsidyRate = "";
      voucherData.electricSubsidyAmount = "";
      var amtNum = parseFloat((amountVal || "").replace(/元|,/g, ""));
      var orderType = document.getElementById("adminElectricOrderType").value;
      shopPhotoFile = _adminAddElectricProduct.file;
      orderPhotoFiles = _adminAddElectricOrder.files.slice();
      if (!orderType) { _showAdminError("errorAdminElectricOrderType", "请选择订单类型"); hasError = true; }
      if (!voucherData.electricCategory) { _showAdminError("errorAdminElectricCategory", "请选择电器分类"); hasError = true; }
      if (!voucherData.electricBrand) { _showAdminError("errorAdminElectricBrand", "请填写品牌名称"); hasError = true; }
      if (!amountVal) { _showAdminError("errorAdminElectricAmount", "请输入消费金额"); hasError = true; }
      else if (isNaN(amtNum) || amtNum <= 0) { _showAdminError("errorAdminElectricAmount", "消费金额格式不正确"); hasError = true; }
      else if (amtNum < 3000) { _showAdminError("errorAdminElectricAmount", "大额电器补贴仅支持金额 ≥ 3000 元"); hasError = true; }
      if (!shopPhotoFile) { _showAdminError("errorAdminElectricProduct", "请上传商品实物照片"); hasError = true; }
      if (!orderPhotoFiles.length) { _showAdminError("errorAdminElectricOrder", "请上传订单/付款截图"); hasError = true; }
      if (!_adminSignatureElectric.data) { _showAdminError("errorAdminSignatureElectric", "请手写签名"); hasError = true; }
      voucherData.amount = amtNum ? amtNum.toFixed(2) + "元" : "";
      voucherData.originalPrice = voucherData.amount;
      voucherData.finalPrice = voucherData.amount;
      voucherData.electricApplyAmount = amtNum ? amtNum.toFixed(2) : "";
      voucherData.signature = _adminSignatureElectric.data || "";
    }

    if (hasError) return;

    var btn = document.getElementById("btnAdminAddVoucherConfirm");
    btn.textContent = "提交中...";
    btn.disabled = true;

    // 生成 voucherId
    if (!voucherData.voucherId) {
      voucherData.voucherId = "V" + Date.now().toString().slice(-8);
    }

    // 使用图片上传
    var hasShopPhoto = !!shopPhotoFile;
    var hasOrderPhotos = orderPhotoFiles && orderPhotoFiles.length > 0;
    if (hasShopPhoto || hasOrderPhotos) {
      JITApi.submitVoucherWithImages(voucherData, shopPhotoFile, orderPhotoFiles, hasShopPhoto, hasOrderPhotos).then(function(result) {
        _showToast("已为用户 [" + username + "] 添加凭证", "success");
        document.getElementById("adminAddVoucherOverlay").classList.remove("active");
        loadIssues(true);
      }).catch(function(e) {
        _showToast("添加失败: " + e.message);
      }).then(function() {
        btn.textContent = "提交凭证";
        btn.disabled = false;
      });
    } else {
      JITApi.submitVoucher(voucherData).then(function() {
        _showToast("已为用户 [" + username + "] 添加凭证", "success");
        document.getElementById("adminAddVoucherOverlay").classList.remove("active");
        loadIssues(true);
      }).catch(function(e) {
        _showToast("添加失败: " + e.message);
      }).then(function() {
        btn.textContent = "提交凭证";
        btn.disabled = false;
      });
    }
  };

  // ========= 管理员编辑凭证（与用户端表单完全一致） =========
  var _toggleEditVoucherFields = function() {
    var type = document.getElementById("editVoucherType").value;
    var isNormal = (type === "普通凭证");
    var isOnline = (type === "线上购物");
    var isElec = (type === "电器凭证");

    document.getElementById("editNormalFields").style.display = isNormal ? "block" : "none";
    document.getElementById("editOnlineFields").style.display = isOnline ? "block" : "none";
    document.getElementById("editElectricFields").style.display = isElec ? "block" : "none";

    _hideAllAdminErrors("adminEditVoucherOverlay");

    setTimeout(function() {
      if (isNormal) _initSignatureCanvas("editSignatureCanvasNormal", "btnEditClearSignatureNormal", _editSignatureNormal);
      if (isOnline) _initSignatureCanvas("editSignatureCanvasOnline", "btnEditClearSignatureOnline", _editSignatureOnline);
      if (isElec) _initSignatureCanvas("editSignatureCanvasElectric", "btnEditClearSignatureElectric", _editSignatureElectric);
    }, 200);
  };

  var _openEditVoucherModal = function(_fullLoaded) {
    if (!currentIssue) { _showToast("请先选择凭证"); return; }
    if (!_fullLoaded && currentIssue.number && typeof JITApi.getVoucherIssueById === "function") {
      // 列表数据隐去了 base64 图片/签名，编辑保存会回写这些字段；必须先补拉完整凭证，避免保存时把图片清空
      JITApi.getVoucherIssueById(currentIssue.number).then(function(full) {
        if (full && full.body && full.body !== currentIssue.body) {
          currentIssue.body = full.body;
          _openEditVoucherModal(true);
        }
      }).catch(function() {});
    }
    var data = _parseIssueBody(currentIssue.body);
    var isElectric = !!(data.electric || data.voucherType === "电器凭证" || data.electricCategory);

    // 清除上传状态
    _editShopPhoto.file = null;
    _editOrderPhotos.files = [];
    _editOnlineProduct.file = null;
    _editOnlineShopping.files = [];
    _editElectricProduct.file = null;
    _editElectricOrder.files = [];
    _editSignatureNormal.data = null;
    _editSignatureOnline.data = null;
    _editSignatureElectric.data = null;
    _clearUploadArea("editPreviewShopPhoto", _editShopPhoto, false);
    _clearUploadArea("editPreviewOrderPhotos", _editOrderPhotos, true);
    _clearUploadArea("editPreviewOnlineProduct", _editOnlineProduct, false);
    _clearUploadArea("editPreviewOnlineShopping", _editOnlineShopping, true);
    _clearUploadArea("editPreviewElectricProduct", _editElectricProduct, false);
    _clearUploadArea("editPreviewElectricOrder", _editElectricOrder, true);

    // 基础字段
    document.getElementById("editVoucherUser").value = data.userId || data.username || (currentIssue.user && currentIssue.user.login) || "";
    var vType = data.voucherType || "普通凭证";
    document.getElementById("editVoucherType").value = vType;
    document.getElementById("editVoucherShop").value = data.shopName || "";
    document.getElementById("editVoucherRemark").value = data.remark || data.note || "";

    // 支付方式 radio
    document.querySelectorAll('input[name="editPaymentMethod"]').forEach(function(r) { r.checked = false; });
    var payMethod = data.paymentMethod || "";
    if (payMethod === "unionFirst" || payMethod === "userFirst") {
      var payRadio = document.querySelector('input[name="editPaymentMethod"][value="' + payMethod + '"]');
      if (payRadio) payRadio.checked = true;
    } else if (payMethod) {
      // 旧格式的支付方式，尝试映射
      if (payMethod.indexOf("工会先") !== -1) {
        var r = document.querySelector('input[name="editPaymentMethod"][value="unionFirst"]');
        if (r) r.checked = true;
      } else if (payMethod.indexOf("用户先") !== -1) {
        var r2 = document.querySelector('input[name="editPaymentMethod"][value="userFirst"]');
        if (r2) r2.checked = true;
      }
    }

    // 签名数据
    _editSignatureNormal.data = data.signature || null;
    _editSignatureOnline.data = data.signature || null;
    _editSignatureElectric.data = data.signature || null;

    // 普通凭证字段
    document.getElementById("editVoucherAmount").value = (data.amount || "").replace(/[元,]/g, "") || "";

    // 线上购物字段
    document.getElementById("editOnlinePlatform").value = data.platform || "";
    document.getElementById("editOnlineOrderNo").value = data.orderNo || "";
    document.getElementById("editOnlineAmount").value = (data.amount || "").replace(/[元,]/g, "") || "";

    // 电器凭证字段
    document.getElementById("editElectricOrderType").value = (vType === "电器凭证" || isElectric) ? "电器凭证" : "";
    document.getElementById("editElectricCategory").value = data.electricCategory || "";
    document.getElementById("editElectricBrand").value = data.electricBrand || "";
    document.getElementById("editElectricAmount").value = (data.amount || data.electricApplyAmount || "").replace(/[元,]/g, "") || "";

    // 显示对应类型
    _toggleEditVoucherFields();
    document.getElementById("adminEditVoucherOverlay").classList.add("active");
  };

  var _submitEditVoucher = function() {
    if (!currentIssue) return;
    var data = _parseIssueBody(currentIssue.body);

    var type = document.getElementById("editVoucherType").value;
    var payRadio = document.querySelector('input[name="editPaymentMethod"]:checked');
    var payVal = payRadio ? payRadio.value : "";
    var payText = payVal === "unionFirst" ? "工会先代替支付，再让用户支付优惠差价" : (payVal === "userFirst" ? "用户先支付全额，工会再给用户差价" : "");
    var shop = document.getElementById("editVoucherShop").value.trim();
    var remark = document.getElementById("editVoucherRemark").value.trim();

    _hideAllAdminErrors("adminEditVoucherOverlay");
    var hasError = false;

    if (!payVal) { _showAdminError("errorEditPaymentMethod", "请选择支付方式"); hasError = true; }
    if (!shop) { _showAdminError("errorEditShopName", "请输入店铺名称"); hasError = true; }

    var voucherData = {
      username: document.getElementById("editVoucherUser").value,
      voucherId: data.voucherId || (data.title ? data.title.replace(/^.*?(V\d+).*$/, "$1") : ""),
      voucherType: type,
      shopName: shop,
      date: data.date || data.createTime || "",
      paymentMethod: payVal,
      paymentMethodText: payText,
      paymentNote: payText,
      remark: remark || "",
      status: data.status || "待审核",
      statusType: data.statusType || "pending",
      discount: data.discount || "",
      discountValue: data.discountValue || 0,
      shopPhoto: data.shopPhoto || "",
      orderPhotos: (data.orderPhotos || []).slice(),
      signature: data.signature || "",
      _issueNumber: currentIssue.number,
      _createdAt: data._createdAt || Date.now()
    };

    var amountVal = "";
    var shopPhotoFile = null;
    var orderPhotoFiles = [];

    if (type === "普通凭证") {
      amountVal = document.getElementById("editVoucherAmount").value.trim();
      shopPhotoFile = _editShopPhoto.file;
      orderPhotoFiles = (_editOrderPhotos.files || []).slice();
      if (!amountVal) { _showAdminError("errorEditAmount", "请输入余额金额"); hasError = true; }
      voucherData.signature = _editSignatureNormal.data || data.signature || "";
      voucherData.amount = amountVal.replace("元", "");
      voucherData.originalPrice = voucherData.amount;
      voucherData.finalPrice = voucherData.amount;
    } else if (type === "线上购物") {
      amountVal = document.getElementById("editOnlineAmount").value.trim();
      voucherData.platform = document.getElementById("editOnlinePlatform").value;
      voucherData.orderNo = document.getElementById("editOnlineOrderNo").value.trim();
      shopPhotoFile = _editOnlineProduct.file;
      orderPhotoFiles = (_editOnlineShopping.files || []).slice();
      if (!voucherData.platform) { _showAdminError("errorEditOnlinePlatform", "请选择购物平台"); hasError = true; }
      if (!voucherData.orderNo) { _showAdminError("errorEditOnlineOrderNo", "请输入订单号"); hasError = true; }
      if (!amountVal) { _showAdminError("errorEditOnlineAmount", "请输入余额金额"); hasError = true; }
      voucherData.signature = _editSignatureOnline.data || data.signature || "";
      voucherData.amount = amountVal.replace("元", "");
      voucherData.originalPrice = voucherData.amount;
      voucherData.finalPrice = voucherData.amount;
    } else if (type === "电器凭证") {
      amountVal = document.getElementById("editElectricAmount").value.trim();
      voucherData.electric = true;
      voucherData.electricCategory = document.getElementById("editElectricCategory").value;
      voucherData.electricBrand = document.getElementById("editElectricBrand").value.trim();
      shopPhotoFile = _editElectricProduct.file;
      orderPhotoFiles = (_editElectricOrder.files || []).slice();
      var amtNum = parseFloat((amountVal || "").replace(/元|,/g, ""));
      var orderType = document.getElementById("editElectricOrderType").value;
      if (!orderType) { _showAdminError("errorEditElectricOrderType", "请选择订单类型"); hasError = true; }
      if (!voucherData.electricCategory) { _showAdminError("errorEditElectricCategory", "请选择电器分类"); hasError = true; }
      if (!voucherData.electricBrand) { _showAdminError("errorEditElectricBrand", "请填写品牌名称"); hasError = true; }
      if (!amountVal) { _showAdminError("errorEditElectricAmount", "请输入消费金额"); hasError = true; }
      else if (isNaN(amtNum) || amtNum <= 0) { _showAdminError("errorEditElectricAmount", "消费金额格式不正确"); hasError = true; }
      else if (amtNum < 3000) { _showAdminError("errorEditElectricAmount", "大额电器补贴仅支持金额 ≥ 3000 元"); hasError = true; }
      voucherData.signature = _editSignatureElectric.data || data.signature || "";
      voucherData.amount = amtNum ? amtNum.toFixed(2) + "元" : "";
      voucherData.originalPrice = voucherData.amount;
      voucherData.finalPrice = voucherData.amount;
      voucherData.electricApplyAmount = amtNum ? amtNum.toFixed(2) : "";
      if (data.electricSubsidyRate) voucherData.electricSubsidyRate = data.electricSubsidyRate;
      if (data.electricSubsidyAmount) voucherData.electricSubsidyAmount = data.electricSubsidyAmount;
      if (data.finalPrice) voucherData.finalPrice = data.finalPrice;
      if (data.reviewResult) voucherData.reviewResult = data.reviewResult;
    }

    if (hasError) return;

    var btn = document.getElementById("btnAdminEditVoucherConfirm");
    btn.textContent = "保存中...";
    btn.disabled = true;

    // 如果有新图片上传
    var hasNewShopPhoto = !!shopPhotoFile;
    var hasNewOrderPhotos = orderPhotoFiles && orderPhotoFiles.length > 0;
    if (hasNewShopPhoto || hasNewOrderPhotos) {
      JITApi.submitVoucherWithImages(voucherData, shopPhotoFile, orderPhotoFiles, hasNewShopPhoto, hasNewOrderPhotos).then(function(result) {
        return JITApi.updateVoucherFields(currentIssue.number, voucherData);
      }).then(function() {
        _showToast("凭证已修改", "success");
        document.getElementById("adminEditVoucherOverlay").classList.remove("active");
        loadIssues(true);
      }).catch(function(e) {
        _showToast("修改失败: " + e.message);
      }).then(function() {
        btn.textContent = "保存修改";
        btn.disabled = false;
      });
    } else {
      JITApi.updateVoucherFields(currentIssue.number, voucherData).then(function() {
        _showToast("凭证已修改", "success");
        document.getElementById("adminEditVoucherOverlay").classList.remove("active");
        loadIssues(true);
      }).catch(function(e) {
        _showToast("修改失败: " + e.message);
      }).then(function() {
        btn.textContent = "保存修改";
        btn.disabled = false;
      });
    }
  };

  var _previewImage = function(src) {
    var overlay = document.getElementById("imagePreviewOverlay");
    // 只允许 http(s)/data 图片地址，并对属性做转义，防止用户提交的图片地址注入脚本
    var safe = String(src || "");
    if (!/^(https?:\/\/|data:image\/)/i.test(safe)) safe = "";
    overlay.innerHTML = safe ? '<img src="' + _escapeHtml(safe) + '">' : '<div style="color:#fff;">无效图片地址</div>';
    overlay.style.display = "flex";
    overlay.onclick = function() { overlay.style.display = "none"; };
  };

  var _openVoucherFromChat = function(issueNum) {
    JITApi.getVoucherById(issueNum).then(function(v) {
      if (!v) { _showToast("无法加载凭证 #" + issueNum); return; }
      _showVoucherDetailPopup(v, issueNum);
    }).catch(function() {
      _showToast("无法加载凭证 #" + issueNum);
    });
  };

  var _showVoucherDetailPopup = function(v, issueNum) {
    var overlay = document.createElement("div");
    overlay.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.55);z-index:99999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(2px);";
    var card = document.createElement("div");
    card.style.cssText = "background:linear-gradient(135deg,#fdf8f0 0%,#faf3e6 30%,#fefefe 60%,#f8f2e8 100%);border-radius:16px;width:420px;max-width:94vw;max-height:82vh;overflow-y:auto;box-shadow:0 8px 40px rgba(0,0,0,0.25),0 2px 8px rgba(0,0,0,0.1);position:relative;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;";

    var statusColor = "#9e9e9e";
    var statusText = v.statusType || "pending";
    if (statusText === "approved") { statusColor = "#4caf50"; statusText = "已通过"; }
    else if (statusText === "rejected") { statusColor = "#f44336"; statusText = "已拒绝"; }
    else if (statusText === "completed") { statusColor = "#2196f3"; statusText = "已完成"; }
    else if (statusText === "paid") { statusColor = "#ff9800"; statusText = "已付款"; }
    else { statusText = "待审核"; statusColor = "#ff9800"; }

    var html = "";
    html += '<div style="background:linear-gradient(135deg,#1a1a2e,#16213e,#0f3460);color:#fff;padding:20px 24px;border-radius:16px 16px 0 0;position:relative;overflow:hidden;">';
    html += '<div style="position:absolute;top:-20px;right:-20px;width:80px;height:80px;background:rgba(255,255,255,0.05);border-radius:50%;"></div>';
    html += '<div style="position:absolute;bottom:-30px;left:-30px;width:100px;height:100px;background:rgba(255,255,255,0.03);border-radius:50%;"></div>';
    html += '<div style="font-size:11px;opacity:0.7;letter-spacing:2px;text-transform:uppercase;">玉国金融 · 电子凭证</div>';
    html += '<div style="font-size:22px;font-weight:700;margin-top:6px;position:relative;z-index:1;">' + _escapeHtml(v.shopName || "未知店铺") + '</div>';
    html += '<div style="display:flex;align-items:center;gap:10px;margin-top:8px;position:relative;z-index:1;">';
    html += '<span style="font-size:12px;opacity:0.75;">#' + _escapeHtml(String(issueNum)) + '</span>';
    html += '<span style="background:' + statusColor + ';color:#fff;padding:3px 10px;border-radius:10px;font-size:11px;font-weight:600;">' + statusText + '</span>';
    html += '</div></div>';

    html += '<div style="padding:16px 24px 6px;position:relative;">';
    html += '<div style="position:absolute;left:12px;top:0;bottom:0;width:2px;background:repeating-linear-gradient(180deg,transparent,transparent 6px,rgba(180,160,130,0.3) 6px,rgba(180,160,130,0.3) 10px);"></div>';
    html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 20px;">';
    html += _voucherField("📅 消费日期", v.date || "-");
    html += _voucherField("💰 消费金额", v.originalPrice || v.amount || "-");
    html += _voucherField("🏷️ 折扣", v.discount || "未抽奖");
    html += _voucherField("💳 支付方式", _translatePaymentMethod(v.paymentMethod) || "-");
    html += '</div>';

    if (v.remark) {
      html += '<div style="margin-top:8px;padding:10px 14px;background:rgba(0,0,0,0.03);border-radius:8px;border-left:3px solid #d4a853;">';
      html += '<div style="font-size:10px;color:#999;margin-bottom:2px;">备注</div>';
      html += '<div style="font-size:13px;color:#555;">' + _escapeHtml(v.remark) + '</div></div>';
    }

    if (v.rejectReason) {
      html += '<div style="margin-top:8px;padding:10px 14px;background:rgba(244,67,54,0.07);border-radius:8px;border-left:3px solid #f44336;">';
      html += '<div style="font-size:10px;color:#f44336;margin-bottom:2px;">拒绝原因</div>';
      html += '<div style="font-size:13px;color:#d32f2f;">' + _escapeHtml(v.rejectReason) + '</div></div>';
    }

    if (v.shopPhoto) {
      html += '<div style="margin-top:12px;"><div style="font-size:11px;color:#999;margin-bottom:4px;">📷 店铺照片</div>';
      html += '<img src="' + encodeURI(v.shopPhoto) + '" style="width:100%;max-height:240px;object-fit:cover;border-radius:8px;border:1px solid rgba(0,0,0,0.08);"></div>';
    }

    if (v.orderPhotos) {
      var urls = v.orderPhotos.split("|").map(function(s) { return s.trim(); }).filter(Boolean);
      if (urls.length > 0) {
        html += '<div style="margin-top:12px;"><div style="font-size:11px;color:#999;margin-bottom:4px;">📋 订单照片</div>';
        urls.forEach(function(u) {
          html += '<img src="' + encodeURI(u) + '" style="width:100%;max-height:200px;object-fit:cover;border-radius:8px;margin-top:6px;border:1px solid rgba(0,0,0,0.08);">';
        });
        html += '</div>';
      }
    }

    if (v.signature) {
      html += '<div style="margin-top:12px;"><div style="font-size:11px;color:#999;margin-bottom:4px;">✍️ 电子签名</div>';
      html += '<img src="' + encodeURI(v.signature) + '" style="max-width:180px;max-height:80px;border-radius:6px;border:1px solid rgba(0,0,0,0.08);background:#fff;padding:4px;"></div>';
    }

    html += '</div>';

    html += '<div style="padding:12px 24px 20px;display:flex;gap:8px;">';
    html += '<button id="btnVoucherReview" style="flex:1;padding:10px;border:none;border-radius:10px;background:linear-gradient(135deg,#1a1a2e,#16213e);color:#fff;font-weight:600;cursor:pointer;font-size:13px;">📝 审核凭证</button>';
    html += '<button id="btnVoucherClose" style="flex:1;padding:10px;border:1px solid #ddd;border-radius:10px;background:#fff;color:#666;cursor:pointer;font-size:13px;">关闭</button>';
    html += '</div>';

    card.innerHTML = html;
    overlay.appendChild(card);
    document.body.appendChild(overlay);

    document.getElementById("btnVoucherReview").addEventListener("click", function() {
      document.body.removeChild(overlay);
      var found = allIssues.find(function(i) { return String(i.number) === String(issueNum); });
      if (found) {
        openReview(issueNum);
      } else {
        _showToast("凭证 #" + issueNum + " 来自Turso数据库，请在凭证列表中审核");
      }
    });
    document.getElementById("btnVoucherClose").addEventListener("click", function() {
      document.body.removeChild(overlay);
    });
    overlay.addEventListener("click", function(e) {
      if (e.target === overlay) document.body.removeChild(overlay);
    });
  };

  var _voucherField = function(label, value) {
    return '<div style="padding:6px 0;"><div style="font-size:10px;color:#aaa;letter-spacing:1px;text-transform:uppercase;">' + label + '</div><div style="font-size:14px;color:#333;font-weight:500;margin-top:2px;">' + _escapeHtml(String(value || "-")) + '</div></div>';
  };

  var _updateIssueStatus = function(issue, action, reason, extra) {
    return JITApi.updateVoucherStatusTurso(issue.number, action, reason, extra);
  };

  var _deleteIssue = function(issue) {
    return JITApi.deleteVoucherTurso(issue.number);
  };

  var _getChatUsers = function() {
    return JITApi.getAllChatUsers();
  };

  var loadChatUsers = function() {
    _getChatUsers().then(function(userIds) {
      var listEl = document.getElementById("chatUsersList");
      if (!Array.isArray(userIds) || userIds.length === 0) {
        listEl.innerHTML = '<div class="chat-user-item" style="color:#9e9e9e;">暂无客户</div>';
        return;
      }
      var html = "";
      userIds.forEach(function(uid) {
        var active = currentChatUser && currentChatUser.userId === uid ? " active" : "";
        var label = /^访客_[a-f0-9]{16,32}$/.test(uid) ? ("访客 " + uid.slice(3, 11) + "…") : uid;
        html += '<div class="chat-user-item' + active + '" data-user="' + _escapeHtml(uid) + '">';
        html += '<div class="chat-user-name">' + _escapeHtml(label) + '</div>';
        html += '</div>';
      });
      listEl.innerHTML = html;
      listEl.querySelectorAll(".chat-user-item").forEach(function(item) {
        item.addEventListener("click", function() {
          selectChatUser(this.getAttribute("data-user"));
        });
      });
    }).catch(function() {
      document.getElementById("chatUsersList").innerHTML = '<div class="chat-user-item" style="color:#9e9e9e;">加载失败</div>';
    });
  };

  var selectChatUser = function(userId) {
    currentChatUser = { userId: userId };
    var label = /^访客_[a-f0-9]{16,32}$/.test(userId) ? ("访客 " + userId.slice(3, 11) + "…") : userId;
    document.getElementById("chatHeaderText").textContent = "与 " + label + " 聊天中";
    document.getElementById("chatInput").disabled = false;
    document.getElementById("btnChatSend").disabled = false;
    var imgBtn = document.getElementById("btnChatImage");
    if (imgBtn) imgBtn.style.display = "inline-block";
    JITApi.markChatRead(userId);
    loadChatMessages();
    loadChatUsers();
  };

  var loadChatMessages = function() {
    if (!currentChatUser) return;
    var msgEl = document.getElementById("chatMessages");
    msgEl.innerHTML = window._JIT_LOADING_HTML;
    JITApi.getChatMessages(currentChatUser.userId).then(function(msgs) {
      var allComments = msgs.map(function(c) {
        return {
          type: c.from === "admin" ? "admin" : "user",
          body: c.text || "",
          image_url: c.image || "",
          time: c.time,
          user: c.from
        };
      });
      if (allComments.length === 0) {
        msgEl.innerHTML = '<div style="text-align:center;color:#9e9e9e;padding:40px;">暂无聊天记录</div>';
        return;
      }
      var html = "";
      allComments.forEach(function(c) {
        html += '<div class="chat-message ' + c.type + '">';
        if (c.image_url) {
          html += '<div><img src="' + _escapeHtml(encodeURI(c.image_url)) + '" style="max-width:200px;max-height:200px;border-radius:8px;cursor:pointer;" onclick="JITAdmin._previewImage(this.src)"></div>';
        }
        if (c.body.indexOf("[IMG]") === 0) {
          html += '<div><img src="' + _escapeHtml(encodeURI(c.body.replace("[IMG]", ""))) + '" style="max-width:200px;max-height:200px;border-radius:8px;cursor:pointer;" onclick="JITAdmin._previewImage(this.src)"></div>';
        } else if (c.body.indexOf("[VOUCHER]") === 0) {
          var vNumRaw = String(c.body.replace("[VOUCHER]", "")).trim();
          // 只允许凭证编号类字符进入内联事件，显示文本做 HTML 转义，杜绝消息内容注入脚本
          var vNum = vNumRaw.replace(/[^0-9A-Za-z_-]/g, "").slice(0, 40);
          html += '<div><a href="javascript:void(0)" onclick="JITAdmin._openVoucherFromChat(\'' + vNum + '\')" style="color:#0366d6;text-decoration:underline;">📋 查看凭证 #' + _escapeHtml(vNumRaw) + '</a></div>';
        } else {
          html += '<div>' + _escapeHtml(c.body) + '</div>';
        }
        html += '<div class="chat-time">' + _escapeHtml(c.user) + ' · ' + new Date(c.time).toLocaleString("zh-CN") + '</div>';
        html += '</div>';
      });
      msgEl.innerHTML = html;
      msgEl.scrollTop = msgEl.scrollHeight;
    }).catch(function() {
      msgEl.innerHTML = '<div style="text-align:center;color:#9e9e9e;">加载失败</div>';
    });
  };

  var sendChatMessage = function() {
    var input = document.getElementById("chatInput");
    var msg = input.value.trim();
    if (!msg || !currentChatUser) return;
    input.value = "";
    input.disabled = true;
    document.getElementById("btnChatSend").disabled = true;
    JITApi.sendChatMessage(currentChatUser.userId, "admin", msg, "").then(function() {
      input.disabled = false;
      document.getElementById("btnChatSend").disabled = false;
      loadChatMessages();
    }).catch(function(e) {
      _showToast("发送失败: " + e.message);
      input.disabled = false;
      document.getElementById("btnChatSend").disabled = false;
    });
  };

  // 聊天内容只在打开聊天页、选择客户或点「刷新」时加载，不再自动轮询

  var loadLotteryConfig = function() {
    var prizes = JITLottery.getPrizes && JITLottery.getPrizes() || [
      { discount: "7折", value: 0.7, weight: 10 },
      { discount: "8折", value: 0.8, weight: 10 },
      { discount: "9折", value: 0.9, weight: 10 },
      { discount: "9.5折", value: 0.95, weight: 10 },
      { discount: "10折", value: 1.0, weight: 10 },
      { discount: "11折", value: 1.1, weight: 10 },
      { discount: "12折", value: 1.2, weight: 10 },
      { discount: "13折", value: 1.3, weight: 10 },
      { discount: "14折", value: 1.4, weight: 10 },
      { discount: "0折", value: 0.0, weight: 10 }
    ];
    var n = prizes.length;
    var html = "";
    prizes.forEach(function(p, i) {
      html += '<div class="form-group">';
      html += '<label class="form-label">' + _escapeHtml(p.discount) + '（值: ' + p.value + '）权重（%）</label>';
      html += '<input type="range" class="lottery-weight-slider" min="0" max="10" value="' + p.weight + '" data-index="' + i + '" id="lotteryWeight' + i + '">';
      html += '<span class="lottery-weight-value" id="lotteryWeightVal' + i + '">' + p.weight + '</span>';
      html += '</div>';
    });
    html += '<div class="form-group" style="border-top:1px solid var(--border-color);padding-top:12px;margin-top:12px;">';
    html += '<label class="form-label">总百分比</label>';
    html += '<span class="lottery-weight-value" id="lotteryTotalPercent" style="font-size:18px;font-weight:bold;color:var(--accent);">100</span>';
    html += '<span style="color:var(--text-secondary);margin-left:4px;">%</span>';
    html += '</div>';
    document.getElementById("lotteryConfigList").innerHTML = html;
    var _updateTotal = function() {
      var total = 0;
      for (var j = 0; j < n; j++) {
        var s = document.getElementById("lotteryWeight" + j);
        if (s) total += parseInt(s.value, 10) || 0;
      }
      var totalEl = document.getElementById("lotteryTotalPercent");
      if (totalEl) totalEl.textContent = total;
    };
    prizes.forEach(function(p, i) {
      var slider = document.getElementById("lotteryWeight" + i);
      var valEl = document.getElementById("lotteryWeightVal" + i);
      if (slider && valEl) {
        slider.addEventListener("input", function() {
          valEl.textContent = this.value;
          _updateTotal();
        });
      }
    });
    _updateTotal();
  };

  var saveLotteryConfig = function() {
    var prizes = JITLottery.getPrizes && JITLottery.getPrizes() || [];
    if (prizes.length === 0) { _showToast("没有可配置的奖项"); return; }
    var config = [];
    var hasError = false;
    prizes.forEach(function(p, i) {
      var slider = document.getElementById("lotteryWeight" + i);
      var weight = parseInt(slider ? slider.value : p.weight, 10);
      if (isNaN(weight) || weight < 0) {
        hasError = true;
      } else {
        config.push({
          discount: p.discount,
          value: p.value,
          label: p.label || p.discount,
          weight: weight
        });
      }
    });
    if (hasError) {
      _showToast("权重必须为大于等于0的整数！");
      return;
    }
    if (JITLottery.updatePrizeConfig) {
      JITLottery.updatePrizeConfig(config);
    }
    localStorage.setItem("jit_lottery_prizes", JSON.stringify(config));
    // 同步抽奖奖品配置到 Turso
    if (typeof JITApi !== "undefined" && JITApi.setAdminConfig) {
      JITApi.setAdminConfig("jit_lottery_prizes", JSON.stringify(config)).catch(function() {});
    }
    _showToast("抽奖配置已保存！");
  };

  // ========= 注册审核（人工认证） =========
  var loadRegistrations = function() {
    var tbody = document.getElementById("regReviewList");
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">' + (window._JIT_LOADING_HTML || '加载中...') + '</td></tr>';
    JITApi.getPendingRegistrations().then(function(rows) {
      rows = rows || [];
      if (rows.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">暂无待审核注册申请</td></tr>';
        return;
      }
      var html = "";
      rows.forEach(function(r) {
        var region = [r.country, r.province, r.city].filter(Boolean).join(" / ");
        var email = r.email || r.oauth_email || r.oauth_id || "";
        var t = r.created_at ? String(r.created_at).replace("T", " ").slice(0, 19) : "—";
        html += '<tr>' +
          '<td>' + _escapeHtml(String(r.username || "")) + '</td>' +
          '<td>' + _escapeHtml(String(email || "—")) + '</td>' +
          '<td>' + _escapeHtml(String(r.full_name || "—")) + '</td>' +
          '<td>' + _escapeHtml(region || "—") + '</td>' +
          '<td>' + _escapeHtml(String(r.referrer || "—")) + '</td>' +
          '<td>' + _escapeHtml(t) + '</td>' +
          '<td style="white-space:nowrap;">' +
            '<button class="action-btn btn-approve-reg" data-id="' + _escapeHtml(String(r.id || "")) + '" data-name="' + _escapeHtml(String(r.username || "")) + '" style="border-color:#4caf50;color:#4caf50;background:rgba(76,175,80,0.2);margin-right:6px;">通过</button>' +
            '<button class="action-btn btn-reject-reg" data-id="' + _escapeHtml(String(r.id || "")) + '" data-name="' + _escapeHtml(String(r.username || "")) + '" style="border-color:#f44336;color:#f44336;background:rgba(244,67,54,0.2);">拒绝</button>' +
          '</td>' +
        '</tr>';
      });
      tbody.innerHTML = html;
      tbody.querySelectorAll(".btn-approve-reg").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var id = this.getAttribute("data-id");
          var name = this.getAttribute("data-name");
          if (!confirm("确认通过「" + name + "」的注册申请？通过后该用户即可使用密码登录。")) return;
          this.disabled = true;
          JITApi.approveRegistration(id).then(function() {
            _showToast("已通过注册申请: " + name);
            loadRegistrations();
          }).catch(function(e) {
            _showToast("操作失败: " + (e && e.message ? e.message : "未知错误"));
          });
        });
      });
      tbody.querySelectorAll(".btn-reject-reg").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var id = this.getAttribute("data-id");
          var name = this.getAttribute("data-name");
          if (!confirm("确认拒绝「" + name + "」的注册申请？")) return;
          this.disabled = true;
          JITApi.rejectRegistration(id).then(function() {
            _showToast("已拒绝注册申请: " + name);
            loadRegistrations();
          }).catch(function(e) {
            _showToast("操作失败: " + (e && e.message ? e.message : "未知错误"));
          });
        });
      });
    }).catch(function(e) {
      tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">加载失败: ' + _escapeHtml(String(e && e.message ? e.message : "未知错误")) + '</td></tr>';
    });
  };

  // ========= 换绑邮箱 / 注销 人工审核申请 =========
  var loadAccountRequests = function() {
    var tbody = document.getElementById("accountRequestsList");
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">' + (window._JIT_LOADING_HTML || '加载中...') + '</td></tr>';
    JITApi.listAccountRequests().then(function(res) {
      var cols = (res && res.columns) || [];
      var rows = (res && res.rows) || [];
      var list = rows.map(function(r) {
        var o = {};
        cols.forEach(function(c, i) { o[c] = r[i]; });
        return o;
      });
      if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">暂无人工审核申请</td></tr>';
        return;
      }
      var typeMap = { email_change: "换绑邮箱", account_delete: "注销账号" };
      var statusMap = { pending: "待审核", approved: "已通过", rejected: "已拒绝" };
      var html = "";
      list.forEach(function(r) {
        var typeText = typeMap[r.type] || r.type || "";
        var statusText = statusMap[r.status] || r.status || "";
        var t = r.created_at ? String(r.created_at).replace("T", " ").slice(0, 19) : "—";
        var actions = "";
        if (String(r.status) === "pending") {
          actions = '<button class="action-btn btn-approve-acc" data-id="' + _escapeHtml(String(r.id || "")) + '" data-type="' + _escapeHtml(String(r.type || "")) + '" data-name="' + _escapeHtml(String(r.username || "")) + '" style="border-color:#4caf50;color:#4caf50;background:rgba(76,175,80,0.2);margin-right:6px;">通过</button>' +
            '<button class="action-btn btn-reject-acc" data-id="' + _escapeHtml(String(r.id || "")) + '" data-name="' + _escapeHtml(String(r.username || "")) + '" style="border-color:#f44336;color:#f44336;background:rgba(244,67,54,0.2);">拒绝</button>';
        } else {
          actions = '—';
        }
        html += '<tr>' +
          '<td>' + _escapeHtml(typeText) + '</td>' +
          '<td>' + _escapeHtml(String(r.username || "")) + '</td>' +
          '<td>' + _escapeHtml(String(r.new_email || "—")) + '</td>' +
          '<td>' + _escapeHtml(String(r.reason || "—")) + '</td>' +
          '<td>' + _escapeHtml(statusText) + '</td>' +
          '<td>' + _escapeHtml(t) + '</td>' +
          '<td style="white-space:nowrap;">' + actions + '</td>' +
        '</tr>';
      });
      tbody.innerHTML = html;
      tbody.querySelectorAll(".btn-approve-acc").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var id = this.getAttribute("data-id");
          var type = this.getAttribute("data-type");
          var name = this.getAttribute("data-name");
          var tip = type === "account_delete"
            ? "确认通过「" + name + "」的注销账号申请？通过后将直接删除该账号。"
            : "确认通过「" + name + "」的换绑邮箱申请？";
          if (!confirm(tip)) return;
          this.disabled = true;
          JITApi.reviewAccountRequest(id, "approve").then(function() {
            _showToast("已通过申请: " + name);
            loadAccountRequests();
          }).catch(function(e) {
            _showToast("操作失败: " + (e && e.message ? e.message : "未知错误"));
          });
        });
      });
      tbody.querySelectorAll(".btn-reject-acc").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var id = this.getAttribute("data-id");
          var name = this.getAttribute("data-name");
          if (!confirm("确认拒绝「" + name + "」的申请？")) return;
          this.disabled = true;
          JITApi.reviewAccountRequest(id, "reject").then(function() {
            _showToast("已拒绝申请: " + name);
            loadAccountRequests();
          }).catch(function(e) {
            _showToast("操作失败: " + (e && e.message ? e.message : "未知错误"));
          });
        });
      });
    }).catch(function(e) {
      tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">加载失败: ' + _escapeHtml(String(e && e.message ? e.message : "未知错误")) + '</td></tr>';
    });
  };

  var loadUsers = function() {
    var users = JITConfig.getUsers();
    var html = "";
    Object.keys(users).forEach(function(username) {
      html += '<tr><td>' + _escapeHtml(username) + '</td>';
      html += '<td><button class="action-btn btn-delete" data-user="' + _escapeHtml(username) + '" style="border-color:#f44336;color:#f44336;background:rgba(244,67,54,0.2);">删除</button></td></tr>';
    });
    document.getElementById("usersList").innerHTML = html || '<tr><td colspan="2" class="loading-cell">暂无用户</td></tr>';
    document.getElementById("usersList").querySelectorAll(".btn-delete").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var username = this.getAttribute("data-user");
        if (username === "admin") { _showToast("不能删除admin用户"); return; }
        if (confirm("确定删除用户 " + username + "？")) {
          deleteUser(username);
        }
      });
    });
  };

  var deleteUser = function(username) {
    var users = JITConfig.getUsers();
    if (users[username]) {
      _showToast("用户删除需在config.js中手动操作（纯前端限制）");
    }
  };

  var addUser = function() {
    var username = document.getElementById("newUsername").value.trim();
    var password = document.getElementById("newPassword").value.trim();
    if (!username || !password) { _showToast("请填写用户名和密码"); return; }
    _showToast("用户添加需在config.js中手动操作，已复制到剪贴板");
    var snippet = '// 在js/config.js的_users对象中添加:\n"' + username + '": "' + password + '",';
    navigator.clipboard.writeText(snippet).catch(function() {});
    document.getElementById("addUserOverlay").classList.remove("active");
  };

  // ========= 黑名单管理（Turso 版） =========
  var loadBlacklist = function() {
    var tbody = document.getElementById("blacklistTable");
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">' + window._JIT_LOADING_HTML + '</td></tr>';
    _renderBlacklist();
    JITApi.getBlacklistRows().then(function(rows) {
      var cloudMap = {};
      (rows || []).forEach(function(r) {
        cloudMap[r.username] = { reason: r.reason || "—", time: r.time || r.created_at || "—", type: r.type || "dynamic", until: r.until || "" };
      });
      var localMap = JITConfig.getDynamicBlacklist();
      var merged = {};
      Object.keys(localMap).forEach(function(u) { merged[u] = localMap[u]; });
      Object.keys(cloudMap).forEach(function(u) { merged[u] = cloudMap[u]; });
      JITConfig.setDynamicBlacklist(merged);
      _renderBlacklist();
    }).catch(function(e) {
      console.warn("加载云端黑名单失败，使用本地缓存", e);
    });
  };

  var _renderBlacklist = function() {
    var tbody = document.getElementById("blacklistTable");
    if (!tbody) return;
    var list = JITConfig.getAllBlacklistDetailed();
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">黑名单为空</td></tr>';
      return;
    }
    var html = "";
    list.forEach(function(item) {
      var isStatic = item.type === "static";
      // 封禁期限显示
      var untilText = "—";
      if (item.until) {
        var exp = new Date(item.until);
        if (!isNaN(exp.getTime())) {
          var remainMs = exp.getTime() - Date.now();
          if (remainMs > 0) {
            var remainDays = Math.ceil(remainMs / 86400000);
            untilText = remainDays + " 天后到期";
          } else {
            untilText = '<span style="color:#ff9800;">已到期（自动解除）</span>';
          }
        }
      } else if (!isStatic) {
        untilText = "永久";
      }
      html += '<tr>';
      html += '<td>' + (isStatic ? '<span class="status-badge rejected" style="background:rgba(123,31,162,0.2);color:#ce93d8;border-color:rgba(123,31,162,0.4);">静态</span>' : '<span class="status-badge pending">动态</span>') + '</td>';
      html += '<td style="font-weight:600;">' + _escapeHtml(item.username) + '</td>';
      html += '<td>' + _escapeHtml(item.reason || "—") + '</td>';
      html += '<td>' + _escapeHtml(item.time || "—") + '</td>';
      html += '<td>' + untilText + '</td>';
      html += '<td>';
      if (isStatic) {
        html += '<span style="color:#9e9e9e;font-size:12px;">config.js内置，改代码移除</span>';
      } else {
        html += '<button class="action-btn bl-remove" data-user="' + _escapeHtml(item.username) + '" style="border-color:#4caf50;color:#4caf50;background:rgba(76,175,80,0.15);">🔓 解除封禁</button>';
      }
      html += '</td></tr>';
    });
    tbody.innerHTML = html;
    tbody.querySelectorAll(".bl-remove").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var username = this.getAttribute("data-user");
        if (!confirm("确定将 " + username + " 移出黑名单？")) return;
        JITApi.removeFromBlacklistTurso(username).then(function() {
          if (JITConfig.removeFromBlacklist(username)) {
            _showToast("已解除 " + username + " 的封禁");
            _renderBlacklist();
          }
        }).catch(function(e) { _showToast("操作失败: " + e.message); });
      });
    });
  };

  // ========= 积分管理 =========
  var _pointsListData = {};   // { username: { points, frozen, ... } }
  var _pointsOpTarget = null; // { username, op: 'add'|'reduce'|'clear'|'freeze'|'unfreeze' }

  var loadPointsList = function() {
    var tbody = document.getElementById("pointsList");
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">' + window._JIT_LOADING_HTML + '</td></tr>';
    if (typeof JITPoints === "undefined" || !JITPoints.getAllUsersPoints) {
      tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">积分模块未加载</td></tr>';
      return;
    }
    JITPoints.ensureLabel().catch(function() {});
    JITPoints.getAllUsersPoints().then(function(data) {
      _pointsListData = data || {};
      _renderPointsTable(data);
    }).catch(function(err) {
      tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">加载失败: ' + _escapeHtml(err.message || "") + '</td></tr>';
    });
  };

  var _renderPointsTable = function(data) {
    var tbody = document.getElementById("pointsList");
    if (!tbody) return;
    var usernames = Object.keys(data || {});
    if (usernames.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">暂无积分记录（用户添加凭证后自动生成）</td></tr>';
      return;
    }
    // 同时把 config 中的用户也列出来（即使还没积分记录）
    var configUsers = JITConfig.getUsers();
    Object.keys(configUsers).forEach(function(u) {
      if (u !== "admin" && !data[u]) data[u] = { points: 0, frozen: false, streakDays: 0 };
    });
    usernames = Object.keys(data);
    var html = "";
    usernames.forEach(function(username) {
      if (username === "admin") return;
      var d = data[username];
      var pts = d.points || 0;
      var frozen = Number(d.frozen) === 1;
      var streak = d.streakDays || 0;
      var statusHtml = frozen
        ? '<span class="status-badge rejected" style="background:rgba(33,150,243,0.2);color:#2196f3;border:1px solid rgba(33,150,243,0.4);">🧊 已冻结</span>'
        : '<span class="status-badge approved">正常</span>';
      html += '<tr>';
      html += '<td style="font-weight:600;">' + _escapeHtml(username) + '</td>';
      html += '<td><span style="font-size:16px;font-weight:700;color:#ffd54f;">' + pts + '</span></td>';
      html += '<td>' + statusHtml + '</td>';
      html += '<td>' + (streak > 0 ? streak + ' 天' : '—') + '</td>';
      html += '<td style="white-space:nowrap;">';
      html += '<button class="action-btn pts-btn-add" data-user="' + _escapeHtml(username) + '" style="margin:2px;">➕ 增加</button>';
      html += '<button class="action-btn pts-btn-reduce" data-user="' + _escapeHtml(username) + '" style="margin:2px;">➖ 减少</button>';
      html += '<button class="action-btn pts-btn-clear" data-user="' + _escapeHtml(username) + '" style="margin:2px;border-color:#ff9800;color:#ff9800;background:rgba(255,152,0,0.15);">🗑 清零</button>';
      if (frozen) {
        html += '<button class="action-btn pts-btn-unfreeze" data-user="' + _escapeHtml(username) + '" style="margin:2px;border-color:#4caf50;color:#4caf50;background:rgba(76,175,80,0.15);">🔓 解冻</button>';
      } else {
        html += '<button class="action-btn pts-btn-freeze" data-user="' + _escapeHtml(username) + '" style="margin:2px;border-color:#2196f3;color:#2196f3;background:rgba(33,150,243,0.15);">🧊 冻结</button>';
      }
      html += '</td>';
      html += '</tr>';
    });
    tbody.innerHTML = html;
    // 绑定按钮
    tbody.querySelectorAll(".pts-btn-add").forEach(function(b) {
      b.addEventListener("click", function() { _openPointsOp(this.getAttribute("data-user"), "add"); });
    });
    tbody.querySelectorAll(".pts-btn-reduce").forEach(function(b) {
      b.addEventListener("click", function() { _openPointsOp(this.getAttribute("data-user"), "reduce"); });
    });
    tbody.querySelectorAll(".pts-btn-clear").forEach(function(b) {
      b.addEventListener("click", function() { _openPointsOp(this.getAttribute("data-user"), "clear"); });
    });
    tbody.querySelectorAll(".pts-btn-freeze").forEach(function(b) {
      b.addEventListener("click", function() { _openPointsOp(this.getAttribute("data-user"), "freeze"); });
    });
    tbody.querySelectorAll(".pts-btn-unfreeze").forEach(function(b) {
      b.addEventListener("click", function() { _openPointsOp(this.getAttribute("data-user"), "unfreeze"); });
    });
  };

  var _openPointsOp = function(username, op) {
    _pointsOpTarget = { username: username, op: op };
    var overlay = document.getElementById("pointsOpOverlay");
    var titleEl = document.getElementById("pointsOpTitle");
    var infoEl = document.getElementById("pointsOpInfo");
    var valueGroup = document.getElementById("pointsOpValueGroup");
    var reasonGroup = document.getElementById("pointsOpReasonGroup");
    var valueInput = document.getElementById("pointsOpValue");
    var reasonInput = document.getElementById("pointsOpReason");
    if (!overlay) return;

    var d = _pointsListData[username] || { points: 0, frozen: false };
    var infoHtml = "用户：<b>" + _escapeHtml(username) + "</b>　当前积分：<b style='color:#ffd54f;'>" + (d.points || 0) + "</b>";
    if (d.frozen) infoHtml += '　<span style="color:#2196f3;">（已冻结）</span>';
    infoEl.innerHTML = infoHtml;
    reasonInput.value = "";

    var titles = {
      add: "➕ 增加积分",
      reduce: "➖ 减少积分",
      clear: "🗑 清零积分",
      freeze: "🧊 冻结积分",
      unfreeze: "🔓 解冻积分"
    };
    titleEl.textContent = titles[op] || "调整积分";

    if (op === "add" || op === "reduce") {
      valueGroup.style.display = "";
      reasonGroup.style.display = "";
      valueInput.value = "";
      valueInput.placeholder = op === "add" ? "要增加的积分数" : "要减少的积分数";
    } else if (op === "clear") {
      valueGroup.style.display = "none";
      reasonGroup.style.display = "";
      reasonInput.placeholder = "清零原因（选填）";
    } else {
      // freeze / unfreeze
      valueGroup.style.display = "none";
      reasonGroup.style.display = "none";
    }
    overlay.classList.add("active");
  };

  var _closePointsOp = function() {
    var overlay = document.getElementById("pointsOpOverlay");
    if (overlay) overlay.classList.remove("active");
    _pointsOpTarget = null;
  };

  var _confirmPointsOp = function() {
    if (!_pointsOpTarget) return;
    var username = _pointsOpTarget.username;
    var op = _pointsOpTarget.op;
    var reasonInput = document.getElementById("pointsOpReason");
    var reason = reasonInput ? reasonInput.value.trim() : "";
    var btn = document.getElementById("btnPointsOpConfirm");
    if (btn) btn.disabled = true;

    var promise;
    if (op === "add") {
      var val = parseInt(document.getElementById("pointsOpValue").value, 10);
      if (!val || val <= 0) { _showToast("请输入正整数"); if (btn) btn.disabled = false; return; }
      promise = JITPoints.adminAdjust(username, val, reason || "管理员增加积分");
    } else if (op === "reduce") {
      var valR = parseInt(document.getElementById("pointsOpValue").value, 10);
      if (!valR || valR <= 0) { _showToast("请输入正整数"); if (btn) btn.disabled = false; return; }
      promise = JITPoints.adminAdjust(username, -valR, reason || "管理员减少积分");
    } else if (op === "clear") {
      promise = JITPoints.resetPoints(username);
    } else if (op === "freeze") {
      promise = JITPoints.setFrozen(username, true);
    } else if (op === "unfreeze") {
      promise = JITPoints.setFrozen(username, false);
    } else {
      if (btn) btn.disabled = false;
      return;
    }

    promise.then(function() {
      var msg = {
        add: "积分增加成功",
        reduce: "积分减少成功",
        clear: "积分已清零",
        freeze: "已冻结 " + username + " 的积分账户",
        unfreeze: "已解冻 " + username + " 的积分账户"
      }[op];
      _showToast(msg);
      _closePointsOp();
      loadPointsList();  // 刷新列表
    }).catch(function(err) {
      _showToast("操作失败: " + (err.message || ""));
    }).finally(function() {
      if (btn) btn.disabled = false;
    });
  };

  // ===== 玉币钱包管理（玉币为虚构币，1 玉币 = 10 元仅作站内换算展示） =====
  var _walletListData = [];
  var _walletDocsData = [];
  var _walletAdjustTarget = null;

  var _fmtCoin = function(n) {
    var v = Number(n);
    if (!isFinite(v)) return "0";
    return String(Math.round(v * 100) / 100);
  };
  var _fmtTime = function(s) {
    var t = String(s || "").replace("T", " ").slice(0, 16);
    return t || "—";
  };

  var _renderWalletList = function(list) {
    var tbody = document.getElementById("walletList");
    if (!tbody) return;
    if (!list || !list.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">暂无已绑定钱包的用户</td></tr>';
      return;
    }
    var html = "";
    list.forEach(function(w) {
      html += '<tr>';
      html += '<td style="font-weight:600;">' + _escapeHtml(w.userId) + '</td>';
      html += '<td>' + _escapeHtml(w.docNo) + '</td>';
      html += '<td>' + _escapeHtml(w.holderName || "—") + '</td>';
      html += '<td><span style="font-size:16px;font-weight:700;color:#ffd54f;">' + _fmtCoin(w.balance) + '</span> 玉币</td>';
      html += '<td style="color:#9fb3c8;">≈ ¥' + _fmtCoin(w.rmb) + '（虚构）</td>';
      html += '<td style="font-size:12px;color:#8b949e;">' + _escapeHtml(_fmtTime(w.boundAt)) + '</td>';
      html += '<td style="white-space:nowrap;">';
      html += '<button class="action-btn wallet-btn-recharge" data-user="' + _escapeHtml(w.userId) + '" style="margin:2px;border-color:#4caf50;color:#4caf50;background:rgba(76,175,80,0.15);">➕ 充值</button>';
      html += '<button class="action-btn wallet-btn-deduct" data-user="' + _escapeHtml(w.userId) + '" style="margin:2px;border-color:#ff9800;color:#ff9800;background:rgba(255,152,0,0.12);">➖ 扣减</button>';
      html += '</td></tr>';
    });
    tbody.innerHTML = html;
    tbody.querySelectorAll(".wallet-btn-recharge").forEach(function(b) {
      b.addEventListener("click", function() { _openWalletAdjust(this.getAttribute("data-user"), "add"); });
    });
    tbody.querySelectorAll(".wallet-btn-deduct").forEach(function(b) {
      b.addEventListener("click", function() { _openWalletAdjust(this.getAttribute("data-user"), "deduct"); });
    });
  };

  var loadWalletList = function() {
    var tbody = document.getElementById("walletList");
    if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">' + (window._JIT_LOADING_HTML || "加载中...") + '</td></tr>';
    if (typeof JITApi === "undefined" || !JITApi.walletAdminList) return;
    JITApi.walletAdminList().then(function(res) {
      _walletListData = (res && res.wallets) || [];
      _renderWalletList(_walletListData);
    }).catch(function(err) {
      if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">加载失败: ' + _escapeHtml(err.message || "") + '</td></tr>';
    });
  };

  // ========== 充值申请审核 ==========
  var _fmtTimeSafe = function(t) {
    var d = new Date(t);
    return isNaN(d.getTime()) ? "—" : d.toLocaleString("zh-CN");
  };

  var _renderRechargeRequests = function(items) {
    var tbody = document.getElementById("rechargeReqList");
    if (!tbody) return;
    if (!items || !items.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="loading-cell">暂无充值申请</td></tr>';
      return;
    }
    var statusBadge = function(s) {
      if (s === "approved") return '<span class="status-badge approved">已通过</span>';
      if (s === "rejected") return '<span class="status-badge rejected">已拒绝</span>';
      return '<span class="status-badge pending">待审核</span>';
    };
    var html = "";
    items.forEach(function(r) {
      html += '<tr>';
      html += '<td style="font-weight:600;">' + _escapeHtml(r.userId || "") + '</td>';
      html += '<td style="color:#ffd54f;font-weight:600;">' + _escapeHtml(r.amount || "—") + '</td>';
      html += '<td style="font-size:12px;">' + _escapeHtml(r.cardMasked || "—") + '</td>';
      html += '<td style="font-size:12px;color:#8b949e;">' + _escapeHtml(_fmtTimeSafe(r.createdAt)) + '</td>';
      html += '<td>' + statusBadge(r.status) + '</td>';
      html += '<td style="white-space:nowrap;">';
      if (r.status === "pending") {
        html += '<button class="action-btn recharge-approve" data-id="' + _escapeHtml(r.id) + '" style="margin:2px;border-color:#4caf50;color:#4caf50;background:rgba(76,175,80,0.12);">✅ 通过</button>';
        html += '<button class="action-btn recharge-reject" data-id="' + _escapeHtml(r.id) + '" style="margin:2px;border-color:#f44336;color:#f44336;background:rgba(244,67,54,0.12);">❌ 拒绝</button>';
      } else {
        html += '<span style="font-size:12px;color:#8b949e;">' + _escapeHtml(r.operator || "") + '</span>';
      }
      html += '</td></tr>';
    });
    tbody.innerHTML = html;
    tbody.querySelectorAll(".recharge-approve").forEach(function(b) {
      b.addEventListener("click", function() {
        var id = this.getAttribute("data-id");
        if (!window.confirm("确认通过该充值申请并按申请金额入账吗？")) return;
        JITApi.walletAdminRechargeApprove(id).then(function(res) {
          _showToast("已通过并入账，用户余额 " + _fmtCoin((res && res.balance) || 0) + " 玉币");
          loadRechargeRequests();
        }).catch(function(err) {
          _showToast("操作失败: " + (err.message || ""));
        });
      });
    });
    tbody.querySelectorAll(".recharge-reject").forEach(function(b) {
      b.addEventListener("click", function() {
        var id = this.getAttribute("data-id");
        if (!window.confirm("确认拒绝该充值申请吗？")) return;
        JITApi.walletAdminRechargeReject(id).then(function() {
          _showToast("已拒绝");
          loadRechargeRequests();
        }).catch(function(err) {
          _showToast("操作失败: " + (err.message || ""));
        });
      });
    });
  };

  var loadRechargeRequests = function() {
    var tbody = document.getElementById("rechargeReqList");
    if (tbody) tbody.innerHTML = '<tr><td colspan="6" class="loading-cell">' + (window._JIT_LOADING_HTML || "加载中...") + '</td></tr>';
    if (typeof JITApi === "undefined" || !JITApi.walletAdminRecharges) return;
    JITApi.walletAdminRecharges().then(function(res) {
      _renderRechargeRequests((res && res.items) || []);
    }).catch(function(err) {
      if (tbody) tbody.innerHTML = '<tr><td colspan="6" class="loading-cell">加载失败: ' + _escapeHtml(err.message || "") + '</td></tr>';
    });
  };

  var _openWalletAdjust = function(username, mode) {
    var w = null;
    _walletListData.forEach(function(x) { if (x.userId === username) w = x; });
    _walletAdjustTarget = { username: username, mode: mode };
    var overlay = document.getElementById("walletAdjustOverlay");
    if (!overlay) return;
    document.getElementById("walletAdjustTitle").textContent = mode === "deduct" ? "➖ 扣减玉币" : "➕ 充值玉币";
    document.getElementById("walletAdjustInfo").innerHTML =
      "用户：<b>" + _escapeHtml(username) + "</b><br>当前余额：<b style='color:#ffd54f;'>" + _fmtCoin(w ? w.balance : 0) +
      "</b> 玉币（≈ ¥" + _fmtCoin(w ? w.rmb : 0) + "，虚构换算）";
    var input = document.getElementById("walletAdjustValue");
    input.value = "";
    input.placeholder = mode === "deduct" ? "要扣减的玉币数量（如 10）" : "要充值的玉币数量（如 100）";
    var reason = document.getElementById("walletAdjustReason");
    reason.value = "";
    reason.placeholder = mode === "deduct" ? "如：客服扣减 / 修正" : "如：客服充值";
    overlay.classList.add("active");
    setTimeout(function() { input.focus(); }, 100);
  };

  var _closeWalletAdjust = function() {
    var overlay = document.getElementById("walletAdjustOverlay");
    if (overlay) overlay.classList.remove("active");
    _walletAdjustTarget = null;
  };

  var _confirmWalletAdjust = function() {
    if (!_walletAdjustTarget) return;
    var raw = parseFloat(document.getElementById("walletAdjustValue").value);
    var reason = (document.getElementById("walletAdjustReason").value || "").trim();
    var btn = document.getElementById("btnWalletAdjustConfirm");
    if (!isFinite(raw) || raw <= 0) { _showToast("请输入大于 0 的玉币数量"); return; }
    var amount = _walletAdjustTarget.mode === "deduct" ? -raw : raw;
    var targetUser = _walletAdjustTarget.username;
    if (btn) btn.disabled = true;
    JITApi.walletAdminAdjust(targetUser, amount, reason || (amount > 0 ? "客服充值" : "管理员扣减")).then(function() {
      _showToast(amount > 0 ? "充值成功" : "扣减成功");
      _closeWalletAdjust();
      loadWalletList();
    }).catch(function(err) {
      _showToast("操作失败: " + (err.message || ""));
    }).finally(function() {
      if (btn) btn.disabled = false;
    });
  };

  var _renderWalletDocs = function(docs) {
    var tbody = document.getElementById("walletDocList");
    if (!tbody) return;
    if (!docs || !docs.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">尚未登记玉国个人身份证明文件</td></tr>';
      return;
    }
    var html = "";
    docs.forEach(function(d) {
      var bound = !!d.boundUserId;
      var preset = Number(d.preset) || 0;
      html += '<tr>';
      html += '<td style="font-weight:600;">' + _escapeHtml(d.docNo) + '</td>';
      html += '<td>' + _escapeHtml(d.holderName || "—") + '</td>';
      html += '<td>' + (preset > 0 ? '<span style="color:#ffd54f;font-weight:600;">' + _fmtCoin(preset) + '</span>' : '<span style="color:#8b949e;">—</span>') + '</td>';
      html += '<td>' + (bound ? _escapeHtml(d.boundUserId) : '<span style="color:#8b949e;">未绑定</span>') + '</td>';
      html += '<td style="font-size:12px;color:#8b949e;">' + (bound ? _escapeHtml(_fmtTime(d.boundAt)) : "—") + '</td>';
      html += '<td>' + (bound ? '<span class="status-badge approved">已绑定</span>' : '<span class="status-badge pending">待绑定</span>') + '</td>';
      html += '<td style="white-space:nowrap;">';
      if (!bound) {
        html += '<button class="action-btn wallet-doc-del" data-doc="' + _escapeHtml(d.docNo) + '" style="margin:2px;border-color:#f44336;color:#f44336;background:rgba(244,67,54,0.12);">🗑 删除</button>';
      } else {
        html += '<span style="font-size:12px;color:#8b949e;">已绑定不可删除</span>';
      }
      html += '</td></tr>';
    });
    tbody.innerHTML = html;
    tbody.querySelectorAll(".wallet-doc-del").forEach(function(b) {
      b.addEventListener("click", function() {
        var docNo = this.getAttribute("data-doc");
        if (!window.confirm("确定删除玉国个人身份证明文件 " + docNo + " 吗？")) return;
        JITApi.walletAdminDocDelete(docNo).then(function() {
          _showToast("已删除");
          loadWalletDocs();
        }).catch(function(err) {
          _showToast("删除失败: " + (err.message || ""));
        });
      });
    });
  };

  var loadWalletDocs = function() {
    var tbody = document.getElementById("walletDocList");
    if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">' + (window._JIT_LOADING_HTML || "加载中...") + '</td></tr>';
    if (typeof JITApi === "undefined" || !JITApi.walletAdminDocs) return;
    JITApi.walletAdminDocs().then(function(res) {
      _walletDocsData = (res && res.docs) || [];
      _renderWalletDocs(_walletDocsData);
    }).catch(function(err) {
      if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">加载失败: ' + _escapeHtml(err.message || "") + '</td></tr>';
    });
  };

  var _saveWalletDoc = function() {
    var docNoEl = document.getElementById("walletDocNoInput");
    var pwEl = document.getElementById("walletDocPwInput");
    var holderEl = document.getElementById("walletDocHolderInput");
    var presetEl = document.getElementById("walletDocPresetInput");
    if (!docNoEl || !pwEl || !holderEl) return;
    var docNo = (docNoEl.value || "").trim();
    var pw = pwEl.value || "";
    var holder = (holderEl.value || "").trim();
    var presetRaw = presetEl ? (presetEl.value || "").trim() : "";
    var presetVal = null;
    if (presetRaw !== "") {
      presetVal = Number(presetRaw);
      if (!isFinite(presetVal) || presetVal < 0) { _showToast("预置玉币数量不正确"); return; }
    }
    if (!docNo) { _showToast("请输入玉国个人身份证明文件号码"); return; }
    var exists = _walletDocsData.some(function(d) { return d.docNo === docNo; });
    if (!exists && pw.length < 4) { _showToast("新增文件时使用密码至少 4 位"); return; }
    if (exists && pw && pw.length < 4) { _showToast("使用密码至少 4 位"); return; }
    if (exists && !pw && !holder && presetVal === null) { _showToast("请填写使用密码、持有人姓名或预置玉币"); return; }
    var btn = document.getElementById("btnWalletDocSave");
    if (btn) btn.disabled = true;
    JITApi.walletAdminDocSave(docNo, pw, holder, presetVal).then(function(res) {
      _showToast(res && res.updated ? "已更新文件" : "已新增文件");
      docNoEl.value = "";
      pwEl.value = "";
      holderEl.value = "";
      if (presetEl) presetEl.value = "";
      loadWalletDocs();
    }).catch(function(err) {
      _showToast("保存失败: " + (err.message || ""));
    }).finally(function() {
      if (btn) btn.disabled = false;
    });
  };

  var loadSettings = function() {
    document.getElementById("settingPerPage").value = localStorage.getItem("jit_per_page") || "10";
    document.getElementById("settingRefreshInterval").value = localStorage.getItem("jit_refresh_interval") || "10";
    document.getElementById("settingAllowRepeatLottery").value = localStorage.getItem("jit_allow_repeat_lottery") || "false";
    document.getElementById("settingRevealThreshold").value = localStorage.getItem("jit_reveal_threshold") || "0.4";
    // 从 Turso 加载管理员设置
    if (typeof JITApi !== "undefined" && JITApi.getAllAdminConfig) {
      JITApi.getAllAdminConfig().then(function(cfg) {
        if (cfg["jit_per_page"]) { document.getElementById("settingPerPage").value = cfg["jit_per_page"]; localStorage.setItem("jit_per_page", cfg["jit_per_page"]); }
        if (cfg["jit_refresh_interval"]) { document.getElementById("settingRefreshInterval").value = cfg["jit_refresh_interval"]; localStorage.setItem("jit_refresh_interval", cfg["jit_refresh_interval"]); }
        if (cfg["jit_allow_repeat_lottery"]) { document.getElementById("settingAllowRepeatLottery").value = cfg["jit_allow_repeat_lottery"]; localStorage.setItem("jit_allow_repeat_lottery", cfg["jit_allow_repeat_lottery"]); }
        if (cfg["jit_reveal_threshold"]) { document.getElementById("settingRevealThreshold").value = cfg["jit_reveal_threshold"]; localStorage.setItem("jit_reveal_threshold", cfg["jit_reveal_threshold"]); }
      }).catch(function() {});
    }
  };

  var saveSettings = function() {
    var perPage = document.getElementById("settingPerPage").value;
    var refreshInterval = document.getElementById("settingRefreshInterval").value;
    var allowRepeat = document.getElementById("settingAllowRepeatLottery").value;
    var revealThreshold = document.getElementById("settingRevealThreshold").value;
    localStorage.setItem("jit_per_page", perPage);
    localStorage.setItem("jit_refresh_interval", refreshInterval);
    localStorage.setItem("jit_allow_repeat_lottery", allowRepeat);
    localStorage.setItem("jit_reveal_threshold", revealThreshold);
    // 同步到 Turso
    if (typeof JITApi !== "undefined" && JITApi.setAdminConfig) {
      JITApi.setAdminConfig("jit_per_page", perPage).catch(function() {});
      JITApi.setAdminConfig("jit_refresh_interval", refreshInterval).catch(function() {});
      JITApi.setAdminConfig("jit_allow_repeat_lottery", allowRepeat).catch(function() {});
      JITApi.setAdminConfig("jit_reveal_threshold", revealThreshold).catch(function() {});
    }
    if (JITLottery.setThreshold) {
      JITLottery.setThreshold(parseFloat(revealThreshold));
    }
    _showToast("设置已保存！");
  };

  var loadSystemInfo = function() {
    document.getElementById("systemInfo").innerHTML = 
      '<p>数据库: Turso (Val.town 代理)</p>' +
      '<p>版本: v3.0.8</p>' +
      '<p>凭证总数: ' + allIssues.length + '</p>' +
      '<p>缓存大小: ' + _escapeHtml(String(localStorage.length)) + ' 项</p>' +
      '<p>当前时间: ' + new Date().toLocaleString("zh-CN") + '</p>';
  };

  var clearCache = function() {
    localStorage.clear();
    _showToast("所有缓存已清除！");
    loadIssues(true);
  };

  var exportData = function() {
    var data = allIssues.map(function(issue) {
      return {
        number: issue.number,
        title: issue.title,
        state: issue.state,
        status: _getIssueStatus(issue),
        parsed: _parseIssueBody(issue.body),
        created: issue.created_at,
        updated: issue.updated_at
      };
    });
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "vouchers_backup_" + new Date().toISOString().split("T")[0] + ".json";
    a.click();
    URL.revokeObjectURL(url);
    _showToast("数据已导出！");
  };

  var checkLoginStatus = function() {
    var lockout = localStorage.getItem(_lockoutKey);
    if (lockout && Date.now() < parseInt(lockout, 10)) {
      var remainMin = Math.ceil((parseInt(lockout, 10) - Date.now()) / 60000);
      document.getElementById("loginError").style.display = "block";
      document.getElementById("loginError").textContent = "已锁定，请 " + remainMin + " 分钟后再试！";
      document.getElementById("btnAdminLogin").disabled = true;
      document.getElementById("adminPassword").disabled = true;
      return false;
    } else {
      localStorage.removeItem(_lockoutKey);
      localStorage.removeItem(_attemptsKey);
    }
    var attempts = parseInt(localStorage.getItem(_attemptsKey) || "0", 10);
    document.getElementById("remainAttempts").textContent = MAX_ATTEMPTS - attempts;
    return true;
  };

  // ===== Tab 懒加载：每个页面首次点击才加载，之后复用内存数据（点刷新才重新拉取）=====
  var _tabLoaded = {};
  var _tabLoaders = {
    review: function(force) { loadIssues(force); },
    regReview: function() { loadRegistrations(); loadAccountRequests(); },
    chat: function() {
      loadIssues().then(function() {
        loadChatUsers();
        if (currentChatUser) loadChatMessages();
      });
    },
    lottery: function() { loadLotteryConfig(); },
    users: function() { loadUsers(); },
    superadmin: function() { initSuperAdmin(); },
    points: function() { loadPointsList(); },
    wallet: function() { loadWalletList(); loadWalletDocs(); loadRechargeRequests(); },
    blacklist: function() { loadBlacklist(); },
    urgentBl: function() { loadUrgentBlacklist(); },
    notifications: function() { loadNotifications(); },
    community: function() { loadCommunityManage(); },
    audit: function() { loadAuditLogs(); },
    settings: function() { loadSettings(); },
    developer: function() { loadSystemInfo(); }
  };
  var _loadTab = function(tab, force) {
    if (!force && _tabLoaded[tab]) return;
    var loader = _tabLoaders[tab];
    if (!loader) return;
    _tabLoaded[tab] = true;
    loader(force);
  };

  var init = function() {
    if (!checkLoginStatus()) return;

    // ===== 管理员登录（独立登录页，无需人机验证） =====
    document.getElementById("btnAdminLogin").addEventListener("click", function() {
      var password = document.getElementById("adminPassword").value.trim();
      var errorEl = document.getElementById("loginError");
      var btn = document.getElementById("btnAdminLogin");
      if (!password) {
        errorEl.style.display = "block";
        errorEl.textContent = "请输入管理员密码";
        return;
      }
      btn.disabled = true;
      btn.textContent = "验证中...";
      JITApi.adminLogin(password).then(function(ok) {
        if (ok) {
          _isLoggedIn = true;
          localStorage.removeItem(_attemptsKey);
          localStorage.removeItem(_lockoutKey);
          document.getElementById("adminPassword").value = "";
          document.getElementById("loginOverlay").style.display = "none";
          document.getElementById("adminLayout").style.display = "flex";
          document.getElementById("adminUser").textContent = "管理员";
          loadIssues();
        } else {
          var attempts = parseInt(localStorage.getItem(_attemptsKey) || "0", 10) + 1;
          localStorage.setItem(_attemptsKey, String(attempts));
          var remain = MAX_ATTEMPTS - attempts;
          document.getElementById("remainAttempts").textContent = Math.max(0, remain);
          errorEl.style.display = "block";
          errorEl.textContent = "密码错误！还剩 " + Math.max(0, remain) + " 次尝试";
          if (remain <= 0) {
            var lockoutTime = Date.now() + LOCKOUT_MINUTES * 60 * 1000;
            localStorage.setItem(_lockoutKey, String(lockoutTime));
            errorEl.textContent = "已锁定 " + LOCKOUT_MINUTES + " 分钟！";
            document.getElementById("adminPassword").disabled = true;
          } else {
            btn.disabled = false;
            btn.textContent = "登录";
          }
          document.getElementById("adminPassword").value = "";
        }
      }).catch(function() {
        errorEl.style.display = "block";
        errorEl.textContent = "验证失败，请重试";
        btn.disabled = false;
        btn.textContent = "登录";
      });
    });

    document.getElementById("adminPassword").addEventListener("keydown", function(e) {
      if (e.key === "Enter") document.getElementById("btnAdminLogin").click();
    });

    document.getElementById("filterStatus").addEventListener("change", renderTable);
    document.getElementById("btnRefreshReview").addEventListener("click", function() { loadIssues(true); });
    var btnRefreshRegReview = document.getElementById("btnRefreshRegReview");
    if (btnRefreshRegReview) btnRefreshRegReview.addEventListener("click", function() { loadRegistrations(); loadAccountRequests(); });
    var btnRefreshAccReq = document.getElementById("btnRefreshAccReq");
    if (btnRefreshAccReq) btnRefreshAccReq.addEventListener("click", loadAccountRequests);

    document.getElementById("btnReviewClose").addEventListener("click", function() {
      document.getElementById("reviewOverlay").classList.remove("active");
      document.getElementById("rejectReasonWrap").style.display = "none";
      currentIssue = null;
    });
    document.getElementById("reviewOverlay").addEventListener("click", function(e) {
      if (e.target === this) {
        this.classList.remove("active");
        document.getElementById("rejectReasonWrap").style.display = "none";
        currentIssue = null;
      }
    });

    document.getElementById("btnReject").addEventListener("click", function() {
      var wrap = document.getElementById("rejectReasonWrap");
      if (wrap.style.display === "none") { wrap.style.display = "block"; return; }
      var reason = document.getElementById("rejectReason").value.trim();
      if (!reason) { _showToast("请填写不通过原因！"); return; }
      if (!currentIssue) return;
      _updateIssueStatus(currentIssue, "rejected", reason).then(function() {
        _showToast("已拒绝该凭证");
        document.getElementById("reviewOverlay").classList.remove("active");
        document.getElementById("rejectReasonWrap").style.display = "none";
        loadIssues(true);
      }).catch(function(e) { _showToast("操作失败: " + e.message); });
    });

    document.getElementById("btnApprove").addEventListener("click", function() {
      if (!currentIssue) return;
      var data = _parseIssueBody(currentIssue.body);
      var isElectric = !!(data.electric || data.voucherType === "电器凭证" || data.electricCategory || data.electricBrand);
      var rateVal = null, amtVal = null;
      if (isElectric) {
        var rateRaw = document.getElementById("inputSubsidyRate").value.trim();
        rateVal = parseFloat(rateRaw);
        if (!rateRaw || isNaN(rateVal) || rateVal <= 0 || rateVal > 100) {
          _showToast("请设置有效的补贴比例（0% ~ 100%）！", "error");
          document.getElementById("subsidyRateWrap").scrollIntoView({behavior:"smooth",block:"center"});
          return;
        }
        var applyN = parseFloat(data.electricApplyAmount || (data.amount || "").replace(/元|,/g, ""));
        if (isNaN(applyN)) applyN = 0;
        amtVal = applyN * rateVal / 100;
      }
      _updateIssueStatus(currentIssue, "approved", null, {
        isElectric: isElectric,
        subsidyRate: rateVal,
        subsidyAmount: amtVal
      }).then(function() {
        _showToast("已通过该凭证" + (isElectric ? ("，补贴 " + rateVal + "% ≈ ¥" + amtVal.toFixed(2)) : ""));
        // 审核通过后给该用户 +25 积分
        var uid = data.userId || data.title || (currentIssue.user && currentIssue.user.login);
        if (uid && typeof JITPoints !== "undefined" && JITPoints.doAction) {
          JITPoints.ensureLabel().catch(function() {});
          JITPoints.doAction("voucher_approved", uid).then(function() {
            _showToast("已发放审核通过奖励 +25 积分给 " + uid);
          }).catch(function(err) {
            console.warn("发放积分失败", err);
          });
        }
        document.getElementById("reviewOverlay").classList.remove("active");
        document.getElementById("rejectReasonWrap").style.display = "none";
        var subWrap = document.getElementById("subsidyRateWrap");
        if (subWrap) subWrap.style.display = "none";
        loadIssues(true);
      }).catch(function(e) { _showToast("操作失败: " + e.message); });
    });

    // ===== 补贴比例预设按钮 + 输入框实时换算 =====
    document.querySelectorAll(".subsidy-preset").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var r = this.getAttribute("data-rate");
        var input = document.getElementById("inputSubsidyRate");
        if (input) {
          input.value = r;
          input.dispatchEvent(new Event("input", {bubbles:true}));
        }
        document.querySelectorAll(".subsidy-preset").forEach(function(b){ b.classList.remove("active"); });
        this.classList.add("active");
      });
    });
    var subRateInput = document.getElementById("inputSubsidyRate");
    if (subRateInput) {
      subRateInput.addEventListener("input", function() {
        var data = currentIssue ? _parseIssueBody(currentIssue.body) : {};
        var applyN = parseFloat(data.electricApplyAmount || (data.amount || "").replace(/元|,/g, ""));
        if (isNaN(applyN)) applyN = 0;
        _updateSubsidyHint(applyN);
      });
    }

    document.getElementById("btnDelete").addEventListener("click", function() {
      if (!currentIssue) return;
      if (!confirm("确定要删除这个凭证吗？此操作不可撤销！")) return;
      _deleteIssue(currentIssue).then(function() {
        _showToast("凭证已删除");
        document.getElementById("reviewOverlay").classList.remove("active");
        document.getElementById("rejectReasonWrap").style.display = "none";
        loadIssues(true);
      }).catch(function(e) { _showToast("删除失败: " + e.message); });
    });

    // ===== 代用户添加凭证 =====
    document.getElementById("btnAdminAddVoucher").addEventListener("click", _openAdminAddVoucherModal);
    document.getElementById("btnAdminAddVoucherClose").addEventListener("click", function() {
      document.getElementById("adminAddVoucherOverlay").classList.remove("active");
    });
    document.getElementById("btnAdminAddVoucherCancel").addEventListener("click", function() {
      document.getElementById("adminAddVoucherOverlay").classList.remove("active");
    });
    document.getElementById("btnAdminAddVoucherConfirm").addEventListener("click", _submitAdminAddVoucher);
    document.getElementById("adminVoucherType").addEventListener("change", _toggleAdminVoucherFields);

    // 绑定添加凭证的上传区域（使用正确的存储对象）
    _bindUploadArea("adminUploadShopPhoto", "adminInputShopPhoto", "adminPreviewShopPhoto", _adminAddShopPhoto, false);
    _bindUploadArea("adminUploadOrderPhoto", "adminInputOrderPhoto", "adminPreviewOrderPhotos", _adminAddOrderPhotos, true);
    _bindUploadArea("adminUploadOnlineProduct", "adminInputOnlineProduct", "adminPreviewOnlineProduct", _adminAddOnlineProduct, false);
    _bindUploadArea("adminUploadOnlineShopping", "adminInputOnlineShopping", "adminPreviewOnlineShopping", _adminAddOnlineShopping, true);
    _bindUploadArea("adminUploadElectricProduct", "adminInputElectricProduct", "adminPreviewElectricProduct", _adminAddElectricProduct, false);
    _bindUploadArea("adminUploadElectricOrder", "adminInputElectricOrder", "adminPreviewElectricOrder", _adminAddElectricOrder, true);

    // ===== 编辑凭证 =====
    document.getElementById("btnEditVoucher").addEventListener("click", function() {
      document.getElementById("reviewOverlay").classList.remove("active");
      _openEditVoucherModal();
    });
    document.getElementById("btnAdminEditVoucherClose").addEventListener("click", function() {
      document.getElementById("adminEditVoucherOverlay").classList.remove("active");
    });
    document.getElementById("btnAdminEditVoucherCancel").addEventListener("click", function() {
      document.getElementById("adminEditVoucherOverlay").classList.remove("active");
    });
    document.getElementById("btnAdminEditVoucherConfirm").addEventListener("click", _submitEditVoucher);
    document.getElementById("editVoucherType").addEventListener("change", _toggleEditVoucherFields);

    // 绑定编辑凭证的上传区域（使用正确的存储对象）
    _bindUploadArea("editUploadShopPhoto", "editInputShopPhoto", "editPreviewShopPhoto", _editShopPhoto, false);
    _bindUploadArea("editUploadOrderPhoto", "editInputOrderPhoto", "editPreviewOrderPhotos", _editOrderPhotos, true);
    _bindUploadArea("editUploadOnlineProduct", "editInputOnlineProduct", "editPreviewOnlineProduct", _editOnlineProduct, false);
    _bindUploadArea("editUploadOnlineShopping", "editInputOnlineShopping", "editPreviewOnlineShopping", _editOnlineShopping, true);
    _bindUploadArea("editUploadElectricProduct", "editInputElectricProduct", "editPreviewElectricProduct", _editElectricProduct, false);
    _bindUploadArea("editUploadElectricOrder", "editInputElectricOrder", "editPreviewElectricOrder", _editElectricOrder, true);

    var btnComplete = document.getElementById("btnComplete");
    if (btnComplete) {
      btnComplete.addEventListener("click", function() {
        if (!currentIssue) return;
        if (!confirm("确认标记此凭证为「已完成交易」？\n（用户已付款给工会 / 工会已返款给用户）")) return;
        _updateIssueStatus(currentIssue, "completed").then(function() {
          _showToast("已标记为已完成交易");
          document.getElementById("reviewOverlay").classList.remove("active");
          loadIssues(true);
        }).catch(function(e) { _showToast("操作失败: " + e.message); });
      });
    }

    document.getElementById("btnAdminLogout").addEventListener("click", function() {
      _isLoggedIn = false;
      JITApi.logout({ kind: "admin" }).then(function() { location.reload(); });
    });

    // 社区监管：刷新 / 筛选 / 禁言弹窗
    var btnRefreshCommunity = document.getElementById("btnRefreshCommunity");
    if (btnRefreshCommunity) btnRefreshCommunity.addEventListener("click", function() { loadCommunityManage(); });
    var communityFilter = document.getElementById("communityFilter");
    if (communityFilter) communityFilter.addEventListener("change", _renderCommunityStatuses);
    // 安全日志
    var btnRefreshAudit = document.getElementById("btnRefreshAudit");
    if (btnRefreshAudit) btnRefreshAudit.addEventListener("click", function() { loadAuditLogs(); });
    var auditActionFilter = document.getElementById("auditActionFilter");
    if (auditActionFilter) auditActionFilter.addEventListener("change", _renderAuditLogs);
    var auditStatusFilter = document.getElementById("auditStatusFilter");
    if (auditStatusFilter) auditStatusFilter.addEventListener("change", _renderAuditLogs);
    var auditSearchInput = document.getElementById("auditSearchInput");
    if (auditSearchInput) auditSearchInput.addEventListener("input", _renderAuditLogs);
    var btnBanClose = document.getElementById("btnBanClose");
    if (btnBanClose) btnBanClose.addEventListener("click", function() {
      document.getElementById("communityBanOverlay").style.display = "none";
    });
    // 顶部「新增禁言」：不依赖动态列表，可直接输入用户名禁言
    var btnBanAdd = document.getElementById("btnBanAdd");
    if (btnBanAdd) btnBanAdd.addEventListener("click", function() { openBanModal(""); });
    // 选「自定义天数」时显示天数输入框
    var banDurationSel = document.getElementById("inputBanDuration");
    if (banDurationSel) banDurationSel.addEventListener("change", function() {
      var custom = document.getElementById("inputBanDurationCustom");
      if (custom) {
        custom.style.display = (this.value === "custom") ? "block" : "none";
        if (this.value !== "custom") custom.value = "";
      }
    });
    var btnBanConfirm = document.getElementById("btnBanConfirm");
    if (btnBanConfirm) btnBanConfirm.addEventListener("click", _confirmBan);
    var banOverlay = document.getElementById("communityBanOverlay");
    if (banOverlay) {
      banOverlay.addEventListener("click", function(e) {
        if (e.target === banOverlay) banOverlay.style.display = "none";
      });
    }

    var navItems = document.querySelectorAll(".admin-nav-item");
    navItems.forEach(function(item) {
      item.addEventListener("click", function() {
        var tab = this.getAttribute("data-tab");
        navItems.forEach(function(n) { n.classList.remove("active"); });
        this.classList.add("active");
        document.querySelectorAll(".admin-tab").forEach(function(t) { t.classList.remove("active"); });
        document.getElementById("tab" + tab.charAt(0).toUpperCase() + tab.slice(1)).classList.add("active");
        _loadTab(tab);  // 懒加载：只加载当前点击的页面
      });
    });

    document.getElementById("btnChatSend").addEventListener("click", sendChatMessage);
    document.getElementById("chatInput").addEventListener("keydown", function(e) {
      if (e.key === "Enter") sendChatMessage();
    });
    // 手动刷新聊天（已取消自动轮询）
    var btnChatRefresh = document.getElementById("btnChatRefresh");
    if (btnChatRefresh) btnChatRefresh.addEventListener("click", function() {
      loadChatUsers();
      if (currentChatUser) loadChatMessages();
      else _showToast("请先选择客户");
    });
    var chatImgInput = document.getElementById("chatImageInput");
    if (chatImgInput) {
      chatImgInput.addEventListener("change", function() {
        var file = this.files[0];
        if (!file || !currentChatUser) return;
        this.value = "";
        _showToast("上传图片中...");
        JITApi.uploadChatImage(file, "admin").then(function(url) {
          if (!url) { _showToast("图片上传失败"); return; }
          return JITApi.sendChatMessage(currentChatUser.userId, "admin", "[IMG]" + url, url).then(function() {
            loadChatMessages();
          });
        }).catch(function(e) {
          _showToast("发送图片失败: " + e.message);
        });
      });
    }

    document.getElementById("btnSaveLotteryConfig").addEventListener("click", saveLotteryConfig);
    document.getElementById("btnAddUser").addEventListener("click", function() {
      document.getElementById("addUserOverlay").classList.add("active");
      document.getElementById("newUsername").value = "";
      document.getElementById("newPassword").value = "";
    });
    document.getElementById("btnAddUserClose").addEventListener("click", function() {
      document.getElementById("addUserOverlay").classList.remove("active");
    });
    document.getElementById("addUserOverlay").addEventListener("click", function(e) {
      if (e.target === this) this.classList.remove("active");
    });
    document.getElementById("btnConfirmAddUser").addEventListener("click", addUser);

    // 积分管理事件
    var btnRefreshPoints = document.getElementById("btnRefreshPoints");
    if (btnRefreshPoints) btnRefreshPoints.addEventListener("click", loadPointsList);
    var btnPointsOpClose = document.getElementById("btnPointsOpClose");
    if (btnPointsOpClose) btnPointsOpClose.addEventListener("click", _closePointsOp);
    var btnPointsOpConfirm = document.getElementById("btnPointsOpConfirm");
    if (btnPointsOpConfirm) btnPointsOpConfirm.addEventListener("click", _confirmPointsOp);
    var pointsOpOverlay = document.getElementById("pointsOpOverlay");
    if (pointsOpOverlay) {
      pointsOpOverlay.addEventListener("click", function(e) {
        if (e.target === this) _closePointsOp();
      });
    }

    // 玉币钱包事件
    var btnRefreshWallet = document.getElementById("btnRefreshWallet");
    if (btnRefreshWallet) btnRefreshWallet.addEventListener("click", function() { loadWalletList(); loadWalletDocs(); });

    var btnRefreshRecharges = document.getElementById("btnRefreshRecharges");
    if (btnRefreshRecharges) btnRefreshRecharges.addEventListener("click", loadRechargeRequests);
    var btnWalletDocSave = document.getElementById("btnWalletDocSave");
    if (btnWalletDocSave) btnWalletDocSave.addEventListener("click", _saveWalletDoc);
    var btnWalletAdjustClose = document.getElementById("btnWalletAdjustClose");
    if (btnWalletAdjustClose) btnWalletAdjustClose.addEventListener("click", _closeWalletAdjust);
    var btnWalletAdjustConfirm = document.getElementById("btnWalletAdjustConfirm");
    if (btnWalletAdjustConfirm) btnWalletAdjustConfirm.addEventListener("click", _confirmWalletAdjust);
    var walletAdjustOverlay = document.getElementById("walletAdjustOverlay");
    if (walletAdjustOverlay) {
      walletAdjustOverlay.addEventListener("click", function(e) {
        if (e.target === this) _closeWalletAdjust();
      });
    }

    document.getElementById("btnSaveSettings").addEventListener("click", saveSettings);
    document.getElementById("btnClearCache").addEventListener("click", clearCache);
    document.getElementById("btnExportData").addEventListener("click", exportData);

    // 黑名单事件绑定
    var btnBlacklistAdd = document.getElementById("btnBlacklistAdd");
    if (btnBlacklistAdd) {
      btnBlacklistAdd.addEventListener("click", function() {
        var userInput = document.getElementById("blacklistNewUser");
        var reasonInput = document.getElementById("blacklistNewReason");
        var daysInput = document.getElementById("blacklistNewDays");
        var username = userInput ? userInput.value.trim() : "";
        var reason = reasonInput ? reasonInput.value.trim() : "";
        var days = daysInput ? parseInt(daysInput.value || "0", 10) : 0;
        if (!username) { _showToast("请输入用户名"); return; }
        if (username === "admin") { _showToast("不能封禁admin用户"); return; }
        if (JITConfig.isBlacklisted(username)) { _showToast("该用户已在黑名单中"); return; }
        // 计算封禁期限：天数>0 → 到期时间；否则永久
        var until = "";
        if (days > 0) {
          var exp = new Date(Date.now() + days * 24 * 3600 * 1000);
          until = exp.toISOString();
        }
        JITConfig.addToBlacklist(username, reason, until);
        JITApi.addToBlacklistTurso(username, reason, "dynamic", until).catch(function(){});
        if (userInput) userInput.value = "";
        if (reasonInput) reasonInput.value = "";
        if (daysInput) daysInput.value = "";
        _showToast("已将 " + username + " 加入黑名单" + (until ? "（" + days + " 天）" : "（永久）"));
        loadBlacklist();
      });
    }

    // ===== 通知管理事件 =====
    var btnNewNotif = document.getElementById("btnNewNotification");
    if (btnNewNotif) btnNewNotif.addEventListener("click", function() {
      document.getElementById("inputNotifTitle").value = "";
      document.getElementById("inputNotifContent").value = "";
      document.getElementById("inputNotifTarget").value = "all";
      document.getElementById("notifCustomUsersWrap").style.display = "none";
      document.getElementById("notifSendOverlay").style.display = "flex";
    });
    var btnNotifSendClose = document.getElementById("btnNotifSendClose");
    if (btnNotifSendClose) btnNotifSendClose.addEventListener("click", function() {
      document.getElementById("notifSendOverlay").style.display = "none";
    });
    var notifTargetSel = document.getElementById("inputNotifTarget");
    if (notifTargetSel) notifTargetSel.addEventListener("change", function() {
      document.getElementById("notifCustomUsersWrap").style.display = (this.value === "custom") ? "block" : "none";
    });
    var btnNotifSendConfirm = document.getElementById("btnNotifSendConfirm");
    if (btnNotifSendConfirm) btnNotifSendConfirm.addEventListener("click", _confirmSendNotification);
    var btnNotifDetailClose = document.getElementById("btnNotifDetailClose");
    if (btnNotifDetailClose) btnNotifDetailClose.addEventListener("click", function() {
      document.getElementById("notifDetailOverlay").style.display = "none";
    });

    // ===== 加急黑名单管理事件 =====
    var btnUrgentBlAdd = document.getElementById("btnUrgentBlAdd");
    if (btnUrgentBlAdd) btnUrgentBlAdd.addEventListener("click", _addUrgentBlFromTab);
    var btnRefreshUrgentBl = document.getElementById("btnRefreshUrgentBl");
    if (btnRefreshUrgentBl) btnRefreshUrgentBl.addEventListener("click", loadUrgentBlacklist);

    // 审核弹窗：加入加急黑名单
    var btnUrgentBlackBan = document.getElementById("btnUrgentBlackBan");
    if (btnUrgentBlackBan) btnUrgentBlackBan.addEventListener("click", _openUrgentBlacklistModal);
    var btnUBClose = document.getElementById("btnUrgentBlacklistClose");
    if (btnUBClose) btnUBClose.addEventListener("click", _closeUrgentBlacklistModal);
    var btnUBCancel = document.getElementById("btnUrgentBlacklistCancel");
    if (btnUBCancel) btnUBCancel.addEventListener("click", _closeUrgentBlacklistModal);
    var btnUBConfirm = document.getElementById("btnUrgentBlacklistConfirm");
    if (btnUBConfirm) btnUBConfirm.addEventListener("click", _confirmUrgentBlacklist);
    var ubOverlay = document.getElementById("urgentBlacklistOverlay");
    if (ubOverlay) ubOverlay.addEventListener("click", function(e) {
      if (e.target === ubOverlay) _closeUrgentBlacklistModal();
    });
  };

  init();

  // 登录态由后端 HttpOnly Cookie 会话裁决；前端只根据结果切换 UI
  JITApi.sessionInfo("admin").then(function(info) {
    if (!info || info.role !== "admin") return;
    _isLoggedIn = true;
    document.getElementById("loginOverlay").style.display = "none";
    document.getElementById("adminLayout").style.display = "flex";
    document.getElementById("adminUser").textContent = "管理员";
    loadIssues();
  }).catch(function() {});

  // ===== 超级管理（代码级权限） =====
  var _saCurrentTable = null;

  var initSuperAdmin = function() {
    _bindSaButtons();
  };

  var _bindSaButtons = function() {
    var btnSearch = document.getElementById("btnSaUserSearch");
    var btnSave = document.getElementById("btnSaUserSave");
    var btnDelete = document.getElementById("btnSaUserDelete");
    var btnResetPwd = document.getElementById("btnSaUserResetPwd");
    var btnLoadTables = document.getElementById("btnSaLoadTables");
    var userSearch = document.getElementById("saUserSearch");

    if (btnSearch) {
      btnSearch.replaceWith(btnSearch.cloneNode(true));
      document.getElementById("btnSaUserSearch").addEventListener("click", _saSearchUser);
    }
    if (btnSave) {
      btnSave.replaceWith(btnSave.cloneNode(true));
      document.getElementById("btnSaUserSave").addEventListener("click", _saSaveUser);
    }
    if (btnDelete) {
      btnDelete.replaceWith(btnDelete.cloneNode(true));
      document.getElementById("btnSaUserDelete").addEventListener("click", _saDeleteUser);
    }
    if (btnResetPwd) {
      btnResetPwd.replaceWith(btnResetPwd.cloneNode(true));
      document.getElementById("btnSaUserResetPwd").addEventListener("click", _saResetPassword);
    }
    if (btnLoadTables) {
      btnLoadTables.replaceWith(btnLoadTables.cloneNode(true));
      document.getElementById("btnSaLoadTables").addEventListener("click", _saLoadTableList);
    }
    if (userSearch) {
      userSearch.addEventListener("keydown", function(e) {
        if (e.key === "Enter") { _saSearchUser(); }
      });
    }
  };

  var _saCurrentUserData = null;
  var _saSearchUser = function() {
    var username = (document.getElementById("saUserSearch") || {}).value || "";
    if (!username.trim()) { _showToast("请输入用户名"); return; }
    username = username.trim();
    JITApi.getTursoHelpers()("SELECT * FROM users WHERE id=? LIMIT 1", [username]).then(function(result) {
      var objs = (result.rows || []).map(function(row) {
        var o = {};
        (result.columns || []).forEach(function(c, i) { o[c] = row[i]; });
        return o;
      });
      if (objs.length === 0) {
        _showToast("未找到用户: " + username);
        document.getElementById("saUserEditor").style.display = "none";
        return;
      }
      _saCurrentUserData = objs[0];
      document.getElementById("saUserEditor").style.display = "block";
      document.getElementById("saUserTitle").textContent = "用户详情: " + username;
      _renderUserFields(objs[0]);
    }).catch(function(e) {
      _showToast("查询失败: " + e.message);
    });
  };

  var _renderUserFields = function(data) {
    var container = document.getElementById("saUserFields");
    if (!container) return;
    var keys = Object.keys(data).sort();
    var html = "";
    keys.forEach(function(key) {
      var val = data[key];
      var displayVal = val === null || val === undefined ? "" : String(val);
      var isReadonly = (key === "id" || key === "password_hash" || key === "created_at");
      var label = key.replace(/_/g, " ").replace(/\b\w/g, function(c) { return c.toUpperCase(); });
      var inputType = (key === "password_hash" || displayVal.length > 200) ? "password" : "text";
      if (isReadonly) {
        html += '<div class="form-group"><label class="form-label" style="font-size:11px;color:#999;">' + _escapeHtml(label) + ' (只读)</label><input class="form-input" value="' + _escapeHtml(displayVal.length > 200 ? displayVal.substring(0, 200) + "..." : displayVal) + '" readonly style="background:rgba(255,255,255,0.03);"></div>';
      } else {
        html += '<div class="form-group"><label class="form-label" style="font-size:11px;">' + _escapeHtml(label) + '</label><input type="' + inputType + '" class="form-input sa-user-field" data-key="' + _escapeHtml(key) + '" value="' + _escapeHtml(displayVal) + '"></div>';
      }
    });
    container.innerHTML = html;
  };

  var _saSaveUser = function() {
    if (!_saCurrentUserData) { _showToast("请先搜索用户"); return; }
    var username = _saCurrentUserData.id;
    var fields = document.querySelectorAll(".sa-user-field");
    var updates = [];
    fields.forEach(function(field) {
      var key = field.getAttribute("data-key");
      var val = field.value;
      if (val !== String(_saCurrentUserData[key] || "")) {
        updates.push({ key: key, val: val });
      }
    });
    if (updates.length === 0) { _showToast("没有修改"); return; }
    if (!confirm("确认保存对用户 [" + username + "] 的 " + updates.length + " 项修改？")) return;

    var setClauses = updates.map(function(u) { return u.key + "=?"; });
    var params = updates.map(function(u) { return u.val; });
    params.push(username);
    var sql = "UPDATE users SET " + setClauses.join(",") + " WHERE id=?";
    JITApi.getTursoHelpers()(sql, params).then(function() {
      _showToast("用户 [" + username + "] 数据已更新");
      _saSearchUser(); // Refresh
    }).catch(function(e) {
      _showToast("保存失败: " + e.message);
    });
  };

  var _saDeleteUser = function() {
    if (!_saCurrentUserData) { _showToast("请先搜索用户"); return; }
    var username = _saCurrentUserData.id;
    if (!confirm("⚠️ 确认删除用户 [" + username + "]？\n此操作不可恢复！\n将同时删除该用户的所有关联数据（凭证、积分、聊天记录等）。")) return;
    if (!confirm("请再次确认删除用户 [" + username + "]？")) return;

    var tables = ["users", "vouchers", "registrations", "chat_messages", "community_statuses", "community_bans", "user_levels"];
    var deletes = tables.map(function(t) {
      return JITApi.getTursoHelpers()("DELETE FROM " + t + " WHERE user_id=? OR id=?", [username, username]).catch(function() {});
    });
    Promise.all(deletes).then(function() {
      _showToast("用户 [" + username + "] 及其关联数据已全部删除");
      document.getElementById("saUserEditor").style.display = "none";
      _saCurrentUserData = null;
    }).catch(function(e) {
      _showToast("删除失败: " + e.message);
    });
  };

  var _saResetPassword = function() {
    if (!_saCurrentUserData) { _showToast("请先搜索用户"); return; }
    var username = _saCurrentUserData.id;
    var newPwd = prompt("请输入用户 [" + username + "] 的新密码（至少8位，含字母和数字）:");
    if (!newPwd || !/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(newPwd)) { _showToast("密码至少8位，且需包含字母和数字"); return; }
    // 统一走 API：按登录校验使用的盐重新哈希，并写入 registrations（登录读取的就是这张表）
    JITApi.updateUserPassword(username, newPwd).then(function() {
      _showToast("用户 [" + username + "] 密码已重置为: " + newPwd);
    }).catch(function(e) {
      _showToast("重置失败: " + e.message);
    });
  };

  var _saLoadTableList = function() {
    var container = document.getElementById("saTablesList");
    if (!container) return;
    container.innerHTML = window._JIT_LOADING_HTML;
    JITApi.getTursoHelpers()("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_litestream%' ORDER BY name", []).then(function(result) {
      var tables = (result.rows || []).map(function(r) { return r[0]; });
      if (tables.length === 0) {
        container.innerHTML = '<span style="color:#999;">未找到任何表</span>';
        return;
      }
      var html = "";
      tables.forEach(function(t) {
        html += '<button class="action-btn sa-table-btn" data-table="' + _escapeHtml(t) + '" style="padding:6px 14px;">' + _escapeHtml(t) + '</button>';
      });
      container.innerHTML = html;

      // Load row counts
      tables.forEach(function(t) {
        JITApi.getTursoHelpers()("SELECT COUNT(*) FROM [" + t + "]", []).then(function(r) {
          var cnt = r.rows && r.rows[0] ? r.rows[0][0] : "?";
          var btn = container.querySelector('.sa-table-btn[data-table="' + t.replace(/"/g, '\\"') + '"]');
          if (btn) btn.textContent = t + " (" + cnt + "行)";
        }).catch(function() {});
      });

      container.querySelectorAll(".sa-table-btn").forEach(function(btn) {
        btn.addEventListener("click", function() {
          document.getElementById("saTableDataWrap").style.display = "block";
          _saBrowseTable(this.getAttribute("data-table"));
          container.querySelectorAll(".sa-table-btn").forEach(function(b) { b.style.borderColor = ""; });
          this.style.borderColor = "#4caf50";
        });
      });
    }).catch(function(e) {
      container.innerHTML = '<span style="color:#f44336;">加载失败: ' + _escapeHtml(e.message) + '</span>';
    });
  };

  var _saBrowseTable = function(tableName) {
    _saCurrentTable = tableName;
    var head = document.getElementById("saTableDataHead");
    var body = document.getElementById("saTableDataBody");
    if (head) head.innerHTML = '<tr><th colspan="10">' + window._JIT_LOADING_HTML + '</th></tr>';
    if (body) body.innerHTML = "";
    JITApi.getTursoHelpers()("SELECT * FROM [" + tableName + "] LIMIT 100", []).then(function(result) {
      var cols = result.columns || [];
      var rows = result.rows || [];
      if (head) head.innerHTML = '<tr>' + cols.map(function(c) { return '<th>' + _escapeHtml(c) + '</th>'; }).join("") + '</tr>';
      if (body) {
        body.innerHTML = rows.map(function(row) {
          return '<tr>' + row.map(function(cell) {
            var val = cell !== null && cell !== undefined ? String(cell) : "NULL";
            return '<td style="max-width:250px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;" title="' + _escapeHtml(val) + '">' + _escapeHtml(val.length > 80 ? val.substring(0, 80) + "..." : val) + '</td>';
          }).join("") + '</tr>';
        }).join("");
        if (rows.length === 0) {
          if (body) body.innerHTML = '<tr><td colspan="' + Math.max(cols.length, 1) + '" style="text-align:center;color:#999;padding:20px;">表 [' + _escapeHtml(tableName) + '] 为空</td></tr>';
        }
      }
    }).catch(function(e) {
      if (body) body.innerHTML = '<tr><td colspan="10" style="text-align:center;color:#f44336;padding:20px;">查询失败: ' + _escapeHtml(e.message) + '</td></tr>';
    });
  };

  // ======= 通知管理 =======
  var loadNotifications = function() {
    var tbody = document.getElementById("notificationsTable");
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">' + window._JIT_LOADING_HTML + '</td></tr>';
    JITApi.getAllNotifications().then(function(list) {
      if (!list || list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">暂无通知</td></tr>';
        return;
      }
      var html = "";
      list.forEach(function(n) {
        var targetText = n.targetUsers === "all" ? "全部用户" : n.targetUsers;
        html += '<tr>';
        html += '<td style="font-weight:600;">' + _escapeHtml(n.title) + '</td>';
        html += '<td>' + _escapeHtml(targetText) + '</td>';
        html += '<td style="font-size:12px;">' + _escapeHtml(n.sendTime) + '</td>';
        html += '<td><span class="status-badge pending">' + n.comments + '</span></td>';
        html += '<td><button class="action-btn" data-notif="' + n.issueNumber + '">查看</button></td>';
        html += '</tr>';
      });
      tbody.innerHTML = html;
      tbody.querySelectorAll(".action-btn").forEach(function(btn) {
        btn.addEventListener("click", function() {
          _viewNotificationDetail(parseInt(this.getAttribute("data-notif")));
        });
      });
    }).catch(function(e) {
      tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">加载失败: ' + _escapeHtml(e.message) + '</td></tr>';
    });
  };

  var _confirmSendNotification = function() {
    var title = document.getElementById("inputNotifTitle").value.trim();
    var content = document.getElementById("inputNotifContent").value.trim();
    var target = document.getElementById("inputNotifTarget").value;
    var targetUsers = "all";
    if (target === "custom") {
      var users = document.getElementById("inputNotifUsers").value.trim();
      if (!users) { _showToast("请填写指定用户名"); return; }
      targetUsers = users;
    }
    if (!title) { _showToast("请输入通知标题"); return; }
    if (!content) { _showToast("请输入通知内容"); return; }
    var btn = document.getElementById("btnNotifSendConfirm");
    btn.disabled = true; btn.textContent = "发送中...";
    JITApi.sendNotification(title, content, targetUsers).then(function() {
      _showToast("通知发送成功！");
      document.getElementById("notifSendOverlay").style.display = "none";
      loadNotifications();
    }).catch(function(e) {
      _showToast("发送失败: " + e.message);
    }).finally(function() {
      btn.disabled = false; btn.textContent = "发送通知";
    });
  };

  var _viewNotificationDetail = function(issueNumber) {
    JITApi.getAllNotifications().then(function(list) {
      var n = list.find(function(x) { return x.issueNumber === issueNumber; });
      if (!n) { _showToast("通知不存在"); return; }
      document.getElementById("notifDetailTitle").textContent = "🔔 " + n.title;
      var bodyHtml = '<div style="padding:12px;border-radius:8px;background:rgba(255,255,255,0.05);margin-bottom:12px;">';
      bodyHtml += '<div style="font-size:12px;color:var(--text-secondary);margin-bottom:6px;">发送时间：' + _escapeHtml(n.sendTime) + ' ｜ 目标：' + _escapeHtml(n.targetUsers === "all" ? "全部用户" : n.targetUsers) + '</div>';
      bodyHtml += '<div style="white-space:pre-wrap;line-height:1.7;">' + _escapeHtml(n.content) + '</div>';
      bodyHtml += '</div>';
      document.getElementById("notifDetailBody").innerHTML = bodyHtml;
      document.getElementById("notifRepliesList").innerHTML = '<div style="text-align:center;color:#999;padding:20px;">加载回复中...</div>';
      document.getElementById("notifDetailOverlay").style.display = "flex";
      // 加载回复
      JITApi.getNotificationReplies(issueNumber).then(function(replies) {
        var listEl = document.getElementById("notifRepliesList");
        if (replies.length === 0) {
          listEl.innerHTML = '<div style="text-align:center;color:#999;padding:20px;">暂无回复</div>';
          return;
        }
        var html = "";
        replies.forEach(function(r) {
          html += '<div style="padding:10px 12px;margin-bottom:8px;border-radius:8px;background:rgba(255,255,255,0.05);">';
          html += '<div style="display:flex;justify-content:space-between;margin-bottom:4px;">';
          html += '<span style="font-weight:600;color:var(--accent);">' + _escapeHtml(r.username) + '</span>';
          html += '<span style="font-size:11px;color:#999;">' + new Date(r.time).toLocaleString("zh-CN") + '</span>';
          html += '</div>';
          html += '<div style="white-space:pre-wrap;">' + _escapeHtml(r.message) + '</div>';
          html += '</div>';
        });
        listEl.innerHTML = html;
      }).catch(function() {
        document.getElementById("notifRepliesList").innerHTML = '<div style="text-align:center;color:#f44336;padding:20px;">加载失败</div>';
      });
    }).catch(function(e) {
      _showToast("加载失败: " + e.message);
    });
  };

  // ========= 加急黑名单管理（Turso 后端存储） =========
  function _fmtIsoShort(iso) {
    if (!iso) return "—";
    if (iso === "permanent") return "永久";
    try { return iso.replace("T", " ").substring(0, 16); } catch(e) { return iso; }
  }

  // ===== 社区监管：动态检查 / 删除 / 禁言 =====
  var _communityStatuses = [];
  var _communityBans = {}; // user_id -> ban

  var _isBanActiveNow = function(until) {
    if (!until) return false;
    if (String(until).indexOf("9999") === 0) return true;
    try { return new Date(until).getTime() > Date.now(); } catch (e) { return false; }
  };

  var loadCommunityManage = function() {
    JITApi.getCommunityStatuses().then(function(statuses) {
      _communityStatuses = statuses || [];
      _renderCommunityStatuses();
    }).catch(function(e) {
      var tbody = document.getElementById("communityStatusesTable");
      if (tbody) tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">加载失败: ' + _escapeHtml(e.message || "") + '</td></tr>';
    });
    JITApi.getCommunityBans().then(function(bans) {
      _communityBans = {};
      (bans || []).forEach(function(b) { _communityBans[b.user_id] = b; });
      _renderCommunityBans();
    }).catch(function(e) {
      var tbody = document.getElementById("communityBansTable");
      if (tbody) tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">加载失败: ' + _escapeHtml(e.message || "") + '</td></tr>';
    });
  };

  // ===== 安全日志 =====
  var _auditAll = [];
  var loadAuditLogs = function() {
    JITApi.getTursoHelpers()("SELECT id, action, operator, target_type, target_id, detail, endpoint, ip, ua, biz_no, status, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 500", [])
      .then(function(res) {
        var objs = (res.rows || []).map(function(row, i) {
          var o = {};
          (res.columns || []).forEach(function(c, j) { o[c] = row[j] !== undefined ? row[j] : ""; });
          return o;
        });
        _auditAll = objs;
        _renderAuditLogs();
      }).catch(function(e) {
        var tbody = document.getElementById("auditLogsTable");
        if (tbody) tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">加载失败: ' + _escapeHtml(e.message || "") + '</td></tr>';
      });
  };

  var _auditActionLabel = function(a) {
    return {
      "SQL_EXEC": "SQL 执行",
      "SQL_BLOCKED": "危险语句拦截",
      "SQL_ERROR": "SQL 错误",
      "POINTS_CHANGE": "积分变动",
      "BALANCE_QUERY": "余额查询",
      "BALANCE_QUERY_BLOCKED": "越权查询拦截"
    }[a] || a;
  };

  var _renderAuditLogs = function() {
    var tbody = document.getElementById("auditLogsTable");
    if (!tbody) return;
    var actionF = document.getElementById("auditActionFilter") ? document.getElementById("auditActionFilter").value : "";
    var statusF = document.getElementById("auditStatusFilter") ? document.getElementById("auditStatusFilter").value : "";
    var kw = document.getElementById("auditSearchInput") ? document.getElementById("auditSearchInput").value.trim().toLowerCase() : "";
    var list = _auditAll.filter(function(l) {
      if (actionF && l.action !== actionF) return false;
      if (statusF && l.status !== statusF) return false;
      if (kw) {
        var hay = ((l.operator || "") + " " + (l.target_id || "") + " " + (l.detail || "")).toLowerCase();
        if (hay.indexOf(kw) === -1) return false;
      }
      return true;
    });
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="loading-cell">暂无日志</td></tr>';
      return;
    }
    var html = list.map(function(l) {
      var t = (l.created_at || "").replace("T", " ").slice(0, 19);
      var stColor = l.status === "blocked" ? "#f44336" : (l.status === "fail" ? "#ff9800" : (l.status === "dup" ? "#9e9e9e" : "#4caf50"));
      var opTxt = l.operator === "anonymous" ? "<span style='color:#9e9e9e;'>anonymous</span>" : _escapeHtml(l.operator || "");
      return '<tr>' +
        '<td style="white-space:nowrap;font-size:12px;">' + _escapeHtml(t) + '</td>' +
        '<td><span style="font-weight:600;">' + _escapeHtml(_auditActionLabel(l.action)) + '</span></td>' +
        '<td>' + opTxt + '</td>' +
        '<td>' + _escapeHtml(l.target_id || "") + '</td>' +
        '<td style="max-width:320px;word-break:break-all;font-size:12px;color:#555;">' + _escapeHtml(l.detail || "") + '</td>' +
        '<td style="font-size:12px;">' + _escapeHtml(l.ip || "") + '</td>' +
        '<td><span style="color:' + stColor + ';font-weight:600;">' + _escapeHtml(l.status || "") + '</span></td>' +
        '</tr>';
    }).join("");
    tbody.innerHTML = html;
  };

  var _parseStatusText = function(content) {
    try {
      var o = JSON.parse(content);
      if (o && typeof o === "object") return o.text || "";
    } catch (e) {}
    return content || "";
  };

  var _renderCommunityStatuses = function() {
    var tbody = document.getElementById("communityStatusesTable");
    if (!tbody) return;
    var filterEl = document.getElementById("communityFilter");
    var filter = filterEl ? filterEl.value : "all";
    var list = _communityStatuses.filter(function(s) {
      if (filter === "banned") {
        var b = _communityBans[s.username];
        return b && _isBanActiveNow(b.banned_until);
      }
      return true;
    });
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">暂无动态</td></tr>';
      return;
    }
    var html = "";
    list.forEach(function(s) {
      var obj = null;
      try { obj = JSON.parse(s.content || ""); } catch (e) {}
      var typeTxt = "💬 聊天";
      if (obj && obj.t === "voucher") typeTxt = "🧾 凭证";
      else if (obj && obj.images && obj.images.length) typeTxt = "📷 图片";
      var txt = _parseStatusText(s.content);
      var b = _communityBans[s.username];
      var banBadge = (b && _isBanActiveNow(b.banned_until)) ? '<span style="color:#f44336;font-size:11px;margin-left:4px;">🚫已禁言</span>' : "";
      html += '<tr>';
      html += '<td>' + _escapeHtml(s.username) + banBadge + '</td>';
      html += '<td style="max-width:320px;word-break:break-all;">' + _escapeHtml(txt.substring(0, 60)) + (txt.length > 60 ? "..." : "") + '</td>';
      html += '<td>' + typeTxt + '</td>';
      html += '<td>' + _fmtIsoShort(s.created_at) + '</td>';
      html += '<td style="white-space:nowrap;">'
        + '<button class="action-btn community-ban" data-user="' + _escapeHtml(s.username) + '" style="margin-right:4px;border-color:#f44336;color:#f44336;background:rgba(244,67,54,0.12);">禁言</button>'
        + '<button class="action-btn community-del" data-id="' + _escapeHtml(String(s.id)) + '" data-user="' + _escapeHtml(s.username) + '">删除</button>'
        + '</td>';
      html += '</tr>';
    });
    tbody.innerHTML = html;
    tbody.querySelectorAll(".community-ban").forEach(function(btn) {
      btn.addEventListener("click", function() { openBanModal(this.getAttribute("data-user")); });
    });
    tbody.querySelectorAll(".community-del").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var id = this.getAttribute("data-id");
        var user = this.getAttribute("data-user");
        if (!id) return;
        if (!confirm("确认删除用户 [" + user + "] 的这条动态吗？删除后不可恢复。")) return;
        JITApi.deleteCommunityStatus(id).then(function() {
          _showToast("动态已删除");
          loadCommunityManage();
        }).catch(function(e) { _showToast("删除失败: " + e.message); });
      });
    });
  };

  var _renderCommunityBans = function() {
    var tbody = document.getElementById("communityBansTable");
    if (!tbody) return;
    var list = Object.keys(_communityBans).map(function(u) { return _communityBans[u]; })
      .filter(function(b) { return _isBanActiveNow(b.banned_until); })
      .sort(function(a, b) { return String(a.created_at) < String(b.created_at) ? 1 : -1; });
    if (list.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="loading-cell">暂无被禁言用户</td></tr>';
      return;
    }
    var html = "";
    list.forEach(function(b) {
      var isPerm = String(b.banned_until || "").indexOf("9999") === 0;
      html += '<tr>';
      html += '<td>' + _escapeHtml(b.user_id) + '</td>';
      html += '<td>' + (isPerm ? '<span style="color:#f44336;font-weight:600;">永久</span>' : _fmtIsoShort(b.banned_until)) + '</td>';
      html += '<td>' + _escapeHtml(b.reason || "—") + '</td>';
      html += '<td>' + _escapeHtml(b.created_by || "admin") + '</td>';
      html += '<td>' +
        '<button class="action-btn community-unban" data-user="' + _escapeHtml(b.user_id) + '">解除</button> ' +
        '<button class="action-btn community-reban" data-user="' + _escapeHtml(b.user_id) + '">改禁</button>' +
      '</td>';
      html += '</tr>';
    });
    tbody.innerHTML = html;
    tbody.querySelectorAll(".community-unban").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var u = this.getAttribute("data-user");
        if (!u) return;
        if (!confirm("确认解除用户 [" + u + "] 的禁言吗？")) return;
        JITApi.removeCommunityBan(u).then(function() {
          _showToast("已解除 " + u + " 的禁言");
          loadCommunityManage();
        }).catch(function(e) { _showToast("操作失败: " + e.message); });
      });
    });
    tbody.querySelectorAll(".community-reban").forEach(function(btn) {
      btn.addEventListener("click", function() { openBanModal(this.getAttribute("data-user")); });
    });
  };

  var openBanModal = function(username) {
    var overlay = document.getElementById("communityBanOverlay");
    if (!overlay) return;
    document.getElementById("inputBanUser").value = username || "";
    document.getElementById("inputBanReason").value = "";
    var durSel = document.getElementById("inputBanDuration");
    durSel.value = "1";
    var durCustom = document.getElementById("inputBanDurationCustom");
    if (durCustom) { durCustom.value = ""; durCustom.style.display = "none"; }
    overlay.style.display = "flex";
  };

  var _confirmBan = function() {
    var user = document.getElementById("inputBanUser").value.trim();
    if (!user) { _showToast("请填写要禁言的用户名"); return; }
    var dur = document.getElementById("inputBanDuration").value;
    var reason = document.getElementById("inputBanReason").value.trim();
    var days = 0;
    var until;
    if (dur === "forever") {
      until = "9999-12-31T23:59:59.999Z";
    } else if (dur === "custom") {
      days = parseInt((document.getElementById("inputBanDurationCustom") || {}).value, 10);
      if (!days || days < 1) { _showToast("请输入自定义天数（至少 1 天）"); return; }
      until = new Date(Date.now() + days * 86400000).toISOString();
    } else {
      days = parseInt(dur, 10) || 1;
      until = new Date(Date.now() + days * 86400000).toISOString();
    }
    JITApi.upsertCommunityBan(user, until, reason, "admin").then(function() {
      _showToast("已禁言 " + user + (dur === "forever" ? "（永久）" : ("（" + days + " 天）")));
      document.getElementById("communityBanOverlay").style.display = "none";
      loadCommunityManage();
    }).catch(function(e) { _showToast("操作失败: " + e.message); });
  };

  var loadUrgentBlacklist = function() {
    var tbody = document.getElementById("urgentBlTable");
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="6" class="loading-cell">' + window._JIT_LOADING_HTML + '</td></tr>';
    JITApi.getUrgentBlacklistRows().then(function(rows) {
      var cloudMap = {};
      (rows || []).forEach(function(r) {
        if (r.until && r.until !== "permanent") {
          var exp = new Date(r.until.replace(" ", "T")).getTime();
          if (!isNaN(exp) && exp < Date.now()) return;
        }
        cloudMap[r.username] = { reason: r.reason, from: r.from_time, until: r.until, operator: r.operator || "admin" };
      });
      JITConfig.setUrgentBlCache(cloudMap);
      _renderUrgentBlTable();
    }).catch(function(e) {
      tbody.innerHTML = '<tr><td colspan="6" class="loading-cell">加载失败: ' + _escapeHtml(e.message || "") + '</td></tr>';
    });
  };

  var _renderUrgentBlTable = function() {
    var tbody = document.getElementById("urgentBlTable");
    if (!tbody) return;
    var list = JITConfig.getUrgentBlacklist() || {};
    var usernames = Object.keys(list);
    if (usernames.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="loading-cell">加急黑名单为空</td></tr>';
      return;
    }
    var html = "";
    usernames.forEach(function(u) {
      var e = list[u] || {};
      var isPerm = (e.until === "permanent" || !e.until);
      var expSoon = false;
      if (!isPerm) {
        try { var ms = new Date(e.until.replace(" ","T")).getTime() - Date.now(); expSoon = ms < 86400000; } catch(err) {}
      }
      html += '<tr>';
      html += '<td>' + _escapeHtml(u) + '</td>';
      html += '<td>' + _escapeHtml(e.reason || "—") + '</td>';
      html += '<td>' + _fmtIsoShort(e.from) + '</td>';
      var untilStyle = expSoon ? ' style="color:#f44336;font-weight:600;"' : "";
      html += '<td' + untilStyle + '>' + _fmtIsoShort(e.until) + '</td>';
      html += '<td>' + (isPerm ? '<span style="color:#f44336;font-weight:600;">永久封禁</span>' : '<span style="color:#ff9800;">限时</span>') + '</td>';
      html += '<td><button class="action-btn urgentbl-remove" data-user="' + _escapeHtml(u) + '">解除</button></td>';
      html += '</tr>';
    });
    tbody.innerHTML = html;
    tbody.querySelectorAll(".urgentbl-remove").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var u = this.getAttribute("data-user");
        if (!u) return;
        if (!confirm("确认解除用户 [" + u + "] 的加急黑名单吗？")) return;
        JITApi.removeFromUrgentBlacklistTurso(u).then(function() {
          if (JITConfig.removeUrgentBlacklist(u)) {
            _showToast("已解除 " + u + " 的加急黑名单", "success");
            _renderUrgentBlTable();
          }
        }).catch(function(e) { _showToast("操作失败: " + e.message); });
      });
    });
  };

  // 加急黑名单tab: 添加按钮
  function _addUrgentBlFromTab() {
    var userEl = document.getElementById("urgentBlNewUser");
    var reasonEl = document.getElementById("urgentBlNewReason");
    var hEl = document.getElementById("urgentBlHours");
    var dEl = document.getElementById("urgentBlDays");
    var mEl = document.getElementById("urgentBlMonths");
    var pEl = document.getElementById("urgentBlPermanent");
    var username = (userEl && userEl.value || "").trim();
    var reason = (reasonEl && reasonEl.value || "").trim();
    if (!username) { _showToast("请填写用户名"); return; }
    var h = hEl ? parseFloat(hEl.value || 0) : 0;
    var d = dEl ? parseFloat(dEl.value || 0) : 0;
    var m = mEl ? parseFloat(mEl.value || 0) : 0;
    var permanent = !!(pEl && pEl.checked);
    var until = JITConfig.addUrgentDurationIso(h, d, m, permanent);
    var ok = JITConfig.addUrgentBlacklist(username, { reason: reason, until: until, operator: "admin" });
    if (ok) {
      JITApi.addToUrgentBlacklistTurso(username, reason, until, "admin").catch(function() {});
      _showToast("已将 [" + username + "] 加入加急黑名单（" + (until === "permanent" ? "永久" : ("至 " + _fmtIsoShort(until))) + "）", "success");
      if (userEl) userEl.value = "";
      if (reasonEl) reasonEl.value = "";
      if (hEl) hEl.value = "";
      if (dEl) dEl.value = "";
      if (mEl) mEl.value = "";
      if (pEl) pEl.checked = false;
      _renderUrgentBlTable();
    } else {
      _showToast("添加失败");
    }
  }

  // 审核页「加入加急黑名单」按钮 -> 打开弹窗
  function _openUrgentBlacklistModal() {
    var t = window.__currentUrgentBanTarget || {};
    if (!t.username) { _showToast("无法获取当前用户"); return; }
    var userEl = document.getElementById("urgentBlacklistUser");
    if (userEl) userEl.textContent = t.username || "—";
    var vEl = document.getElementById("urgentBlacklistVoucher");
    if (vEl) vEl.textContent = t.voucherDesc || "—";
    // 清空输入
    var clearIds = ["ubuHours","ubuDays","ubuMonths","ubuReason"];
    clearIds.forEach(function(id) { var el = document.getElementById(id); if (el) el.value = ""; });
    var p = document.getElementById("ubuPermanent"); if (p) p.checked = false;
    var overlay = document.getElementById("urgentBlacklistOverlay");
    if (overlay) overlay.style.display = "flex";
  }
  function _closeUrgentBlacklistModal() {
    var overlay = document.getElementById("urgentBlacklistOverlay");
    if (overlay) overlay.style.display = "none";
  }
  function _confirmUrgentBlacklist() {
    var t = window.__currentUrgentBanTarget || {};
    if (!t.username) { _showToast("无法获取当前用户"); return; }
    var h = parseFloat((document.getElementById("ubuHours") || {}).value || 0);
    var d = parseFloat((document.getElementById("ubuDays") || {}).value || 0);
    var m = parseFloat((document.getElementById("ubuMonths") || {}).value || 0);
    var permanent = !!(document.getElementById("ubuPermanent") || {}).checked;
    var reason = ((document.getElementById("ubuReason") || {}).value || "").trim();
    if (!permanent && h <= 0 && d <= 0 && m <= 0) {
      _showToast("请选择封禁时长，或勾选「永久」");
      return;
    }
    if (!reason) {
      if (!confirm("未填写封禁理由，确定仍然加入黑名单吗？")) return;
    }
    var until = JITConfig.addUrgentDurationIso(h, d, m, permanent);
    var ok = JITConfig.addUrgentBlacklist(t.username, { reason: reason, until: until, operator: "admin" });
    if (ok) {
      JITApi.addToUrgentBlacklistTurso(t.username, reason, until, "admin").catch(function() {});
      _showToast("已将 [" + t.username + "] 加入加急黑名单（" + (until === "permanent" ? "永久" : ("至 " + _fmtIsoShort(until))) + "）", "success");
      _closeUrgentBlacklistModal();
    } else {
      _showToast("加入黑名单失败");
    }
  }

  return {
    _previewImage: _previewImage,
    _openVoucherFromChat: _openVoucherFromChat,
    loadIssues: loadIssues
  };
})();