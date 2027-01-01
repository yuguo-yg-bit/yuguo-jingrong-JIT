var JITCommunity = (function() {
  var _currentUser = null;
  var _statuses = [];
  var _isPosting = false;
  var _TURSO = null;
  var _postType = "chat"; // chat | voucher
  var _selectedVoucher = null;
  var _myVouchersCache = null;
  var _statusImages = [];   // 已上传图片 URL（最多3张）
  var _statusLocation = null; // {name, lat, lng}
  var MAX_STATUS_IMAGES = 3;

  var AVATAR_COLORS = [
    "linear-gradient(135deg, #42a5f5, #1e88e5)",
    "linear-gradient(135deg, #ef5350, #c62828)",
    "linear-gradient(135deg, #66bb6a, #2e7d32)",
    "linear-gradient(135deg, #ffa726, #e65100)",
    "linear-gradient(135deg, #ab47bc, #6a1b9a)",
    "linear-gradient(135deg, #26c6da, #00838f)",
    "linear-gradient(135deg, #ec407a, #ad1457)",
    "linear-gradient(135deg, #7e57c2, #4527a0)"
  ];

  var _getAvatarColor = function(name) {
    var hash = 0;
    for (var i = 0; i < (name || "").length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  };

  var _getInitial = function(name) {
    return (name || "用").charAt(0).toUpperCase();
  };

  var _escapeHtml = function(str) {
    if (!str) return "";
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  };
  var _escapeAttr = function(str) {
    if (!str) return "";
    return String(str).replace(/&/g, "&amp;").replace(/'/g, "\\'").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  };

  // ===== Toast =====
  var _showToast = function(msg, type) {
    var container = document.getElementById("toastContainer");
    if (!container) return;
    var toast = document.createElement("div");
    toast.className = "toast toast-" + (type || "info");
    toast.textContent = msg;
    container.appendChild(toast);
    requestAnimationFrame(function() { toast.classList.add("show"); });
    setTimeout(function() {
      toast.classList.remove("show");
      setTimeout(function() { toast.remove(); }, 300);
    }, 2500);
  };

  // ===== 背景粒子 =====
  var _initParticles = function() {
    var container = document.getElementById("bgParticles");
    if (!container) return;
    for (var i = 0; i < 25; i++) {
      var p = document.createElement("div");
      p.className = "particle";
      var size = Math.random() * 3 + 1;
      p.style.width = size + "px";
      p.style.height = size + "px";
      p.style.left = Math.random() * 100 + "%";
      p.style.bottom = -(Math.random() * 100) + "px";
      p.style.animationDuration = (Math.random() * 15 + 10) + "s";
      p.style.animationDelay = Math.random() * 10 + "s";
      container.appendChild(p);
    }
  };

  // ===== 等级系统 =====
  var LEVEL_CONFIG = [
    { level: 0, name: "消费新人", expNeed: 0 },
    { level: 1, name: "铜牌消费者", expNeed: 100 },
    { level: 2, name: "银牌消费者", expNeed: 300 },
    { level: 3, name: "金牌消费者", expNeed: 600 },
    { level: 4, name: "铂金VIP", expNeed: 1200 },
    { level: 5, name: "钻石VIP", expNeed: 2500 },
    { level: 6, name: "王者VIP", expNeed: 5000 },
    { level: 7, name: "至尊VIP", expNeed: 10000 }
  ];

  var _userLevelCache = {}; // 内存缓存，数据来源唯一是 Turso 代理

  var _getUserLevel = function(userId) {
    return _userLevelCache[userId] || { level: 0, exp: 0, streak: 0 };
  };

  var _refreshUserLevel = function(userId) {
    if (!JITApi || !JITApi.getUserLevel) return Promise.resolve(_getUserLevel(userId));
    return JITApi.getUserLevel(userId).then(function(data) {
      if (data) {
        _userLevelCache[userId] = {
          level: data.level || 0,
          exp: data.exp || 0,
          streak: data.streak || 0,
          bio: data.bio || "",
          location: data.location || "",
          joinedAt: data.joinedAt || "",
          cover: data.cover || "",
          avatar: data.avatar || "",
          theme: data.theme || "default",
          avatarFrame: data.avatarFrame || "none",
          badges: data.badges || []
        };
      }
      return _userLevelCache[userId] || { level: 0, exp: 0, streak: 0 };
    }).catch(function() {
      return _userLevelCache[userId] || { level: 0, exp: 0, streak: 0 };
    });
  };

  var _getLevelInfo = function(level) {
    return LEVEL_CONFIG[Math.min(level, LEVEL_CONFIG.length - 1)] || LEVEL_CONFIG[0];
  };

  // ===== 徽章（成就认证） =====
  var _getBadges = function() {
    var levelData = _getUserLevel(_currentUser);
    var badges = [];
    var vouchers = _getLocalVouchers();
    var records = [];
    try { records = JSON.parse(localStorage.getItem("jit_slot_records") || "[]"); } catch (e) {}
    var myRecords = records.filter(function(r) { return r.username === _currentUser; });

    if (vouchers.length >= 1) badges.push({ icon: "📜", name: "初次凭证" });
    if (vouchers.length >= 10) badges.push({ icon: "📚", name: "凭证达人" });
    if (myRecords.length >= 5) badges.push({ icon: "🎰", name: "抽奖新手" });
    if (levelData.level >= 3) badges.push({ icon: "🥇", name: "金牌用户" });
    if (levelData.level >= 5) badges.push({ icon: "💎", name: "钻石VIP" });
    if ((levelData.streak || 0) >= 7) badges.push({ icon: "🔥", name: "连续打卡7天" });
    return badges;
  };

  // ===== ① 资料预览（X 风格个人主页头） =====
  var _renderProfileHeader = function() {
    var avatarEl = document.getElementById("profileAvatar");
    if (!avatarEl) return;

    var profileData = _userLevelCache[_currentUser] || {};

    // 封面
    var coverSaved = profileData.cover;
    var coverEl = document.getElementById("profileCover");
    var coverPlaceholder = document.getElementById("coverPlaceholder");
    if (coverEl) {
      if (coverSaved) {
        coverEl.style.backgroundImage = "url('" + coverSaved + "')";
        coverEl.style.backgroundSize = "cover";
        coverEl.style.backgroundPosition = "center";
        if (coverPlaceholder) coverPlaceholder.style.display = "none";
      } else {
        coverEl.style.backgroundImage = "";
        if (coverPlaceholder) coverPlaceholder.style.display = "";
      }
    }

    // 头像
    var avatarSaved = profileData.avatar;
    var frame = profileData.avatarFrame || "none";
    avatarEl.className = "profile-avatar";
    if (frame && frame !== "none") avatarEl.classList.add("frame-" + frame);
    if (avatarSaved) {
      avatarEl.innerHTML = "";
      var avatarImg = document.createElement("img");
      avatarImg.src = String(avatarSaved);
      avatarImg.alt = "avatar";
      avatarEl.appendChild(avatarImg);
    } else {
      avatarEl.innerHTML = '<span id="profileAvatarInitial">' + _escapeHtml(_getInitial(_currentUser)) + "</span>";
      avatarEl.style.background = _getAvatarColor(_currentUser);
    }

    // 昵称 + 认证徽章
    var dn = document.getElementById("profileDisplayName");
    if (dn) dn.textContent = _currentUser;
    var vb = document.getElementById("verifiedBadge");
    if (vb) vb.style.display = "inline-flex";

    // 等级行
    var levelData = _getUserLevel(_currentUser);
    var levelInfo = _getLevelInfo(levelData.level);
    var ll = document.getElementById("profileLevelLine");
    if (ll) ll.innerHTML = '<span class="level-chip">Lv' + levelData.level + " " + _escapeHtml(levelInfo.name) + "</span>";

    // 成就徽章
    var ach = document.getElementById("profileAchievements");
    if (ach) {
      var badges = _getBadges().slice(0, 4);
      var html = "";
      badges.forEach(function(b) {
        html += '<span class="achievement-chip" title="' + _escapeHtml(b.name) + '">' + b.icon + " " + _escapeHtml(b.name) + "</span>";
      });
      if (!html) html = '<span class="achievement-chip muted">暂无成就，继续加油</span>';
      ach.innerHTML = html;
    }

    // 简介
    var bioEl = document.getElementById("profileBio");
    if (bioEl) bioEl.textContent = profileData.bio || "这个人很懒，还没写简介";

    // 位置 + 加入时间
    var infoLine = document.getElementById("profileInfoLine");
    if (infoLine) {
      var loc = profileData.location || "";
      var joined = profileData.joinedAt || "";
      if (!joined) {
        var now = new Date();
        joined = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
        if (typeof JITApi !== "undefined") { JITApi.updateUserLevel(_currentUser, { joinedAt: joined }).catch(function() {}); }
      }
      var parts = [];
      if (loc) parts.push("📍 " + _escapeHtml(loc));
      parts.push("📅 加入于 " + joined);
      infoLine.innerHTML = parts.join(" · ");
    }

    // 发布框头像
    var composerAvatar = document.getElementById("composerAvatar");
    if (composerAvatar) {
      if (avatarSaved) {
        composerAvatar.innerHTML = "";
        var composerImg = document.createElement("img");
        composerImg.src = String(avatarSaved);
        composerImg.alt = "";
        composerImg.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:50%;";
        composerAvatar.appendChild(composerImg);
      } else {
        composerAvatar.textContent = _getInitial(_currentUser);
        composerAvatar.style.background = _getAvatarColor(_currentUser);
      }
    }
  };

  // ===== 资料编辑弹窗 =====
  var _openEditProfile = function() {
    var overlay = document.getElementById("editProfileOverlay");
    if (!overlay) return;
    var avatarSaved = localStorage.getItem("jit_avatar_" + _currentUser);
    var preview = document.getElementById("editAvatarPreview");
    if (preview) {
      if (avatarSaved) {
        preview.innerHTML = '<img src="' + avatarSaved + '" alt="avatar">';
      } else {
        preview.textContent = _getInitial(_currentUser);
        preview.style.background = _getAvatarColor(_currentUser);
      }
    }
    var bioInput = document.getElementById("inputBio");
    if (bioInput) {
      bioInput.value = localStorage.getItem("jit_bio_" + _currentUser) || "";
      if (typeof JITApi !== "undefined") { JITApi.getUserLevel(_currentUser).then(function(ld) { if (ld && ld.bio) bioInput.value = ld.bio; }).catch(function() {}); }
    }
    var locInput = document.getElementById("inputLocation");
    if (locInput) {
      locInput.value = localStorage.getItem("jit_location_" + _currentUser) || "";
      if (typeof JITApi !== "undefined") { JITApi.getUserLevel(_currentUser).then(function(ld) { if (ld && ld.location) locInput.value = ld.location; }).catch(function() {}); }
    }
    overlay.classList.add("active");
  };

  var _closeEditProfile = function() {
    var overlay = document.getElementById("editProfileOverlay");
    if (overlay) overlay.classList.remove("active");
  };

  var _handleAvatarUpload = function(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) { _showToast("头像文件不能超过1.5MB", "error"); return; }
    var reader = new FileReader();
    reader.onload = function(ev) {
      var dataUrl = ev.target.result;
      localStorage.setItem("jit_avatar_" + _currentUser, dataUrl);
      _renderProfileHeader();
      _refreshUserCenterUI();
      _closeEditProfile();
      _showToast("头像更新成功", "success");
      // 上传到 GitHub 并同步到 Turso
      JITApi.uploadAvatar(dataUrl).then(function(url) {
        if (url) {
          localStorage.setItem("jit_avatar_" + _currentUser, url);
          return JITApi.updateUserLevel(_currentUser, { avatar: url });
        }
      }).catch(function() {});
    };
    reader.readAsDataURL(file);
  };

  var _handleCoverUpload = function(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { _showToast("封面文件不能超过3MB", "error"); return; }
    var reader = new FileReader();
    reader.onload = function(ev) {
      var dataUrl = ev.target.result;
      localStorage.setItem("jit_cover_" + _currentUser, dataUrl);
      _renderProfileHeader();
      _closeEditProfile();
      _showToast("封面更新成功", "success");
      // 上传到 GitHub 并同步到 Turso
      if (typeof JITApi !== "undefined" && JITApi.uploadImageToProxy) {
        JITApi.uploadImageToProxy(dataUrl, "covers").then(function(url) {
          if (url) {
            localStorage.setItem("jit_cover_" + _currentUser, url);
            return JITApi.updateUserLevel(_currentUser, { cover: url });
          }
        }).catch(function() {});
      }
    };
    reader.readAsDataURL(file);
  };

  var _saveProfile = function() {
    var bioInput = document.getElementById("inputBio");
    var locInput = document.getElementById("inputLocation");
    if (bioInput) localStorage.setItem("jit_bio_" + _currentUser, bioInput.value.trim());
    if (locInput) localStorage.setItem("jit_location_" + _currentUser, locInput.value.trim());
    // 同步到 Turso
    if (_currentUser && typeof JITApi !== "undefined") {
      JITApi.updateUserLevel(_currentUser, {
        bio: bioInput ? bioInput.value.trim() : "",
        location: locInput ? locInput.value.trim() : ""
      }).catch(function() {});
    }
    _renderProfileHeader();
    _closeEditProfile();
    _showToast("资料已保存", "success");
  };

  // ===== 社区状态 CRUD（Turso） =====
  var _loadStatuses = function() {
    var feed = document.getElementById("communityFeed");
    if (feed) feed.innerHTML = '<div class="feed-loading">加载动态中...</div>';

    return _TURSO("SELECT rowid AS rid, * FROM community_statuses ORDER BY created_at DESC LIMIT 200", []).then(function(result) {
      var rows = _TURSO.rowsToObjects(result.columns, result.rows);
      _statuses = rows.map(function(r) {
        return {
          id: r.rid || r.rowid || r.id || "",
          username: r.username || "",
          content: r.content || "",
          time: r.created_at || "",
          created_at: r.created_at || ""
        };
      });
      _renderFeed();
    }).catch(function(err) {
      var feed = document.getElementById("communityFeed");
      if (feed) feed.innerHTML = '<div class="feed-loading" style="color:var(--danger);">加载失败: ' + _escapeHtml((err && err.message) || "网络错误") + '</div>';
    });
  };

  // 解析动态内容（兼容旧纯文本）
  var _parseStatus = function(content) {
    try {
      var obj = JSON.parse(content);
      if (obj && typeof obj === "object" && (obj.t === "chat" || obj.t === "voucher")) {
        return obj;
      }
    } catch (e) {}
    return { t: "chat", text: content || "" };
  };

  // ===== 渲染动态流（自己置顶，往下是其他人） =====
  var _renderFeed = function() {
    var feed = document.getElementById("communityFeed");
    if (!feed) return;

    if (_statuses.length === 0) {
      feed.innerHTML =
        '<div class="feed-empty">' +
          '<div class="feed-empty-icon">📭</div>' +
          '<div class="feed-empty-text">还没有人发布动态<br>快来分享第一条状态吧！</div>' +
        '</div>';
      return;
    }

    var myStatuses = _statuses.filter(function(s) { return s.username === _currentUser; });
    var othersStatuses = _statuses.filter(function(s) { return s.username !== _currentUser; });

    var html = "";
    html += _buildFeedCards(myStatuses);
    if (othersStatuses.length > 0) {
      html += '<div class="feed-section-divider"><span>其他人的动态</span></div>';
      html += _buildFeedCards(othersStatuses);
    }
    feed.innerHTML = html;
    _loadLikeCounts();
  };

  var _buildFeedCards = function(list) {
    var html = "";
    list.forEach(function(s) {
      var initial = _getInitial(s.username);
      var avatarColor = _getAvatarColor(s.username);
      var timeStr = _formatTime(s.time);

      var avatarSaved = localStorage.getItem("jit_avatar_" + s.username);
      var avatarHtml = avatarSaved
        ? '<img src="' + avatarSaved + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">'
        : initial;

      // 其他用户若本地有等级数据，展示小徽章
      var levelChip = "";
      if (s.username !== _currentUser) {
        var otherLv = _getUserLevel(s.username);
        if (otherLv && otherLv.level > 0) {
          levelChip = '<span class="feed-card-level">Lv' + otherLv.level + "</span>";
        }
      } else {
        levelChip = '<span class="feed-card-level me">我</span>';
      }

      var body = _buildStatusBody(s);

      var isOtherUser = s.username !== _currentUser;
      var avatarOnclick = isOtherUser ? ' onclick="JITCommunity.openVisitFarm(\'' + _escapeAttr(s.username) + '\')" style="cursor:pointer;"' : '';

      var sid = s.id || "";

      html +=
        '<div class="feed-card" data-sid="' + _escapeAttr(sid) + '">' +
          '<div class="feed-card-avatar"' + avatarOnclick + ' style="background:' + avatarColor + ';">' + avatarHtml + '</div>' +
          '<div class="feed-card-body">' +
            '<div class="feed-card-head">' +
              '<span class="feed-card-name">' + _escapeHtml(s.username) + "</span>" + levelChip +
              '<span class="feed-card-time">' + timeStr + "</span>" +
            '</div>' +
            body +
            '<div class="feed-card-actions">' +
              '<button class="feed-action-btn feed-like-btn" data-sid="' + _escapeAttr(sid) + '" onclick="JITCommunity.toggleLike(this,\'' + _escapeAttr(sid) + '\')">' +
                '<span class="feed-like-icon">❤️</span> <span class="feed-like-count">0</span>' +
              '</button>' +
              '<button class="feed-action-btn feed-comment-toggle-btn" data-sid="' + _escapeAttr(sid) + '" onclick="JITCommunity.toggleComments(this,\'' + _escapeAttr(sid) + '\')">' +
                '💬 <span class="feed-comment-count">0</span>' +
              '</button>' +
            '</div>' +
            '<div class="feed-comments" id="feed-comments-' + _escapeAttr(sid) + '" style="display:none;">' +
              '<div class="feed-comments-list" id="feed-comments-list-' + _escapeAttr(sid) + '"></div>' +
              '<div class="feed-comment-input-row">' +
                '<input class="feed-comment-input" id="feed-comment-input-' + _escapeAttr(sid) + '" placeholder="写评论...按回车发送" maxlength="500">' +
                '<button class="feed-comment-submit" onclick="JITCommunity.postComment(\'' + _escapeAttr(sid) + '\')">发送</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    });
    return html;
  };

  var _buildStatusBody = function(s) {
    var obj = _parseStatus(s.content);
    var html = "";

    // 凭证卡（新格式 obj.voucher / 旧格式 obj 自身带 shop）
    var vcard = null;
    if (obj.t === "voucher") vcard = obj.voucher || (obj.shop ? obj : null);

    if (vcard) {
      var amount = parseFloat(vcard.amount || 0);
      html += '<div class="feed-card-content voucher-card">' +
        '<div class="voucher-card-head">🧾 分享凭证</div>' +
        '<div class="voucher-card-shop">' + _escapeHtml(vcard.shop || "未知店铺") + "</div>" +
        '<div class="voucher-card-meta">' +
          (amount > 0 ? '<span class="voucher-card-amount">¥' + amount.toFixed(2) + "</span>" : "") +
          (vcard.discount ? '<span class="voucher-card-discount">' + _escapeHtml(vcard.discount) + "</span>" : "") +
          (vcard.date ? '<span class="voucher-card-date">' + _escapeHtml(String(vcard.date).substring(0, 10)) + "</span>" : "") +
        '</div>' +
      '</div>';
    }

    // 正文
    if (obj.text) {
      html += '<div class="feed-card-content">' + _escapeHtml(obj.text) + "</div>";
    }

    // 图片（自选附件）
    if (obj.images && obj.images.length > 0) {
      var imgs = "";
      obj.images.forEach(function(url) {
        if (!url) return;
        imgs += '<img class="feed-card-img" src="' + _escapeHtml(url) + '" alt="动态图片" loading="lazy" referrerpolicy="no-referrer">';
      });
      if (imgs) html += '<div class="feed-card-images">' + imgs + "</div>";
    }

    // 位置（自选附件）
    if (obj.location && obj.location.name) {
      var locTitle = "";
      if (obj.location.lat && obj.location.lng) {
        locTitle = ' title="' + _escapeHtml(obj.location.lat + "," + obj.location.lng) + '"';
      }
      html += '<div class="feed-card-location"' + locTitle + '>📍 ' + _escapeHtml(obj.location.name) + "</div>";
    }

    // 兜底：无任何内容时显示原文
    if (!html) {
      html = '<div class="feed-card-content">' + _escapeHtml(obj.text || "") + "</div>";
    }
    return html;
  };

  var _formatTime = function(timeStr) {
    try {
      var d = new Date(timeStr);
      var now = new Date();
      var diff = now - d;
      if (diff < 60000) return "刚刚";
      if (diff < 3600000) return Math.floor(diff / 60000) + "分钟前";
      if (diff < 86400000) return Math.floor(diff / 3600000) + "小时前";
      if (diff < 604800000) return Math.floor(diff / 86400000) + "天前";
      return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    } catch (e) {
      return timeStr || "";
    }
  };

  // ===== 凭证选择器（从 Turso 读取真实凭证） =====
  var _renderVoucherPicker = function() {
    var picker = document.getElementById("voucherPicker");
    if (!picker) return;
    picker.innerHTML = '<div class="voucher-picker-empty">加载凭证中...</div>';
    JITApi.getVouchers(_currentUser).then(function(vouchers) {
      var mine = (vouchers || []).filter(function(v) {
        return v.shopName && v.shopName !== "【聊天专用】" && v.paymentMethod !== "chat";
      });
      if (mine.length === 0) {
        picker.innerHTML = '<div class="voucher-picker-empty">暂无凭证可分享，先去工作台上传凭证吧</div>';
        return;
      }
      var html = "";
      mine.slice(0, 20).forEach(function(v, idx) {
        var amount = parseFloat(v.amount || 0);
        html += '<div class="voucher-option" data-idx="' + idx + '">' +
          '<span class="voucher-opt-shop">' + _escapeHtml(v.shopName) + "</span>" +
          (amount > 0 ? '<span class="voucher-opt-amount">¥' + amount.toFixed(2) + "</span>" : "") +
          (v.discount ? '<span class="voucher-opt-discount">' + _escapeHtml(v.discount) + "</span>" : "") +
        '</div>';
      });
      picker.innerHTML = html;
      picker.querySelectorAll(".voucher-option").forEach(function(opt) {
        opt.addEventListener("click", function() {
          var idx = parseInt(opt.getAttribute("data-idx"), 10);
          _selectedVoucher = mine[idx] || null;
          picker.querySelectorAll(".voucher-option").forEach(function(o) { o.classList.remove("active"); });
          if (_selectedVoucher) {
            opt.classList.add("active");
            _updateVoucherBtnLabel();
          }
        });
      });
    }).catch(function() {
      picker.innerHTML = '<div class="voucher-picker-empty">凭证加载失败，请稍后重试</div>';
    });
  };

  // ===== 禁言判断 =====
  var _isPermanentBan = function(until) {
    return !!until && String(until).indexOf("9999") === 0;
  };
  var _isBanActive = function(until) {
    if (!until) return false;
    if (_isPermanentBan(until)) return true;
    try { return new Date(until).getTime() > Date.now(); } catch (e) { return false; }
  };
  var _banRemainText = function(until) {
    if (_isPermanentBan(until)) return "永久";
    try {
      var diff = new Date(until).getTime() - Date.now();
      if (diff <= 0) return "已过期";
      var days = Math.floor(diff / 86400000);
      var hours = Math.floor((diff % 86400000) / 3600000);
      if (days > 0) return days + "天" + hours + "小时";
      return hours + "小时";
    } catch (e) { return "未知"; }
  };

  // ===== 发布状态（先查禁言，再发布） =====
  var _postStatus = function() {
    if (_isPosting) return;
    if (!JITApi || !JITApi.getCommunityBan) { _doPostStatus(); return; }
    JITApi.getCommunityBan(_currentUser).then(function(ban) {
      if (ban && _isBanActive(ban.banned_until)) {
        var reasonTxt = ban.reason ? "（原因：" + ban.reason + "）" : "";
        _showToast("你已被禁言 " + _banRemainText(ban.banned_until) + "，无法发布动态" + reasonTxt, "error");
        return;
      }
      _doPostStatus();
    }).catch(function() { _doPostStatus(); });
  };

  var _doPostStatus = function() {
    if (_isPosting) return;
    var textarea = document.getElementById("statusTextarea");
    if (!textarea) return;

    var text = textarea.value.trim();
    if (!text && _statusImages.length === 0 && !_selectedVoucher) {
      _showToast("请输入内容或添加图片/凭证", "error");
      return;
    }
    if (text.length > 500) { _showToast("内容不能超过500字", "error"); return; }

    var payload = { t: _postType, text: text };
    if (_statusImages.length > 0) payload.images = _statusImages.slice();
    if (_statusLocation && _statusLocation.name) payload.location = _statusLocation;
    if (_selectedVoucher) {
      payload.voucher = {
        shop: _selectedVoucher.shopName || "",
        amount: _selectedVoucher.amount || 0,
        discount: _selectedVoucher.discount || "",
        date: _selectedVoucher.date || ""
      };
    }
    if (_postType === "voucher" && !_selectedVoucher) {
      _showToast("请选择要分享的凭证", "error");
      return;
    }
    var content = JSON.stringify(payload);

    _isPosting = true;
    var btn = document.getElementById("btnPostStatus");
    if (btn) { btn.disabled = true; btn.textContent = "发布中..."; }

    var now = new Date().toISOString();

    _TURSO(
      "INSERT INTO community_statuses (username, content, created_at) VALUES (?,?,?)",
      [_currentUser, content, now]
    ).then(function() {
      textarea.value = "";
      document.getElementById("composerCharCount").textContent = "0/500";
      _clearStatusAttachments();
      _selectedVoucher = null;
      _renderVoucherPicker();
      _showToast("发布成功！", "success");
      return _loadStatuses();
    }).catch(function(err) {
      _showToast("发布失败: " + ((err && err.message) || "网络错误"), "error");
    }).finally(function() {
      _isPosting = false;
      if (btn) { btn.disabled = false; btn.textContent = "发布"; }
    });
  };

  // ===== 附件操作：图片 / 位置 / 凭证 =====
  var _clearStatusAttachments = function() {
    _statusImages = [];
    _statusLocation = null;
    var preview = document.getElementById("composerImagePreview");
    if (preview) preview.innerHTML = "";
    var locRow = document.getElementById("composerLocationRow");
    if (locRow) { locRow.style.display = "none"; }
    var locInput = document.getElementById("statusLocationInput");
    if (locInput) locInput.value = "";
    var voucherBtn = document.getElementById("btnPickVoucher");
    if (voucherBtn) voucherBtn.textContent = "🧾 凭证";
  };

  var _renderStatusImagePreview = function() {
    var preview = document.getElementById("composerImagePreview");
    if (!preview) return;
    var html = "";
    _statusImages.forEach(function(url, idx) {
      html += '<div class="composer-img-item">' +
        '<img src="' + _escapeHtml(url) + '" alt="图片' + (idx + 1) + '" referrerpolicy="no-referrer">' +
        '<span class="composer-img-remove" data-idx="' + idx + '">✕</span>' +
      '</div>';
    });
    preview.innerHTML = html;
    preview.querySelectorAll(".composer-img-remove").forEach(function(el) {
      el.addEventListener("click", function() {
        var idx = parseInt(el.getAttribute("data-idx"), 10);
        _statusImages.splice(idx, 1);
        _renderStatusImagePreview();
      });
    });
  };

  var _handleStatusImages = function(files) {
    if (!files || files.length === 0) return;
    var remain = MAX_STATUS_IMAGES - _statusImages.length;
    if (remain <= 0) { _showToast("最多上传 " + MAX_STATUS_IMAGES + " 张图片", "error"); return; }
    if (!JITApi || !JITApi.uploadChatImage) { _showToast("图片上传功能不可用", "error"); return; }
    var list = Array.prototype.slice.call(files).slice(0, remain);
    var btn = document.getElementById("btnAddImages");
    if (btn) btn.disabled = true;
    _showToast("图片上传中...");
    var jobs = list.map(function(file) {
      return JITApi.uploadChatImage(file, _currentUser).then(function(url) {
        return url || null;
      }).catch(function() { return null; });
    });
    Promise.all(jobs).then(function(urls) {
      var added = urls.filter(function(u) { return !!u; });
      if (added.length > 0) {
        _statusImages = _statusImages.concat(added);
        _renderStatusImagePreview();
        _showToast("已添加 " + added.length + " 张图片", "success");
      } else {
        _showToast("图片上传失败", "error");
      }
    }).finally(function() {
      if (btn) btn.disabled = false;
    });
  };

  var _openLocationRow = function() {
    var row = document.getElementById("composerLocationRow");
    if (!row) return;
    row.style.display = "flex";
    if (_statusLocation && _statusLocation.name) {
      document.getElementById("statusLocationInput").value = _statusLocation.name;
    }
  };

  var _locateMe = function() {
    if (!navigator.geolocation) { _showToast("当前浏览器不支持定位", "error"); return; }
    var btn = document.getElementById("btnLocateMe");
    if (btn) btn.disabled = true;
    _showToast("正在定位...");
    navigator.geolocation.getCurrentPosition(function(pos) {
      var lat = pos.coords.latitude.toFixed(5);
      var lng = pos.coords.longitude.toFixed(5);
      var input = document.getElementById("statusLocationInput");
      var name = (input && input.value.trim()) || "我的位置";
      _statusLocation = { name: name + "（" + lat + "," + lng + "）", lat: lat, lng: lng };
      if (input) input.value = _statusLocation.name;
      _showToast("已获取定位", "success");
      if (btn) btn.disabled = false;
    }, function() {
      _showToast("定位失败，请手动输入地点", "error");
      if (btn) btn.disabled = false;
    });
  };

  var _toggleVoucherPicker = function() {
    var picker = document.getElementById("voucherPicker");
    if (!picker) return;
    var isHidden = picker.style.display === "none" || !picker.style.display;
    if (isHidden) {
      picker.style.display = "block";
      _renderVoucherPicker();
    } else {
      picker.style.display = "none";
    }
  };

  // ===== 点赞与评论系统 =====
  var _likedStatuses = {};   // { statusId: true/false } 当前用户是否已点赞
  var _likeCounts = {};      // { statusId: count }
  var _commentsCache = {};   // { statusId: [comment, ...] }
  var _commentsLoading = {};

  var _loadLikeCounts = function() {
    var ids = _statuses.map(function(s) { return s.id; }).filter(function(id) { return !!id; });
    if (ids.length === 0) return;
    if (!JITApi || !JITApi.getTursoHelpers) return;
    JITApi.getTursoHelpers().communityCall("load_likes_batch", { statusIds: ids }).then(function(data) {
      if (data.likes) _likeCounts = data.likes;
      if (data.myLikes) {
        _likedStatuses = {};
        data.myLikes.forEach(function(id) { _likedStatuses[id] = true; });
      }
      _refreshLikeUI();
    }).catch(function() {});
  };

  var _refreshLikeUI = function() {
    document.querySelectorAll(".feed-like-btn").forEach(function(btn) {
      var sid = btn.getAttribute("data-sid");
      var countEl = btn.querySelector(".feed-like-count");
      var iconEl = btn.querySelector(".feed-like-icon");
      if (countEl) countEl.textContent = String(_likeCounts[sid] || 0);
      if (_likedStatuses[sid]) {
        btn.classList.add("liked");
        if (iconEl) iconEl.textContent = "❤️‍🔥";
      } else {
        btn.classList.remove("liked");
        if (iconEl) iconEl.textContent = "❤️";
      }
    });
  };

  var toggleLike = function(btn, statusId) {
    if (!statusId) return;
    if (!JITApi || !JITApi.getTursoHelpers) { _showToast("请先登录", "error"); return; }
    btn.disabled = true;
    JITApi.getTursoHelpers().communityCall("toggle_like", { statusId: statusId }).then(function(data) {
      _likedStatuses[statusId] = data.liked;
      _likeCounts[statusId] = data.likeCount;
      _refreshLikeUI();
    }).catch(function(err) {
      _showToast("操作失败: " + (err.message || "网络错误"), "error");
    }).finally(function() {
      btn.disabled = false;
    });
  };

  var toggleComments = function(btn, statusId) {
    if (!statusId) return;
    var panel = document.getElementById("feed-comments-" + statusId);
    if (!panel) return;
    var visible = panel.style.display !== "none";
    if (visible) {
      panel.style.display = "none";
      return;
    }
    panel.style.display = "block";
    _loadComments(statusId);
    var input = document.getElementById("feed-comment-input-" + statusId);
    if (input) { input.focus(); }
  };

  var _loadComments = function(statusId) {
    if (_commentsLoading[statusId]) return;
    if (_commentsCache[statusId]) {
      _renderComments(statusId);
      return;
    }
    _commentsLoading[statusId] = true;
    var listEl = document.getElementById("feed-comments-list-" + statusId);
    if (listEl) listEl.innerHTML = window._JIT_LOADING_HTML;
    if (!JITApi || !JITApi.getTursoHelpers) { _commentsLoading[statusId] = false; return; }
    JITApi.getTursoHelpers().communityCall("load_comments", { statusId: statusId }).then(function(data) {
      _commentsCache[statusId] = data.comments || [];
      _renderComments(statusId);
    }).catch(function() {
      if (listEl) listEl.innerHTML = '<div class="feed-comments-empty">加载失败</div>';
    }).finally(function() {
      _commentsLoading[statusId] = false;
    });
  };

  var _renderComments = function(statusId) {
    var listEl = document.getElementById("feed-comments-list-" + statusId);
    if (!listEl) return;
    var comments = _commentsCache[statusId] || [];
    if (comments.length === 0) {
      listEl.innerHTML = '<div class="feed-comments-empty">暂无评论，快来抢沙发</div>';
      return;
    }
    var html = "";
    comments.forEach(function(c) {
      var init = c.username ? c.username.charAt(0).toUpperCase() : "?";
      var t = "";
      try { t = _formatTime(c.createdAt); } catch(e) { t = c.createdAt || ""; }
      html += '<div class="feed-comment-item">' +
        '<span class="feed-comment-avatar">' + _escapeHtml(init) + '</span>' +
        '<div class="feed-comment-body">' +
          '<span class="feed-comment-user">' + _escapeHtml(c.username || "") + '</span>' +
          '<span class="feed-comment-text">' + _escapeHtml(c.content || "") + '</span>' +
          '<span class="feed-comment-time">' + t + '</span>' +
        '</div>' +
      '</div>';
    });
    listEl.innerHTML = html;
  };

  var postComment = function(statusId) {
    if (!statusId) return;
    var input = document.getElementById("feed-comment-input-" + statusId);
    if (!input) return;
    var txt = input.value.trim();
    if (!txt) { _showToast("评论内容不能为空", "error"); return; }
    if (txt.length > 500) { _showToast("评论不能超过500字", "error"); return; }
    if (!JITApi || !JITApi.getTursoHelpers) { _showToast("请先登录", "error"); return; }
    input.disabled = true;
    JITApi.getTursoHelpers().communityCall("add_comment", { statusId: statusId, content: txt }).then(function(data) {
      input.value = "";
      if (!_commentsCache[statusId]) _commentsCache[statusId] = [];
      _commentsCache[statusId].push(data.comment || { id:"", username:_currentUser, content:txt, createdAt:new Date().toISOString() });
      _renderComments(statusId);
      _showToast("评论成功", "success");
    }).catch(function(err) {
      _showToast("评论失败: " + (err.message || "网络错误"), "error");
    }).finally(function() {
      input.disabled = false;
    });
  };

  // 评论输入框回车发送
  var _onCommentInputKeydown = function(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      var input = e.target;
      var sid = input.id.replace("feed-comment-input-", "");
      if (sid) postComment(sid);
    }
  };
  document.addEventListener("keydown", function(e) {
    if (e.target && e.target.classList && e.target.classList.contains("feed-comment-input")) {
      _onCommentInputKeydown(e);
    }
  });

  // ===== 绑定事件 =====
  var _bindEvents = function() {
    var btnPost = document.getElementById("btnPostStatus");
    if (btnPost) btnPost.addEventListener("click", _postStatus);

    var textarea = document.getElementById("statusTextarea");
    if (textarea) {
      textarea.addEventListener("input", function() {
        var len = textarea.value.length;
        var counter = document.getElementById("composerCharCount");
        if (counter) counter.textContent = len + "/500";
      });
      textarea.addEventListener("keydown", function(e) {
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
          e.preventDefault();
          _postStatus();
        }
      });
    }

    // 发布类型切换
    var tabChat = document.getElementById("tabChat");
    var tabVoucher = document.getElementById("tabVoucher");
    if (tabChat) tabChat.addEventListener("click", function() { _setPostType("chat"); });
    if (tabVoucher) tabVoucher.addEventListener("click", function() { _setPostType("voucher"); });

    // 自选附件：图片 / 位置 / 凭证
    var btnAddImages = document.getElementById("btnAddImages");
    if (btnAddImages) btnAddImages.addEventListener("click", function() {
      document.getElementById("statusImageInput").click();
    });
    var statusImgInput = document.getElementById("statusImageInput");
    if (statusImgInput) statusImgInput.addEventListener("change", function() {
      _handleStatusImages(this.files);
      this.value = "";
    });
    var btnAddLocation = document.getElementById("btnAddLocation");
    if (btnAddLocation) btnAddLocation.addEventListener("click", _openLocationRow);
    var btnLocateMe = document.getElementById("btnLocateMe");
    if (btnLocateMe) btnLocateMe.addEventListener("click", _locateMe);
    var btnRemoveLocation = document.getElementById("btnRemoveLocation");
    if (btnRemoveLocation) btnRemoveLocation.addEventListener("click", function() {
      _statusLocation = null;
      var row = document.getElementById("composerLocationRow");
      if (row) row.style.display = "none";
      var input = document.getElementById("statusLocationInput");
      if (input) input.value = "";
    });
    var locInput = document.getElementById("statusLocationInput");
    if (locInput) locInput.addEventListener("input", function() {
      var name = this.value.trim();
      if (name) {
        _statusLocation = _statusLocation && _statusLocation.lat
          ? { name: name + "（" + _statusLocation.lat + "," + _statusLocation.lng + "）", lat: _statusLocation.lat, lng: _statusLocation.lng }
          : { name: name, lat: "", lng: "" };
      } else {
        _statusLocation = null;
      }
    });
    var btnPickVoucher = document.getElementById("btnPickVoucher");
    if (btnPickVoucher) btnPickVoucher.addEventListener("click", _toggleVoucherPicker);

    // 资料编辑
    var btnEdit = document.getElementById("btnEditProfileHeader");
    if (btnEdit) btnEdit.addEventListener("click", _openEditProfile);
    var btnChgAvatar = document.getElementById("btnChangeAvatar");
    if (btnChgAvatar) btnChgAvatar.addEventListener("click", function() {
      document.getElementById("editAvatarFileInput").click();
    });
    var fileInput = document.getElementById("editAvatarFileInput");
    if (fileInput) fileInput.addEventListener("change", _handleAvatarUpload);
    var btnChgCover = document.getElementById("btnChangeCover");
    if (btnChgCover) btnChgCover.addEventListener("click", function() {
      document.getElementById("editCoverFileInput").click();
    });
    var coverInput = document.getElementById("editCoverFileInput");
    if (coverInput) coverInput.addEventListener("change", _handleCoverUpload);
    var btnSave = document.getElementById("btnSaveProfile");
    if (btnSave) btnSave.addEventListener("click", _saveProfile);
    var btnClose = document.getElementById("btnEditClose");
    if (btnClose) btnClose.addEventListener("click", _closeEditProfile);

    // 封面上传（资料头直接换）
    var btnUploadCover = document.getElementById("btnUploadCover");
    if (btnUploadCover) btnUploadCover.addEventListener("click", function() {
      document.getElementById("coverFileInput").click();
    });
    var coverFileInput = document.getElementById("coverFileInput");
    if (coverFileInput) coverFileInput.addEventListener("change", _handleCoverUpload);

    var editOverlay = document.getElementById("editProfileOverlay");
    if (editOverlay) {
      editOverlay.addEventListener("click", function(e) {
        if (e.target === editOverlay) _closeEditProfile();
      });
      document.addEventListener("keydown", function(e) {
        if (e.key === "Escape" && editOverlay.classList.contains("active")) {
          _closeEditProfile();
        }
      });
    }

    // 个人中心头像上传
    var btnChgAvatarUC = document.getElementById("btnChangeAvatarUC");
    if (btnChgAvatarUC) btnChgAvatarUC.addEventListener("click", function() {
      var fInput = document.getElementById("avatarFileInputUC");
      if (fInput) fInput.click();
    });
    var avatarFInput = document.getElementById("avatarFileInputUC");
    if (avatarFInput) avatarFInput.addEventListener("change", _handleUCProfileAvatarUpload);

    // 修改密码
    var btnChgPwd = document.getElementById("btnChangePassword");
    if (btnChgPwd) btnChgPwd.addEventListener("click", _doChangePassword);

    // 中奖墙折叠
    var winWallToggle = document.getElementById("winWallToggle");
    if (winWallToggle) winWallToggle.addEventListener("click", _toggleWinWall);

    // 装扮选择器事件
    _initOutfitEvents();

    // 访客农场弹窗：点击遮罩层关闭
    var visitOverlay = document.getElementById("visitFarmOverlay");
    if (visitOverlay) {
      visitOverlay.addEventListener("click", function(e) {
        if (e.target === visitOverlay) closeVisitFarm();
      });
    }
  };

  var _setPostType = function(type) {
    _postType = type;
    var tabChat = document.getElementById("tabChat");
    var tabVoucher = document.getElementById("tabVoucher");
    var picker = document.getElementById("voucherPicker");
    var textarea = document.getElementById("statusTextarea");
    if (tabChat) tabChat.classList.toggle("active", type === "chat");
    if (tabVoucher) tabVoucher.classList.toggle("active", type === "voucher");
    if (picker) {
      if (type === "voucher") {
        picker.style.display = "block";
        _renderVoucherPicker();
        if (textarea) textarea.placeholder = "配一句话（可选）...";
      } else {
        picker.style.display = "none";
        if (textarea) textarea.placeholder = "分享你的状态...";
      }
    }
    _updateVoucherBtnLabel();
  };

  var _updateVoucherBtnLabel = function() {
    var voucherBtn = document.getElementById("btnPickVoucher");
    if (!voucherBtn) return;
    if (_selectedVoucher) {
      voucherBtn.textContent = "🧾 已选：" + _escapeHtml(String(_selectedVoucher.shopName || "").substring(0, 10));
    } else {
      voucherBtn.textContent = "🧾 凭证";
    }
  };

  var _toggleWinWall = function() {
    var wall = document.getElementById("winWall");
    var toggle = document.getElementById("winWallToggle");
    if (!wall) return;
    var collapsed = wall.classList.toggle("collapsed");
    if (toggle) toggle.textContent = collapsed ? "展开 ▾" : "收起 ▴";
  };

  // ===== 积分辅助 =====
  var _currentPoints = 0;
  var _refreshLocalPoints = function() {
    if (!_currentUser) return Promise.resolve();
    return JITPoints.getUserPoints(_currentUser, true).then(function(d) {
      _currentPoints = d ? (d.points || 0) : 0;
      return _currentPoints;
    }).catch(function() { return 0; });
  };

  // ===== 从 Turso 加载我的凭证（缓存，供徽章/任务/统计使用） =====
  var _loadMyVouchers = function() {
    if (!_currentUser || !JITApi || !JITApi.getVouchers) return Promise.resolve([]);
    return JITApi.getVouchers(_currentUser).then(function(vouchers) {
      _myVouchersCache = Array.isArray(vouchers) ? vouchers : [];
      return _myVouchersCache;
    }).catch(function() {
      _myVouchersCache = [];
      return _myVouchersCache;
    });
  };

  // ===== 获取我的凭证列表（同步读取缓存） =====
  var _getLocalVouchers = function() {
    return _myVouchersCache || [];
  };

  // ===== 徽章配置 =====
  var BADGES_CONFIG = [
    { id: "first_voucher", name: "初次凭证", icon: "📜", req: "添加第1张凭证", check: function() { return _getLocalVouchers().length >= 1; } },
    { id: "voucher_10", name: "凭证达人", icon: "📚", req: "累计10张凭证", check: function() { return _getLocalVouchers().length >= 10; } },
    { id: "lottery_5", name: "抽奖新手", icon: "🎰", req: "完成5次抽奖", check: function() { var records = JSON.parse(localStorage.getItem("jit_slot_records") || "[]"); return records.filter(function(r) { return r.username === _currentUser; }).length >= 5; } },
    { id: "level_3", name: "金牌用户", icon: "🥇", req: "达到Lv3", check: function(level) { return level >= 3; } },
    { id: "level_5", name: "钻石VIP", icon: "💎", req: "达到Lv5", check: function(level) { return level >= 5; } },
    { id: "streak_7", name: "连续打卡7天", icon: "🔥", req: "连续打卡7天", check: function(levelData) { return (levelData.streak || 0) >= 7; } }
  ];

  var _renderBadges = function(level) {
    var grid = document.getElementById("badgesGrid");
    if (!grid) return;
    var levelData = _getUserLevel(_currentUser);
    var html = "";
    BADGES_CONFIG.forEach(function(badge) {
      var unlocked;
      if (badge.id === "level_3" || badge.id === "level_5") {
        unlocked = badge.check(level);
      } else if (badge.id === "streak_7") {
        unlocked = badge.check(levelData);
      } else {
        unlocked = badge.check();
      }
      if (unlocked) {
        html += '<span class="badge-item badge-unlocked" style="background:rgba(76,175,80,0.12);border-color:rgba(76,175,80,0.3);">' + badge.icon + ' ' + badge.name + '</span>';
      } else {
        html += '<span class="badge-item badge-locked">🔒 ' + badge.req + '</span>';
      }
    });
    grid.innerHTML = html;
  };

  // ===== 任务 =====
  var _taskRewardsKey = "jit_task_rewards";
  var _renderTaskRefreshing = false;
  var _getTaskRewards = function() { try { return JSON.parse(localStorage.getItem(_taskRewardsKey) || "{}"); } catch(e) { return {}; } };
  var _setTaskRewards = function(rewards) { localStorage.setItem(_taskRewardsKey, JSON.stringify(rewards)); };

  var _renderTasks = function(levelData) {
    var today = new Date().toISOString().split("T")[0];
    var thisMonth = today.substring(0, 7);
    var rewards = _getTaskRewards();
    var userId = _currentUser;
    if (!rewards[userId]) rewards[userId] = {};
    var userRewards = rewards[userId];

    var vouchers = _getLocalVouchers();
    var todayVouchers = vouchers.filter(function(v) { return v.date && v.date.substring(0, 10) === today; }).length;
    var taskVoucher = document.getElementById("taskVoucher");
    if (taskVoucher) {
      taskVoucher.textContent = todayVouchers + "/1";
      if (todayVouchers >= 1) taskVoucher.classList.add("task-done"); else taskVoucher.classList.remove("task-done");
    }
    if (todayVouchers >= 1 && !userRewards["task_voucher_" + today]) {
      userRewards["task_voucher_" + today] = true;
      _addExp(_currentUser, 50);
      if (JITPoints && JITPoints.doAction) { JITPoints.doAction("daily_task_add_voucher", _currentUser).then(function() { _refreshLocalPoints(); }).catch(function() {}); }
      _showToast("✅ 完成任务：添加凭证！+50经验 +15积分", "success");
    }

    var slotRecords = JSON.parse(localStorage.getItem("jit_slot_records") || "[]");
    var todaySlots = slotRecords.filter(function(r) { return r.username === _currentUser && r.date && r.date.substring(0, 10) === today; }).length;
    var taskLottery = document.getElementById("taskLottery");
    if (taskLottery) {
      taskLottery.textContent = todaySlots + "/3";
      if (todaySlots >= 3) taskLottery.classList.add("task-done"); else taskLottery.classList.remove("task-done");
    }
    if (todaySlots >= 3 && !userRewards["task_lottery_" + today]) {
      userRewards["task_lottery_" + today] = true;
      _addExp(_currentUser, 100);
      if (JITPoints && JITPoints.doAction) { JITPoints.doAction("daily_task_3_draws", _currentUser).then(function() { _refreshLocalPoints(); }).catch(function() {}); }
      _showToast("🔮 完成任务：完成3次抽奖！+100经验 +30积分", "success");
    }

    var streak = levelData.streak || 0;
    var taskStreak = document.getElementById("taskStreak");
    if (taskStreak) { taskStreak.textContent = streak + "天"; }
    if (streak > 0 && !userRewards["task_streak_" + today]) {
      userRewards["task_streak_" + today] = true;
      var streakBonus = Math.min(streak * 5, 50);
      _addExp(_currentUser, streakBonus);
      if (JITPoints && JITPoints.doAction) { JITPoints.doAction("checkin_streak", _currentUser, { streak: streak }).then(function() { _refreshLocalPoints(); }).catch(function() {}); }
      if (streak >= 7) { _showToast("🔥 连续打卡" + streak + "天！+" + streakBonus + "经验 +10积分", "success"); }
    }

    var monthSpend = vouchers.filter(function(v) { return v.date && v.date.substring(0, 7) === thisMonth; }).reduce(function(sum, v) { return sum + parseFloat(v.amount || 0); }, 0);
    var taskSpend = document.getElementById("taskSpend");
    if (taskSpend) {
      taskSpend.textContent = Math.round(Math.min(monthSpend, 5000)) + "/5000";
      if (monthSpend >= 5000) taskSpend.classList.add("task-done"); else taskSpend.classList.remove("task-done");
    }
    if (monthSpend >= 5000 && !userRewards["task_spend_" + thisMonth]) {
      userRewards["task_spend_" + thisMonth] = true;
      _addExp(_currentUser, 200);
      if (JITPoints && JITPoints.doAction) { JITPoints.doAction("spending_master", _currentUser).then(function() { _refreshLocalPoints(); }).catch(function() {}); }
      _showToast("🏆 消费达人！月消费≥¥5000！+200经验 +100积分", "success");
    }
    _setTaskRewards(rewards);

    if (!_renderTaskRefreshing) { _renderTaskRefreshing = true; _refreshUserCenterUI(); _renderTaskRefreshing = false; }
  };

  // ===== 风控 =====
  var _renderRiskStatus = function() {
    var riskRemain = document.getElementById("riskRemain");
    if (!riskRemain) return;
    var budget = parseFloat(localStorage.getItem("jit_risk_budget") || "5000");
    var today = new Date().toISOString().split("T")[0];
    var thisMonth = today.substring(0, 7);
    var slotRecords = JSON.parse(localStorage.getItem("jit_slot_records") || "[]");
    var monthSpent = slotRecords.filter(function(r) { return r.date && r.date.substring(0, 7) === thisMonth; }).reduce(function(sum, r) { return sum + parseFloat(r.totalReward || 0); }, 0);
    monthSpent = Math.round(monthSpent * 100) / 100;
    var remain = Math.max(0, budget - monthSpent);
    var rBudget = document.getElementById("riskBudget");
    var rSpent = document.getElementById("riskSpent");
    if (rBudget) rBudget.textContent = "¥" + budget;
    if (rSpent) rSpent.textContent = "¥" + monthSpent.toFixed(2);
    riskRemain.textContent = "¥" + remain.toFixed(2);
    riskRemain.style.color = remain < budget * 0.2 ? "#f44336" : remain < budget * 0.5 ? "#ff9800" : "#4caf50";
    var rBar = document.getElementById("riskBarFill");
    if (rBar) rBar.style.width = Math.min(100, (monthSpent / budget) * 100) + "%";
    // 从 Turso 同步风控预算
    if (typeof JITApi !== "undefined" && JITApi.getRiskBudget) {
      JITApi.getRiskBudget().then(function(tursoRisk) {
        if (tursoRisk && tursoRisk.budget !== undefined) {
          localStorage.setItem("jit_risk_budget", String(tursoRisk.budget));
          // 重新计算并更新
          var newBudget = tursoRisk.budget;
          var newRemain = Math.max(0, newBudget - monthSpent);
          if (rBudget) rBudget.textContent = "¥" + newBudget;
          if (riskRemain) {
            riskRemain.textContent = "¥" + newRemain.toFixed(2);
            riskRemain.style.color = newRemain < newBudget * 0.2 ? "#f44336" : newRemain < newBudget * 0.5 ? "#ff9800" : "#4caf50";
          }
          if (rBar) rBar.style.width = Math.min(100, (monthSpent / newBudget) * 100) + "%";
        }
      }).catch(function() {});
    }
  };

  // ===== 抽奖券数量 =====
  var _renderTicketCount = function() {
    var statTickets = document.getElementById("statTickets");
    if (!statTickets) return;
    var tickets = JSON.parse(localStorage.getItem("jit_user_tickets") || "{}");
    statTickets.textContent = String(tickets[_currentUser] || 0);
    // 从 Turso 同步真实券数
    if (JITApi && JITApi.getUserTickets) {
      JITApi.getUserTickets(_currentUser).then(function(tursoCount) {
        if (tursoCount > (tickets[_currentUser] || 0)) {
          tickets[_currentUser] = tursoCount;
          localStorage.setItem("jit_user_tickets", JSON.stringify(tickets));
          statTickets.textContent = String(tursoCount);
        }
      }).catch(function() {});
    }
  };

  // ===== 经验增加 =====
  var _addExp = function(userId, exp) {
    if (!_userLevelCache[userId]) _userLevelCache[userId] = { level: 0, exp: 0, streak: 0 };
    _userLevelCache[userId].exp = (_userLevelCache[userId].exp || 0) + exp;
    var result = { levelData: _userLevelCache[userId], leveledUp: false };
    var newLevel = 0;
    for (var i = LEVEL_CONFIG.length - 1; i >= 0; i--) { if (_userLevelCache[userId].exp >= LEVEL_CONFIG[i].expNeed) { newLevel = LEVEL_CONFIG[i].level; break; } }
    if (newLevel > _userLevelCache[userId].level) { _userLevelCache[userId].level = newLevel; result.leveledUp = true; }
    if (JITApi && JITApi.updateUserLevel) {
      JITApi.updateUserLevel(userId, { level: _userLevelCache[userId].level, exp: _userLevelCache[userId].exp, streak: _userLevelCache[userId].streak }).catch(function() {});
    }
    return result;
  };

  // ===== 刷新个人中心（页面内嵌区块） =====
  var _refreshUserCenterUI = function() {
    if (!_currentUser) return;
    _refreshLocalPoints();

    var levelData = _getUserLevel(_currentUser);
    var levelInfo = _getLevelInfo(levelData.level);
    var nextInfo = _getLevelInfo(levelData.level + 1);
    var expPct = 0;
    if (nextInfo) { expPct = Math.min(100, ((levelData.exp - levelInfo.expNeed) / (nextInfo.expNeed - levelInfo.expNeed)) * 100); } else { expPct = 100; }

    var pn = document.getElementById("profileName");
    var prn = document.getElementById("profileRealName");
    var plb = document.getElementById("profileLevelBadge");
    var plf = document.getElementById("profileLevelFill");
    var pe = document.getElementById("profileExp");
    if (pn) pn.textContent = _currentUser;
    if (prn) prn.innerHTML = '<span style="display:inline-flex;align-items:center;gap:4px;">真实姓名: <span class="loading-brand-inline">' + window._JIT_LOADING_SVG + '</span></span>';
    JITApi.getUserProfile(_currentUser).then(function(p) { if (prn) prn.textContent = p && p.fullName ? "真实姓名: " + p.fullName : "真实姓名: —"; }).catch(function() { if (prn) prn.textContent = "真实姓名: —"; });
    if (plb) plb.textContent = "Lv" + levelData.level + " " + levelInfo.name;
    if (plf) plf.style.width = expPct + "%";
    if (pe) pe.textContent = "经验值: " + levelData.exp + " / " + (nextInfo ? nextInfo.expNeed : "MAX");

    var avatarSaved = localStorage.getItem("jit_avatar_" + _currentUser);
    var ac = document.getElementById("avatarCircle");
    var ai = document.getElementById("avatarInitial");
    var savedFrame = localStorage.getItem("jit_avatar_frame") || "none";
    if (ac) {
      ac.classList.remove("frame-gold", "frame-diamond", "frame-ruby", "frame-rainbow");
      if (savedFrame && savedFrame !== "none") ac.classList.add("frame-" + savedFrame);
      if (avatarSaved) {
        ac.innerHTML = '<img src="' + avatarSaved + '" alt="avatar">';
      } else if (ai) {
        ai.textContent = (_currentUser || "用").charAt(0).toUpperCase();
      }
    }

    var vouchers = _getLocalVouchers();
    var sv = document.getElementById("statVouchers");
    var ss = document.getElementById("statStreak");
    var st = document.getElementById("statTickets");
    var sr = document.getElementById("statRewards");
    if (sv) sv.textContent = vouchers.length;
    if (ss) ss.textContent = levelData.streak || 0;
    var tickets = JSON.parse(localStorage.getItem("jit_user_tickets") || "{}");
    if (st) st.textContent = tickets[_currentUser] || 0;
    var slotRecords = JSON.parse(localStorage.getItem("jit_slot_records") || "[]");
    var totalReward = 0;
    for (var i = 0; i < slotRecords.length; i++) { if (slotRecords[i].username === _currentUser) totalReward += parseFloat(slotRecords[i].totalReward || 0); }
    if (sr) sr.textContent = "¥" + totalReward.toFixed(2);

    var tw = document.getElementById("ticketWall");
    if (tw) {
      var mySlots = slotRecords.filter(function(r) { return r.username === _currentUser; });
      if (mySlots.length === 0) { tw.innerHTML = '<div class="ticket-wall-empty">暂无抽过的凭证</div>'; } else {
        var h = "";
        for (var j = 0; j < mySlots.length; j++) { var rec = mySlots[j]; h += '<div class="ticket-wall-item"><span class="tw-discount">' + _escapeHtml(rec.scratchDiscount || "") + '</span><div class="tw-shop">' + _escapeHtml(rec.shopName || "未知店铺") + '</div><div class="tw-date">' + (rec.date || "").substring(0, 10) + '</div>'; if (parseFloat(rec.totalReward || 0) > 0) h += '<div class="tw-reward">¥' + rec.totalReward + '</div>'; h += '</div>'; }
        tw.innerHTML = h;
      }
    }

    _renderBadges(levelData.level);
    _renderTasks(levelData);
    _renderRiskStatus();
    _renderTicketCount();
    _refreshThemePickerUI();
    _refreshFramePickerUI();
  };

  // ===== 个人中心头像上传 =====
  var _handleUCProfileAvatarUpload = function(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) { _showToast("头像文件不能超过1.5MB", "error"); return; }
    var reader = new FileReader();
    reader.onload = function(ev) {
      var dataUrl = ev.target.result;
      localStorage.setItem("jit_avatar_" + _currentUser, dataUrl);
      var ac = document.getElementById("avatarCircle");
      if (ac) ac.innerHTML = '<img src="' + dataUrl + '" alt="avatar">';
      _renderProfileHeader();
      _showToast("头像更新成功", "success");
      // 上传到 GitHub 并同步到 Turso
      JITApi.uploadAvatar(dataUrl).then(function(url) {
        if (url) {
          localStorage.setItem("jit_avatar_" + _currentUser, url);
          return JITApi.updateUserLevel(_currentUser, { avatar: url });
        }
      }).catch(function() {});
    };
    reader.readAsDataURL(file);
  };

  // ===== 修改密码 =====
  var _doChangePassword = function() {
    var inp = document.getElementById("inputNewPassword");
    if (!inp || !inp.value.trim()) { _showToast("请输入新密码", "error"); return; }
    var pwd = inp.value.trim();
    JITApi.updateUserPassword(_currentUser, pwd).then(function() { _showToast("密码修改成功", "success"); inp.value = ""; }).catch(function(err) { _showToast("密码修改失败: " + (err.message || ""), "error"); });
  };

  // ===== 装扮系统 =====
  var _getUnlockedOutfits = function() { try { return JSON.parse(localStorage.getItem("jit_unlocked_outfits") || "[]"); } catch(e) { return []; } };
  var _saveUnlockedOutfits = function(o) {
    localStorage.setItem("jit_unlocked_outfits", JSON.stringify(o));
    // 同步到 Turso（数据库为准）
    if (_currentUser && JITApi && JITApi.syncOutfitsFromLocal) {
      JITApi.syncOutfitsFromLocal(_currentUser, o).catch(function() {});
    }
  };
  var _isOutfitUnlocked = function(type, id) { if (id === "default" || id === "none") return true; return _getUnlockedOutfits().indexOf(type + "_" + id) !== -1; };

  // 用积分解锁装扮（先扣分成功，才解锁；冻结/积分不足会被拒绝）
  var _unlockOutfit = function(type, id, cost) {
    if (_isOutfitUnlocked(type, id)) return Promise.resolve(true);
    if (_currentPoints < cost) {
      _showToast("积分不足！需要 " + cost + " 积分", "error");
      return Promise.resolve(false);
    }
    if (JITPoints && JITPoints.doAction) {
      return JITPoints.doAction("unlock_outfit", _currentUser, { cost: cost, outfitId: id }).then(function() {
        var ul = _getUnlockedOutfits(); ul.push(type + "_" + id); _saveUnlockedOutfits(ul);
        _refreshLocalPoints();
        return true;
      }).catch(function(err) {
        _showToast("解锁失败：" + ((err && err.message) ? err.message : "积分操作被拒绝（可能账户已冻结）"), "error");
        return false;
      });
    }
    var ul = _getUnlockedOutfits(); ul.push(type + "_" + id); _saveUnlockedOutfits(ul);
    return Promise.resolve(true);
  };

  var _showBuyConfirm = function(type, id, cost, name, onConfirm) {
    var ov = document.getElementById("buyConfirmOverlay");
    var nel = document.getElementById("buyConfirmName");
    var cel = document.getElementById("buyConfirmCost");
    var pel = document.getElementById("buyConfirmPts");
    var btnBuy = document.getElementById("btnBuyConfirm");
    var btnCancel = document.getElementById("btnBuyCancel");
    if (!ov || !nel || !cel) return;
    nel.textContent = name; cel.textContent = String(cost);
    if (pel) pel.textContent = "当前积分：" + String(_currentPoints);
    ov.classList.add("active");
    var doConfirm = function() { ov.classList.remove("active"); btnBuy.removeEventListener("click", doConfirm); btnCancel.removeEventListener("click", doCancel); document.removeEventListener("keydown", onEsc); onConfirm(); };
    var doCancel = function() { ov.classList.remove("active"); btnBuy.removeEventListener("click", doConfirm); btnCancel.removeEventListener("click", doCancel); document.removeEventListener("keydown", onEsc); };
    var onEsc = function(e) { if (e.key === "Escape") doCancel(); };
    btnBuy.addEventListener("click", doConfirm); btnCancel.addEventListener("click", doCancel); document.addEventListener("keydown", onEsc);
    ov.addEventListener("click", function(e) { if (e.target === ov) doCancel(); }, { once: true });
  };

  var _applyTheme = function(theme) {
    var b = document.body;
    b.classList.remove("theme-ocean", "theme-forest", "theme-rose", "theme-sunset", "theme-galaxy");
    if (theme && theme !== "default") b.classList.add("theme-" + theme);
    localStorage.setItem("jit_theme", theme || "default");
    _refreshThemePickerUI();
  };

  var _setTheme = function(theme, cost) {
    if (_isOutfitUnlocked("theme", theme)) { _applyTheme(theme); _showToast("🎨 主题装扮已切换", "success"); _refreshUserCenterUI(); return; }
    if (cost <= 0) { _applyTheme(theme); _showToast("🎨 主题装扮已切换", "success"); _refreshUserCenterUI(); return; }
    if (_currentPoints < cost) { _showToast("积分不足！需要 " + cost + " 积分，当前只有 " + _currentPoints + " 积分", "error"); return; }
    var names = { ocean: "深海蓝主题", forest: "森林绿主题", rose: "玫瑰金主题", sunset: "日落橙主题", galaxy: "星云紫主题" };
    _showBuyConfirm("theme", theme, cost, names[theme] || (theme + "主题"), function() {
      _unlockOutfit("theme", theme, cost).then(function(ok) {
        if (!ok) return;
        _applyTheme(theme);
        _showToast("🎨 已解锁" + (names[theme] || theme) + "！（消耗 " + cost + " 积分）", "success");
        _refreshUserCenterUI();
      });
    });
  };

  var _applyAvatarFrame = function(frame) {
    var ac = document.getElementById("avatarCircle");
    if (ac) { ac.classList.remove("frame-gold", "frame-diamond", "frame-ruby", "frame-rainbow"); if (frame && frame !== "none") ac.classList.add("frame-" + frame); }
    var pa = document.getElementById("profileAvatar");
    if (pa) { pa.classList.remove("frame-gold", "frame-diamond", "frame-ruby", "frame-rainbow"); if (frame && frame !== "none") pa.classList.add("frame-" + frame); }
    localStorage.setItem("jit_avatar_frame", frame || "none");
    // 同步到 Turso
    if (_currentUser) {
      JITApi.updateUserLevel(_currentUser, { avatarFrame: frame || "none" }).catch(function() {});
    }
    _refreshFramePickerUI();
  };

  var _setAvatarFrame = function(frame, cost) {
    if (_isOutfitUnlocked("frame", frame)) { _applyAvatarFrame(frame); _showToast("🖼️ 头像框已切换", "success"); _refreshUserCenterUI(); return; }
    if (cost <= 0) { _applyAvatarFrame(frame); _showToast("🖼️ 头像框已切换", "success"); _refreshUserCenterUI(); return; }
    if (_currentPoints < cost) { _showToast("积分不足！需要 " + cost + " 积分，当前只有 " + _currentPoints + " 积分", "error"); return; }
    var names = { gold: "金框头像框", diamond: "钻石头像框", ruby: "红宝石头像框", rainbow: "彩虹头像框" };
    _showBuyConfirm("frame", frame, cost, names[frame] || (frame + "头像框"), function() {
      _unlockOutfit("frame", frame, cost).then(function(ok) {
        if (!ok) return;
        _applyAvatarFrame(frame);
        _showToast("🖼️ 已解锁" + (names[frame] || frame) + "！（消耗 " + cost + " 积分）", "success");
        _refreshUserCenterUI();
      });
    });
  };

  var _refreshThemePickerUI = function() {
    var cur = localStorage.getItem("jit_theme") || "default";
    var opts = document.querySelectorAll("#themePicker .theme-option");
    opts.forEach(function(opt) {
      var t = opt.getAttribute("data-theme"), c = parseInt(opt.getAttribute("data-cost") || "0");
      opt.classList.toggle("theme-active", t === cur); opt.classList.toggle("theme-locked", !_isOutfitUnlocked("theme", t));
      var cel = opt.querySelector(".theme-cost");
      if (cel) { if (_isOutfitUnlocked("theme", t)) { cel.textContent = "已解锁"; cel.className = "theme-cost unlocked"; } else { cel.textContent = "🛒 " + c + "分"; cel.className = "theme-cost"; } }
    });
    var pe = document.getElementById("outfitPointCount");
    if (pe) pe.textContent = String(_currentPoints);
  };

  var _refreshFramePickerUI = function() {
    var cur = localStorage.getItem("jit_avatar_frame") || "none";
    var opts = document.querySelectorAll("#avatarFramePicker .theme-option");
    opts.forEach(function(opt) {
      var f = opt.getAttribute("data-frame"), c = parseInt(opt.getAttribute("data-cost") || "0");
      opt.classList.toggle("theme-active", f === cur); opt.classList.toggle("theme-locked", !_isOutfitUnlocked("frame", f));
      var cel = opt.querySelector(".theme-cost");
      if (cel) { if (_isOutfitUnlocked("frame", f)) { cel.textContent = "已解锁"; cel.className = "theme-cost unlocked"; } else { cel.textContent = "🛒 " + c + "分"; cel.className = "theme-cost"; } }
    });
  };

  var _initOutfits = function() {
    var st = localStorage.getItem("jit_theme") || "default";
    var sf = localStorage.getItem("jit_avatar_frame") || "none";
    if (st !== "default" && !_isOutfitUnlocked("theme", st)) { st = "default"; localStorage.setItem("jit_theme", "default"); }
    if (sf !== "none" && !_isOutfitUnlocked("frame", sf)) { sf = "none"; localStorage.setItem("jit_avatar_frame", "none"); }
    _applyTheme(st);
    _applyAvatarFrame(sf);
  };

  var _initOutfitEvents = function() {
    document.querySelectorAll("#themePicker .theme-option").forEach(function(opt) {
      opt.addEventListener("click", function() { _setTheme(opt.getAttribute("data-theme"), parseInt(opt.getAttribute("data-cost") || "0")); });
    });
    document.querySelectorAll("#avatarFramePicker .theme-option").forEach(function(opt) {
      opt.addEventListener("click", function() { _setAvatarFrame(opt.getAttribute("data-frame"), parseInt(opt.getAttribute("data-cost") || "0")); });
    });
  };

  // ===== 中奖墙 =====
  var _renderWinWall = function() {
    var inner = document.getElementById("winWallInner");
    if (!inner) return;
    if (JITApi && JITApi.getWinWall) {
      return JITApi.getWinWall().then(function(ww) {
        var items = ww || [];
        if (items.length === 0) {
          inner.innerHTML = '<span class="win-wall-item" style="color:var(--text-dim);">暂无中奖记录，去工作台抽奖吧~</span>';
          return;
        }
        var h = "";
        items.forEach(function(item) {
          h += '<span class="win-wall-item">🎉 <b>' + _escapeHtml(item.user_id || "") + '</b> 中了 <b style="color:var(--gold);">' + _escapeHtml(String(item.prize_name || "")) + '</b>';
          if (item.prize_cash && parseFloat(item.prize_cash) > 0) h += ' 返现 <b style="color:var(--success);">¥' + item.prize_cash + '</b>';
          h += '</span>';
        });
        inner.innerHTML = h;
      }).catch(function() {
        inner.innerHTML = '<span class="win-wall-item" style="color:var(--danger);">加载中奖墙失败</span>';
      });
    }
    inner.innerHTML = '<span class="win-wall-item" style="color:var(--text-dim);">加载中奖墙中...</span>';
    return Promise.resolve();
  };

  // ===== 初始化（强制走代理，并行加载） =====
  var _inited = false;
  var init = function() {
    // 幂等：内嵌到 SPA 时可能被多次触发
    if (_inited) return Promise.resolve();
    // 片段尚未注入（非社区页面）时不初始化
    if (!document.getElementById("communityFeed")) return Promise.resolve();

    _currentUser = localStorage.getItem("jit_current_user");
    if (!_currentUser) {
      window.location.href = "/login";
      return Promise.resolve();
    }
    _inited = true;

    _TURSO = JITApi.getTursoHelpers();
    if (!_TURSO) {
      _showToast("数据库连接失败，请刷新页面", "error");
      return Promise.resolve();
    }

    _initParticles();
    _bindEvents();

    // 预热代理：立即唤醒 Val.town 冷启动
    if (JITApi && JITApi.warmupProxy) { JITApi.warmupProxy(); }

    // 所有数据并行加载（全部走代理），加载完后统一渲染
    var startTime = Date.now();
    var levelPromise = _refreshUserLevel(_currentUser).catch(function(e) {
      console.warn("[Community] 等级加载失败:", e.message);
    });

    var voucherPromise = _loadMyVouchers().catch(function(e) {
      console.warn("[Community] 凭证加载失败:", e.message);
      _myVouchersCache = [];
      return [];
    });

    var statusPromise = _loadStatuses().catch(function(e) {
      console.warn("[Community] 动态加载失败:", e.message);
    });

    return Promise.all([levelPromise, voucherPromise, statusPromise]).then(function() {
      _renderProfileHeader();
      _refreshUserCenterUI();
      _refreshLocalPoints();
      _initOutfits();
      _renderWinWall();
      var elapsed = Date.now() - startTime;
      if (elapsed > 5000) {
        console.warn("[Community] 数据加载耗时较长: " + elapsed + "ms，请检查代理服务器状态");
      }
    }).catch(function() {});
  };

  // ===== 访客农场 =====
  var _visitTargetUser = null;
  var _visitCropCfg = { wheat:{name:"小麦",emoji:"🌾"}, corn:{name:"玉米",emoji:"🌽"}, strawberry:{name:"草莓",emoji:"🍓"}, carrot:{name:"胡萝卜",emoji:"🥕"}, tomato:{name:"番茄",emoji:"🍅"}, sunflower:{name:"向日葵",emoji:"🌻"} };

  var openVisitFarm = function(targetUsername) {
    _visitTargetUser = targetUsername;
    var overlay = document.getElementById("visitFarmOverlay");
    if (!overlay) return;
    var avatarEl = document.getElementById("visitFarmAvatar");
    var nameEl = document.getElementById("visitFarmName");
    var bodyEl = document.getElementById("visitFarmBody");
    if (!avatarEl || !nameEl || !bodyEl) return;
    var avatarSaved = localStorage.getItem("jit_avatar_" + targetUsername);
    if (avatarSaved) { avatarEl.innerHTML = '<img src="' + avatarSaved + '" alt="">'; avatarEl.style.background = "none"; }
    else { avatarEl.innerHTML = _getInitial(targetUsername); avatarEl.style.background = _getAvatarColor(targetUsername); }
    nameEl.textContent = targetUsername;
    bodyEl.innerHTML = window._JIT_LOADING_HTML;
    overlay.classList.add("active");
    JITApi.getTursoHelpers().visitFarm(targetUsername).then(function(data) {
      _renderVisitFarm(data);
    }).catch(function(e) {
      bodyEl.innerHTML = '<div class="visit-farm-empty">加载失败: ' + _escapeHtml(e.message) + '</div>';
    });
  };

  var closeVisitFarm = function() {
    var overlay = document.getElementById("visitFarmOverlay");
    if (overlay) overlay.classList.remove("active");
    _visitTargetUser = null;
  };

  var _renderVisitFarm = function(data) {
    var bodyEl = document.getElementById("visitFarmBody");
    if (!bodyEl) return;
    var shop = data.shop || { shelves: [], stock: {} };
    var farm = data.farm || [];
    var html = "";

    html += '<div class="visit-farm-section-title">🌾 农田</div>';
    if (farm.length === 0) { html += '<div class="visit-farm-empty">还未开垦农田</div>'; }
    else {
      html += '<div class="visit-farm-plots">';
      farm.forEach(function(plot) {
        var cfg = _visitCropCfg[plot.cropType] || { name: (plot.cropType || "空"), emoji: "🌱" };
        var statusLabel = "";
        if (plot.status === "empty") { cfg = { name: "空地", emoji: "🟫" }; statusLabel = ""; }
        else if (plot.status === "growing") statusLabel = "生长中";
        else if (plot.status === "mature") statusLabel = "已成熟";
        else if (plot.status === "withered") statusLabel = "枯死";
        html += '<div class="visit-plot-card"><span class="visit-plot-emoji">' + cfg.emoji + '</span>' + cfg.name + '<span class="visit-plot-label">' + statusLabel + '</span></div>';
      });
      html += '</div>';
    }

    html += '<div class="visit-farm-section-title">🏷️ 货架商品</div>';
    var shelves = shop.shelves || [];
    if (shelves.length === 0) { html += '<div class="visit-farm-empty">货架空空</div>'; }
    else {
      html += '<div class="visit-shelf-grid">';
      shelves.forEach(function(sh) {
        html += '<div class="visit-shelf-item">' +
          '<div class="visit-shelf-info"><div class="visit-shelf-item-name">' + _escapeHtml(sh.itemName || sh.itemId) + '</div><div class="visit-shelf-item-price">💰 ' + sh.sellPrice + ' 分/个（库存: ' + (sh.quantity || 0) + '）</div></div>' +
          '<button class="visit-shelf-buy-btn" onclick="JITCommunity.buyFromShelf(\'' + _escapeAttr(sh.id) + '\')" ' + ((sh.quantity || 0) <= 0 ? 'disabled' : '') + '>🛒 购买</button>' +
        '</div>';
      });
      html += '</div>';
    }

    bodyEl.innerHTML = html;
  };

  var buyFromShelf = function(shelfId) {
    if (!_visitTargetUser) { _showToast("请先进入访客农场", "error"); return; }
    var btns = document.querySelectorAll(".visit-shelf-buy-btn");
    btns.forEach(function(b) { b.disabled = true; });
    JITApi.getTursoHelpers().gameAction(_currentUser, "buy_from_user", { targetUserId: _visitTargetUser, shelfId: shelfId }).then(function(r) {
      _showToast("🎉 成功购买了" + (r.itemName || "商品") + "！花费 " + (r.cost || 0) + " 分", "success");
      _refreshLocalPoints();
      JITApi.getTursoHelpers().visitFarm(_visitTargetUser).then(function(data) {
        _renderVisitFarm(data);
      }).catch(function(e) { _showToast("刷新失败: " + e.message, "error"); });
    }).catch(function(e) {
      _showToast("购买失败: " + (e.message || "未知错误"), "error");
      btns.forEach(function(b) { b.disabled = false; });
    });
  };

  return { init: init, openVisitFarm: openVisitFarm, closeVisitFarm: closeVisitFarm, buyFromShelf: buyFromShelf, toggleLike: toggleLike, toggleComments: toggleComments, postComment: postComment };
})();

document.addEventListener("DOMContentLoaded", function() {
  // 独立 community.html 页面才自动初始化；内嵌到 work.html 时由 loader 调用
  if (document.getElementById("communityFeed") && !window.JITCommunityLoader) {
    JITCommunity.init();
  }
});