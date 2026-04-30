/*
  =========================================
  全站交互脚本
  这版重点：
  1. 点击效果改成更小、更梦幻的“微光樱花”
  2. Live2D 改成更稳的版本
  3. 模型地址改为 jsDelivr，减少 unpkg 抽风问题
  =========================================
*/

const SITE_CONFIG = {
  enableDreamBloom: true,
  enableLive2D: true,
  respectReducedMotion: true,

  live2d: {
    /* 只在非常窄的屏幕下隐藏 */
    hideBelowWidth: 560,

    bubbleDuration: 4200,
    idleIntervalMin: 18000,
    idleIntervalMax: 26000,

    /* 等待外部 live2d 库加载 */
    libraryRetryTimes: 24,
    libraryRetryDelay: 250,

    display: {
      position: "right",
      width: 190,
      height: 360,
      hOffset: 18,
      vOffset: -8
    },

    /*
      可以直接改这里切换公共模型
      用 jsDelivr 相对更稳
    */
    models: [
      {
        name: "Shizuku",
        url: "https://cdn.jsdelivr.net/npm/live2d-widget-model-shizuku/assets/shizuku.model.json",
        greetings: [
          "你好呀，今天也继续慢慢打磨这个主页吧。",
          "Shizuku 已上线，想先改内容还是先调样式？"
        ],
        idleLines: [
          "现在这版首页已经很完整了，后面重点是内容填充。",
          "克制一点的动效，通常会比花哨更耐看。"
        ]
      },
      {
        name: "Hijiki",
        url: "https://cdn.jsdelivr.net/npm/live2d-widget-model-hijiki/assets/hijiki.model.json",
        greetings: [
          "欢迎回来，继续优化这个小站吧。",
          "Hijiki 来陪你一起调页面。"
        ],
        idleLines: [
          "About 页面后面可以补一版正式自我介绍。",
          "Notes 页面做成目录页会很清爽。"
        ]
      },
      {
        name: "Tororo",
        url: "https://cdn.jsdelivr.net/npm/live2d-widget-model-tororo/assets/tororo.model.json",
        greetings: [
          "换个搭档陪你继续折腾页面。",
          "Tororo 到位，继续开工。"
        ],
        idleLines: [
          "Works 页面不一定要很多项目，先放代表性的就好。",
          "统一卡片圆角、留白和字体，会很加分。"
        ]
      },
      {
        name: "Z16",
        url: "https://cdn.jsdelivr.net/npm/live2d-widget-model-z16/assets/z16.model.json",
        greetings: [
          "Z16 已经准备好了。",
          "继续把这个站点往更完整的方向推进吧。"
        ],
        idleLines: [
          "如果以后想上更高级模型，可能要换到 model3 方案。",
          "真正高级的 Live2D 体验，核心还是模型资源本身。"
        ]
      },
      {
        name: "Koharu",
        url: "https://cdn.jsdelivr.net/npm/live2d-widget-model-koharu/assets/koharu.model.json",
        greetings: [
          "Koharu 来啦，今天也继续完善你的主页吧。",
          "这个站点已经有气质了，剩下的是慢慢长内容。"
        ],
        idleLines: [
          "你现在最适合做的是继续填充信息，而不是堆很多特效。",
          "主页像门面，简洁清楚就很好。"
        ]
      },
      {
        name: "Wanko",
        url: "https://cdn.jsdelivr.net/npm/live2d-widget-model-wanko/assets/wanko.model.json",
        greetings: [
          "Wanko 上线。",
          "来吧，继续把页面修到更舒服。"
        ],
        idleLines: [
          "按钮、阴影、边框这些细节统一后，站点会更成熟。",
          "不用急着做复杂功能，先把展示信息整理好。"
        ]
      }
    ],

    generalLines: [
      "网页最重要的是结构清楚，其次才是装饰。",
      "适度动效会加分，过强动效反而容易抢内容。",
      "如果以后内容变多，可以把 Notes 和 Works 做成列表页。",
      "统一视觉节奏，比堆很多元素更高级。"
    ]
  }
};

/* 梦幻微光樱花配色 */
const DREAM_PALETTES = [
  {
    outer: "#ffd9ee",
    stroke: "#f5b9d6",
    inner: "#ffc6e5",
    highlight: "#fff9fc",
    center: "#f6d88c",
    centerHighlight: "#fff6ca",
    halo: "rgba(255, 214, 236, 0.56)",
    ring: "rgba(255, 245, 250, 0.88)",
    star: "rgba(255, 255, 255, 0.94)"
  },
  {
    outer: "#f6ddff",
    stroke: "#e9bfff",
    inner: "#eabaff",
    highlight: "#fff9ff",
    center: "#f5d68b",
    centerHighlight: "#fff5c8",
    halo: "rgba(236, 211, 255, 0.54)",
    ring: "rgba(248, 240, 255, 0.90)",
    star: "rgba(255, 255, 255, 0.95)"
  },
  {
    outer: "#ffe3f2",
    stroke: "#f6c1da",
    inner: "#ffd1e8",
    highlight: "#fffafb",
    center: "#f5d58a",
    centerHighlight: "#fff5c9",
    halo: "rgba(255, 224, 240, 0.54)",
    ring: "rgba(255, 246, 250, 0.92)",
    star: "rgba(255, 255, 255, 0.96)"
  }
];

/* 页面欢迎词 */
const PAGE_WELCOME_MESSAGES = {
  "index.html": [
    "欢迎来到首页。现在门面已经有了，后面重点是把内容补完整。",
    "首页氛围不错，接下来可以慢慢丰富 About / Notes / Works。",
    "签名已经很有力量了，页面反而不需要太多杂乱特效。"
  ],
  "about.html": [
    "About 页面以后适合写正式版自我介绍、研究兴趣和学习方向。",
    "这里适合简洁、真诚、结构清楚的文字。"
  ],
  "notes.html": [
    "Notes 页面适合做成目录页，再跳转到独立笔记仓库。",
    "笔记内容多的时候，分类比堆在一起更重要。"
  ],
  "works.html": [
    "Works 页面以后可以放项目、摘要、研究记录或课程作品。",
    "作品页不一定要多，关键是清楚说明你做了什么。"
  ],
  default: [
    "欢迎回来，继续把这个站点慢慢打磨成你喜欢的样子吧。"
  ]
};

const HOVER_HINT_MAP = [
  {
    selector: ".quote-text",
    lines: [
      "这段签名已经很有力量，页面反而适合更克制一点。",
      "这种长句最适合偏书卷气、偏留白的处理。"
    ]
  },
  {
    selector: 'a[href="about.html"]',
    lines: [
      "About 页面建议先写一版正式的基础介绍。",
      "你是谁、在做什么、想往哪里走，这三点最重要。"
    ]
  },
  {
    selector: 'a[href="notes.html"]',
    lines: [
      "Notes 更适合做入口页，而不是把所有内容一次堆满。",
      "以后可以按主题给笔记分类。"
    ]
  },
  {
    selector: 'a[href="works.html"]',
    lines: [
      "Works 页面以后放代表性项目就很好。",
      "哪怕先只有一两个内容，也完全可以上线。"
    ]
  }
];

const STORAGE_KEYS = {
  modelIndex: "site.live2d.modelIndex.v3"
};

const LIVE2D_STATE = {
  modelIndex: 0,
  bubbleTimer: null,
  idleTimer: null,
  widgetReady: false,
  lastHintAt: 0,
  ui: {
    root: null,
    bubble: null,
    bubbleLabel: null,
    bubbleText: null,
    modelName: null
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (SITE_CONFIG.enableDreamBloom && !(SITE_CONFIG.respectReducedMotion && reduceMotion)) {
    initDreamBloomEffect();
  }

  if (SITE_CONFIG.enableLive2D && !(SITE_CONFIG.respectReducedMotion && reduceMotion)) {
    initLive2DAssistant();
  }
});

/* =========================================
   一、点击特效：梦幻微光樱花
   ========================================= */

function initDreamBloomEffect() {
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button !== undefined && event.button !== 0) {
        return;
      }

      if (
        event.target.closest(".live2d-toolbar") ||
        event.target.closest(".live2d-action")
      ) {
        return;
      }

      createDreamBloom(event.clientX, event.clientY);
    },
    { passive: true }
  );
}

function createDreamBloom(x, y) {
  const palette = pickRandom(DREAM_PALETTES);

  const root = document.createElement("div");
  root.className = "dream-bloom";
  root.style.left = `${x}px`;
  root.style.top = `${y}px`;
  root.style.setProperty("--halo-color", palette.halo);
  root.style.setProperty("--ring-color", palette.ring);
  root.style.setProperty("--star-color", palette.star);

  const halo = document.createElement("span");
  halo.className = "dream-halo";
  root.appendChild(halo);

  const ring = document.createElement("span");
  ring.className = "dream-ring";
  root.appendChild(ring);

  const core = createDreamFlowerSVG(palette);
  core.classList.add("dream-core");
  core.style.setProperty("--core-rotate", `${randomInRange(-10, 10).toFixed(2)}deg`);
  root.appendChild(core);

  /* 飘散的小花瓣：更少、更轻 */
  const petalCount = 6;
  for (let i = 0; i < petalCount; i++) {
    const petal = document.createElement("span");
    petal.className = "dream-petal";

    const angle = (Math.PI * 2 * i) / petalCount + randomInRange(-0.22, 0.22);
    const distance = randomInRange(16, 34);

    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance - randomInRange(8, 22);

    petal.style.setProperty("--tx", `${tx.toFixed(2)}px`);
    petal.style.setProperty("--ty", `${ty.toFixed(2)}px`);
    petal.style.setProperty("--start-rotate", `${randomInRange(-25, 25).toFixed(2)}deg`);
    petal.style.setProperty("--end-rotate", `${randomInRange(40, 120).toFixed(2)}deg`);
    petal.style.setProperty("--end-scale", `${randomInRange(0.80, 1.00).toFixed(2)}`);
    petal.style.setProperty("--duration", `${randomInRange(1200, 1600).toFixed(0)}ms`);

    petal.appendChild(createDreamPetalSVG(palette));
    root.appendChild(petal);
  }

  /* 微光星屑 */
  const starCount = 8;
  for (let i = 0; i < starCount; i++) {
    const star = document.createElement("span");
    star.className = "dream-star";

    const angle = randomInRange(0, Math.PI * 2);
    const distance = randomInRange(10, 34);

    star.style.setProperty("--dx", `${(Math.cos(angle) * distance).toFixed(2)}px`);
    star.style.setProperty("--dy", `${(Math.sin(angle) * distance - randomInRange(4, 16)).toFixed(2)}px`);
    star.style.setProperty("--duration", `${randomInRange(700, 1000).toFixed(0)}ms`);
    star.style.setProperty("--star-size", `${randomInRange(3, 5).toFixed(0)}px`);

    root.appendChild(star);
  }

  document.body.appendChild(root);

  window.setTimeout(() => {
    root.remove();
  }, 1700);
}

function createDreamFlowerSVG(palette) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 84 84");
  svg.setAttribute("aria-hidden", "true");

  for (let i = 0; i < 5; i++) {
    const angle = i * 72;
    const group = document.createElementNS(svgNS, "g");
    group.setAttribute("transform", `rotate(${angle} 42 42)`);

    const petal = document.createElementNS(svgNS, "ellipse");
    petal.setAttribute("cx", "42");
    petal.setAttribute("cy", "18");
    petal.setAttribute("rx", "10");
    petal.setAttribute("ry", "17");
    petal.setAttribute("fill", palette.outer);
    petal.setAttribute("stroke", palette.stroke);
    petal.setAttribute("stroke-width", "1");

    const highlight = document.createElementNS(svgNS, "ellipse");
    highlight.setAttribute("cx", "42");
    highlight.setAttribute("cy", "14");
    highlight.setAttribute("rx", "4.5");
    highlight.setAttribute("ry", "7");
    highlight.setAttribute("fill", palette.highlight);
    highlight.setAttribute("opacity", "0.82");

    group.appendChild(petal);
    group.appendChild(highlight);
    svg.appendChild(group);
  }

  for (let i = 0; i < 5; i++) {
    const angle = i * 72 + 36;
    const group = document.createElementNS(svgNS, "g");
    group.setAttribute("transform", `rotate(${angle} 42 42)`);

    const inner = document.createElementNS(svgNS, "ellipse");
    inner.setAttribute("cx", "42");
    inner.setAttribute("cy", "26");
    inner.setAttribute("rx", "5.5");
    inner.setAttribute("ry", "9");
    inner.setAttribute("fill", palette.inner);
    inner.setAttribute("opacity", "0.90");

    group.appendChild(inner);
    svg.appendChild(group);
  }

  const center = document.createElementNS(svgNS, "circle");
  center.setAttribute("cx", "42");
  center.setAttribute("cy", "42");
  center.setAttribute("r", "7.5");
  center.setAttribute("fill", palette.center);

  const centerHighlight = document.createElementNS(svgNS, "circle");
  centerHighlight.setAttribute("cx", "42");
  centerHighlight.setAttribute("cy", "40.5");
  centerHighlight.setAttribute("r", "3.5");
  centerHighlight.setAttribute("fill", palette.centerHighlight);

  svg.appendChild(center);
  svg.appendChild(centerHighlight);

  return svg;
}

function createDreamPetalSVG(palette) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 32 44");
  svg.setAttribute("aria-hidden", "true");

  const base = document.createElementNS(svgNS, "path");
  base.setAttribute(
    "d",
    "M16 3C24 6 29 13 27 22C25 30 21 37 16 42C11 37 7 30 5 22C3 13 8 6 16 3Z"
  );
  base.setAttribute("fill", palette.outer);
  base.setAttribute("stroke", palette.stroke);
  base.setAttribute("stroke-width", "1");

  const highlight = document.createElementNS(svgNS, "path");
  highlight.setAttribute(
    "d",
    "M16 9C20 11 22 15 21 20C20 24 18 28 16 31C14 28 12 24 11 20C10 15 12 11 16 9Z"
  );
  highlight.setAttribute("fill", palette.highlight);
  highlight.setAttribute("opacity", "0.76");

  svg.appendChild(base);
  svg.appendChild(highlight);

  return svg;
}

/* =========================================
   二、Live2D
   ========================================= */

function initLive2DAssistant() {
  if (window.innerWidth < SITE_CONFIG.live2d.hideBelowWidth) {
    return;
  }

  LIVE2D_STATE.modelIndex = getStoredModelIndex();
  syncLive2DPanelPosition();
  createLive2DAssistantUI();
  bindHoverHints();
  bindVisibilityHint();

  waitForLive2DLibrary()
    .then(() => {
      LIVE2D_STATE.widgetReady = true;
      renderLive2DModel(getPageWelcomeMessage());
      scheduleNextIdleTalk();
    })
    .catch((error) => {
      console.warn("Live2D library load timeout:", error);
      showLive2DMessage(
        "Live2D 库没有加载成功。先检查 HTML 里的 CDN 是否已改成 jsDelivr，或者点一下“重载模型”。",
        { label: "Live2D · Notice", duration: 7000 }
      );
    });
}

function syncLive2DPanelPosition() {
  const display = SITE_CONFIG.live2d.display;
  const panelBottom = Math.max(display.height - 40, 250);

  document.documentElement.style.setProperty("--live2d-panel-bottom", `${panelBottom}px`);
  document.documentElement.style.setProperty("--live2d-panel-right", "24px");
}

function createLive2DAssistantUI() {
  if (document.querySelector(".live2d-assistant")) {
    return;
  }

  const root = document.createElement("div");
  root.className = "live2d-assistant";

  const bubble = document.createElement("div");
  bubble.className = "live2d-bubble";

  const bubbleLabel = document.createElement("div");
  bubbleLabel.className = "live2d-bubble-label";
  bubbleLabel.textContent = "Live2D";

  const bubbleText = document.createElement("div");
  bubbleText.className = "live2d-bubble-text";
  bubbleText.textContent = "准备就绪。";

  bubble.appendChild(bubbleLabel);
  bubble.appendChild(bubbleText);

  const controls = document.createElement("div");
  controls.className = "live2d-controls";

  const modelChip = document.createElement("div");
  modelChip.className = "live2d-model-chip";

  const dot = document.createElement("span");
  dot.className = "live2d-model-dot";

  const modelName = document.createElement("span");
  modelName.textContent = getCurrentModel().name;

  modelChip.appendChild(dot);
  modelChip.appendChild(modelName);

  const toolbar = document.createElement("div");
  toolbar.className = "live2d-toolbar";

  const talkButton = createLive2DButton("闲聊", false);
  const switchButton = createLive2DButton("换模型", true);
  const reloadButton = createLive2DButton("重载模型", false);

  toolbar.appendChild(talkButton);
  toolbar.appendChild(switchButton);
  toolbar.appendChild(reloadButton);

  controls.appendChild(modelChip);
  controls.appendChild(toolbar);

  root.appendChild(bubble);
  root.appendChild(controls);
  document.body.appendChild(root);

  LIVE2D_STATE.ui.root = root;
  LIVE2D_STATE.ui.bubble = bubble;
  LIVE2D_STATE.ui.bubbleLabel = bubbleLabel;
  LIVE2D_STATE.ui.bubbleText = bubbleText;
  LIVE2D_STATE.ui.modelName = modelName;

  talkButton.addEventListener("click", () => {
    showLive2DMessage(pickRandom(getManualTalkPool()), {
      label: `Live2D · ${getCurrentModel().name}`
    });
  });

  switchButton.addEventListener("click", () => {
    cycleLive2DModel();
  });

  reloadButton.addEventListener("click", () => {
    reloadLive2DModel();
  });
}

function createLive2DButton(text, primary = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = primary ? "live2d-action primary" : "live2d-action";
  button.textContent = text;
  return button;
}

function waitForLive2DLibrary() {
  return new Promise((resolve, reject) => {
    if (window.L2Dwidget && typeof window.L2Dwidget.init === "function") {
      resolve();
      return;
    }

    let count = 0;
    const max = SITE_CONFIG.live2d.libraryRetryTimes;
    const delay = SITE_CONFIG.live2d.libraryRetryDelay;

    const check = () => {
      if (window.L2Dwidget && typeof window.L2Dwidget.init === "function") {
        resolve();
        return;
      }

      count += 1;
      if (count >= max) {
        reject(new Error("L2Dwidget not found"));
        return;
      }

      window.setTimeout(check, delay);
    };

    check();
  });
}

function renderLive2DModel(welcomeText = null) {
  if (!window.L2Dwidget) {
    return;
  }

  const model = getCurrentModel();
  updateCurrentModelName();
  destroyExistingLive2DNodes();

  window.setTimeout(() => {
    try {
      window.L2Dwidget.init({
        model: {
          jsonPath: model.url,
          scale: 1
        },
        display: {
          position: SITE_CONFIG.live2d.display.position,
          width: SITE_CONFIG.live2d.display.width,
          height: SITE_CONFIG.live2d.display.height,
          hOffset: SITE_CONFIG.live2d.display.hOffset,
          vOffset: SITE_CONFIG.live2d.display.vOffset
        },
        mobile: {
          show: true,
          scale: 0.82,
          motion: true
        },
        react: {
          opacityDefault: 0.96,
          opacityOnHover: 1
        }
      });

      window.setTimeout(() => {
        showLive2DMessage(
          welcomeText || pickRandom(model.greetings),
          { label: `Live2D · ${model.name}` }
        );
      }, 600);
    } catch (error) {
      console.error("Failed to initialize Live2D widget:", error);
      showLive2DMessage(
        "这个模型加载失败了。你可以换一个公共模型，或者检查模型地址和资源文件。",
        { label: "Live2D · Error", duration: 6500 }
      );
    }
  }, 80);
}

function reloadLive2DModel() {
  showLive2DMessage("正在重载模型……", {
    label: "Live2D · Reload",
    duration: 1800
  });

  waitForLive2DLibrary()
    .then(() => {
      LIVE2D_STATE.widgetReady = true;
      renderLive2DModel(`已重新加载 ${getCurrentModel().name}。`);
      scheduleNextIdleTalk();
    })
    .catch((error) => {
      console.error(error);
      showLive2DMessage(
        "重载失败。优先检查：1）HTML 的 CDN；2）模型 URL 是否能直接打开；3）浏览器控制台是否 404。",
        { label: "Live2D · Notice", duration: 7000 }
      );
    });
}

function destroyExistingLive2DNodes() {
  const selectors = [
    "#live2d-widget",
    "#live2dcanvas",
    "canvas#live2dcanvas",
    ".live2d-widget-container"
  ];

  selectors.forEach((selector) => {
    document.querySelectorAll(selector).forEach((node) => node.remove());
  });
}

function cycleLive2DModel() {
  LIVE2D_STATE.modelIndex =
    (LIVE2D_STATE.modelIndex + 1) % SITE_CONFIG.live2d.models.length;

  storeModelIndex(LIVE2D_STATE.modelIndex);
  updateCurrentModelName();

  if (LIVE2D_STATE.widgetReady) {
    renderLive2DModel(`已切换到 ${getCurrentModel().name}。`);
  } else {
    showLive2DMessage("Live2D 库还没准备好，请稍后再试。", {
      label: "Live2D · Notice",
      duration: 4000
    });
  }
}

function updateCurrentModelName() {
  if (LIVE2D_STATE.ui.modelName) {
    LIVE2D_STATE.ui.modelName.textContent = getCurrentModel().name;
  }
}

function showLive2DMessage(text, options = {}) {
  if (!LIVE2D_STATE.ui.bubble || !LIVE2D_STATE.ui.bubbleText) {
    return;
  }

  clearTimeout(LIVE2D_STATE.bubbleTimer);

  LIVE2D_STATE.ui.bubbleLabel.textContent =
    options.label || `Live2D · ${getCurrentModel().name}`;
  LIVE2D_STATE.ui.bubbleText.textContent = text;
  LIVE2D_STATE.ui.bubble.classList.add("show");

  LIVE2D_STATE.bubbleTimer = window.setTimeout(() => {
    hideLive2DBubble();
  }, options.duration || SITE_CONFIG.live2d.bubbleDuration);
}

function hideLive2DBubble() {
  clearTimeout(LIVE2D_STATE.bubbleTimer);

  if (LIVE2D_STATE.ui.bubble) {
    LIVE2D_STATE.ui.bubble.classList.remove("show");
  }
}

function scheduleNextIdleTalk() {
  clearTimeout(LIVE2D_STATE.idleTimer);

  const delay = randomInRange(
    SITE_CONFIG.live2d.idleIntervalMin,
    SITE_CONFIG.live2d.idleIntervalMax
  );

  LIVE2D_STATE.idleTimer = window.setTimeout(() => {
    if (!document.hidden) {
      const pool = [
        ...getCurrentModel().idleLines,
        ...SITE_CONFIG.live2d.generalLines
      ];

      showLive2DMessage(pickRandom(pool), {
        label: `Live2D · ${getCurrentModel().name}`,
        duration: 4200
      });
    }

    scheduleNextIdleTalk();
  }, delay);
}

function bindHoverHints() {
  HOVER_HINT_MAP.forEach((item) => {
    document.querySelectorAll(item.selector).forEach((el) => {
      el.addEventListener("mouseenter", () => {
        const now = Date.now();
        if (now - LIVE2D_STATE.lastHintAt < 1400) {
          return;
        }

        LIVE2D_STATE.lastHintAt = now;
        showLive2DMessage(pickRandom(item.lines), {
          label: `Live2D · ${getCurrentModel().name}`,
          duration: 3400
        });
      });
    });
  });
}

function bindVisibilityHint() {
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      showLive2DMessage("欢迎回来，继续慢慢完善这个小站吧。", {
        label: `Live2D · ${getCurrentModel().name}`,
        duration: 3400
      });
    }
  });
}

function getManualTalkPool() {
  return [
    ...getCurrentModel().greetings,
    ...getCurrentModel().idleLines,
    ...SITE_CONFIG.live2d.generalLines,
    ...getPageMessageList()
  ];
}

function getCurrentModel() {
  return SITE_CONFIG.live2d.models[LIVE2D_STATE.modelIndex] || SITE_CONFIG.live2d.models[0];
}

function getCurrentPageKey() {
  const part = window.location.pathname.split("/").pop();
  return part ? part.toLowerCase() : "index.html";
}

function getPageMessageList() {
  const key = getCurrentPageKey();
  return PAGE_WELCOME_MESSAGES[key] || PAGE_WELCOME_MESSAGES.default;
}

function getPageWelcomeMessage() {
  return pickRandom(getPageMessageList());
}

function getStoredModelIndex() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.modelIndex);
    const value = Number(raw);
    if (
      Number.isInteger(value) &&
      value >= 0 &&
      value < SITE_CONFIG.live2d.models.length
    ) {
      return value;
    }
  } catch (error) {
    console.warn("Failed to read model index:", error);
  }

  return 0;
}

function storeModelIndex(index) {
  try {
    localStorage.setItem(STORAGE_KEYS.modelIndex, String(index));
  } catch (error) {
    console.warn("Failed to store model index:", error);
  }
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomInRange(min, max) {
  return Math.random() * (max - min) + min;
}
