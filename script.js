/*
  =========================================
  script.js
  =========================================

  当前版本：
  1. 已删除 Live2D
  2. 点击后生成冷调微光星屑效果
  3. 点击效果由 JS 内联样式完成，不依赖 style.css
*/

/* =========================
   全局配置
   ========================= */
const SITE_CONFIG = {
  enableClickSpark: true,

  /*
    先设为 false，确保你的点击效果一定显示。
    如果之后想尊重系统“减少动态效果”，可以改成 true。
  */
  respectReducedMotion: false,

  clickSpark: {
    particleCount: 12,

    minDistance: 18,
    maxDistance: 52,

    minDuration: 720,
    maxDuration: 1120,

    ignoreInteractiveElements: false,

    ringSize: 16,
    ringDuration: 1040,
    ringScale: 4.1,

    coreSize: 10,
    coreDuration: 880,

    zIndex: 999999
  }
};

let siteInitialized = false;

/* =========================
   页面初始化
   ========================= */
function bootSite() {
  if (siteInitialized) {
    return;
  }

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
      if (event.button !== undefined && event.button !== 0) {
        return;
      }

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
   创建点击星屑
   ========================= */
function createClickSpark(x, y) {
  const config = SITE_CONFIG.clickSpark;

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

  document.body.appendChild(root);

  createSparkRing(root, config);
  createSparkCore(root, config);
  createSparkParticles(root, config);

  const lifetime = config.maxDuration + 360;

  window.setTimeout(() => {
    root.remove();
  }, lifetime);
}

/* =========================
   外圈涟漪
   ========================= */
function createSparkRing(root, config) {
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
    border: "1px solid rgba(224, 231, 255, 0.78)",
    boxShadow:
      "0 0 14px rgba(255,255,255,0.10), 0 0 24px rgba(196,181,253,0.12), inset 0 0 8px rgba(255,255,255,0.08)",
    transform: "scale(0.25)",
    opacity: "0.82"
  });

  root.appendChild(ring);

  animateElement(
    ring,
    [
      { transform: "scale(0.25)", opacity: 0.82 },
      { transform: `scale(${config.ringScale})`, opacity: 0 }
    ],
    {
      duration: config.ringDuration,
      easing: "ease-out",
      fill: "forwards"
    }
  );
}

/* =========================
   中央微光
   ========================= */
function createSparkCore(root, config) {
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
      "radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(224,231,255,0.84) 32%, rgba(196,181,253,0.28) 56%, rgba(96,165,250,0.10) 70%, rgba(147,197,253,0) 82%)",
    boxShadow:
      "0 0 12px rgba(255,255,255,0.50), 0 0 26px rgba(196,181,253,0.22), 0 0 40px rgba(96,165,250,0.10)",
    transform: "scale(0.35)",
    opacity: "0"
  });

  root.appendChild(core);

  animateElement(
    core,
    [
      { transform: "scale(0.35)", opacity: 0 },
      { transform: "scale(1)", opacity: 1, offset: 0.18 },
      { transform: "scale(1.85)", opacity: 0 }
    ],
    {
      duration: config.coreDuration,
      easing: "ease-out",
      fill: "forwards"
    }
  );
}

/* =========================
   星屑颗粒
   ========================= */
function createSparkParticles(root, config) {
  const colors = [
    "rgba(255, 255, 255, 0.94)",
    "rgba(224, 231, 255, 0.90)",
    "rgba(191, 219, 254, 0.80)",
    "rgba(216, 180, 254, 0.76)",
    "rgba(196, 181, 253, 0.80)"
  ];

  for (let i = 0; i < config.particleCount; i++) {
    const dot = document.createElement("span");

    const size = randomInRange(2.2, 4.4);
    const color = pickRandom(colors);

    const angle =
      (Math.PI * 2 * i) / config.particleCount +
      randomInRange(-0.30, 0.30);

    const distance = randomInRange(config.minDistance, config.maxDistance);
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - randomInRange(2, 12);

    const duration = randomInRange(config.minDuration, config.maxDuration);
    const delay = randomInRange(0, 70);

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
      boxShadow: `0 0 8px ${color}, 0 0 18px rgba(196,181,253,0.16)`,
      opacity: "0",
      transform: "translate(0, 0) scale(0.4)"
    });

    root.appendChild(dot);

    animateElement(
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
        duration,
        delay,
        easing: "ease-out",
        fill: "forwards"
      }
    );
  }
}

/* =========================
   动画封装
   ========================= */
function animateElement(element, keyframes, options) {
  if (typeof element.animate === "function") {
    element.animate(keyframes, options);
    return;
  }

  const duration = options.duration || 800;
  const delay = options.delay || 0;
  const easing = options.easing || "ease-out";
  const firstFrame = keyframes[0];
  const lastFrame = keyframes[keyframes.length - 1];

  applyFrame(element, firstFrame);

  window.setTimeout(() => {
    element.style.transition = `all ${duration}ms ${easing}`;
    applyFrame(element, lastFrame);
  }, delay);
}

function applyFrame(element, frame) {
  Object.keys(frame).forEach((key) => {
    if (key !== "offset") {
      element.style[key] = String(frame[key]);
    }
  });
}

/* =========================
   工具函数
   ========================= */
function applyStyles(element, styles) {
  Object.keys(styles).forEach((key) => {
    element.style[key] = styles[key];
  });
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomInRange(min, max) {
  return Math.random() * (max - min) + min;
}

/*
  调试用：
  打开 F12 Console 后可执行：
  createClickSpark(window.innerWidth / 2, window.innerHeight / 2)
*/
window.createClickSpark = createClickSpark;
