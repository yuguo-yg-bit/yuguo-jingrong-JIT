// ============================================================
// emoji-runtime.js — 把页面中的系统 emoji 字符替换为 Twemoji 矢量图形
// 依赖：js/vendor/twemoji.min.js（MIT，素材 CC-BY 4.0，已本地托管在 assets/twemoji/svg）
// 说明：
//   - 仅处理文本节点，不碰属性、不碰 <option>/<textarea>/<script>/<style> 等原生控件文本
//   - 动态插入的内容（innerHTML / textContent 赋值）通过 MutationObserver 自动补处理
//   - 素材缺失时回退为原始字符，不出现裂图
// ============================================================
(function () {
  "use strict";

  var tw = window.twemoji;
  if (!tw) return;

  // 资源根路径按当前页面所在目录计算，兼容根路径与子路径部署
  var _dir = location.pathname.replace(/[^/]*$/, "");
  var BASE = _dir + "assets/twemoji/";

  var OPTS = {
    base: BASE,
    folder: "svg",
    ext: ".svg",
    size: "",
    className: "emoji"
  };

  // 不转换的容器：原生表单控件、代码块、脚本样式
  var SKIP_TAGS = {
    SCRIPT: 1, STYLE: 1, TEXTAREA: 1, TITLE: 1, OPTION: 1, OPTGROUP: 1,
    NOSCRIPT: 1, CODE: 1, PRE: 1, INPUT: 1
  };

  var ESCAPE_RE = /[&<>]/g;
  var ESCAPE_MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };

  function isSkipped(el) {
    while (el && el.nodeType === 1) {
      if (SKIP_TAGS[el.tagName]) return true;
      if (el.classList && el.classList.contains("no-emoji")) return true;
      el = el.parentElement;
    }
    return false;
  }

  function buildNodes(text) {
    var html = tw.parse(text.replace(ESCAPE_RE, function (c) { return ESCAPE_MAP[c]; }), OPTS);
    if (html.indexOf("<img") === -1) return null;
    var tpl = document.createElement("template");
    tpl.innerHTML = html;
    var frag = tpl.content;
    var imgs = frag.querySelectorAll("img.emoji");
    for (var i = 0; i < imgs.length; i++) {
      (function (img) {
        img.addEventListener("error", function () {
          var alt = img.getAttribute("alt") || "";
          if (img.parentNode) img.parentNode.replaceChild(document.createTextNode(alt), img);
        });
      })(imgs[i]);
    }
    return frag;
  }

  function convertTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    var text = node.nodeValue;
    if (!text || text.length > 4000 || !tw.test(text)) return;
    if (isSkipped(node.parentElement)) return;
    var frag = buildNodes(text);
    if (!frag) return;
    var parent = node.parentNode;
    if (!parent) return;
    parent.replaceChild(frag, node);
  }

  function processSubtree(root) {
    if (!root) return;
    if (root.nodeType === 3) { convertTextNode(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1 && isSkipped(root)) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var list = [], n;
    while ((n = walker.nextNode())) list.push(n);
    for (var i = 0; i < list.length; i++) convertTextNode(list[i]);
  }

  var _scheduled = null;
  var _queue = [];

  function flush() {
    _scheduled = null;
    var q = _queue;
    _queue = [];
    for (var i = 0; i < q.length; i++) {
      var item = q[i];
      if (item.node && item.node.isConnected) processSubtree(item.node);
    }
  }

  function schedule(node) {
    if (!node) return;
    _queue.push({ node: node });
    if (_scheduled) return;
    _scheduled = setTimeout(flush, 30);
  }

  function startObserver() {
    var body = document.body || document.documentElement;
    if (!body || typeof MutationObserver === "undefined") return;
    var mo = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var r = records[i];
        if (r.type === "characterData") {
          schedule(r.target);
        } else if (r.type === "childList") {
          for (var j = 0; j < r.addedNodes.length; j++) {
            var node = r.addedNodes[j];
            // 已经是生成好的表情图，跳过
            if (node.nodeType === 1 && node.classList && node.classList.contains("emoji")) continue;
            if (node.nodeType === 1 || node.nodeType === 3) schedule(node);
          }
        }
      }
    });
    mo.observe(body, { childList: true, subtree: true, characterData: true });
  }

  function init() {
    processSubtree(document.body);
    startObserver();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // 供业务脚本手动触发（可选）
  window.JITEmoji = {
    refresh: function (el) { processSubtree(el || document.body); },
    parse: function (text) { return tw.parse(String(text || ""), OPTS); }
  };
})();
