/*
  =========================================
  script.js
  =========================================

  当前版本：
  1. 不依赖 style.css 中的点击特效类
  2. 点击后直接由 JS 生成“冷调梦幻”的微光星屑涟漪
  3. 更容易排查问题
  4. 已删除 Live2D 相关逻辑
*/

/* =========================
   全局配置
   ========================= */
const SITE_CONFIG = {
  /* 是否开启点击特效 */
  enableClickSpark: true,

  /*
    是否尊重系统“减少动态效果”设置
    你现在先关闭，确保效果一定会出来
  */
  respectReducedMotion: false,

  clickSpark: {
    /* 星屑数量 */
    particleCount: 10,

    /* 星屑扩散距离 */
    minDistance: 18,
    maxDistance: 46,

    /* 星屑运动时间 */
    minDuration: 700,
    maxDuration: 1050,

    /* 点击交互元素时是否跳过 */
    ignoreInteractiveElements: false,

    /* 涟漪参数 */
    ringSize: 16,
    ringDuration: 1000,
    ringScale: 3.9,

    /* 中央微光参数 */
    coreSize: 10,
    coreDuration: 860,

    /* 整体层级 */
    zIndex: 999999
  }
};

/* 防止重复初始化 */
let siteInitialized = false;

/* =========================
   页面初始化入口
   ========================= */
function bootSite() {
  if (siteInitialized) return;
  siteInitialized = true;

  const reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (
    SITE_CONFIG.enableClickSpark &&
    !(SITE_CONFIG.respectReducedMotion && reduceMotion)
  ) {
    initClickSparkEffect();
  }
}

/*
  兼容两种情况：
  1. script 在页面底部加载
  2. script 在 DOMContentLoaded 之后才执行
*/
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootSite);
} else {
  bootSite();
}

/* =========================
   初始化点击效果
   ========================= */
function initClickSparkEffect() {
  document.addEventListener(
    "pointerdown",
    (event) => {
      /* 只响应鼠标左键 / 触屏 */
      if (event.button !== undefined && event.button !== 0) {
        return;
      }

      /* 是否忽略交互元素 */
      if (SITE_CONFIG.clickSpark.ignoreInteractiveElements) {
        const target = event.target;
        if (
          target &&
          target.nodeType === 1 &&
          target.closest(
            "a, button, input, textarea, select, label, summary, [role='button']"
          )
        ) {
          return;
        }
      }

      createClickSpark(event.clientX, event.clientY);
    },
    { passive: true }
  );
}

/* =========================
   创建点击特效
   这个版本完全使用 JS 内联样式，
   不依赖 style.css 的 spark 类
   ========================= */
function createClickSpark(x, y) {
  const config = SITE_CONFIG.clickSpark;

  /* 根容器 */
  const root = document.createElement("div");
  root.className = "js-click-spark-root";

  applyStyles(root, {
    position: "fixed",
    left: `${x}px`,
    top: `${y}px`,
    width: "0",
    height: "0",
    pointerEvents: "none",
    zIndex: String(config.zIndex),
    overflow: "visible"
  });

  /* 外圈涟漪 */
  const ring = document.createElement("span");
  applyStyles(ring, {
    position: "absolute",
    left: "0",
    top: "0",
    width: `${config.ringSize}px`,
    height: `${config.ringSize}px`,
    marginLeft: `${-config.ringSize / 2}px`,
    marginTop: `${-config.ringSize / 2}px`,
    borderRadius: "999px",
    border: "1px solid rgba(224, 231, 255, 0.74)",
    boxShadow:
      "0 0 14px rgba(255,255,255,0.08), 0 0 22px rgba(196,181,253,0.08), inset 0 0 8px rgba(255,255,255,0.06)",
    transform: "scale(0.25)",
    opacity: "0.78"
  });

  animateSafely(
    ring,
    [
      { transform: "scale(0.25)", opacity: 0.78 },
      { transform: `scale(${config.ringScale})`, opacity: 0 }
    ],
    {
      duration: config.ringDuration,
      easing: "ease-out",
      fill: "forwards"
    }
  );

  root.appendChild(ring);

  /* 中央柔光 */
  const core = document.createElement("span");
  applyStyles(core, {
    position: "absolute",
    left: "0",
    top: "0",
    width: `${config.coreSize}px`,
    height: `${config.coreSize}px`,
    marginLeft: `${-config.coreSize / 2}px`,
    marginTop: `${-config.coreSize / 2}px`,
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(255,255,255,0.96) 0%, rgba(224,231,255,0.80) 32%, rgba(196,181,253,0.24) 55%, rgba(96,165,250,0.08) 68%, rgba(147,197,253,0) 80%)",
    boxShadow:
      "0 0 12px rgba(255,255,255,0.46), 0 0 24px rgba(196,181,253,0.18), 0 0 36px rgba(96,165,250,0.08)",
    transform: "scale(0.35)",
    opacity: "0"
  });

  animateSafely(
    core,
    [
      { transform: "scale(0.35)", opacity: 0 },
      { transform: "scale(1)", opacity: 1, offset: 0.18 },
      { transform: "scale(1.75)", opacity: 0 }
    ],
    {
      duration: config.coreDuration,
      easing: "ease-out",
      fill: "forwards"
    }
  );

  root.appendChild(core);

  /* 星屑颜色池 */
  const colors = [
    "rgba(255, 255, 255, 0.92)",
    "rgba(224, 231, 255, 0.88)",
    "rgba(191, 219, 254, 0.78)",
    "rgba(216, 180, 254, 0.74)",
    "rgba(196, 181, 253, 0.78)"
  ];

  /* 星屑颗粒 */
  for (let i = 0; i < config.particleCount; i++) {
    const dot = document.createElement("span");

    const size = randomInRange(2, 4.2);
    const color = pickRandom(colors);

    const angle =
      (Math.PI * 2 * i) / config.particleCount +
      randomInRange(-0.28, 0.28);

    const distance = randomInRange(config.minDistance, config.maxDistance);
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - randomInRange(2, 10);
    const duration = randomInRange(config.minDuration, config.maxDuration);
    const delay = randomInRange(0, 60);

    applyStyles(dot, {
      position: "absolute",
      left: "0",
      top: "0",
      width: `${size.toFixed(1)}px`,
      height: `${size.toFixed(1)}px`,
      marginLeft: `${(-size / 2).toFixed(1)}px`,
      marginTop: `${(-size / 2).toFixed(1)}px`,
      borderRadius: "50%",
      background: color,
      boxShadow: `0 0 8px ${color}, 0 0 18px rgba(196,181,253,0.12)`,
      opacity: "0",
      transform: "translate(0, 0) scale(0.4)"
    });

    animateSafely(
      dot,
      [
        { transform: "translate(0, 0) scale(0.4)", opacity: 0 },
        { opacity: 1, offset: 0.18 },
        {
          transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(1)`,
          opacity: 0
        }
      ],
      {
        duration: duration,
        delay: delay,
        easing: "ease-out",
        fill: "forwards"
      }
    );

    root.appendChild(dot);
  }

  document.body.appendChild(root);

  /* 生命周期结束后删除 */
  const lifetime = config.maxDuration + 320;
  window.setTimeout(() => {
    root.remove();
  }, lifetime);
}

/* =========================
   安全动画封装
   如果浏览器不支持 animate，
   就至少把元素显示出来后再移除
   ========================= */
function animateSafely(element, keyframes, options) {
  if (typeof element.animate === "function") {
    element.animate(keyframes, options);
    return;
  }

  /*
    极少数环境下的降级处理：
    直接应用最后一帧，不至于完全没反应
  */
  const lastFrame = keyframes[keyframes.length - 1];
  Object.keys(lastFrame).forEach((key) => {
    if (key !== "offset") {
      element.style[key] = String(lastFrame[key]);
    }
  });
}

/* =========================
   批量设置内联样式
   ========================= */
function applyStyles(element, styles) {
  Object.keys(styles).forEach((key) => {
    element.style[key] = styles[key];
  });
}

/* =========================
   工具函数：随机取数组项
   ========================= */
function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/* =========================
   工具函数：范围随机数
   ========================= */
function randomInRange(min, max) {
  return Math.random() * (max - min) + min;
}

/* =========================
   方便你在控制台手动测试
   打开 F12 后可以执行：
   createClickSpark(window.innerWidth / 2, window.innerHeight / 2)
   ========================= */
window.createClickSpark = createClickSpark;
