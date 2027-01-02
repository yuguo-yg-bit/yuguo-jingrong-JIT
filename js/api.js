var JITApi = (function() {
  // ========== 品牌加载动画SVG（逐笔描边） ==========
  window._JIT_LOADING_SVG = '<svg width="15.55" height="25" viewBox="0 0 15.55 27.5" xmlns="http://www.w3.org/2000/svg" style="vertical-align:text-top;"><g stroke-linecap="round" fill="none" style="stroke:#2E8870;stroke-width:2.5px;"><path d="M5.50 25L5.50 17.82L0 6.70L2.20 6.70L6.50 16L6.60 16Q8.08 12.88 8.45 12L8.45 12L10.93 6.70L13.05 6.70L7.55 17.82L7.55 25L5.50 25Z" style="stroke-dasharray:66,68;stroke-dashoffset:67;"><animate attributeName="stroke-dashoffset" to="0" dur="1500ms" calcMode="linear" repeatCount="1" fill="freeze" begin="0ms"/></path></g></svg><svg width="15.2" height="25.325" viewBox="0 0 15.2 27.825" xmlns="http://www.w3.org/2000/svg" style="vertical-align:text-top;"><g stroke-linecap="round" fill="none" style="stroke:#2E8870;stroke-width:2.5px;"><path d="M6.28 25.32Q2.18 25.32 2.18 20.07L2.18 20.07L2.18 11.50L4.20 11.50L4.20 19.82Q4.20 21.77 4.83 22.65L4.83 22.65Q5.45 23.55 6.88 23.55L6.88 23.55Q8.72 23.55 10.68 21.18L10.68 21.18L10.68 11.50L12.70 11.50L12.70 25L11.03 25L10.85 22.85L10.78 22.85Q8.63 25.32 6.28 25.32L6.28 25.32Z" style="stroke-dasharray:70,72;stroke-dashoffset:71;"><animate attributeName="stroke-dashoffset" to="0" dur="1500ms" calcMode="linear" repeatCount="1" fill="freeze" begin="200ms"/></path></g></svg><svg width="17.725" height="25.325" viewBox="0 0 17.725 27.825" xmlns="http://www.w3.org/2000/svg" style="vertical-align:text-top;"><g stroke-linecap="round" fill="none" style="stroke:#2E8870;stroke-width:2.5px;"><path d="M9.63 25.32Q5.98 25.32 3.75 22.80L3.75 22.80Q1.48 20.23 1.48 15.85L1.48 15.85Q1.48 11.50 3.83 8.90L3.83 8.90Q6.10 6.38 9.78 6.38L9.78 6.38Q12.83 6.38 15 8.60L15 8.60L13.85 9.95Q12.20 8.20 9.83 8.20L9.83 8.20Q6.98 8.20 5.30 10.22L5.30 10.22Q3.60 12.27 3.60 15.80L3.60 15.80Q3.60 19.38 5.23 21.43L5.23 21.43Q6.88 23.50 9.83 23.50L9.83 23.50Q12.10 23.50 13.30 22.35L13.30 22.35L13.30 17.35L9.33 17.35L9.33 15.63L15.23 15.63L15.23 23.23Q13.20 25.32 9.63 25.32L9.63 25.32Z" style="stroke-dasharray:96,98;stroke-dashoffset:97;"><animate attributeName="stroke-dashoffset" to="0" dur="1500ms" calcMode="linear" repeatCount="1" fill="freeze" begin="400ms"/></path></g></svg><svg width="15.2" height="25.325" viewBox="0 0 15.2 27.825" xmlns="http://www.w3.org/2000/svg" style="vertical-align:text-top;"><g stroke-linecap="round" fill="none" style="stroke:#2E8870;stroke-width:2.5px;"><path d="M6.28 25.32Q2.18 25.32 2.18 20.07L2.18 20.07L2.18 11.50L4.20 11.50L4.20 19.82Q4.20 21.77 4.83 22.65L4.83 22.65Q5.45 23.55 6.88 23.55L6.88 23.55Q8.72 23.55 10.68 21.18L10.68 21.18L10.68 11.50L12.70 11.50L12.70 25L11.03 25L10.85 22.85L10.78 22.85Q8.63 25.32 6.28 25.32L6.28 25.32Z" style="stroke-dasharray:70,72;stroke-dashoffset:71;"><animate attributeName="stroke-dashoffset" to="0" dur="1500ms" calcMode="linear" repeatCount="1" fill="freeze" begin="600ms"/></path></g></svg><svg width="16.25" height="25.325" viewBox="0 0 16.25 27.825" xmlns="http://www.w3.org/2000/svg" style="vertical-align:text-top;"><g stroke-linecap="round" fill="none" style="stroke:#2E8870;stroke-width:2.5px;"><path d="M7.53 25.32Q4.95 25.32 3.20 23.48L3.20 23.48Q1.33 21.50 1.33 18.27L1.33 18.27Q1.33 15 3.20 13.02L3.20 13.02Q4.93 11.15 7.53 11.15L7.53 11.15Q10.13 11.15 11.88 13.02L11.88 13.02Q13.75 15 13.75 18.27L13.75 18.27Q13.75 21.50 11.88 23.48L11.88 23.48Q10.13 25.32 7.53 25.32L7.53 25.32ZM7.53 23.63Q9.35 23.63 10.50 22.15L10.50 22.15Q11.65 20.68 11.65 18.27L11.65 18.27Q11.65 15.88 10.50 14.38L10.50 14.38Q9.35 12.88 7.53 12.88L7.53 12.88Q5.70 12.88 4.58 14.38L4.58 14.38Q3.43 15.85 3.43 18.27L3.43 18.27Q3.43 20.68 4.58 22.15L4.58 22.15Q5.70 23.63 7.53 23.63L7.53 23.63Z" style="stroke-dasharray:72,74;stroke-dashoffset:73;"><animate attributeName="stroke-dashoffset" to="0" dur="1500ms" calcMode="linear" repeatCount="1" fill="freeze" begin="800ms"/></path></g></svg><svg width="15.45" height="25" viewBox="0 0 15.45 27.5" xmlns="http://www.w3.org/2000/svg" style="vertical-align:text-top;"><g stroke-linecap="round" fill="none" style="stroke:#2E8870;stroke-width:2.5px;"><path d="M2.55 25L2.55 6.70L12.95 6.70L12.95 8.45L4.63 8.45L4.63 14.90L11.68 14.90L11.68 16.65L4.63 16.65L4.63 25L2.55 25Z" style="stroke-dasharray:71,73;stroke-dashoffset:72;"><animate attributeName="stroke-dashoffset" to="0" dur="1500ms" calcMode="linear" repeatCount="1" fill="freeze" begin="1000ms"/></path></g></svg><svg width="7.375" height="25" viewBox="0 0 7.375 27.5" xmlns="http://www.w3.org/2000/svg" style="vertical-align:text-top;"><g stroke-linecap="round" fill="none" style="stroke:#2E8870;stroke-width:2.5px;"><path d="M2.38 25L2.38 11.50L4.40 11.50L4.40 25L2.38 25ZM3.40 8.60Q2.75 8.60 2.35 8.20L2.35 8.20Q1.93 7.82 1.93 7.22L1.93 7.22Q1.93 5.82 3.40 5.82L3.40 5.82Q4.03 5.82 4.45 6.20L4.45 6.20Q4.88 6.60 4.88 7.22L4.88 7.22Q4.88 7.82 4.45 8.20L4.45 8.20Q4 8.60 3.40 8.60L3.40 8.60Z" style="stroke-dasharray:40,42;stroke-dashoffset:41;"><animate attributeName="stroke-dashoffset" to="0" dur="1500ms" calcMode="linear" repeatCount="1" fill="freeze" begin="1200ms"/></path></g></svg><svg width="15.475" height="25" viewBox="0 0 15.475 27.5" xmlns="http://www.w3.org/2000/svg" style="vertical-align:text-top;"><g stroke-linecap="round" fill="none" style="stroke:#2E8870;stroke-width:2.5px;"><path d="M2.38 25L2.38 11.50L4.03 11.50L4.23 13.47L4.30 13.47Q6.68 11.15 8.85 11.15L8.85 11.15Q12.98 11.15 12.98 16.42L12.98 16.42L12.98 25L10.93 25L10.93 16.67Q10.93 12.92 8.25 12.92L8.25 12.92Q6.53 12.92 4.40 15.13L4.40 15.13L4.40 25L2.38 25Z" style="stroke-dasharray:70,72;stroke-dashoffset:71;"><animate attributeName="stroke-dashoffset" to="0" dur="1500ms" calcMode="linear" repeatCount="1" fill="freeze" begin="1400ms"/></path></g></svg>';
  window._JIT_LOADING_HTML = '<div class="loading-brand">' + window._JIT_LOADING_SVG + '</div>';
  window._JIT_LOADING_HTML_SM = '<div class="loading-brand loading-brand-sm" style="padding:0;margin-top:6px;">' + window._JIT_LOADING_SVG + '</div>';

  // ========== Turso 代理配置 ==========
  // 新后端（Hostless 单服务）：主代理 / 游戏引擎 / 忘记密码已合并到同一域名
  var _tursoProxy = "https://yuguojinrong.hostless.app";
  var _gameProxy = "https://yuguojinrong.hostless.app";
  var _fpProxy = "https://yuguojinrong.hostless.app";

  // ========== Turso 代理调用 ==========
  // 登录态保存在后端下发的 HttpOnly Cookie 中，前端只能看到非敏感的用户名标记；
  // localStorage 里不再保存任何长期会话令牌。
  var _sessionKind = function() { return window.__JIT_ADMIN_SESSION__ ? "admin" : "user"; };
  var _currentOperator = function() {
    try { return localStorage.getItem("jit_current_user") || "anonymous"; } catch(e) { return "anonymous"; }
  };
  var _userMarker = function() {
    try {
      if (_sessionKind() === "admin") return localStorage.getItem("jit_admin_session_user") || "";
      return localStorage.getItem("jit_session_user") || "";
    } catch(e) { return ""; }
  };
  var _sessionToken = function() {
    // 会话令牌存 sessionStorage（随标签页关闭清除），并保留 localStorage 旧版兼容。
    // 跨站第三方 Cookie 会被部分浏览器拦截，因此请求头令牌是主要的会话通道。
    try {
      var k = window.__JIT_ADMIN_SESSION__ ? "jit_admin_token" : "jit_session_token";
      return sessionStorage.getItem(k) || localStorage.getItem(k) || "";
    } catch(e) { return ""; }
  };
  var _hasSession = function() { return !!_sessionToken() || !!_userMarker(); };
  // SHA-256（用于动作令牌的请求签名，与口令无关；口令全部明文走 HTTPS 由后端校验）
  var _sha256hex = function(str) {
    try {
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(function(buf) {
        return Array.from(new Uint8Array(buf)).map(function(b) { return b.toString(16).padStart(2, "0"); }).join("");
      });
    } catch (e) {
      return Promise.reject(new Error("当前环境不支持哈希计算"));
    }
  };
  var FETCH_TIMEOUT_MS = 25000;
  // Hostless 免费实例在重启窗口会返回 Hostless 网关的 HTML 404/502/503/504（请求未到达应用），
  // 这类失败可以安全重发；网络层连接失败同理。写操作重发也不会重复执行（请求未到应用）。
  var _GW_RETRY_MAX = 3;
  var _GW_RETRY_DELAY_MS = 1200;
  var _isGatewayDownResponse = function(res) {
    try {
      if (!res || [404, 502, 503, 504].indexOf(res.status) === -1) return false;
      var ct = String(res.headers.get("content-type") || "").toLowerCase();
      return ct.indexOf("application/json") === -1;
    } catch (e) { return false; }
  };
  var _fetchWithTimeout = function(url, options, timeoutMs, _attempt) {
    var attempt = _attempt || 1;
    var ms = timeoutMs || FETCH_TIMEOUT_MS;
    var controller = new AbortController();
    var timer = setTimeout(function() { controller.abort(); }, ms);
    var opts = Object.assign({ credentials: "include" }, options, { signal: controller.signal });
    return fetch(url, opts).then(function(res) {
      clearTimeout(timer);
      if (_isGatewayDownResponse(res) && attempt < _GW_RETRY_MAX) {
        try { if (res.body && typeof res.body.cancel === "function") res.body.cancel().catch(function(){}); } catch (e) {}
        return new Promise(function(resolve) { setTimeout(resolve, _GW_RETRY_DELAY_MS * attempt); })
          .then(function() { return _fetchWithTimeout(url, options, timeoutMs, attempt + 1); });
      }
      return res;
    }, function(err) {
      clearTimeout(timer);
      // 只有网络层失败可安全重试；超时/主动中止（AbortError）不重试，避免重复提交
      if (attempt < _GW_RETRY_MAX && err && err.name !== "AbortError") {
        return new Promise(function(resolve) { setTimeout(resolve, _GW_RETRY_DELAY_MS * attempt); })
          .then(function() { return _fetchWithTimeout(url, options, timeoutMs, attempt + 1); });
      }
      throw err;
    });
  };

  // ========== 60 秒动作令牌 + 请求签名（安全升级） ==========
  // 登录后服务端签发 1 分钟有效的 action token；之后每次业务请求只发送：
  //   { action, token, userHash, sign, payload }
  // sign = HMAC-SHA256(token, action + "\n" + token + "\n" + userHash + "\n" + payloadHash)
  var _actionState = { token: "", userHash: "", exp: 0, sid: "", pending: null, pendingSid: "" };
  var _PUBLIC_ENDPOINTS = [
    "/login", "/login/region-continue", "/logout", "/oauth/exchange",
    "/oauth/email/apply", "/oauth/email/apply-send-code",
    "/oauth/email/forgot-password", "/oauth/email/reset-password",
    "/health", "/geo", "/gate/status"
  ];

  var _hmacSha256Hex = function(secret, message) {
    try {
      return crypto.subtle.importKey(
        "raw", new TextEncoder().encode(String(secret || "")),
        { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
      ).then(function(key) {
        return crypto.subtle.sign("HMAC", key, new TextEncoder().encode(String(message || "")));
      }).then(function(sig) {
        return Array.from(new Uint8Array(sig)).map(function(b) { return b.toString(16).padStart(2, "0"); }).join("");
      });
    } catch (e) {
      return Promise.reject(new Error("当前环境不支持签名计算"));
    }
  };

  var _stableStringify = function(value) {
    if (value === null || typeof value !== "object") return JSON.stringify(value);
    if (Array.isArray(value)) return "[" + value.map(_stableStringify).join(",") + "]";
    var keys = Object.keys(value).sort();
    return "{" + keys.map(function(k) {
      return JSON.stringify(k) + ":" + _stableStringify(value[k]);
    }).join(",") + "}";
  };

  var _resetActionState = function() {
    _actionState = { token: "", userHash: "", exp: 0, sid: "", pending: null, pendingSid: "" };
  };

  var _storeActionToken = function(session, data) {
    if (!session || !data || !data.token) return;
    var expMs = data.expiresAt ? new Date(data.expiresAt).getTime() : (Date.now() + 60000);
    if (!isFinite(expMs)) expMs = Date.now() + 60000;
    _actionState = {
      token: String(data.token),
      userHash: String(data.userHash || ""),
      exp: expMs,
      sid: String(session),
      pending: null,
      pendingSid: ""
    };
  };

  var _actionSid = function(session) {
    var kind = _sessionKind();
    var marker = _userMarker();
    return "cookie:" + kind + ":" + String(marker || "") + (session ? (":" + String(session)) : "");
  };

  var _ensureActionToken = function(forceRefresh) {
    var session = _sessionToken(); // 旧版兼容；Cookie 模式下为空
    var marker = _userMarker();
    if (!session && !marker) return Promise.reject(new Error("未登录或会话已失效，请重新登录"));
    var sid = session ? ("hdr:" + session) : _actionSid(marker);
    var now = Date.now();
    if (!forceRefresh && _actionState.token && _actionState.sid === sid && _actionState.exp - now > 8000) {
      return Promise.resolve(_actionState);
    }
    if (!forceRefresh && _actionState.pending && _actionState.pendingSid === sid) {
      return _actionState.pending;
    }
    var headers = { "Content-Type": "application/json", "X-Session-Kind": _sessionKind() };
    if (session) headers["X-Session-Token"] = session;
    var p = _fetchWithTimeout(_tursoProxy + "/auth/action-token", {
      method: "POST",
      credentials: "include",
      headers: headers,
      body: "{}"
    }, 12000).then(function(resp) {
      return resp.text().then(function(txt) {
        var data = {};
        try { data = txt ? JSON.parse(txt) : {}; } catch (e) { data = {}; }
        if (!resp.ok || !data.token) {
          var err = new Error(data.error || ("获取动作令牌失败 HTTP " + resp.status));
          err.code = data.code || "ACTION_TOKEN_FETCH_FAILED";
          err.status = resp.status;
          throw err;
        }
        return data;
      });
    }).then(function(data) {
      _storeActionToken(sid, data);
      return _actionState;
    });
    _actionState.pending = p;
    _actionState.pendingSid = sid;
    var clearPending = function() {
      if (_actionState.pending === p) { _actionState.pending = null; _actionState.pendingSid = ""; }
    };
    p.then(clearPending, clearPending);
    return p;
  };

  var _shouldSignEndpoint = function(endpoint) {
    var p = String(endpoint || "").split("?")[0];
    return _PUBLIC_ENDPOINTS.indexOf(p) === -1;
  };

  var _actionNameFor = function(endpoint, payload) {
    var p = String(endpoint || "").split("?")[0];
    var b = payload || {};
    if (p === "/db") return "db:" + String(b.op || "");
    if (p === "/sql") return "sql:admin";
    if (p === "/points") return "points:direct";
    if (p === "/points/action") return "points:action:" + String(b.action || "");
    if (p === "/balance") return "balance:get";
    if (p === "/audit") return "audit:write";
    if (p === "/lottery/draw") return "lottery:draw";
    if (p === "/upload-image") return "upload:image";
    if (p === "/farm-load") return "farm:load";
    if (p === "/farm-save") return "farm:save";
    if (p === "/session/email-check") return "session:email-check";
    if (p === "/oauth/email/bind") return "oauth:email:bind";
    if (p === "/oauth/email/check-bind") return "oauth:email:check-bind";
    if (p === "/oauth/email/verify-bind") return "oauth:email:verify-bind";
    if (p === "/game") return "game:" + String(b.action || "");
    if (p === "/community") return "community:" + String(b.action || "");
    if (p === "/visit") return "visit:farm";
    return "api:" + p.replace(/^\/+/, "");
  };

  var _buildActionEnvelope = function(act, action, payload) {
    var body = payload === undefined ? {} : payload;
    // 与网络传输保持一致：先做一次 JSON 归一化（去掉 undefined / 转成可序列化值），
    // 否则前后端对 payload 计算出的摘要可能不一致。
    try { body = JSON.parse(JSON.stringify(body)); } catch (e) { body = {}; }
    return _sha256hex(_stableStringify(body)).then(function(payloadHash) {
      var userHash = act.userHash || "";
      if (!userHash) return _sha256hex("jit:user:" + _currentOperator()).then(function(uh) { return { uh: uh, ph: payloadHash }; });
      return { uh: userHash, ph: payloadHash };
    }).then(function(h) {
      var msg = [String(action || ""), String(act.token || ""), String(h.uh || ""), String(h.ph || "")].join("\n");
      return _hmacSha256Hex(act.token, msg).then(function(sign) {
        return {
          action: String(action || ""),
          token: String(act.token || ""),
          userHash: String(h.uh || ""),
          sign: sign,
          payload: body
        };
      });
    });
  };

  var _parseFetchResult = function(resp) {
    var etag = "";
    try { etag = resp.headers.get("etag") || ""; } catch (e) {}
    return resp.text().then(function(txt) {
      var data = null;
      try { data = txt ? JSON.parse(txt) : {}; } catch (e) { data = null; }
      return { ok: resp.ok, status: resp.status, text: txt, data: data, etag: etag };
    });
  };

  // ========== 只读接口 ETag 条件缓存（按用户隔离，落 localStorage） ==========
  // 服务端只对只读查询返回 ETag；客户端保存 { etag, data }，下次请求携带
  // If-None-Match，服务端返回 304 时直接复用缓存，避免重复传输与反序列化。
  // 写操作（无 ETag）不会进入缓存；缓存命中后仍会异步向服务端校验，保证数据新鲜。
  var _READ_CACHE_PREFIX = "jit_read_cache_v1:";
  var _READ_CACHE_MAX = 32;
  var _readMemCache = {};
  var _readCacheScope = function() {
    try {
      var u = localStorage.getItem("jit_session_user") || localStorage.getItem("jit_current_user") || "anon";
      return u + (window.__JIT_ADMIN_SESSION__ ? ":admin" : ":user");
    } catch (e) { return "anon"; }
  };
  var _normalizeCacheBody = function(body) {
    var b = body === undefined || body === null ? {} : body;
    try { b = JSON.parse(JSON.stringify(b)); } catch (e) { b = {}; }
    return b;
  };
  var _readCacheKeyOf = function(endpoint, action, body) {
    return _READ_CACHE_PREFIX + _readCacheScope() + ":" + String(endpoint) + ":" + String(action) + ":" + _stableStringify(_normalizeCacheBody(body));
  };
  var _getReadCache = function(key) {
    if (_readMemCache[key]) return _readMemCache[key];
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      if (!obj || !obj.etag || obj.data === undefined) return null;
      _readMemCache[key] = obj;
      return obj;
    } catch (e) { return null; }
  };
  var _deleteReadCache = function(key) {
    delete _readMemCache[key];
    try { localStorage.removeItem(key); } catch (e) {}
  };
  var _pruneReadCache = function() {
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(_READ_CACHE_PREFIX) === 0) keys.push(k);
      }
      if (keys.length <= _READ_CACHE_MAX) return;
      keys.sort(function(a, b) {
        var ta = 0, tb = 0;
        try { ta = (JSON.parse(localStorage.getItem(a)) || {}).t || 0; } catch (e) {}
        try { tb = (JSON.parse(localStorage.getItem(b)) || {}).t || 0; } catch (e) {}
        return ta - tb;
      });
      var removeN = keys.length - _READ_CACHE_MAX;
      for (var j = 0; j < removeN; j++) {
        delete _readMemCache[keys[j]];
        localStorage.removeItem(keys[j]);
      }
    } catch (e) {}
  };
  var _setReadCache = function(key, etag, data) {
    if (!etag) return;
    var entry = { etag: String(etag), data: data, t: Date.now() };
    _readMemCache[key] = entry;
    try {
      var raw = JSON.stringify(entry);
      if (raw.length > 450 * 1024) return; // 单条过大不落盘
      try {
        localStorage.setItem(key, raw);
      } catch (quotaErr) {
        _pruneReadCache();
        try { localStorage.setItem(key, raw); } catch (e2) {}
      }
      _pruneReadCache();
    } catch (e) {}
  };
  var _peekReadCache = function(endpoint, body) {
    var b = _normalizeCacheBody(body);
    var action = _actionNameFor(endpoint, b);
    var entry = _getReadCache(_readCacheKeyOf(endpoint, action, b));
    return entry ? entry.data : null;
  };

  var _throwResponseError = function(res) {
    var msg = "代理错误 HTTP " + res.status;
    if (res.data && (res.data.error || res.data.message)) msg = res.data.error || res.data.message;
    else if (res.text) msg = "代理错误 HTTP " + res.status + ": " + String(res.text).substring(0, 200);
    var err = new Error(msg);
    err.status = res.status;
    err.code = res.data && res.data.code;
    throw err;
  };

  var _executeActionRequest = function(endpoint, payload, timeoutMs, isRetry) {
    var body = payload || {};
    var wantSign = _shouldSignEndpoint(endpoint) && _hasSession();
    if (!wantSign) {
      var legacyPayload = {};
      Object.keys(body).forEach(function(k) { legacyPayload[k] = body[k]; });
      if (!legacyPayload.operator) legacyPayload.operator = _currentOperator();
      var plainHeaders = { "Content-Type": "application/json", "X-Session-Kind": _sessionKind() };
      var legacyTok = _sessionToken();
      if (legacyTok) plainHeaders["X-Session-Token"] = legacyTok;
      return _fetchWithTimeout(_tursoProxy + endpoint, {
        method: "POST",
        credentials: "include",
        headers: plainHeaders,
        body: JSON.stringify(legacyPayload)
      }, timeoutMs).then(_parseFetchResult).then(function(res) {
        if (!res.ok) _throwResponseError(res);
        var data = res.data || {};
        if (data.error) {
          var e = new Error(data.error);
          e.code = data.code;
          e.status = res.status;
          throw e;
        }
        return data;
      });
    }
    var action = _actionNameFor(endpoint, body);
    var cacheKey = _readCacheKeyOf(endpoint, action, body);
    var cacheEntry = _getReadCache(cacheKey);
    return _ensureActionToken(!!isRetry).then(function(act) {
      return _buildActionEnvelope(act, action, body).then(function(env) {
        var headers = { "Content-Type": "application/json", "X-Session-Kind": _sessionKind() };
        var sessTok = _sessionToken();
        if (sessTok) headers["X-Session-Token"] = sessTok;
        if (cacheEntry && cacheEntry.etag) headers["If-None-Match"] = cacheEntry.etag;
        return _fetchWithTimeout(_tursoProxy + endpoint, {
          method: "POST",
          credentials: "include",
          headers: headers,
          body: JSON.stringify(env)
        }, timeoutMs);
      });
    }).then(_parseFetchResult).then(function(res) {
      if (res.status === 304) {
        if (cacheEntry) return cacheEntry.data;
        if (!isRetry) return _executeActionRequest(endpoint, payload, timeoutMs, true);
      }
      if (!res.ok) {
        var code = res.data && res.data.code;
        var tokenProblem = res.status === 401 && (code === "ACTION_TOKEN_EXPIRED" || code === "ACTION_TOKEN_INVALID" || code === "ACTION_REQUIRED");
        if (tokenProblem && !isRetry) {
          // 令牌过期/失效：自动重新换取 1 分钟令牌并重签一次
          _resetActionState();
          return _executeActionRequest(endpoint, payload, timeoutMs, true);
        }
        _throwResponseError(res);
      }
      var data = res.data || {};
      if (data.error) {
        var e = new Error(data.error);
        e.code = data.code;
        e.status = res.status;
        throw e;
      }
      // 只读响应带 ETag 才缓存；写操作（无 ETag）不缓存，若本地有旧缓存则清除
      if (res.etag) _setReadCache(cacheKey, res.etag, data);
      else if (cacheEntry) _deleteReadCache(cacheKey);
      return data;
    });
  };

  var _tursoCall = function(endpoint, body, timeoutMs) {
    return _executeActionRequest(endpoint, body || {}, timeoutMs, false);
  };

  // SQL → 具名操作映射：普通业务只把 op 名发到 /db，SQL 文本只存在于服务端
  var _SQL_TO_OP = {
  "SELECT * FROM vouchers WHERE user_id=? AND user_id NOT LIKE '【%】%' AND shop_name NOT LIKE '【%】%' ORDER BY created_at DESC LIMIT 500": "vouchers.list_mine",
  "SELECT * FROM vouchers WHERE user_id NOT LIKE '【%】%' AND shop_name NOT LIKE '【%】%' ORDER BY created_at DESC LIMIT 500": "vouchers.list_all",
  "SELECT * FROM vouchers WHERE id=? LIMIT 1": "vouchers.get_by_id",
  "SELECT COALESCE(MAX(CAST(id AS INTEGER)), 0) + 1 AS next_id FROM vouchers": "vouchers.next_id",
  "UPDATE vouchers SET payment_status='completed', payment_method=COALESCE(NULLIF(?,''),payment_method), status='已完成交易', updated_at=? WHERE id=?": "vouchers.mark_completed",
  "UPDATE vouchers SET payment_status='paid', payment_method=COALESCE(NULLIF(?,''),payment_method), status='已付款·待确认', updated_at=? WHERE id=?": "vouchers.mark_paid",
  "SELECT * FROM chat_messages WHERE user_id=? ORDER BY created_at ASC LIMIT 500": "chat.list",
  "INSERT INTO chat_messages (id, user_id, sender, content, image_url, is_read, created_at) VALUES (?,?,?,?,?,0,?)": "chat.send",
  "SELECT user_id, MAX(created_at) AS last_at FROM chat_messages GROUP BY user_id ORDER BY last_at DESC": "chat.users",
  "SELECT DISTINCT user_id FROM vouchers ORDER BY user_id ASC LIMIT 1000": "vouchers.users",
  "UPDATE chat_messages SET is_read=1 WHERE user_id=?": "chat.mark_read",
  "SELECT * FROM user_levels WHERE user_id=? LIMIT 1": "levels.get",
  "DELETE FROM vouchers WHERE id=?": "vouchers.delete",
  "UPDATE vouchers SET discount=?, final_price=?, updated_at=? WHERE id=?": "vouchers.update_lottery",
  "SELECT * FROM registrations ORDER BY created_at DESC LIMIT 500": "reg.list",
  "UPDATE registrations SET review_status='approved' WHERE id=?": "reg.approve",
  "UPDATE registrations SET review_status='rejected' WHERE id=?": "reg.reject",
  "SELECT id, username, full_name, review_status, created_at FROM registrations WHERE username=? AND review_status='approved' LIMIT 1": "reg.find_approved",
  "SELECT id, username, created_at FROM registrations WHERE username=? AND review_status='pending' LIMIT 1": "reg.find_pending",
  "INSERT INTO registrations (id, username, password_hash, full_name, birthdate, country, province, city, referrer, review_status, created_at) VALUES (?,?,?,?,?,?,?,?,?,'pending',?)": "reg.create",
  "SELECT * FROM registrations WHERE review_status='pending' ORDER BY created_at DESC": "reg.pending_list",
  "SELECT * FROM registrations WHERE referrer=? AND review_status='approved' ORDER BY created_at DESC": "reg.referrals",
  "INSERT INTO notifications (id, title, content, target_users, created_at) VALUES (?,?,?,?,?)": "notif.send",
  "SELECT * FROM notifications ORDER BY created_at DESC LIMIT 200": "notif.list",
  "INSERT INTO notification_replies (notification_id, username, message, created_at) VALUES (?,?,?,?)": "notif.reply",
  "SELECT * FROM notification_replies WHERE notification_id=? ORDER BY created_at ASC": "notif.replies",
  "UPDATE vouchers SET is_urgent=1, urgent_reason=?, urgent_username=?, urgent_time=?, updated_at=? WHERE id=?": "vouchers.urgent_mark",
  "UPDATE vouchers SET is_urgent=0, urgent_reason='', urgent_username='', urgent_time='', updated_at=? WHERE id=?": "vouchers.urgent_remove",
  "SELECT is_urgent, urgent_reason, urgent_username, urgent_time FROM vouchers WHERE id=? LIMIT 1": "vouchers.urgent_info",
  "INSERT OR REPLACE INTO users (id, password_hash, updated_at) VALUES (?,?,?)": "users.update_password",
  "SELECT * FROM users WHERE id=? LIMIT 1": "users.profile",
  "SELECT * FROM oauth_tokens WHERE token=? LIMIT 1": "oauth.token_get",
  "DELETE FROM oauth_tokens WHERE token=?": "oauth.token_delete",
  "UPDATE oauth_tokens SET last_used_at=? WHERE token=?": "oauth.token_touch",
  "SELECT value FROM admin_config WHERE key=?": "admin_config.get",
  "INSERT OR REPLACE INTO admin_config (key, value, updated_at) VALUES (?,?,?)": "admin_config.set",
  "SELECT key, value FROM admin_config": "admin_config.list",
  "INSERT OR REPLACE INTO urgent_blacklist (username, reason, from_time, until, operator, created_at) VALUES (?,?,?,?,?,?)": "bl.urgent_add",
  "DELETE FROM urgent_blacklist WHERE username=?": "bl.urgent_remove",
  "SELECT * FROM urgent_blacklist ORDER BY created_at DESC LIMIT 500": "bl.urgent_list",
  "INSERT OR REPLACE INTO blacklist (username, reason, time, type, until, created_at) VALUES (?,?,?,?,?,?)": "bl.add",
  "DELETE FROM blacklist WHERE username=?": "bl.remove",
  "SELECT * FROM blacklist ORDER BY created_at DESC LIMIT 500": "bl.list",
  "SELECT * FROM community_statuses ORDER BY created_at DESC LIMIT 200": "community.list",
  "SELECT rowid AS rid, * FROM community_statuses ORDER BY created_at DESC LIMIT 200": "community.list_rowid",
  "INSERT INTO community_statuses (username, content, created_at) VALUES (?,?,?)": "community.post",
  "SELECT * FROM community_bans ORDER BY created_at DESC LIMIT 500": "community.bans",
  "SELECT * FROM community_bans WHERE user_id=? ORDER BY id DESC LIMIT 1": "community.ban_get",
  "SELECT id FROM community_bans WHERE user_id=? LIMIT 1": "community.ban_find",
  "INSERT INTO community_bans (user_id, banned_until, reason, created_by, created_at) VALUES (?,?,?,?,?)": "community.ban_insert",
  "UPDATE community_bans SET banned_until=?, reason=?, created_by=?, created_at=? WHERE id=?": "community.ban_update",
  "DELETE FROM community_bans WHERE user_id=?": "community.ban_remove",
  "DELETE FROM community_statuses WHERE id=?": "community.status_delete",
  "SELECT * FROM user_levels LIMIT 500": "levels.list",
  "INSERT OR REPLACE INTO user_levels (user_id, level, exp, streak_days, total_vouchers, basic_tickets, rare_tickets, last_login, last_upload, badges, avatar, theme, avatar_frame, bio, location, joined_at, cover, last_wheel_free, discount_backup, nickname, real_name, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)": "levels.upsert",
  "SELECT COUNT(*) AS cnt FROM lottery_tickets WHERE user_id=? AND status='unused' AND expires_at > ?": "tickets.count",
  "SELECT COUNT(*) AS cnt FROM lottery_tickets WHERE user_id=? AND (status='expired' OR expires_at <= ?)": "tickets.expired_count",
  "INSERT INTO lottery_tickets (id, user_id, ticket_type, source, status, expires_at, created_at) VALUES (?,?,?,?,'unused',?,?)": "tickets.add",
  "UPDATE lottery_tickets SET status='used', used_at=? WHERE id=(SELECT id FROM lottery_tickets WHERE user_id=? AND status='unused' AND expires_at > ? LIMIT 1)": "tickets.use",
  "UPDATE lottery_tickets SET status='expired' WHERE status IN ('unused','used') AND expires_at <= ? AND user_id=?": "tickets.expire_old",
  "INSERT INTO lottery_records (id, user_id, voucher_id, pool_type, prize_id, prize_name, prize_cash, prize_rate, voucher_amount, final_reward, is_win, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)": "lottery.record_add",
  "SELECT * FROM win_wall ORDER BY created_at DESC LIMIT 200": "winwall.list",
  "INSERT INTO win_wall (id, user_id, prize_name, prize_cash, pool_type, voucher_amount, created_at) VALUES (?,?,?,?,?,?,?)": "winwall.add",
  "SELECT * FROM task_rewards WHERE user_id=? ORDER BY created_at DESC": "tasks.list",
  "INSERT INTO task_rewards (id, user_id, task_id, reward_type, reward_amount, claimed_at, created_at) VALUES (?,?,?,?,?,?,?)": "tasks.add",
  "SELECT outfit_id FROM user_outfits WHERE user_id=? ORDER BY unlocked_at ASC": "outfits.list",
  "INSERT OR IGNORE INTO user_outfits (id, user_id, outfit_id, unlocked_at) VALUES (?,?,?,?)": "outfits.unlock",
  "SELECT * FROM risk_control WHERE id='global' LIMIT 1": "risk.get",
  "INSERT OR REPLACE INTO risk_control (id, monthly_budget, monthly_spent, per_user_monthly_cap, per_ticket_cap, rare_pool_open, month_key, updated_at) VALUES ('global',?,?,?,?,?,?,?)": "risk.update",
  "SELECT * FROM user_monthly_rewards WHERE user_id=? AND month_key=? LIMIT 1": "monthly.get",
  "INSERT INTO user_monthly_rewards (id, user_id, month_key, total_reward, draw_count, updated_at) VALUES (?,?,?,?,1,?) ON CONFLICT(id) DO UPDATE SET total_reward = total_reward + ?, draw_count = draw_count + 1, updated_at=?": "monthly.add",
  "INSERT INTO users (id, password_hash, points, sign_ins, last_sign_in, streak_days, frozen, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?)": "users.create_account",
  "INSERT INTO points_records (id, user_id, delta, reason, created_at) VALUES (?,?,?,?,?)": "points.log_add",
  "UPDATE users SET sign_ins = ?, last_sign_in = ?, streak_days = ?, updated_at = ? WHERE id = ?": "users.signin_update",
  "UPDATE users SET frozen = ?, updated_at = ? WHERE id = ?": "users.set_frozen",
  "SELECT id, points, sign_ins, last_sign_in, streak_days, frozen FROM users WHERE id = ?": "points.account_get",
  "SELECT delta, reason, created_at FROM points_records WHERE user_id = ? ORDER BY created_at DESC LIMIT ?": "points.logs_recent",
  "SELECT delta, reason, created_at FROM points_records WHERE user_id = ? ORDER BY created_at DESC": "points.logs_all",
  "SELECT id, points, sign_ins, last_sign_in, streak_days, frozen FROM users": "users.list_points"
};

  var _dbCall = function(op, params) {
    return _tursoCall("/db", { op: op, params: params || [] });
  };

  var _tursoSql = function(sql, params) {
    var op = _SQL_TO_OP[sql];
    if (op) return _dbCall(op, params);
    // 未登记的 SQL 只供管理员后台使用（服务端 /sql 已限制管理员）
    return _tursoCall("/sql", { sql: sql, params: params || [] });
  };

  var _tursoRowsToObjects = function(columns, rows) {
    return (rows || []).map(function(row) {
      var obj = {};
      (columns || []).forEach(function(col, i) {
        obj[col] = row[i] !== undefined ? row[i] : "";
      });
      return obj;
    });
  };

  var _getTursoHelpers = function() {
    var fn = function(sql, params) {
      return _tursoSql(sql, params);
    };
    fn.rowsToObjects = _tursoRowsToObjects;
    // 账务入账：积分变更唯一写入口（代理端原子+幂等，前端只读余额）
    fn.postPoints = function(payload) {
      return _tursoCall("/points", payload);
    };
    // 积分业务动作：前端只传 action 名，积分规则由中转层决定
    fn.postPointsAction = function(action, userId, params) {
      var payload = { action: action, userId: userId };
      if (params) payload.params = params;
      return _tursoCall("/points/action", payload);
    };
    // 查自己余额（代理端校验 viewer===target，越权拒绝+留痕）
    fn.getBalance = function(username) {
      return _tursoCall("/balance", { userId: username, viewer: _currentOperator() });
    };
    // 签到：签到日期、连续天数全部由服务端计算与写入
    fn.signIn = function(username) {
      return _dbCall("users.signin", [String(username)]);
    };
    // 显式审计日志
    fn.audit = function(action, detail, targetType, targetId, bizNo) {
      return _tursoCall("/audit", {
        action: action, operator: _currentOperator(),
        targetType: targetType || "", targetId: targetId || "",
        detail: detail || "", bizNo: bizNo || ""
      }).catch(function() {});
    };
    // 农场数据：从数据库加载
    fn.loadFarmData = function(username) {
      return _tursoCall("/farm-load", { userId: username }).then(function(res) {
        return res.data || null;
      });
    };
    // 农场数据：保存到数据库
    fn.saveFarmData = function(username, data) {
      return _tursoCall("/farm-save", { userId: username, data: data });
    };
    function _httpError(resp, tag) {
      return resp.text().then(function(txt) {
        var msg = tag + "错误 (HTTP " + resp.status + ")";
        try {
          var e = JSON.parse(txt);
          if (e && (e.error || e.message)) msg = (e.error || e.message) + " (HTTP " + resp.status + ")";
        } catch (p) {}
        throw new Error(msg);
      });
    }
    // 游戏引擎：统一接口（签名请求，动作名 game:<action>）
    fn.gameAction = function(username, action, params) {
      var payload = { userId: username, action: action };
      if (params) {
        Object.keys(params).forEach(function(k) { payload[k] = params[k]; });
      }
      return _tursoCall("/game", payload, 20000);
    };
    fn.visitFarm = function(targetUserId) {
      // 访客农场允许匿名只读；已登录时走签名请求
      if (_sessionToken()) {
        return _tursoCall("/visit", { targetUserId: targetUserId }, 15000);
      }
      return _fetchWithTimeout(_gameProxy + "/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: targetUserId })
      }, 15000).then(function(resp) {
        if (!resp.ok) return _httpError(resp, "访客");
        return resp.json();
      }).then(function(data) {
        if (data.error) throw new Error(data.error);
        return data;
      });
    };
    // 社区互动：点赞/评论（签名请求，动作名 community:<action>）
    fn.communityCall = function(action, params) {
      var payload = { action: action };
      if (params) {
        Object.keys(params).forEach(function(k) { payload[k] = params[k]; });
      }
      return _tursoCall("/community", payload, 10000);
    };
    return fn;
  };

  // ========== 缓存 ==========
  var _cache = {};
  var _getCachedOrFetch = function(key, fetcher) {
    if (_cache[key] !== undefined) return Promise.resolve(_cache[key]);
    return fetcher().then(function(data) {
      _cache[key] = data;
      return data;
    });
  };
  var _invalidateCache = function(key) {
    if (key) {
      delete _cache[key];
    } else {
      _cache = {};
    }
  };

  // ========== 将 Turso DB 行转为凭证数据结构 ==========
  var _dbRowToVoucherData = function(db) {
    var amountVal = parseFloat(db.amount || 0);
    var isElectric = !!(db.electric_category || db.electric_brand || db.electric_apply_amount);
    var discountValue = 0;
    var displayDiscount = db.discount || "";

    if (isElectric) {
      if (db.electric_subsidy_rate) {
        displayDiscount = "🎁 补贴 " + db.electric_subsidy_rate;
        if (db.electric_subsidy_amount) displayDiscount += "（约 " + db.electric_subsidy_amount + "）";
      } else {
        displayDiscount = "⏳ 待审核补贴";
      }
    } else if (db.discount && db.discount.indexOf("折") > -1) {
      var dm = db.discount.match(/(\d+(?:\.\d+)?)/);
      if (dm) discountValue = parseFloat(dm[1]) / 10;
    }

    var finalAmount;
    if (isElectric && db.final_price) {
      finalAmount = db.final_price;
    } else {
      finalAmount = isNaN(amountVal) ? db.amount : (amountVal * (discountValue || 1)).toFixed(2);
    }
    var finalPriceStr = isElectric && db.final_price ? db.final_price
      : (finalAmount ? (finalAmount + (String(finalAmount).indexOf("元") > -1 ? "" : "元")) : "");

    var originalPriceStr = db.amount ? (db.amount + (db.amount.toString().indexOf("元") > -1 ? "" : "元")) : "";
    if (isElectric && db.electric_apply_amount) {
      try { var n = parseFloat(db.electric_apply_amount); if (!isNaN(n)) originalPriceStr = n.toFixed(2) + "元（电器申请基数）"; } catch(e) {}
    }

    var paymentMethodType = "userFirst";
    if (db.payment_method && db.payment_method.indexOf("工会先代替") > -1) paymentMethodType = "unionFirst";

    var statusType;
    var statusText = db.status || "待审核";
    if (db.status === "已完成交易" || db.status === "completed") { statusType = "completed"; statusText = "已完成交易"; }
    else if (db.payment_status === "paid" || db.status === "已付款·待确认" || db.status === "paid") { statusType = "paid"; statusText = "已付款·待确认"; }
    else if (db.status === "approved") { statusType = "approved"; statusText = "已通过"; }
    else if (db.status === "rejected") { statusType = "rejected"; statusText = "已拒绝"; }
    else { statusType = "pending"; statusText = "待审核"; }

    return {
      electric: isElectric,
      electricCategory: db.electric_category || "",
      electricBrand: db.electric_brand || "",
      electricApplyAmount: String(db.electric_apply_amount || ""),
      electricSubsidyRate: db.electric_subsidy_rate || "",
      electricSubsidyAmount: String(db.electric_subsidy_amount || ""),
      shopName: db.shop_name || "",
      date: (db.created_at || "").substring(0, 10),
      discount: displayDiscount,
      discountValue: discountValue,
      paymentNote: db.payment_method || "",
      paymentMethod: db.payment_method || "",
      paymentMethodType: paymentMethodType,
      originalPrice: originalPriceStr,
      finalPrice: finalPriceStr,
      amount: String(db.amount || ""),
      status: statusText,
      statusType: statusType,
      shopPhoto: db.shop_photo || "",
      orderPhotos: db.order_photos || "",
      latitude: db.latitude || "",
      longitude: db.longitude || "",
      signature: db.signature || "",
      remark: db.remark || "",
      rejectReason: db.reject_reason || "",
      username: db.user_id || "",
      voucherId: db.id || "",
      voucherType: db.order_type || "普通凭证",
      platform: db.platform || "",
      orderNo: db.order_no || "",
      productPhoto: db.product_photo || "",
      shoppingPhotos: db.shopping_photos || "",
      _issueNumber: db.id,
      _issueUrl: "#",
      _createdAt: db.created_at || "",
      _updatedAt: db.updated_at || "",
      _state: (db.status === "已完成交易" || db.status === "已关闭") ? "closed" : "open",
      _labels: [],
      _title: (db.user_id || "") + (db.id || ""),
      number: db.id
    };
  };

  // ========== 图片压缩（返回 base64 数据） ==========
  var _compressImage = function(file) {
    return new Promise(function(resolve, reject) {
      if (!file || !file.type || !file.type.match(/image\//)) {
        reject(new Error("不是图片文件"));
        return;
      }
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function() {
        URL.revokeObjectURL(url);
        var maxW = 600;
        var maxH = 600;
        var w = img.width;
        var h = img.height;
        if (w > maxW || h > maxH) {
          var ratio = Math.min(maxW / w, maxH / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        var canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        var dataUrl = canvas.toDataURL("image/jpeg", 0.5);
        resolve(dataUrl);
      };
      img.onerror = function() {
        URL.revokeObjectURL(url);
        reject(new Error("图片加载失败"));
      };
      img.src = url;
    });
  };

  var _imageFileToDataUrl = function(file) {
    return new Promise(function(resolve, reject) {
      if (!file) { resolve(""); return; }
      if (file.size > 5 * 1024 * 1024) {
        return _compressImage(file).then(resolve).catch(function() { resolve(""); });
      }
      var reader = new FileReader();
      reader.onload = function() { resolve(reader.result); };
      reader.onerror = function() { resolve(""); };
      reader.readAsDataURL(file);
    });
  };

  // 上传图片到代理，代理用 GitHub Token 上传到图片仓库，返回 URL
  var _uploadImageToProxy = function(base64DataUrl, folder) {
    if (!base64DataUrl) return Promise.resolve("");
    // 提取纯 base64（去掉 data:image/...;base64, 前缀）
    var parts = base64DataUrl.split(",");
    var base64Content = parts.length > 1 ? parts[1] : parts[0];
    return _tursoCall("/upload-image", {
      base64Data: base64Content,
      folder: folder || "vouchers"
    }).then(function(result) {
      return result.url || "";
    }).catch(function(err) {
      console.error("图片上传失败，使用 base64 兜底:", err);
      return base64DataUrl;
    });
  };

  // ========== 凭证 CRUD（Turso） ==========

  var _getVouchers = function(username) {
    return _getCachedOrFetch("vouchers_" + username, function() {
      return _tursoSql("SELECT * FROM vouchers WHERE user_id=? AND user_id NOT LIKE '【%】%' AND shop_name NOT LIKE '【%】%' ORDER BY created_at DESC LIMIT 500", [username]).then(function(result) {
        var objs = _tursoRowsToObjects(result.columns, result.rows);
        return objs.map(_dbRowToVoucherData);
      });
    });
  };

  // 同步读取凭证列表的 ETag 缓存，用于首屏瞬时渲染（随后仍会异步校验更新）
  var _peekVouchers = function(username) {
    var raw = _peekReadCache("/db", { op: "vouchers.list_mine", params: [String(username || "")] });
    if (!raw || !raw.columns || !raw.rows) return null;
    try {
      return _tursoRowsToObjects(raw.columns, raw.rows).map(_dbRowToVoucherData);
    } catch (e) {
      return null;
    }
  };

  var _getAllVouchers = function() {
    return _getCachedOrFetch("allVouchers", function() {
      return _tursoSql("SELECT * FROM vouchers WHERE user_id NOT LIKE '【%】%' AND shop_name NOT LIKE '【%】%' ORDER BY created_at DESC LIMIT 500", []).then(function(result) {
        var objs = _tursoRowsToObjects(result.columns, result.rows);
        return objs.map(_dbRowToVoucherData);
      });
    });
  };

  var _getVoucherCount = function() {
    return _getAllVouchers().then(function(vouchers) {
      return vouchers.length;
    });
  };

  var _getApprovedCount = function() {
    return _getAllVouchers().then(function(vouchers) {
      return vouchers.filter(function(v) { return v.statusType === "approved"; }).length;
    });
  };

  var _getNextVoucherId = function() {
    return _getCachedOrFetch("allVouchersForId", function() {
      return _tursoSql("SELECT COALESCE(MAX(CAST(id AS INTEGER)), 0) + 1 AS next_id FROM vouchers", []).then(function(result) {
        var objs = _tursoRowsToObjects(result.columns, result.rows);
        return parseInt((objs[0] && objs[0].next_id) || 1, 10);
      });
    }).catch(function() {
      return Date.now().toString().slice(-8);
    });
  };

  var _getVoucherById = function(id) {
    return _tursoSql("SELECT * FROM vouchers WHERE id=? LIMIT 1", [String(id)]).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      return objs.length ? _dbRowToVoucherData(objs[0]) : null;
    }).catch(function() {
      return null;
    });
  };

  var _submitVoucher = function(voucherData) {
    var now = new Date().toISOString();
    var id = voucherData.voucherId || voucherData._issueNumber || "";
    var sql = "INSERT OR REPLACE INTO vouchers (id, user_id, shop_name, latitude, longitude, amount, discount, order_photos, payment_method, signature, remark, reject_reason, platform, order_no, product_photo, shopping_photos, electric_category, electric_brand, electric_apply_amount, electric_subsidy_rate, electric_subsidy_amount, review_result, final_price, shop_photo, status, order_type, payment_status, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
    var params = [
      id,
      voucherData.username || "",
      voucherData.shopName || "",
      voucherData.latitude || "",
      voucherData.longitude || "",
      String(voucherData.amount || "0"),
      voucherData.discount || "",
      Array.isArray(voucherData.orderPhotos) ? voucherData.orderPhotos.join("|") : (voucherData.orderPhotos || ""),
      voucherData.paymentMethod || "",
      voucherData.signature || "",
      voucherData.remark || "",
      voucherData.rejectReason || "",
      voucherData.platform || "",
      voucherData.orderNo || "",
      voucherData.productPhoto || "",
      Array.isArray(voucherData.shoppingPhotos) ? voucherData.shoppingPhotos.join("|") : (voucherData.shoppingPhotos || ""),
      voucherData.electricCategory || "",
      voucherData.electricBrand || "",
      String(voucherData.electricApplyAmount || "0"),
      voucherData.electricSubsidyRate || "",
      String(voucherData.electricSubsidyAmount || "0"),
      voucherData.reviewResult || "",
      voucherData.finalPrice || "",
      voucherData.shopPhoto || "",
      voucherData.status || "待审核",
      voucherData.voucherType || "普通凭证",
      voucherData.paymentStatus || "pending",
      now, now
    ];
    return _dbCall("vouchers.create", params).then(function() {
      _invalidateCache();
      return _dbRowToVoucherData({
        id: id,
        user_id: voucherData.username || "",
        shop_name: voucherData.shopName || "",
        shop_photo: voucherData.shopPhoto || "",
        order_photos: Array.isArray(voucherData.orderPhotos) ? voucherData.orderPhotos.join("|") : (voucherData.orderPhotos || ""),
        latitude: voucherData.latitude || "",
        longitude: voucherData.longitude || "",
        amount: String(voucherData.amount || "0"),
        discount: voucherData.discount || "",
        payment_method: voucherData.paymentMethod || "",
        signature: voucherData.signature || "",
        remark: voucherData.remark || "",
        reject_reason: voucherData.rejectReason || "",
        platform: voucherData.platform || "",
        order_no: voucherData.orderNo || "",
        product_photo: voucherData.productPhoto || "",
        shopping_photos: Array.isArray(voucherData.shoppingPhotos) ? voucherData.shoppingPhotos.join("|") : (voucherData.shoppingPhotos || ""),
        electric_category: voucherData.electricCategory || "",
        electric_brand: voucherData.electricBrand || "",
        electric_apply_amount: String(voucherData.electricApplyAmount || "0"),
        electric_subsidy_rate: voucherData.electricSubsidyRate || "",
        electric_subsidy_amount: String(voucherData.electricSubsidyAmount || "0"),
        review_result: voucherData.reviewResult || "",
        final_price: voucherData.finalPrice || "",
        status: voucherData.status || "待审核",
        order_type: voucherData.voucherType || "普通凭证",
        lotteried_users: voucherData.lotteriedUsers || "",
        payment_status: voucherData.paymentStatus || "pending",
        completed_at: voucherData.completedAt || null,
        created_at: now,
        updated_at: now
      });
    });
  };

  var _submitVoucherWithImages = function(voucherData, shopPhotoFile, orderPhotoFiles, isNewShopPhoto, anyNewOrderPhotos) {
    var promises = [];
    if (isNewShopPhoto && shopPhotoFile) {
      promises.push(
        _imageFileToDataUrl(shopPhotoFile).then(function(dataUrl) {
          return _uploadImageToProxy(dataUrl, "vouchers").then(function(url) {
            voucherData.shopPhoto = url || dataUrl;
          });
        })
      );
    } else {
      if (!voucherData.shopPhoto) voucherData.shopPhoto = "";
    }
    if (anyNewOrderPhotos && orderPhotoFiles && orderPhotoFiles.length > 0) {
      for (var i = 0; i < orderPhotoFiles.length; i++) {
        promises.push((function(idx) {
          return _imageFileToDataUrl(orderPhotoFiles[idx]).then(function(dataUrl) {
            return _uploadImageToProxy(dataUrl, "vouchers").then(function(url) {
              if (!Array.isArray(voucherData.orderPhotos)) {
                voucherData.orderPhotos = typeof voucherData.orderPhotos === "string" ? voucherData.orderPhotos.split("|").filter(function(x) { return !!x; }) : (voucherData.orderPhotos ? [voucherData.orderPhotos] : []);
              }
              if (!Array.isArray(voucherData.orderPhotos)) voucherData.orderPhotos = [];
              voucherData.orderPhotos[idx] = url || dataUrl;
            });
          });
        })(i));
      }
    }
    return Promise.all(promises).then(function() {
      return _submitVoucher(voucherData);
    });
  };

  var _updateVoucherIssueBody = function(voucherData) {
    var id = voucherData._issueNumber || voucherData.voucherId || "";
    var now = new Date().toISOString();
    var params = [
      voucherData.shopName || "",
      voucherData.shopPhoto || "",
      Array.isArray(voucherData.orderPhotos) ? voucherData.orderPhotos.join("|") : (voucherData.orderPhotos || ""),
      voucherData.latitude || "",
      voucherData.longitude || "",
      String(voucherData.amount || "0"),
      voucherData.discount || "",
      voucherData.paymentMethod || "",
      voucherData.remark || "",
      voucherData.signature || "",
      voucherData.rejectReason || "",
      voucherData.platform || "",
      voucherData.orderNo || "",
      voucherData.productPhoto || "",
      Array.isArray(voucherData.shoppingPhotos) ? voucherData.shoppingPhotos.join("|") : (voucherData.shoppingPhotos || ""),
      voucherData.electricCategory || "",
      voucherData.electricBrand || "",
      String(voucherData.electricApplyAmount || "0"),
      voucherData.electricSubsidyRate || "",
      String(voucherData.electricSubsidyAmount || "0"),
      voucherData.reviewResult || "",
      voucherData.finalPrice || "",
      now, id
    ];
    return _dbCall("vouchers.update_full", params).then(function() {
      _invalidateCache("allVouchers");
      return { number: id, html_url: "#" };
    });
  };

  var _updateVoucherIssue = function(voucherData) {
    return _updateVoucherIssueBody(voucherData);
  };

  // ========== 凭证状态变更（Turso） ==========
  var _markVoucherCompleted = function(issueNumber, paymentNote) {
    var now = new Date().toISOString();
    return _tursoSql(
      "UPDATE vouchers SET payment_status='completed', payment_method=COALESCE(NULLIF(?,''),payment_method), status='已完成交易', updated_at=? WHERE id=?",
      [paymentNote || "", now, String(issueNumber)]
    ).then(function() { _invalidateCache("allVouchers"); });
  };

  var _markVoucherPaid = function(issueNumber, paymentNote) {
    var now = new Date().toISOString();
    return _tursoSql(
      "UPDATE vouchers SET payment_status='paid', payment_method=COALESCE(NULLIF(?,''),payment_method), status='已付款·待确认', updated_at=? WHERE id=?",
      [paymentNote || "", now, String(issueNumber)]
    ).then(function() { _invalidateCache("allVouchers"); });
  };

  // ========== 聊天（Turso） ==========
  var _getChatMessages = function(userId) {
    return _tursoSql("SELECT * FROM chat_messages WHERE user_id=? ORDER BY created_at ASC LIMIT 500", [userId]).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      return objs.map(function(r) {
        return {
          from: r.sender || "",
          text: r.content || "",
          time: r.created_at || "",
          image: r.image_url || ""
        };
      });
    });
  };

  var _sendChatMessage = function(userId, sender, text, imageUrl) {
    var now = new Date().toISOString();
    var msgId = "m_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    return _tursoSql(
      "INSERT INTO chat_messages (id, user_id, sender, content, image_url, is_read, created_at) VALUES (?,?,?,?,?,0,?)",
      [msgId, userId, sender, text || "", imageUrl || "", now]
    );
  };

  var _getAllChatUsers = function() {
    return _tursoSql(
      "SELECT user_id, MAX(created_at) AS last_at FROM chat_messages GROUP BY user_id ORDER BY last_at DESC",
      []
    ).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      return objs.map(function(r) { return r.user_id; });
    });
  };

  var _getVoucherUsers = function() {
    return _tursoSql("SELECT DISTINCT user_id FROM vouchers ORDER BY user_id ASC LIMIT 1000", []).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      return objs.map(function(r) { return r.user_id; });
    });
  };

  var _markChatRead = function(userId) {
    return _tursoSql("UPDATE chat_messages SET is_read=1 WHERE user_id=?", [userId]);
  };

  var _uploadChatImage = function(file, username) {
    return _compressImage(file).then(function(dataUrl) {
      return _uploadImageToProxy(dataUrl, "chat").then(function(url) {
        return url || dataUrl;
      });
    });
  };

  // ========== 头像上传（GitHub 代理） ==========
  var _uploadAvatar = function(base64DataUrl) {
    if (!base64DataUrl) return Promise.resolve("");
    var parts = base64DataUrl.split(",");
    var base64Content = parts.length > 1 ? parts[1] : parts[0];
    return _tursoCall("/upload-image", {
      base64Data: base64Content,
      folder: "avatars"
    }).then(function(result) {
      return result.url || "";
    }).catch(function(err) {
      console.warn("头像上传 GitHub 失败:", err.message);
      return "";
    });
  };

  // ========== 单用户等级查询 ==========
  var _getUserLevel = function(userId) {
    return _tursoSql("SELECT * FROM user_levels WHERE user_id=? LIMIT 1", [userId]).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      if (objs.length === 0) return null;
      var r = objs[0];
      return {
        userId: r.user_id || userId,
        level: parseInt(r.level || 0, 10),
        exp: parseInt(r.exp || 0, 10),
        streak: parseInt(r.streak_days || 0, 10),
        totalVouchers: parseInt(r.total_vouchers || 0, 10),
        basicTickets: parseInt(r.basic_tickets || 0, 10),
        rareTickets: parseInt(r.rare_tickets || 0, 10),
        lastLogin: r.last_login || "",
        lastUpload: r.last_upload || "",
        badges: (function() { try { return JSON.parse(r.badges || "[]"); } catch(e) { return []; } })(),
        avatar: r.avatar || "",
        theme: r.theme || "default",
        avatarFrame: r.avatar_frame || "none",
        bio: r.bio || "",
        location: r.location || "",
        joinedAt: r.joined_at || "",
        cover: r.cover || "",
        lastWheelFree: r.last_wheel_free || "",
        discountBackup: (function() { try { return JSON.parse(r.discount_backup || "[]"); } catch(e) { return []; } })(),
        nickname: r.nickname || "",
        realName: r.real_name || ""
      };
    });
  };

  // ========== 管理员端 Turso 操作 ==========
  var _getAllVoucherIssueObjects = function() {
    // 排除【积分】【注册申请】【注册用户】等系统占位行
    return _tursoSql("SELECT * FROM vouchers WHERE user_id NOT LIKE '【%】%' AND shop_name NOT LIKE '【%】%' ORDER BY created_at DESC LIMIT 500", []).then(function(result) {
      return _tursoRowsToObjects(result.columns, result.rows).map(_voucherRowToIssue);
    });
  };

  // 单条凭证的 issue/body 结构（含 base64 图片/签名）。列表接口因性能隐去大字段，审核详情按需拉取。
  var _getVoucherIssueById = function(id) {
    return _dbCall("vouchers.get_by_id", [String(id)]).then(function(res) {
      var objs = _tursoRowsToObjects((res && res.columns) || [], (res && res.rows) || []);
      if (!objs.length) return null;
      return _voucherRowToIssue(objs[0]);
    });
  };

  var _updateVoucherStatusTurso = function(issueNumber, action, reason, extra) {
    var now = new Date().toISOString();
    var newStatus;
    if (action === "approved") newStatus = "approved";
    else if (action === "rejected") newStatus = "rejected";
    else if (action === "completed") newStatus = "completed";
    else if (action === "paid") newStatus = "paid";
    else newStatus = "pending";
    var opName = "vouchers.update_status";
    var params = [newStatus, reason || "", now, String(issueNumber)];
    // 电器补贴：额外更新补贴比例和金额
    if (extra && extra.isElectric) {
      opName = "vouchers.update_status_electric";
      params = [newStatus, reason || "", String(extra.subsidyRate || ""), String(extra.subsidyAmount || ""), now, String(issueNumber)];
    }
    return _dbCall(opName, params).then(function() { _invalidateCache("allVouchers"); });
  };

  var _deleteVoucherTurso = function(issueNumber) {
    return _tursoSql("DELETE FROM vouchers WHERE id=?", [String(issueNumber)]).then(function() { _invalidateCache("allVouchers"); });
  };

  var _updateVoucherWithLottery = function(voucherId, voucherData) {
    var now = new Date().toISOString();
    return _tursoSql(
      "UPDATE vouchers SET discount=?, final_price=?, updated_at=? WHERE id=?",
      [voucherData.discount || "", voucherData.finalPrice || "", now, String(voucherId)]
    ).then(function() {
      _invalidateCache("allVouchers");
      _invalidateCache("allVouchersForId");
      return { number: voucherId, html_url: "#" };
    });
  };

  // 抽奖开奖：折扣/最终价/积分全部由服务端决定
  var _lotteryDraw = function(userId, voucherId, poolType) {
    return _tursoCall("/lottery/draw", {
      userId: userId,
      voucherId: String(voucherId),
      poolType: poolType || "scratch"
    });
  };

  var _updateVoucherFields = function(issueNumber, fields) {
    var allowedFields = ["shop_name", "shop_photo", "order_photos", "latitude", "longitude", "amount", "discount", "payment_method", "remark", "signature", "reject_reason", "platform", "order_no", "product_photo", "shopping_photos", "electric_category", "electric_brand", "electric_apply_amount", "electric_subsidy_rate", "electric_subsidy_amount", "review_result", "final_price", "status", "order_type", "payment_status"];
    var safeFields = {};
    Object.keys(fields || {}).forEach(function(key) {
      if (allowedFields.indexOf(key) > -1) {
        safeFields[key] = fields[key] === undefined ? "" : fields[key];
      }
    });
    if (Object.keys(safeFields).length === 0) return Promise.resolve();
    return _dbCall("vouchers.update_fields", [String(issueNumber), safeFields]).then(function() {
      _invalidateCache("allVouchers");
    });
  };

  var _getAllRegistrationIssueObjects = function() {
    return _tursoSql("SELECT * FROM registrations ORDER BY created_at DESC LIMIT 500", []).then(function(result) {
      return _tursoRowsToObjects(result.columns, result.rows).map(_registrationRowToIssue);
    });
  };

  var _approveRegistrationTurso = function(regId) {
    return _tursoSql("UPDATE registrations SET review_status='approved' WHERE id=?", [String(regId)]);
  };

  var _rejectRegistrationTurso = function(regId) {
    return _tursoSql("UPDATE registrations SET review_status='rejected' WHERE id=?", [String(regId)]);
  };

  // ========== 注册系统（Turso） ==========
  var _findRegisteredUser = function(username) {
    return _tursoSql("SELECT id, username, full_name, review_status, created_at FROM registrations WHERE username=? AND review_status='approved' LIMIT 1", [username]).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      if (objs.length > 0) return objs[0];
      return null;
    });
  };

  var _findPendingRegistration = function(username) {
    return _tursoSql("SELECT id, username, created_at FROM registrations WHERE username=? AND review_status='pending' LIMIT 1", [username]).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      if (objs.length > 0) return objs[0];
      return null;
    });
  };

  var _submitRegistrationRequest = function(data) {
    var username = data.username || "";
    return _findRegisteredUser(username).then(function(existing) {
      if (existing) {
        // 已通过审核：直接提示，不再写入任何凭证
        return { number: "", html_url: "#", alreadyRegistered: true };
      }
      return _findPendingRegistration(username);
    }).then(function(pending) {
      if (pending) {
        return Promise.resolve({ number: pending.id || pending.number || "", html_url: "#", alreadyPending: true });
      }
      var now = new Date().toISOString();
      var fullName = data.fullName || "";
      var password = data.password || "";
      var referrer = data.referrer || "";
      var birthdate = data.birthdate || "";
      var country = data.country || "";
      var province = data.province || "";
      var city = data.city || "";
      var regId = "reg_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      // 口令派生与存储完全在后端完成，前端不得自行计算或写入凭据
      return Promise.reject(new Error("请通过邮箱验证流程提交注册申请"));
    });
  };

  var _getPendingRegistrations = function() {
    return _tursoSql("SELECT * FROM registrations WHERE review_status='pending' ORDER BY created_at DESC", []).then(function(result) {
      return _tursoRowsToObjects(result.columns, result.rows);
    });
  };

  var _approveRegistration = function(regId) {
    return _approveRegistrationTurso(regId);
  };

  var _rejectRegistration = function(regId) {
    return _rejectRegistrationTurso(regId);
  };

  var _verifyRegisteredUser = function(username, password) {
    // 仅管理员可调用，口令由服务端校验；普通用户一律走 /login
    return _dbCall("reg.verify_password", [String(username), String(password)]).then(function(res) {
      if (!res || !res.valid) return { valid: false, reason: (res && res.reason) || "wrong_password" };
      var user = { username: username, full_name: res.fullName || username };
      return { valid: true, user: user, fullName: res.fullName || username };
    });
  };

  // ========== 登录（后端校验并下发 HttpOnly Cookie，前端不保存任何会话令牌） ==========
  var _applyLoginResult = function(res, role) {
    try {
      if (role === "admin") {
        localStorage.setItem("jit_admin_session_user", res.username || "admin");
        localStorage.setItem("jit_admin_session_role", "admin");
        localStorage.removeItem("jit_admin_token");
        localStorage.removeItem("jit_admin_token_expires");
        localStorage.removeItem("jit_admin_attempts");
        localStorage.removeItem("jit_admin_lockout");
        try {
          if (res.token) { sessionStorage.setItem("jit_admin_token", String(res.token)); sessionStorage.setItem("jit_admin_token_expires", String(res.expiresAt || "")); }
          else sessionStorage.removeItem("jit_admin_token");
        } catch (e) {}
      } else {
        localStorage.setItem("jit_session_user", res.username || "");
        localStorage.setItem("jit_session_role", res.role || "user");
        localStorage.setItem("jit_current_user", res.username || "");
        localStorage.removeItem("jit_session_token");
        localStorage.removeItem("jit_region_restricted");
        try {
          if (res.token) { sessionStorage.setItem("jit_session_token", String(res.token)); sessionStorage.setItem("jit_session_token_expires", String(res.expiresAt || "")); }
          else sessionStorage.removeItem("jit_session_token");
        } catch (e) {}
      }
    } catch (e) {}
    _resetActionState();
    if (res && res.actionToken) {
      var marker = "";
      try { marker = localStorage.getItem(role === "admin" ? "jit_admin_session_user" : "jit_session_user") || ""; } catch (e) {}
      var tok = "";
      try { tok = _sessionToken(); } catch (e) {}
      var sid = tok ? ("hdr:" + tok) : _actionSid(marker);
      _storeActionToken(sid, { token: res.actionToken, expiresAt: res.actionExpiresAt, userHash: res.userHash });
    }
  };

  var _login = function(username, password, role, turnstileToken) {
    if (!username || !password) return Promise.reject(new Error("请输入用户名和密码"));
    var isAdmin = String(role || "") === "admin";
    return _fetchWithTimeout(_tursoProxy + "/login", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", "X-Session-Mode": "cookie", "X-Session-Kind": isAdmin ? "admin" : "user" },
      body: JSON.stringify({ username: username, password: password, role: role || "user", turnstileToken: turnstileToken || "" })
    }, 15000).then(function(resp) {
      return resp.text().then(function(txt) {
        var data = {};
        try { data = txt ? JSON.parse(txt) : {}; } catch (e) { data = { error: "服务返回异常" }; }
        if (resp.ok && data.ok && data.username) _applyLoginResult(data, isAdmin ? "admin" : "user");
        if (!data.error && !resp.ok) data.error = "登录失败 HTTP " + resp.status;
        return data;
      });
    });
  };

  var _sessionInfo = function(kind) {
    var k = kind || _sessionKind();
    var headers = { "X-Session-Kind": k };
    try { var st = _sessionToken(); if (st) headers["X-Session-Token"] = st; } catch (e) {}
    return _fetchWithTimeout(_tursoProxy + "/session/validate", {
      method: "GET",
      credentials: "include",
      headers: headers
    }, 10000).then(function(resp) {
      return resp.text().then(function(txt) {
        var d = {};
        try { d = txt ? JSON.parse(txt) : {}; } catch (e) { d = {}; }
        if (!resp.ok || !d.ok) {
          var err = new Error(d.error || "会话已失效，请重新登录");
          err.status = resp.status; err.code = d.code;
          throw err;
        }
        return d;
      });
    });
  };

  var _clearLocalSession = function(kind) {
    try {
      if (kind === "admin") {
        ["jit_admin_session_user","jit_admin_session_role","jit_admin_token","jit_admin_token_expires","jit_admin_attempts","jit_admin_lockout"].forEach(function(k) { localStorage.removeItem(k); });
        try { ["jit_admin_token","jit_admin_token_expires"].forEach(function(k) { sessionStorage.removeItem(k); }); } catch (e) {}
      } else {
        ["jit_session_user","jit_session_role","jit_session_token","jit_current_user","jit_oauth_token","jit_oauth_session","jit_username","jit_region_restricted"].forEach(function(k) { localStorage.removeItem(k); });
        try { ["jit_session_token","jit_session_token_expires"].forEach(function(k) { sessionStorage.removeItem(k); }); } catch (e) {}
      }
    } catch (e) {}
    _resetActionState();
  };

  var _logout = function(opts) {
    var kind = (opts && opts.kind) || _sessionKind();
    var headers = { "Content-Type": "application/json", "X-Session-Mode": "cookie", "X-Session-Kind": kind };
    try {
      var legacy = _sessionToken();
      if (legacy) headers["X-Session-Token"] = legacy;
    } catch (e) {}
    return _fetchWithTimeout(_tursoProxy + "/logout", {
      method: "POST", credentials: "include", headers: headers, body: "{}"
    }, 8000).catch(function() { return null; }).then(function() {
      _clearLocalSession(kind);
      return { ok: true };
    });
  };

  var _continueRegion = function(regionToken) {
    return _fetchWithTimeout(_tursoProxy + "/login/region-continue", {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json", "X-Session-Mode": "cookie" },
      body: JSON.stringify({ regionToken: regionToken })
    }, 15000).then(function(resp) {
      return resp.text().then(function(txt) {
        var data = {};
        try { data = txt ? JSON.parse(txt) : {}; } catch (e) { data = {}; }
        if (resp.ok && data.ok && data.username) _applyLoginResult(data, "user");
        if (!data.error && !resp.ok) data.error = "确认失败 HTTP " + resp.status;
        return data;
      });
    });
  };

  var _getReferrals = function(username) {
    return _tursoSql("SELECT * FROM registrations WHERE referrer=? AND review_status='approved' ORDER BY created_at DESC", [username]).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      return objs.map(function(r) {
        return {
          username: r.username || "",
          fullName: r.full_name || "",
          createdAt: r.created_at || ""
        };
      });
    });
  };

  // ========== 通知系统（Turso） ==========
  var _sendNotification = function(title, content, targetUsers) {
    var now = new Date().toISOString();
    var targetStr = Array.isArray(targetUsers) ? targetUsers.join(",") : (targetUsers || "all");
    var notifId = "ntf_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    return _tursoSql(
      "INSERT INTO notifications (id, title, content, target_users, created_at) VALUES (?,?,?,?,?)",
      [notifId, title, content, targetStr, now]
    ).then(function() {
      return { ok: true };
    });
  };

  var _getAllNotifications = function() {
    return _tursoSql("SELECT * FROM notifications ORDER BY created_at DESC LIMIT 200", []).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      return objs.map(function(r) {
        return {
          number: r.id || "",
          title: r.title || "",
          body: r.content || r.body || "",
          created_at: r.created_at || "",
          target_users: r.target_users || "all",
          state: r.state || "open"
        };
      });
    });
  };

  var _getUserNotifications = function(username) {
    return _getAllNotifications().then(function(list) {
      return list.filter(function(n) {
        if (!n.target_users || n.target_users === "all") return true;
        var targets = n.target_users.split(",").map(function(t) { return t.trim(); });
        return targets.indexOf(username) !== -1;
      });
    });
  };

  var _replyNotification = function(notifId, username, message) {
    var now = new Date().toISOString();
    return _tursoSql(
      "INSERT INTO notification_replies (notification_id, username, message, created_at) VALUES (?,?,?,?)",
      [String(notifId), username, message, now]
    );
  };

  var _getNotificationReplies = function(notifId) {
    return _tursoSql("SELECT * FROM notification_replies WHERE notification_id=? ORDER BY created_at ASC", [String(notifId)]).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      return objs.map(function(r) {
        return {
          user: { login: r.username || "" },
          body: r.message || "",
          created_at: r.created_at || ""
        };
      });
    });
  };

  // ========== 加急标记（Turso） ==========
  var _markUrgent = function(voucherId, reason, username) {
    var now = new Date().toISOString();
    return _tursoSql(
      "UPDATE vouchers SET is_urgent=1, urgent_reason=?, urgent_username=?, urgent_time=?, updated_at=? WHERE id=?",
      [reason || "", username || "", now, now, String(voucherId)]
    ).then(function() { _invalidateCache("allVouchers"); });
  };

  var _removeUrgent = function(voucherId) {
    var now = new Date().toISOString();
    return _tursoSql(
      "UPDATE vouchers SET is_urgent=0, urgent_reason='', urgent_username='', urgent_time='', updated_at=? WHERE id=?",
      [now, String(voucherId)]
    ).then(function() { _invalidateCache("allVouchers"); });
  };

  var _getUrgentReason = function(voucherId) {
    return _tursoSql("SELECT is_urgent, urgent_reason, urgent_username, urgent_time FROM vouchers WHERE id=? LIMIT 1", [String(voucherId)]).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      if (objs.length === 0) return { is_urgent: false, reason: "", username: "", time: "" };
      return {
        is_urgent: !!objs[0].is_urgent,
        reason: objs[0].urgent_reason || "",
        username: objs[0].urgent_username || "",
        time: objs[0].urgent_time || ""
      };
    });
  };

  // ========== 用户档案（Turso） ==========
  var _updateUserPassword = function(username, newPassword) {
    var input = String(newPassword || "");
    if (!input) return Promise.reject(new Error("缺少新密码"));
    var now = new Date().toISOString();
    // 口令哈希由服务端派生；改密成功后服务端回收该用户全部旧会话
    if (String(username) === "admin") {
      return _dbCall("users.update_password", [input, now, "admin"]).then(function() { return { ok: true }; });
    }
    return _dbCall("reg.update_password", [input, String(username)]).then(function() { return { ok: true }; });
  };

  var _getUserProfile = function(username) {
    return _tursoSql("SELECT * FROM users WHERE id=? LIMIT 1", [username]).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      if (objs.length === 0) return null;
      var r = objs[0];
      return {
        username: r.id || username,
        fullName: r.full_name || "",
        isAdmin: !!r.is_admin,
        createdAt: r.created_at || ""
      };
    });
  };

  // ===== OAuth / 邮箱魔法链接 token 一次性兑换为 Cookie 会话 =====
  var _oauthVerifyToken = function(token) {
    return _fetchWithTimeout(_tursoProxy + "/oauth/exchange", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", "X-Session-Mode": "cookie" },
      body: JSON.stringify({ token: String(token || "") })
    }, 15000).then(function(resp) {
      return resp.text().then(function(txt) {
        var data = {};
        try { data = txt ? JSON.parse(txt) : {}; } catch (e) { data = {}; }
        if (resp.ok && data.ok && data.username) {
          _applyLoginResult(data, "user");
          return data;
        }
        var err = new Error(data.error || "登录验证失败");
        err.code = data.code;
        err.status = resp.status;
        err.data = data;
        throw err;
      });
    });
  };

  // ===== 表结构迁移已统一收归服务端（代理启动时执行），前端不再直连 /sql =====
  // ===== 管理员系统配置 =====
  var _getAdminConfig = function(key) {
    return _tursoSql("SELECT value FROM admin_config WHERE key=?", [key]).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      return objs.length > 0 ? objs[0].value : null;
    });
  };

  var _setAdminConfig = function(key, value) {
    var now = new Date().toISOString();
    return _tursoSql(
      "INSERT OR REPLACE INTO admin_config (key, value, updated_at) VALUES (?,?,?)",
      [key, value, now]
    );
  };

  var _getAllAdminConfig = function() {
    return _tursoSql("SELECT key, value FROM admin_config", []).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      var cfg = {};
      objs.forEach(function(o) { cfg[o.key] = o.value; });
      return cfg;
    });
  };

  var _runPointsMigration = function() { return Promise.resolve(); };

  // ========== 加急黑名单（Turso） ==========
  var _addToUrgentBlacklistTurso = function(username, reason, until, operator) {
    var now = new Date().toISOString();
    return _tursoSql(
      "INSERT OR REPLACE INTO urgent_blacklist (username, reason, from_time, until, operator, created_at) VALUES (?,?,?,?,?,?)",
      [username, reason || "", now, until || "permanent", operator || "admin", now]
    );
  };

  var _removeFromUrgentBlacklistTurso = function(username) {
    return _tursoSql("DELETE FROM urgent_blacklist WHERE username=?", [username]);
  };

  var _getUrgentBlacklistRows = function() {
    return _tursoSql("SELECT * FROM urgent_blacklist ORDER BY created_at DESC LIMIT 500", []).then(function(result) {
      return _tursoRowsToObjects(result.columns, result.rows);
    });
  };

  // ========== 普通黑名单（Turso） ==========
  var _addToBlacklistTurso = function(username, reason, type, until) {
    var now = new Date().toISOString();
    return _tursoSql(
      "INSERT OR REPLACE INTO blacklist (username, reason, time, type, until, created_at) VALUES (?,?,?,?,?,?)",
      [username, reason || "", now, type || "dynamic", until || "", now]
    );
  };

  var _removeFromBlacklistTurso = function(username) {
    return _tursoSql("DELETE FROM blacklist WHERE username=?", [username]);
  };

  var _getBlacklistRows = function() {
    return _tursoSql("SELECT * FROM blacklist ORDER BY created_at DESC LIMIT 500", []).then(function(result) {
      return _tursoRowsToObjects(result.columns, result.rows);
    });
  };

  // ========== 管理员登录验证（口令明文走 HTTPS，由后端校验并下发 HttpOnly Cookie） ==========
  var _adminLogin = function(password) {
    return _login("admin", password, "admin", "").then(function(res) {
      // 失败必须返回 false（后端错误对象是 truthy，否则调用方 if(ok) 会把“密码错误”误判为登录成功）
      return res && res.ok ? { ok: true, username: "admin" } : false;
    });
  };

  // ========== 社区状态（Turso） ==========
  var _getCommunityStatuses = function() {
    return _tursoSql("SELECT * FROM community_statuses ORDER BY created_at DESC LIMIT 200", []).then(function(result) {
      return _tursoRowsToObjects(result.columns, result.rows);
    });
  };

  var _postCommunityStatus = function(username, content) {
    var now = new Date().toISOString();
    return _tursoSql(
      "INSERT INTO community_statuses (username, content, created_at) VALUES (?,?,?)",
      [username, content, now]
    );
  };

  // ========== 社区监管（禁言 + 删除动态） ==========
  var _getCommunityBans = function() {
    return _tursoSql("SELECT * FROM community_bans ORDER BY created_at DESC LIMIT 500", []).then(function(result) {
      return _tursoRowsToObjects(result.columns, result.rows);
    });
  };

  var _getCommunityBan = function(username) {
    return _tursoSql("SELECT * FROM community_bans WHERE user_id=? ORDER BY id DESC LIMIT 1", [username]).then(function(result) {
      var rows = _tursoRowsToObjects(result.columns, result.rows);
      return rows.length > 0 ? rows[0] : null;
    });
  };

  // bannedUntil：ISO 时间字符串；永久传 "9999-12-31T23:59:59.999Z"
  var _upsertCommunityBan = function(username, bannedUntil, reason, createdBy) {
    var now = new Date().toISOString();
    return _tursoSql("SELECT id FROM community_bans WHERE user_id=? LIMIT 1", [username]).then(function(result) {
      var rows = _tursoRowsToObjects(result.columns, result.rows);
      if (rows.length === 0) {
        return _tursoSql(
          "INSERT INTO community_bans (user_id, banned_until, reason, created_by, created_at) VALUES (?,?,?,?,?)",
          [username, bannedUntil, reason || "", createdBy || "admin", now]
        );
      }
      return _tursoSql(
        "UPDATE community_bans SET banned_until=?, reason=?, created_by=?, created_at=? WHERE id=?",
        [bannedUntil, reason || "", createdBy || "admin", now, String(rows[0].id)]
      );
    });
  };

  var _removeCommunityBan = function(username) {
    return _tursoSql("DELETE FROM community_bans WHERE user_id=?", [username]);
  };

  var _deleteCommunityStatus = function(statusId) {
    return _tursoSql("DELETE FROM community_statuses WHERE id=?", [String(statusId)]);
  };

  // ========== 管理端兼容层：Turso 行 → GitHub Issue 结构 ==========
  // 迁移 Turso 后管理端渲染层仍按 GitHub Issue 字段访问（issue.user.login / issue.body / issue.labels / issue.number），
  // 此处把 Turso 结构化行映射成兼容结构，避免管理端崩溃。
  var _voucherRowToIssue = function(r) {
    var st = String(r.status || "");
    var stLower = st.toLowerCase();
    var labels = [];
    if (st.indexOf("完成") > -1 || stLower === "completed") labels.push("completed");
    else if (st.indexOf("拒绝") > -1 || st.indexOf("驳回") > -1 || stLower === "rejected") labels.push("rejected");
    else if (st.indexOf("通过") > -1 || stLower === "approved") labels.push("approved");
    else if (st.indexOf("已支付") > -1 || stLower === "paid") labels.push("paid");
    else labels.push("pending");
    if (String(r.is_urgent) === "1" || r.is_urgent === 1 || r.is_urgent === true) labels.push("urgent");
    var lines = [
      "｜用户ID：" + (r.user_id || ""),
      "｜店铺名称：" + (r.shop_name || ""),
      "｜店铺照片：" + (r.shop_photo || ""),
      "｜商品订单照片：" + (r.order_photos || ""),
      "｜定位：" + ((r.latitude || "") + "," + (r.longitude || "")),
      "｜金额：" + (r.amount != null ? r.amount : ""),
      "｜支付方式：" + (r.payment_method || ""),
      "｜备注：" + (r.remark || ""),
      "｜签字：" + (r.signature || ""),
      "｜创建时间：" + (r.created_at || ""),
      "｜状态：" + st,
      "｜中奖打折：" + (r.discount || ""),
      "｜不通过原因：" + (r.reject_reason || ""),
      "｜凭证类型：" + (r.order_type || ""),
      "｜购物平台：" + (r.platform || ""),
      "｜订单号：" + (r.order_no || "")
    ];
    return {
      id: r.id,
      number: r.id,
      userId: r.user_id,
      user: { login: r.user_id },
      title: r.shop_name,
      body: lines.join("\n"),
      labels: labels.map(function(l) { return { name: l }; }),
      state: st,
      status: st,
      isUrgent: String(r.is_urgent) === "1" || r.is_urgent === 1 || r.is_urgent === true,
      created_at: r.created_at,
      updated_at: r.updated_at
    };
  };

  var _registrationRowToIssue = function(r) {
    var lines = [
      "｜用户名：" + (r.username || ""),
      "｜姓名：" + (r.full_name || ""),
      "｜出生日期：" + (r.birthdate || ""),
      "｜国家：" + (r.country || ""),
      "｜省份：" + (r.province || ""),
      "｜城市：" + (r.city || ""),
      "｜邀请人：" + (r.referrer || ""),
      "｜审核状态：" + (r.review_status || ""),
      "｜注册时间：" + (r.created_at || "")
    ];
    return {
      id: r.id,
      number: r.id,
      body: lines.join("\n"),
      _oauthProvider: r.oauth_provider || "",
      state: r.review_status || "pending",
      status: r.review_status || "pending",
      created_at: r.created_at,
      user: { login: r.username || "" }
    };
  };

  // ========== 用户等级/经验/打卡（Turso user_levels 表） ==========
  var _getUserLevels = function() {
    return _tursoSql("SELECT * FROM user_levels LIMIT 500", []).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      var map = {};
      objs.forEach(function(r) {
        map[r.user_id || r.id || ""] = {
          level: parseInt(r.level || 0, 10),
          exp: parseInt(r.exp || 0, 10),
          streak: parseInt(r.streak_days || 0, 10),
          totalVouchers: parseInt(r.total_vouchers || 0, 10),
          basicTickets: parseInt(r.basic_tickets || 0, 10),
          rareTickets: parseInt(r.rare_tickets || 0, 10),
          lastLogin: r.last_login || "",
          lastUpload: r.last_upload || "",
          badges: (function() { try { return JSON.parse(r.badges || "[]"); } catch(e) { return []; } })(),
          avatar: r.avatar || "",
          theme: r.theme || "default",
          avatarFrame: r.avatar_frame || "none",
          bio: r.bio || "",
          location: r.location || "",
          joinedAt: r.joined_at || "",
          cover: r.cover || "",
          lastWheelFree: r.last_wheel_free || "",
          discountBackup: (function() { try { return JSON.parse(r.discount_backup || "[]"); } catch(e) { return []; } })(),
          nickname: r.nickname || "",
          realName: r.real_name || ""
        };
      });
      return map;
    });
  };

  var _updateUserLevel = function(userId, data) {
    var now = new Date().toISOString();
    // 先读取现有资料再合并，避免局部更新（如登录只更新 level/exp）把头像、主题、昵称等清空
    return _getUserLevel(userId).catch(function() { return null; }).then(function(cur) {
      cur = cur || {};
      var pick = function(key, def) {
        if (data[key] !== undefined && data[key] !== null) return data[key];
        if (cur[key] !== undefined && cur[key] !== null) return cur[key];
        return def;
      };
      return _tursoSql(
        "INSERT OR REPLACE INTO user_levels (user_id, level, exp, streak_days, total_vouchers, basic_tickets, rare_tickets, last_login, last_upload, badges, avatar, theme, avatar_frame, bio, location, joined_at, cover, last_wheel_free, discount_backup, nickname, real_name, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        [userId, pick("level",0), pick("exp",0), pick("streak",0), pick("totalVouchers",0), pick("basicTickets",0), pick("rareTickets",0), pick("lastLogin",""), pick("lastUpload",""), JSON.stringify(pick("badges",[])), pick("avatar",""), pick("theme","default"), pick("avatarFrame","none"), pick("bio",""), pick("location",""), pick("joinedAt",""), pick("cover",""), pick("lastWheelFree",""), JSON.stringify(pick("discountBackup",[])), pick("nickname",""), pick("realName",""), now]
      );
    });
  };

  var _incrementUserLevelField = function(userId, field, delta) {
    // 字段白名单由服务端二次校验
    var columnMap = { exp: "exp", streak: "streak_days", totalVouchers: "total_vouchers", basicTickets: "basic_tickets", rareTickets: "rare_tickets" };
    if (!columnMap[field]) return Promise.reject(new Error("非法字段: " + field));
    return _dbCall("levels.increment", [String(userId), field, delta || 0]);
  };

  // ========== 抽奖券（Turso lottery_tickets 表） ==========
  var _getUserTickets = function(userId) {
    return _tursoSql("SELECT COUNT(*) AS cnt FROM lottery_tickets WHERE user_id=? AND status='unused' AND expires_at > ?", [userId, new Date().toISOString()]).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      return parseInt((objs[0] && objs[0].cnt) || 0, 10);
    });
  };

  var _getUserExpiredTickets = function(userId) {
    return _tursoSql("SELECT COUNT(*) AS cnt FROM lottery_tickets WHERE user_id=? AND (status='expired' OR expires_at <= ?)", [userId, new Date().toISOString()]).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      return parseInt((objs[0] && objs[0].cnt) || 0, 10);
    });
  };

  var _addTickets = function(userId, count, ticketType, source) {
    var type = ticketType || "basic";
    var src = source || "system";
    // 数量与发放来源由服务端校验（每日登录券每天只能领一次，迁移券只能补一次）
    return _dbCall("tickets.grant", [String(userId), count || 1, type, src]).then(function(res) {
      return (res && typeof res.granted === "number") ? res.granted : (count || 1);
    });
  };

  var _useTicket = function(userId) {
    return _tursoSql(
      "UPDATE lottery_tickets SET status='used', used_at=? WHERE id=(SELECT id FROM lottery_tickets WHERE user_id=? AND status='unused' AND expires_at > ? LIMIT 1)",
      [new Date().toISOString(), userId, new Date().toISOString()]
    );
  };

  var _expireOldTickets = function() {
    var now = new Date().toISOString();
    return _tursoSql("UPDATE lottery_tickets SET status='expired' WHERE status IN ('unused','used') AND expires_at <= ? AND user_id=?", [now, _currentOperator()]);
  };

  // ========== 抽奖记录（Turso lottery_records 表） ==========
  var _getLotteryRecords = function(userId) {
    return _dbCall(userId ? "lottery.records_mine" : "lottery.records_all", userId ? [userId] : []).then(function(result) {
      return _tursoRowsToObjects(result.columns, result.rows);
    });
  };

  var _addLotteryRecord = function(record) {
    var now = new Date().toISOString();
    var rid = record.id || ("lr_" + Date.now().toString(36) + Math.random().toString(36).slice(2,8));
    return _tursoSql(
      "INSERT INTO lottery_records (id, user_id, voucher_id, pool_type, prize_id, prize_name, prize_cash, prize_rate, voucher_amount, final_reward, is_win, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
      [rid, record.userId||"", record.voucherId||"", record.poolType||"basic", record.prizeId||"", record.prizeName||"", record.prizeCash||0, record.prizeRate||0, record.voucherAmount||0, record.finalReward||0, record.isWin?1:0, now]
    );
  };

  var _syncLotteryRecordsFromLocal = function(userId, recordsArray) {
    if (!recordsArray || recordsArray.length === 0) return Promise.resolve();
    var promises = recordsArray.map(function(r) {
      return _addLotteryRecord({
        id: r.id || ("lr_" + Date.now().toString(36) + Math.random().toString(36).slice(2,8)),
        userId: r.userId || r.user || userId || "",
        voucherId: r.voucherId || r.voucherKey || "",
        poolType: r.poolType || "basic",
        prizeId: r.prize || r.prizeId || "",
        prizeName: r.discount || r.prizeName || r.scratchDiscount || "",
        prizeCash: parseFloat(r.reward || r.prizeCash || r.totalReward || 0),
        prizeRate: parseFloat(r.value || r.prizeRate || 0),
        voucherAmount: parseFloat(r.voucherAmount || 0),
        finalReward: parseFloat(r.reward || r.finalReward || 0),
        isWin: !!(r.isWin || r.reward || r.totalReward),
        created_at: r.date || new Date().toISOString()
      });
    });
    return Promise.all(promises);
  };

  // ========== 中奖墙（Turso win_wall 表） ==========
  var _getWinWall = function() {
    return _tursoSql("SELECT * FROM win_wall ORDER BY created_at DESC LIMIT 200", []).then(function(result) {
      return _tursoRowsToObjects(result.columns, result.rows);
    });
  };

  var _addWinWallEntry = function(entry) {
    var now = new Date().toISOString();
    var wid = entry.id || ("ww_" + Date.now().toString(36) + Math.random().toString(36).slice(2,8));
    return _tursoSql(
      "INSERT INTO win_wall (id, user_id, prize_name, prize_cash, pool_type, voucher_amount, created_at) VALUES (?,?,?,?,?,?,?)",
      [wid, entry.userId||entry.user||"", entry.prizeName||entry.prize||"", parseFloat(entry.prizeCash||entry.amount||0), entry.poolType||"basic", parseFloat(entry.voucherAmount||0), now]
    );
  };

  var _syncWinWallFromLocal = function(wallArray) {
    if (!wallArray || wallArray.length === 0) return Promise.resolve();
    var promises = wallArray.map(function(w) {
      return _addWinWallEntry({
        userId: w.user || w.userId || "",
        prizeName: w.prize || w.prizeName || w.discount || "",
        prizeCash: parseFloat(w.amount || w.prizeCash || w.reward || 0),
        poolType: w.poolType || "basic",
        voucherAmount: parseFloat(w.voucherAmount || 0),
        created_at: w.time || w.created_at || new Date().toISOString()
      });
    });
    return Promise.all(promises);
  };

  // ========== 任务奖励（Turso task_rewards 表） ==========
  var _getTaskRewards = function(userId) {
    return _tursoSql("SELECT * FROM task_rewards WHERE user_id=? ORDER BY created_at DESC", [userId]).then(function(result) {
      return _tursoRowsToObjects(result.columns, result.rows);
    });
  };

  var _addTaskReward = function(userId, taskId, rewardType, rewardAmount) {
    var now = new Date().toISOString();
    var rid = "tr_" + Date.now().toString(36) + Math.random().toString(36).slice(2,8);
    return _tursoSql(
      "INSERT INTO task_rewards (id, user_id, task_id, reward_type, reward_amount, claimed_at, created_at) VALUES (?,?,?,?,?,?,?)",
      [rid, userId, taskId, rewardType||"", rewardAmount||0, now, now]
    );
  };

  var _syncTaskRewardsFromLocal = function(userId, taskMap) {
    if (!taskMap || Object.keys(taskMap).length === 0) return Promise.resolve();
    var promises = [];
    Object.keys(taskMap).forEach(function(taskId) {
      var val = taskMap[taskId];
      var count = (typeof val === "number") ? val : 1;
      for (var i = 0; i < count; i++) {
        promises.push(_addTaskReward(userId, taskId, typeof val === "object" ? (val.type||"") : "", typeof val === "object" ? (val.amount||0) : 1));
      }
    });
    return Promise.all(promises);
  };

  // ========== 装扮（Turso user_outfits 表） ==========
  var _getUserOutfits = function(userId) {
    return _tursoSql("SELECT outfit_id FROM user_outfits WHERE user_id=? ORDER BY unlocked_at ASC", [userId]).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      return objs.map(function(r) { return r.outfit_id; });
    });
  };

  var _unlockOutfit = function(userId, outfitId) {
    var now = new Date().toISOString();
    var oid = "uo_" + Date.now().toString(36) + Math.random().toString(36).slice(2,8);
    return _tursoSql(
      "INSERT OR IGNORE INTO user_outfits (id, user_id, outfit_id, unlocked_at) VALUES (?,?,?,?)",
      [oid, userId, outfitId, now]
    );
  };

  var _syncOutfitsFromLocal = function(userId, outfitsArray) {
    if (!outfitsArray || outfitsArray.length === 0) return Promise.resolve();
    var promises = outfitsArray.map(function(oid) {
      return _unlockOutfit(userId, String(oid));
    });
    return Promise.all(promises);
  };

  // ========== 风控（Turso risk_control 表） ==========
  var _getRiskBudget = function() {
    return _tursoSql("SELECT * FROM risk_control WHERE id='global' LIMIT 1", []).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      if (objs.length === 0) return { budget: 5000, spent: 0, perUserCap: 500, perTicketCap: 200, rareOpen: true };
      var r = objs[0];
      return {
        budget: parseFloat(r.monthly_budget || 5000),
        spent: parseFloat(r.monthly_spent || 0),
        perUserCap: parseFloat(r.per_user_monthly_cap || 500),
        perTicketCap: parseFloat(r.per_ticket_cap || 200),
        rareOpen: !!(r.rare_pool_open || r.rare_pool_open === undefined ? true : r.rare_pool_open)
      };
    });
  };

  var _updateRiskBudget = function(data) {
    var now = new Date().toISOString();
    var monthKey = new Date().toISOString().substring(0,7);
    return _tursoSql(
      "INSERT OR REPLACE INTO risk_control (id, monthly_budget, monthly_spent, per_user_monthly_cap, per_ticket_cap, rare_pool_open, month_key, updated_at) VALUES ('global',?,?,?,?,?,?,?)",
      [data.budget||5000, data.spent||0, data.perUserCap||500, data.perTicketCap||200, data.rareOpen?1:0, monthKey, now]
    );
  };

  var _spendRiskBudget = function(amount) {
    return _getRiskBudget().then(function(b) {
      return _updateRiskBudget({ budget: b.budget, spent: b.spent + amount, perUserCap: b.perUserCap, perTicketCap: b.perTicketCap, rareOpen: b.rareOpen });
    });
  };

  // ========== 用户月度奖励（Turso user_monthly_rewards 表） ==========
  var _getUserMonthlyReward = function(userId) {
    var monthKey = new Date().toISOString().substring(0,7);
    return _tursoSql("SELECT * FROM user_monthly_rewards WHERE user_id=? AND month_key=? LIMIT 1", [userId, monthKey]).then(function(result) {
      var objs = _tursoRowsToObjects(result.columns, result.rows);
      if (objs.length === 0) return { totalReward: 0, drawCount: 0 };
      return { totalReward: parseFloat(objs[0].total_reward || 0), drawCount: parseInt(objs[0].draw_count || 0, 10) };
    });
  };

  var _addUserMonthlyReward = function(userId, rewardAmount) {
    var monthKey = new Date().toISOString().substring(0,7);
    var now = new Date().toISOString();
    var rid = "umr_" + userId + "_" + monthKey;
    return _tursoSql(
      "INSERT INTO user_monthly_rewards (id, user_id, month_key, total_reward, draw_count, updated_at) VALUES (?,?,?,?,1,?) ON CONFLICT(id) DO UPDATE SET total_reward = total_reward + ?, draw_count = draw_count + 1, updated_at=?",
      [rid, userId, monthKey, rewardAmount||0, now, rewardAmount||0, now]
    );
  };

  // ========== Turso 全量同步助手函数 ==========
  // 首次使用时把 localStorage 数据迁到 Turso
  var _migrateLocalToTurso = function(userId) {
    var promises = [];
    // 用户等级
    try {
      var levels = JSON.parse(localStorage.getItem("jit_user_levels") || "{}");
      if (levels && levels[userId]) {
        var ld = levels[userId];
        promises.push(_updateUserLevel(userId, { level: ld.level||0, exp: ld.exp||0, streak: ld.streak||0, totalVouchers: ld.totalVouchers||0, basicTickets: ld.basicTickets||0, rareTickets: ld.rareTickets||0, lastLogin: ld.lastLogin||localStorage.getItem("jit_last_login_"+userId)||"", badges: ld.badges||[], avatar: ld.avatar||"", nickname: ld.nickname||"", realName: ld.realName||"", bio: localStorage.getItem("jit_bio_"+userId)||"", location: localStorage.getItem("jit_location_"+userId)||"", joinedAt: localStorage.getItem("jit_joined_"+userId)||"", cover: localStorage.getItem("jit_cover_"+userId)||"", lastWheelFree: localStorage.getItem("jit_wheel_free_"+userId)||"", discountBackup: (function() { try { return JSON.parse(localStorage.getItem("jit_discount_backup")||"[]"); } catch(e) { return []; } })() }));
      }
    } catch(e) {}
    // 抽奖券
    try {
      var tickets = JSON.parse(localStorage.getItem("jit_user_tickets") || "{}");
      var cnt = parseInt(tickets[userId]||0, 10);
      if (cnt > 0) promises.push(_addTickets(userId, cnt, "basic", "migrate"));
    } catch(e) {}
    // 老虎机/刮刮乐记录
    try {
      var slotRecords = JSON.parse(localStorage.getItem("jit_slot_records") || "[]");
      if (slotRecords.length > 0) promises.push(_syncLotteryRecordsFromLocal(userId, slotRecords));
    } catch(e) {}
    try {
      var lotteryResults = JSON.parse(localStorage.getItem("jit_lottery_results") || "[]");
      if (lotteryResults.length > 0) promises.push(_syncLotteryRecordsFromLocal(userId, lotteryResults));
    } catch(e) {}
    // 中奖墙
    try {
      var winwall = JSON.parse(localStorage.getItem("jit_winwall") || "[]");
      if (winwall.length > 0) promises.push(_syncWinWallFromLocal(winwall));
    } catch(e) {}
    // 任务奖励
    try {
      var taskRewards = JSON.parse(localStorage.getItem("jit_task_rewards") || "{}");
      if (taskRewards && Object.keys(taskRewards).length > 0) promises.push(_syncTaskRewardsFromLocal(userId, taskRewards));
    } catch(e) {}
    // 装扮
    try {
      var outfits = JSON.parse(localStorage.getItem("jit_unlocked_outfits") || "[]");
      if (outfits.length > 0) promises.push(_syncOutfitsFromLocal(userId, outfits));
    } catch(e) {}
    return Promise.allSettled(promises).then(function() {
      localStorage.setItem("jit_migrated_to_turso", "1");
      return true;
    });
  };

  var _hasMigratedToTurso = function() {
    return localStorage.getItem("jit_migrated_to_turso") === "1";
  };

  // ========== 导出 ==========
  return {
    _tursoCall: _tursoCall,
    adminLogin: _adminLogin,
    logout: _logout,
    sessionInfo: _sessionInfo,
    continueRegion: _continueRegion,
    getVouchers: _getVouchers,
    peekVouchers: _peekVouchers,
    getAllVouchers: _getAllVouchers,
    submitVoucher: _submitVoucher,
    submitVoucherWithImages: _submitVoucherWithImages,
    getVoucherCount: _getVoucherCount,
    getApprovedCount: _getApprovedCount,
    compressImage: _compressImage,
    updateVoucherIssue: _updateVoucherIssue,
    getNextVoucherId: _getNextVoucherId,
    getVoucherById: _getVoucherById,
    invalidateCache: _invalidateCache,
    getChatMessages: _getChatMessages,
    sendChatMessage: _sendChatMessage,
    getAllChatUsers: _getAllChatUsers,
    getVoucherUsers: _getVoucherUsers,
    markChatRead: _markChatRead,
    uploadChatImage: _uploadChatImage,
    uploadAvatar: _uploadAvatar,
    uploadImageToProxy: _uploadImageToProxy,
    markVoucherCompleted: _markVoucherCompleted,
    markVoucherPaid: _markVoucherPaid,
    registerUser: _submitRegistrationRequest,
    submitRegistrationRequest: _submitRegistrationRequest,
    findRegisteredUser: _findRegisteredUser,
    findPendingRegistration: _findPendingRegistration,
    verifyRegisteredUser: _verifyRegisteredUser,
    login: _login,
    getReferrals: _getReferrals,
    getPendingRegistrations: _getPendingRegistrations,
    approveRegistration: _approveRegistration,
    rejectRegistration: _rejectRegistration,
    sendNotification: _sendNotification,
    getAllNotifications: _getAllNotifications,
    getUserNotifications: _getUserNotifications,
    replyNotification: _replyNotification,
    getNotificationReplies: _getNotificationReplies,
    markUrgent: _markUrgent,
    removeUrgent: _removeUrgent,
    getUrgentReason: _getUrgentReason,
    getAllVoucherIssueObjects: _getAllVoucherIssueObjects,
    getVoucherIssueById: _getVoucherIssueById,
    updateVoucherStatusTurso: _updateVoucherStatusTurso,
    deleteVoucherTurso: _deleteVoucherTurso,
    updateVoucherFields: _updateVoucherFields,
    updateVoucherWithLottery: _updateVoucherWithLottery,
    lotteryDraw: _lotteryDraw,
    getAllRegistrationIssueObjects: _getAllRegistrationIssueObjects,
    approveRegistrationTurso: _approveRegistrationTurso,
    rejectRegistrationTurso: _rejectRegistrationTurso,
    updateUserPassword: _updateUserPassword,
    getUserProfile: _getUserProfile,
    addToUrgentBlacklistTurso: _addToUrgentBlacklistTurso,
    removeFromUrgentBlacklistTurso: _removeFromUrgentBlacklistTurso,
    getUrgentBlacklistRows: _getUrgentBlacklistRows,
    addToBlacklistTurso: _addToBlacklistTurso,
    removeFromBlacklistTurso: _removeFromBlacklistTurso,
    getBlacklistRows: _getBlacklistRows,
    oauthVerifyToken: _oauthVerifyToken,
    getCommunityStatuses: _getCommunityStatuses,
    postCommunityStatus: _postCommunityStatus,
    getCommunityBans: _getCommunityBans,
    getCommunityBan: _getCommunityBan,
    upsertCommunityBan: _upsertCommunityBan,
    removeCommunityBan: _removeCommunityBan,
    deleteCommunityStatus: _deleteCommunityStatus,
    getTursoHelpers: _getTursoHelpers,
    // localStorage → Turso 迁移
    getUserLevels: _getUserLevels,
    getUserLevel: _getUserLevel,
    updateUserLevel: _updateUserLevel,
    incrementUserLevelField: _incrementUserLevelField,
    getUserTickets: _getUserTickets,
    getUserExpiredTickets: _getUserExpiredTickets,
    addTickets: _addTickets,
    useTicket: _useTicket,
    expireOldTickets: _expireOldTickets,
    getLotteryRecords: _getLotteryRecords,
    addLotteryRecord: _addLotteryRecord,
    syncLotteryRecordsFromLocal: _syncLotteryRecordsFromLocal,
    getWinWall: _getWinWall,
    addWinWallEntry: _addWinWallEntry,
    syncWinWallFromLocal: _syncWinWallFromLocal,
    getTaskRewards: _getTaskRewards,
    addTaskReward: _addTaskReward,
    syncTaskRewardsFromLocal: _syncTaskRewardsFromLocal,
    getUserOutfits: _getUserOutfits,
    unlockOutfit: _unlockOutfit,
    syncOutfitsFromLocal: _syncOutfitsFromLocal,
    getRiskBudget: _getRiskBudget,
    updateRiskBudget: _updateRiskBudget,
    spendRiskBudget: _spendRiskBudget,
    // 管理员系统配置
    getAdminConfig: _getAdminConfig,
    setAdminConfig: _setAdminConfig,
    getAllAdminConfig: _getAllAdminConfig,
    getUserMonthlyReward: _getUserMonthlyReward,
    addUserMonthlyReward: _addUserMonthlyReward,
    migrateLocalToTurso: _migrateLocalToTurso,
    hasMigratedToTurso: _hasMigratedToTurso,
    // ===== 人工审核注册申请（替代旧邮箱验证码/转发降级注册） =====
    // ===== 三步注册：发码只传邮箱；资料在最后一步随验证码一起提交 =====
    sendEmailRegisterCode: function(email, turnstileToken) {
      return _fetchWithTimeout(_tursoProxy + "/oauth/email/apply-send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, turnstileToken: turnstileToken || "" })
      }).then(function(r) { return r.json(); });
    },
    // 注册第1步：身份证明文件即时校验（号码已登记 + 使用密码正确 + 未被其他账号绑定）
    idDocPrecheck: function(docNo, docPassword) {
      return _fetchWithTimeout(_tursoProxy + "/oauth/email/doc-precheck", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docNo: docNo, docPassword: docPassword })
      }).then(function(r) { return r.json(); });
    },
    applyRegistration: function(email, code, data) {
      data = data || {};
      return _fetchWithTimeout(_tursoProxy + "/oauth/email/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email, code: code || "",
          username: data.username || "", password: data.password || "",
          idDocument: data.idDocument || "", idDocumentPassword: data.idDocumentPassword || "",
          permitCode: data.permitCode || "", fullName: data.fullName || "",
          birthdate: data.birthdate || "", country: data.country || "", province: data.province || "",
          city: data.city || "", referrer: data.referrer || ""
        })
      }).then(function(r) { return r.json(); });
    },
    bindEmail: function(username, email) {
      // 绑定邮箱必须走动作签名；服务端以 token 身份为准，不采信传入的用户名
      return _tursoCall("/oauth/email/bind", { email: email });
    },
    verifyBind: function(username, email, code) {
      return _tursoCall("/oauth/email/verify-bind", { email: email, code: code });
    },
    // 转发验证模式：轮询邮箱触发器的验证结果
    checkBind: function(username, email) {
      return _tursoCall("/oauth/email/check-bind", { email: email });
    },
    // ===== 玉国个人钱包（玉币为虚构币，1 玉币 = 10 元人民币仅作站内换算展示） =====
    walletInfo: function() {
      return _tursoCall("/wallet/info", {});
    },
    walletBind: function(docNo, docPassword) {
      return _tursoCall("/wallet/bind", { docNo: docNo, docPassword: docPassword });
    },
    walletAdminList: function() {
      return _tursoCall("/wallet/admin/list", {});
    },
    walletAdminAdjust: function(username, amount, reason) {
      return _tursoCall("/wallet/admin/adjust", { username: username, amount: amount, reason: reason || "" });
    },
    walletAdminDocs: function() {
      return _tursoCall("/wallet/admin/docs/list", {});
    },
    walletAdminDocSave: function(docNo, docPassword, holderName, presetAmount) {
      var payload = { docNo: docNo, docPassword: docPassword || "", holderName: holderName == null ? "" : holderName };
      if (presetAmount !== undefined && presetAmount !== null && String(presetAmount).trim() !== "") {
        payload.presetAmount = Number(presetAmount);
      }
      return _tursoCall("/wallet/admin/docs/save", payload);
    },
    walletAdminDocDelete: function(docNo) {
      return _tursoCall("/wallet/admin/docs/delete", { docNo: docNo });
    },
    // 充值申请：金额 + 玉国金融卡号 + 使用密码（密码先做 SHA-256 摘要再发，明文不出设备）
    walletRechargeRequest: function(amount, cardNo, password) {
      return _sha256hex(String(password || "")).then(function(pwHash) {
        return _tursoCall("/wallet/recharge-request", { amount: amount, cardNo: cardNo, pwHash: pwHash });
      });
    },
    walletAdminRecharges: function() {
      return _tursoCall("/wallet/admin/recharges", {});
    },
    walletAdminRechargeApprove: function(id, note) {
      return _tursoCall("/wallet/admin/recharge/approve", { id: id, note: note || "" });
    },
    walletAdminRechargeReject: function(id, note) {
      return _tursoCall("/wallet/admin/recharge/reject", { id: id, note: note || "" });
    },
    // 第三方支付：玉国个人钱包作为支付渠道为合作站点扣款（1 玉币 = 10 元）
    walletThirdPay: function(orderNo, product, amountYuan, origin) {
      return _tursoCall("/wallet/thirdpay", {
        orderNo: orderNo || "", product: product || "",
        amountYuan: Number(amountYuan) || 0, origin: origin || ""
      });
    },
    // ===== 账号设置（切换账号/换绑邮箱/注销） =====
    accountInfo: function() {
      return _tursoCall("/account/info", {});
    },
    submitEmailChangeReview: function(email) {
      return _tursoCall("/account/email/change-review", { email: email });
    },
    hashAccountPassword: function(password) {
      // 兼容旧调用名：口令不再在前端哈希，直接由服务端校验明文
      return Promise.resolve(String(password || ""));
    },
    verifyDeletePassword: function(password) {
      return _tursoCall("/account/delete/verify-password", { password: password });
    },
    sendDeleteCode: function(password) {
      return _tursoCall("/account/delete/send-code", { password: password });
    },
    verifyDeleteCode: function(password, code) {
      return _tursoCall("/account/delete/verify-code", { password: password, code: code });
    },
    precheckDelete: function(password) {
      return _tursoCall("/account/delete/precheck", { password: password });
    },
    confirmDelete: function(password, code, confirmation) {
      return _tursoCall("/account/delete/confirm", { password: password, code: code, confirmation: confirmation });
    },
    submitDeleteReview: function(password, confirmation) {
      return _tursoCall("/account/delete/submit-review", { password: password, confirmation: confirmation });
    },
    listAccountRequests: function() {
      return _tursoCall("/account/admin/list-requests", {});
    },
    reviewAccountRequest: function(id, action) {
      return _tursoCall("/account/admin/review-request", { id: id, action: action });
    },
    // ===== 忘记密码 =====
    forgotPassword: function(email, turnstileToken) {
      return _fetchWithTimeout(_fpProxy + "/oauth/email/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, turnstileToken: turnstileToken || "" })
      }).then(function(r) { return r.json(); });
    },
    resetPassword: function(email, code, newPassword) {
      // 新口令由服务端 PBKDF2 派生，前端不参与哈希计算
      return _fetchWithTimeout(_fpProxy + "/oauth/email/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, code: code, newPassword: newPassword })
      }).then(function(r) { return r.json(); });
    },
    // 代理预热：页面加载时立即发一个轻量请求唤醒 Val.town 冷启动
    warmupProxy: function() {
      var warmupUrl = _tursoProxy + "/health";
      _fetchWithTimeout(warmupUrl, { method: "GET" }, 5000).then(function(resp) {
        if (resp.ok) console.log("[API] 代理预热成功");
      }).catch(function() {
        console.warn("[API] 代理预热失败，将在首次请求时自动重试");
      });
      // 游戏引擎与主代理已同域时无需重复预热
      if (_gameProxy && _gameProxy !== _tursoProxy) {
        _fetchWithTimeout(_gameProxy + "/health", { method: "GET" }, 5000).catch(function() {});
      }
    },
  };
})();