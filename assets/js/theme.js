/* ==========================================================================
   夜间 / 日间主题切换
   --------------------------------------------------------------------------
   分工：
     · <head> 里那段几行的内联脚本负责「首屏定调」，先一步把 data-theme 打到
       <html> 上，避免刷新页面时先闪一下白底（FOUC）。
     · 这个文件负责后面的点击切换、记忆、跟随系统，以及那个圆形扩散动画。
   动画两种走法：
     1. 浏览器支持 View Transitions API：给新主题的整页快照加 clip-path 圆，
        圆从按钮位置长到盖住整个视口，切回日间时同样从按钮长回去。
     2. 不支持（或开了「减少动态效果」）：退化成一层纯色罩子，扩散路径一样，
        只是罩子里是纯背景色，不是页面内容的快照。
   ========================================================================== */

(function () {
  "use strict";

  var KEY = "nailong-theme";          // localStorage 里的键名，两个页面共用
  var DURATION = 620;                 // 扩散时长（毫秒），太长会显得拖沓

  var root = document.documentElement;
  var btn = document.getElementById("theme-toggle");
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var busy = false;

  /* ---------- 读 / 写偏好 ---------- */

  function stored() {
    try {
      var v = localStorage.getItem(KEY);
      return v === "dark" || v === "light" ? v : null;
    } catch (e) {
      return null;   // 隐私模式下 localStorage 可能直接抛错，忽略即可
    }
  }

  function remember(theme) {
    try { localStorage.setItem(KEY, theme); } catch (e) {}
  }

  function systemTheme() { return media && media.matches ? "dark" : "light"; }

  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  /* ---------- 落到 DOM ---------- */

  function syncButton(theme) {
    if (!btn) return;
    var dark = theme === "dark";
    // 按钮上的字表示「点一下会变成什么」，无障碍名称同理，读屏用户听到的是动作而不是状态
    btn.setAttribute("aria-label", dark ? "切换到日间模式" : "切换到夜间模式");
    btn.title = dark ? "切换到日间模式" : "切换到夜间模式";
    var text = btn.querySelector(".theme-toggle__text");
    if (text) text.textContent = dark ? "日间" : "夜间";
  }

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    root.style.colorScheme = theme;       // 让滚动条、表单控件也跟着变

    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "dark light" : "light dark");

    syncButton(theme);

    // 通知页面里其他部分（比如 mlp.html 的四块 canvas 要换配色重画）
    document.dispatchEvent(new CustomEvent("nailong:theme", { detail: { theme: theme } }));
  }

  /* ---------- 扩散动画 ---------- */

  // 圆心：鼠标点在哪就从哪开始；用键盘触发时退回到按钮中心
  function originOf(event) {
    if (btn) {
      var r = btn.getBoundingClientRect();
      if (event && event.detail > 0 && typeof event.clientX === "number" && (event.clientX || event.clientY)) {
        return { x: event.clientX, y: event.clientY };
      }
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  }

  // 盖满整个视口需要的半径：四个角里离圆心最远的那个
  function radiusOf(pt) {
    var dx = Math.max(pt.x, window.innerWidth - pt.x);
    var dy = Math.max(pt.y, window.innerHeight - pt.y);
    // 多留一点余量：圆边缘是抗锯齿的，正好卡在角上会在四个角留下 1~2px 的缝
    return Math.sqrt(dx * dx + dy * dy) * 1.12 + 8;
  }

  function circle(pt, r) {
    return "circle(" + r + "px at " + pt.x + "px " + pt.y + "px)";
  }

  var EASE = "cubic-bezier(.22, .61, .36, 1)";

  function withViewTransition(next, pt, r) {
    var vt = document.startViewTransition(function () { apply(next); });

    vt.ready.then(function () {
      // 只动「新主题」那层快照：从 0 长到铺满屏幕，旧主题一直躺在下面
      root.animate(
        { clipPath: [circle(pt, 0), circle(pt, r)] },
        { duration: DURATION, easing: EASE, pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(function () {});
  }

  function withVeil(next, pt, r) {
    // 先把新主题的背景色取出来（改一下属性立刻读回，不触发绘制）
    var before = root.getAttribute("data-theme");
    root.setAttribute("data-theme", next);
    var bg = getComputedStyle(document.body).backgroundColor;
    if (before) root.setAttribute("data-theme", before);
    else root.removeAttribute("data-theme");

    var veil = document.createElement("div");
    veil.className = "theme-veil";
    veil.style.backgroundColor = bg;
    veil.style.clipPath = circle(pt, 0);
    document.body.appendChild(veil);

    var anim = veil.animate(
      { clipPath: [circle(pt, 0), circle(pt, r)] },
      { duration: DURATION, easing: EASE, fill: "forwards" }
    );

    anim.finished.then(function () {
      apply(next);            // 罩子已经铺满，这时候换主题看不见任何跳变
      veil.remove();
    }).catch(function () { apply(next); veil.remove(); });
  }

  function toggle(event) {
    if (busy) return;
    busy = true;

    // 点过之后就不需要那个提示光圈了
    if (btn) btn.classList.remove("theme-toggle--hint");

    var next = currentTheme() === "dark" ? "light" : "dark";
    remember(next);

    var pt = originOf(event);
    var r = radiusOf(pt);

    if (reducedMotion()) {
      apply(next);
      busy = false;
      return;
    }

    if (typeof document.startViewTransition === "function") {
      try {
        withViewTransition(next, pt, r);
        // 兜底：万一浏览器把这次过渡跳过了（后台标签页、被别的过渡打断），
        // 主题也必须真的换过去，不能只放了个动画
        window.setTimeout(function () {
          if (currentTheme() !== next) apply(next);
        }, DURATION + 160);
      } catch (e) {
        withVeil(next, pt, r);
      }
      // 动画时长 + 一点余量，结束后才允许下一次点击，避免连点把快照叠起来
      window.setTimeout(function () { busy = false; }, DURATION + 120);
      return;
    }

    withVeil(next, pt, r);
    window.setTimeout(function () { busy = false; }, DURATION + 120);
  }

  /* ---------- 启动 ---------- */

  // 内联脚本已经定过调了；这里只把按钮上的文案同步成对应的样子
  if (!stored()) {
    // 没有手动选过：跟随系统变化（用户一旦点过按钮就不再跟随）
    if (media) {
      var onSystemChange = function () { apply(systemTheme()); };
      if (media.addEventListener) media.addEventListener("change", onSystemChange);
      else if (media.addListener) media.addListener(onSystemChange);
    }
    // 第一次来，让按钮轻轻“呼吸”两下，告诉人这里有东西可点
    if (btn && !reducedMotion()) btn.classList.add("theme-toggle--hint");
  }

  apply(currentTheme());

  if (btn) {
    btn.addEventListener("click", toggle);
    btn.addEventListener("animationend", function (e) {
      if (e.animationName === "ttHint") btn.classList.remove("theme-toggle--hint");
    });
  }

  // 别的脚本想读当前主题 / 主动切换时用得上
  window.NailongTheme = {
    get: currentTheme,
    set: function (theme, event) {
      if ((theme === "dark" || theme === "light") && theme !== currentTheme()) {
        remember(theme);
        toggle(event);
      }
    },
    toggle: toggle
  };
})();
