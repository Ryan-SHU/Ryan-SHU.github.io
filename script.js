/*
  全站脚本
  当前仅保留点击微光效果
  不依赖 style.css 中的点击特效类
*/

const SITE_CONFIG = {
  enableClickSpark: true,
  respectReducedMotion: false,

  clickSpark: {
    particleCount: 10,
    minDistance: 18,
    maxDistance: 46,
    minDuration: 700,
    maxDuration: 1050,
    ignoreInteractiveElements: false,

    ringSize: 16,
    ringDuration: 1000,
    ringScale: 3.9,

    coreSize: 10,
    coreDuration: 860,

    zIndex: 999999
  }
};

let siteInitialized = false;
let sparkStyleInjected = false;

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
    ensureSparkRuntimeStyles();
    initClickSparkEffect();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootSite);
} else {
  bootSite();
}

function ensureSparkRuntimeStyles() {
  if (sparkStyleInjected) return;
  sparkStyleInjected = true;

  const style = document.createElement("style");
  style.id = "site-click-spark-styles";
  style.textContent = `
    .site-click-spark-root {
      position: fixed;
      width: 0;
      height: 0;
      pointer-events: none;
      overflow: visible;
    }

    .site-click-spark-ring,
    .site-click-spark-core,
    .site-click-spark-dot {
      position: absolute;
      left: 0;
      top: 0;
    }

    .site-click-spark-ring {
      border-radius: 999px;
      animation: site-spark-ring-expand var(--ring-duration, 1000ms) ease-out forwards;
    }

    .site-click-spark-core {
      border-radius: 50%;
      animation: site-spark-core-fade var(--core-duration, 860ms) ease-out forwards;
    }

    .site-click-spark-dot {
      border-radius: 50%;
      opacity: 0;
      animation: site-spark-dot-float var(--duration, 860ms) ease-out forwards;
      animation-delay: var(--delay, 0ms);
    }

    @keyframes site-spark-ring-expand {
      0% {
        transform: scale(0.25);
        opacity: 0.78;
      }
      100% {
        transform: scale(var(--ring-scale, 3.9));
        opacity: 0;
      }
    }

    @keyframes site-spark-core-fade {
      0% {
        transform: scale(0.35);
        opacity: 0;
      }
      18% {
        transform: scale(1);
        opacity: 1;
      }
      100% {
        transform: scale(1.75);
        opacity: 0;
      }
    }

    @keyframes site-spark-dot-float {
      0% {
        transform: translate(0, 0) scale(0.4);
        opacity: 0;
      }
      18% {
        opacity: 1;
      }
      100% {
        transform: translate(var(--dx), var(--dy)) scale(1);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
}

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

function createClickSpark(x, y) {
  const config = SITE_CONFIG.clickSpark;

  const root = document.createElement("div");
  root.className = "site-click-spark-root";
  root.style.left = `${x}px`;
  root.style.top = `${y}px`;
  root.style.zIndex = String(config.zIndex);

  const ring = document.createElement("span");
  ring.className = "site-click-spark-ring";
  ring.style.width = `${config.ringSize}px`;
  ring.style.height = `${config.ringSize}px`;
  ring.style.marginLeft = `${-config.ringSize / 2}px`;
  ring.style.marginTop = `${-config.ringSize / 2}px`;
  ring.style.border = "1px solid rgba(224, 231, 255, 0.74)";
  ring.style.boxShadow =
    "0 0 14px rgba(255,255,255,0.08), 0 0 22px rgba(196,181,253,0.08), inset 0 0 8px rgba(255,255,255,0.06)";
  ring.style.setProperty("--ring-duration", `${config.ringDuration}ms`);
  ring.style.setProperty("--ring-scale", config.ringScale);
  root.appendChild(ring);

  const core = document.createElement("span");
  core.className = "site-click-spark-core";
  core.style.width = `${config.coreSize}px`;
  core.style.height = `${config.coreSize}px`;
  core.style.marginLeft = `${-config.coreSize / 2}px`;
  core.style.marginTop = `${-config.coreSize / 2}px`;
  core.style.background =
    "radial-gradient(circle, rgba(255,255,255,0.96) 0%, rgba(224,231,255,0.80) 32%, rgba(196,181,253,0.24) 55%, rgba(96,165,250,0.08) 68%, rgba(147,197,253,0) 80%)";
  core.style.boxShadow =
    "0 0 12px rgba(255,255,255,0.46), 0 0 24px rgba(196,181,253,0.18), 0 0 36px rgba(96,165,250,0.08)";
  core.style.setProperty("--core-duration", `${config.coreDuration}ms`);
  root.appendChild(core);

  const colors = [
    "rgba(255, 255, 255, 0.92)",
    "rgba(224, 231, 255, 0.88)",
    "rgba(191, 219, 254, 0.78)",
    "rgba(216, 180, 254, 0.74)",
    "rgba(196, 181, 253, 0.78)"
  ];

  for (let i = 0; i < config.particleCount; i++) {
    const dot = document.createElement("span");
    dot.className = "site-click-spark-dot";

    const size = randomInRange(2, 4.2);
    const color = pickRandom(colors);

    const angle =
      (Math.PI * 2 * i) / config.particleCount +
      randomInRange(-0.28, 0.28);

    const distance = randomInRange(config.minDistance, config.maxDistance);
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - randomInRange(2, 10);

    dot.style.width = `${size.toFixed(1)}px`;
    dot.style.height = `${size.toFixed(1)}px`;
    dot.style.marginLeft = `${(-size / 2).toFixed(1)}px`;
    dot.style.marginTop = `${(-size / 2).toFixed(1)}px`;
    dot.style.background = color;
    dot.style.boxShadow = `0 0 8px ${color}, 0 0 18px rgba(196,181,253,0.12)`;
    dot.style.setProperty("--dx", `${dx.toFixed(2)}px`);
    dot.style.setProperty("--dy", `${dy.toFixed(2)}px`);
    dot.style.setProperty(
      "--duration",
      `${randomInRange(config.minDuration, config.maxDuration).toFixed(0)}ms`
    );
    dot.style.setProperty("--delay", `${randomInRange(0, 60).toFixed(0)}ms`);

    root.appendChild(dot);
  }

  document.body.appendChild(root);

  const lifetime = config.maxDuration + 320;
  window.setTimeout(() => {
    root.remove();
  }, lifetime);
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomInRange(min, max) {
  return Math.random() * (max - min) + min;
}

window.createClickSpark = createClickSpark;
