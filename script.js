/*
  =========================================
  全站交互脚本
  =========================================

  这次脚本做两件核心事：

  1. 把“点击开花”升级成更柔和的“樱花绽放”
     - 中心一朵完整樱花
     - 外圈花瓣飘散
     - 柔光 / 波纹 / 星屑
     - 不需要额外 PNG 或 SVG 文件

  2. 把 Live2D 升级成“看板娘助手”
     - 多模型切换
     - 气泡对话
     - 页面欢迎词
     - 导航悬停提示
     - 定时闲聊
     - 隐藏 / 召回
     - 记住上次选中的模型

  说明：
  - 你现在 HTML 不用改
  - 只要页面里仍然保留了：
      <script src="https://unpkg.com/live2d-widget@3.1.4/lib/L2Dwidget.min.js"></script>
      <script src="script.js"></script>
    就能正常工作
*/

/* =========================
   全局配置
   ========================= */
const SITE_CONFIG = {
  /* 是否启用点击“樱花绽放”效果 */
  enableClickBlossom: true,

  /* 是否启用 Live2D 助手 */
  enableLive2D: true,

  /* 是否遵守系统“减少动态效果”设置 */
  respectReducedMotion: true,

  /* Live2D 相关配置 */
  live2d: {
    /* 手机端默认不显示 */
    showOnMobile: false,

    /*
      模型显示尺寸
      如果你觉得角色太小/太大，可以调这里
    */
    display: {
      position: "right",
      width: 220,
      height: 420,
      hOffset: 18,
      vOffset: -10,
    },

    /*
      气泡显示时长
      单位：毫秒
    */
    bubbleDuration: 5200,

    /*
      定时闲聊的间隔范围
      实际会在 min ~ max 之间随机
    */
    idleIntervalMin: 18000,
    idleIntervalMax: 26000,

    /*
      公共 Live2D 模型列表
      以后如果你有自己的模型，
      只要把 url 换成你自己的 model.json / model3.json 地址即可
    */
    models: [
      {
        name: "Hijiki",
        url: "https://unpkg.com/live2d-widget-model-hijiki/assets/hijiki.model.json",
        greetings: [
          "今天也来把这个主页打磨得更好看一点吧。",
          "欢迎回来，想先改内容，还是先调样式？",
          "这个版本已经能用，接下来就该慢慢补细节了。"
        ],
        idleLines: [
          "别急着一次做完，先让页面保持干净和统一就很好。",
          "签名已经很有力量了，接下来可以继续补个人标签或研究方向。",
          "如果内容还没写完，先保证结构清楚，比堆很多东西更重要。"
        ]
      },
      {
        name: "Tororo",
        url: "https://unpkg.com/live2d-widget-model-tororo/assets/tororo.model.json",
        greetings: [
          "换个搭档陪你继续调页面吧。",
          "这个站点的气质已经有了，剩下的是慢慢填充内容。",
          "你可以先把 About 写成一版简洁的正式自我介绍。"
        ],
        idleLines: [
          "Notes 页面以后适合做成目录页，再跳到独立仓库。",
          "Works 页面不一定非要很多项目，哪怕只有一两个也可以先放。",
          "统一留白、按钮风格和字距，会让整个站点更舒服。"
        ]
      },
      {
        name: "Z16",
        url: "https://unpkg.com/live2d-widget-model-z16/assets/z16.model.json",
        greetings: [
          "我来陪你继续细化这个小站。",
          "如果你想要更高级的 Live2D，下一步就该准备自己的模型资源了。",
          "现在这版更像有交互的看板娘，而不只是一个静态角落装饰。"
        ],
        idleLines: [
          "有时候克制比堆特效更高级，页面越统一越耐看。",
          "你的网站已经有了底子，现在可以开始让内容慢慢长出来。",
          "如果想让风格更完整，后面可以统一插图、颜色和卡片圆角。"
        ]
      }
    ],

    /*
      公共闲聊语料
      不跟具体模型绑定
    */
    generalLines: [
      "网页设计最怕信息太碎，结构清楚就已经赢了一半。",
      "你现在最适合做的是：先补内容，再做小修饰。",
      "主页已经能承担“门面”的功能，接下来重点是信息组织。",
      "如果以后内容变多，可以把 Notes 和 Works 做成卡片列表页。",
      "保持同一种按钮风格、阴影逻辑和留白节奏，页面会更成熟。"
    ]
  }
};

/* =========================
   点击樱花配色板
   每次点击随机一种
   ========================= */
const BLOSSOM_PALETTES = [
  {
    outer: "#ffc4dc",
    outerStroke: "#f8a8c7",
    inner: "#ff9fca",
    highlight: "#fff8fc",
    center: "#f5cf72",
    centerHighlight: "#fff3bc",
    aura: "rgba(255, 195, 220, 0.62)",
    ring: "rgba(255, 236, 244, 0.90)",
    spark: "rgba(255, 255, 255, 0.95)"
  },
  {
    outer: "#ffd6e8",
    outerStroke: "#f6b7d2",
    inner: "#f5adc9",
    highlight: "#fffafb",
    center: "#f3d37d",
    centerHighlight: "#fff4c4",
    aura: "rgba(255, 214, 232, 0.58)",
    ring: "rgba(255, 242, 247, 0.92)",
    spark: "rgba(255, 255, 255, 0.96)"
  },
  {
    outer: "#f6d3ff",
    outerStroke: "#e9b3ff",
    inner: "#df9cff",
    highlight: "#fff8ff",
    center: "#f5d17b",
    centerHighlight: "#fff4c4",
    aura: "rgba(231, 193, 255, 0.58)",
    ring: "rgba(246, 236, 255, 0.92)",
    spark: "rgba(255, 255, 255, 0.95)"
  }
];

/* =========================
   页面欢迎词
   按页面路径显示不同内容
   ========================= */
const PAGE_WELCOME_MESSAGES = {
  "index.html": [
    "欢迎来到首页。现在主页氛围已经有了，后面重点是把个人信息补得更完整。",
    "首页已经能承担第一印象，下一步可以继续精修 About / Notes / Works 的内容。",
    "这句签名很有力量，后面可以再配一点更个人化的标签。"
  ],
  "about.html": [
    "About 页面以后很适合放正式版自我介绍、研究兴趣和学习方向。",
    "这里可以写得简洁一些：你是谁、在学什么、想做什么。",
    "About 不用太长，清楚、真诚、结构化就很好。"
  ],
  "notes.html": [
    "Notes 页面以后很适合做成目录页，再链接到更细的笔记仓库。",
    "如果你的笔记很多，可以按主题、课程或研究方向分类。",
    "笔记页最重要的是清晰的入口，而不是一次把所有内容堆满。"
  ],
  "works.html": [
    "Works 页面以后可以放项目、论文摘要、研究记录或课程作品。",
    "哪怕现在项目不多，也完全可以先放一两个代表性的内容。",
    "作品页不一定复杂，重点是说明你做了什么、学到了什么。"
  ],
  default: [
    "欢迎回来，继续把这个站点一点点打磨成你喜欢的样子吧。"
  ]
};

/* =========================
   悬停提示
   当鼠标放到导航或特定区域时，
   看板娘会说一些对应的话
   ========================= */
const HOVER_HINT_MAP = [
  {
    selector: ".brand",
    lines: [
      "站名最好简洁清楚，它就是这个小站的身份标签。",
      "你的名字放在这里已经很合适了，保持克制反而高级。"
    ]
  },
  {
    selector: 'a[href="index.html"]',
    lines: [
      "首页就是门面，第一印象最重要。",
      "如果以后内容很多，首页也建议继续保持简洁。"
    ]
  },
  {
    selector: 'a[href="about.html"]',
    lines: [
      "About 页面以后可以补一版正式而简练的自我介绍。",
      "这里很适合写研究兴趣、方向、身份和当前状态。"
    ]
  },
  {
    selector: 'a[href="notes.html"]',
    lines: [
      "Notes 最适合做成知识入口页，而不是一口气塞满内容。",
      "后面你可以把笔记按主题分组，再做跳转。"
    ]
  },
  {
    selector: 'a[href="works.html"]',
    lines: [
      "Works 页面后续放项目、摘要、作品展示都很合适。",
      "项目不必多，代表性比数量更重要。"
    ]
  },
  {
    selector: 'a[href*="github.com"]',
    lines: [
      "GitHub 是这个站点最自然的外部出口。",
      "如果以后 Notes 或 Works 拆成独立仓库，从这里跳转也会很顺。"
    ]
  },
  {
    selector: ".quote-text",
    lines: [
      "这段签名适合走偏克制、偏书卷一点的排版风格。",
      "这句本身已经足够有力量，所以页面反而不需要太花。"
    ]
  },
  {
    selector: ".card",
    lines: [
      "维护中的页面现在这样很合理，先保证统一，后面再慢慢补。",
      "页面暂时空着没关系，结构先搭好最重要。"
    ]
  }
];

/* =========================
   本地存储 key
   用于记住：
   1. 当前模型
   2. 是否隐藏
   ========================= */
const STORAGE_KEYS = {
  live2dModelIndex: "site.live2d.modelIndex",
  live2dHidden: "site.live2d.hidden"
};

/* =========================
   Live2D 运行时状态
   ========================= */
const LIVE2D_STATE = {
  modelIndex: 0,
  hidden: false,
  bubbleTimer: null,
  idleTimer: null,
  renderToken: 0,
  lastHintAt: 0,
  ui: {
    root: null,
    bubble: null,
    bubbleLabel: null,
    bubbleText: null,
    modelName: null,
    restoreButton: null
  }
};

/* 页面准备完成后启动功能 */
document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (SITE_CONFIG.enableClickBlossom && !(SITE_CONFIG.respectReducedMotion && reduceMotion)) {
    initClickBlossomEffect();
  }

  if (SITE_CONFIG.enableLive2D && !(SITE_CONFIG.respectReducedMotion && reduceMotion)) {
    initLive2DAssistant();
  }
});

/* =========================================
   一、点击特效：樱花绽放
   ========================================= */

/*
  绑定全页面点击事件
  使用 pointerdown，兼容鼠标与触屏
*/
function initClickBlossomEffect() {
  document.addEventListener(
    "pointerdown",
    (event) => {
      /* 鼠标右键不触发 */
      if (event.button !== undefined && event.button !== 0) {
        return;
      }

      /* 点击 live2d 控件区时不触发花朵，避免过于杂乱 */
      if (
        event.target.closest(".live2d-toolbar") ||
        event.target.closest(".live2d-restore") ||
        event.target.closest(".live2d-action")
      ) {
        return;
      }

      createCherryBlossomBurst(event.clientX, event.clientY);
    },
    { passive: true }
  );
}

/*
  在点击位置创建一次樱花绽放动画
*/
function createCherryBlossomBurst(x, y) {
  const palette = pickRandom(BLOSSOM_PALETTES);

  const burst = document.createElement("div");
  burst.className = "click-blossom";
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;
  burst.style.setProperty("--aura-color", palette.aura);
  burst.style.setProperty("--ring-color", palette.ring);
  burst.style.setProperty("--spark-color", palette.spark);

  /* 柔光层 */
  const aura = document.createElement("span");
  aura.className = "blossom-aura";
  burst.appendChild(aura);

  /* 扩散环 */
  const ring = document.createElement("span");
  ring.className = "blossom-ring";
  burst.appendChild(ring);

  /* 中央完整樱花 */
  const core = createBlossomCoreSVG(palette);
  core.style.setProperty("--core-rotate", `${randomInRange(-12, 12).toFixed(2)}deg`);
  burst.appendChild(core);

  /* 外圈散开的花瓣 */
  const particleCount = 8;
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("span");
    particle.className = "blossom-petal-particle";

    const angle = (Math.PI * 2 * i) / particleCount + randomInRange(-0.18, 0.18);
    const distance = randomInRange(30, 62);
    const lift = randomInRange(6, 22);

    const tx = Math.cos(angle) * distance;
    const ty = Math.sin(angle) * distance - lift;

    particle.style.setProperty("--tx", `${tx.toFixed(2)}px`);
    particle.style.setProperty("--ty", `${ty.toFixed(2)}px`);
    particle.style.setProperty("--start-rotate", `${randomInRange(-40, 40).toFixed(2)}deg`);
    particle.style.setProperty("--end-rotate", `${randomInRange(110, 250).toFixed(2)}deg`);
    particle.style.setProperty("--duration", `${randomInRange(950, 1250).toFixed(0)}ms`);
    particle.style.setProperty("--end-scale", `${randomInRange(0.78, 1.08).toFixed(2)}`);

    particle.appendChild(createPetalParticleSVG(palette));
    burst.appendChild(particle);
  }

  /* 小星屑 */
  const sparkCount = 6;
  for (let i = 0; i < sparkCount; i++) {
    const spark = document.createElement("span");
    spark.className = "blossom-spark";

    const angle = randomInRange(0, Math.PI * 2);
    const distance = randomInRange(16, 46);
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;

    spark.style.setProperty("--dx", `${dx.toFixed(2)}px`);
    spark.style.setProperty("--dy", `${dy.toFixed(2)}px`);
    spark.style.setProperty("--duration", `${randomInRange(650, 920).toFixed(0)}ms`);
    spark.style.setProperty("--spark-size", `${randomInRange(6, 10).toFixed(0)}px`);

    burst.appendChild(spark);
  }

  document.body.appendChild(burst);

  /* 动画结束后清理 DOM */
  window.setTimeout(() => {
    burst.remove();
  }, 1400);
}

/*
  创建中央“完整樱花”SVG
  做法：
  - 5 片外层花瓣
  - 5 片内层花瓣
  - 中心花蕊
*/
function createBlossomCoreSVG(palette) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");

  svg.classList.add("blossom-core");
  svg.setAttribute("viewBox", "0 0 120 120");
  svg.setAttribute("aria-hidden", "true");

  /* 外层花瓣 */
  for (let i = 0; i < 5; i++) {
    const angle = i * 72;
    const group = document.createElementNS(svgNS, "g");
    group.setAttribute("transform", `rotate(${angle} 60 60)`);

    const petal = document.createElementNS(svgNS, "ellipse");
    petal.setAttribute("cx", "60");
    petal.setAttribute("cy", "28");
    petal.setAttribute("rx", "18");
    petal.setAttribute("ry", "30");
    petal.setAttribute("fill", palette.outer);
    petal.setAttribute("stroke", palette.outerStroke);
    petal.setAttribute("stroke-width", "1.4");

    const highlight = document.createElementNS(svgNS, "ellipse");
    highlight.setAttribute("cx", "60");
    highlight.setAttribute("cy", "20");
    highlight.setAttribute("rx", "8");
    highlight.setAttribute("ry", "12");
    highlight.setAttribute("fill", palette.highlight);
    highlight.setAttribute("opacity", "0.82");

    group.appendChild(petal);
    group.appendChild(highlight);
    svg.appendChild(group);
  }

  /* 内层小花瓣，增加“绽开感” */
  for (let i = 0; i < 5; i++) {
    const angle = i * 72 + 36;
    const group = document.createElementNS(svgNS, "g");
    group.setAttribute("transform", `rotate(${angle} 60 60)`);

    const innerPetal = document.createElementNS(svgNS, "ellipse");
    innerPetal.setAttribute("cx", "60");
    innerPetal.setAttribute("cy", "39");
    innerPetal.setAttribute("rx", "10");
    innerPetal.setAttribute("ry", "16");
    innerPetal.setAttribute("fill", palette.inner);
    innerPetal.setAttribute("opacity", "0.92");

    group.appendChild(innerPetal);
    svg.appendChild(group);
  }

  /* 花心 */
  const center = document.createElementNS(svgNS, "circle");
  center.setAttribute("cx", "60");
  center.setAttribute("cy", "60");
  center.setAttribute("r", "13");
  center.setAttribute("fill", palette.center);

  const centerHighlight = document.createElementNS(svgNS, "circle");
  centerHighlight.setAttribute("cx", "60");
  centerHighlight.setAttribute("cy", "58");
  centerHighlight.setAttribute("r", "6.5");
  centerHighlight.setAttribute("fill", palette.centerHighlight);

  svg.appendChild(center);
  svg.appendChild(centerHighlight);

  /* 小花蕊点缀 */
  for (let i = 0; i < 5; i++) {
    const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const dot = document.createElementNS(svgNS, "circle");
    dot.setAttribute("cx", `${60 + Math.cos(angle) * 10}`);
    dot.setAttribute("cy", `${60 + Math.sin(angle) * 10}`);
    dot.setAttribute("r", "1.8");
    dot.setAttribute("fill", "#ffffff");
    dot.setAttribute("opacity", "0.85");
    svg.appendChild(dot);
  }

  return svg;
}

/*
  创建外圈飘散的小花瓣 SVG
  比原来纯色 div 更像真的花瓣
*/
function createPetalParticleSVG(palette) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");

  svg.setAttribute("viewBox", "0 0 40 56");
  svg.setAttribute("aria-hidden", "true");

  const base = document.createElementNS(svgNS, "path");
  base.setAttribute(
    "d",
    "M20 3C31 7 37 18 34 29C31 40 25 48 20 54C15 48 9 40 6 29C3 18 9 7 20 3Z"
  );
  base.setAttribute("fill", palette.outer);
  base.setAttribute("stroke", palette.outerStroke);
  base.setAttribute("stroke-width", "1.1");

  const highlight = document.createElementNS(svgNS, "path");
  highlight.setAttribute(
    "d",
    "M20 10C26 12 29 18 28 24C27 29 24 34 20 39C16 34 13 29 12 24C11 18 14 12 20 10Z"
  );
  highlight.setAttribute("fill", palette.highlight);
  highlight.setAttribute("opacity", "0.78");

  svg.appendChild(base);
  svg.appendChild(highlight);

  return svg;
}

/* =========================================
   二、Live2D 看板娘助手
   ========================================= */

/*
  Live2D 初始化主入口
*/
function initLive2DAssistant() {
  /* 手机端默认关闭，避免遮挡 */
  if (!SITE_CONFIG.live2d.showOnMobile && window.innerWidth <= 900) {
    return;
  }

  /* CDN 未加载成功时跳过，不影响整站 */
  if (!window.L2Dwidget) {
    console.warn("Live2D library not loaded. The rest of the site still works normally.");
    return;
  }

  /* 从本地存储恢复状态 */
  LIVE2D_STATE.modelIndex = getStoredModelIndex();
  LIVE2D_STATE.hidden = getStoredHiddenState();

  /* 同步 live2d 面板的位置到 CSS 变量 */
  syncLive2DPanelPosition();

  /* 创建助手 UI */
  createLive2DAssistantUI();

  /* 绑定悬停提示 */
  bindHoverHints();

  /* 页面可见性变化时提示 */
  bindVisibilityHint();

  /* 开始闲聊循环 */
  scheduleNextIdleTalk();

  /* 根据上次状态决定是否显示 */
  if (LIVE2D_STATE.hidden) {
    setLive2DHidden(true, false);
  } else {
    renderLive2DModel(getPageWelcomeMessage());
  }
}

/*
  让气泡面板位置跟随模型高度
  这样你后面改模型尺寸时，气泡也会自动跟着调整
*/
function syncLive2DPanelPosition() {
  const display = SITE_CONFIG.live2d.display;

  /*
    经验值：
    - 底部位置大概用模型高度 - 60px
    - 右边位置固定 24px 就挺稳
  */
  const panelBottom = Math.max(display.height - 60, 300);

  document.documentElement.style.setProperty("--live2d-panel-bottom", `${panelBottom}px`);
  document.documentElement.style.setProperty("--live2d-panel-right", "24px");
}

/*
  动态创建 Live2D 助手面板
  不用额外改 HTML
*/
function createLive2DAssistantUI() {
  /* 避免重复创建 */
  if (document.querySelector(".live2d-assistant")) {
    return;
  }

  const root = document.createElement("div");
  root.className = "live2d-assistant";

  /* 气泡 */
  const bubble = document.createElement("div");
  bubble.className = "live2d-bubble";

  const bubbleLabel = document.createElement("div");
  bubbleLabel.className = "live2d-bubble-label";
  bubbleLabel.textContent = "Live2D Companion";

  const bubbleText = document.createElement("div");
  bubbleText.className = "live2d-bubble-text";
  bubbleText.textContent = "准备就绪。";

  bubble.appendChild(bubbleLabel);
  bubble.appendChild(bubbleText);

  /* 控件区 */
  const controls = document.createElement("div");
  controls.className = "live2d-controls";

  const modelChip = document.createElement("div");
  modelChip.className = "live2d-model-chip";

  const modelDot = document.createElement("span");
  modelDot.className = "live2d-model-dot";

  const modelName = document.createElement("span");
  modelName.textContent = getCurrentModel().name;

  modelChip.appendChild(modelDot);
  modelChip.appendChild(modelName);

  const toolbar = document.createElement("div");
  toolbar.className = "live2d-toolbar";

  const talkButton = createLive2DActionButton("闲聊", "talk");
  const switchButton = createLive2DActionButton("换人", "switch", true);
  const hideButton = createLive2DActionButton("隐藏", "hide");

  toolbar.appendChild(talkButton);
  toolbar.appendChild(switchButton);
  toolbar.appendChild(hideButton);

  controls.appendChild(modelChip);
  controls.appendChild(toolbar);

  root.appendChild(bubble);
  root.appendChild(controls);
  document.body.appendChild(root);

  /* 召回按钮 */
  const restoreButton = document.createElement("button");
  restoreButton.type = "button";
  restoreButton.className = "live2d-restore";
  restoreButton.textContent = "召唤看板娘";
  document.body.appendChild(restoreButton);

  /* 保存引用 */
  LIVE2D_STATE.ui.root = root;
  LIVE2D_STATE.ui.bubble = bubble;
  LIVE2D_STATE.ui.bubbleLabel = bubbleLabel;
  LIVE2D_STATE.ui.bubbleText = bubbleText;
  LIVE2D_STATE.ui.modelName = modelName;
  LIVE2D_STATE.ui.restoreButton = restoreButton;

  /* 绑定按钮行为 */
  talkButton.addEventListener("click", () => {
    showLive2DMessage(pickRandom(getManualTalkPool()));
  });

  switchButton.addEventListener("click", () => {
    cycleLive2DModel();
  });

  hideButton.addEventListener("click", () => {
    setLive2DHidden(true, true);
  });

  restoreButton.addEventListener("click", () => {
    setLive2DHidden(false, true);
  });
}

/*
  创建 live2d 面板按钮
*/
function createLive2DActionButton(text, actionName, isPrimary = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = isPrimary ? "live2d-action primary" : "live2d-action";
  button.dataset.action = actionName;
  button.textContent = text;
  return button;
}

/*
  渲染当前模型
  说明：
  - 切换模型时会先移除旧 widget
  - 再 init 新 widget
*/
function renderLive2DModel(messageAfterLoad = null) {
  if (LIVE2D_STATE.hidden) {
    return;
  }

  if (!window.L2Dwidget) {
    return;
  }

  const model = getCurrentModel();
  updateCurrentModelName();

  /*
    renderToken 用于防止快速切换时旧任务“回魂”
  */
  const currentRenderToken = ++LIVE2D_STATE.renderToken;

  /* 先移除旧的 live2d DOM */
  removeExistingLive2DWidget();

  /* 小延迟，确保旧节点完成清理 */
  window.setTimeout(() => {
    if (LIVE2D_STATE.hidden || currentRenderToken !== LIVE2D_STATE.renderToken) {
      return;
    }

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
          show: SITE_CONFIG.live2d.showOnMobile,
          scale: 0.82,
          motion: true
        },
        react: {
          opacityDefault: 0.96,
          opacityOnHover: 1
        }
      });

      /* 加载后说一句话 */
      const textToSay = messageAfterLoad || pickRandom(model.greetings);

      window.setTimeout(() => {
        if (!LIVE2D_STATE.hidden && currentRenderToken === LIVE2D_STATE.renderToken) {
          showLive2DMessage(textToSay, {
            label: `Live2D · ${model.name}`
          });
        }
      }, 520);
    } catch (error) {
      console.error("Failed to initialize Live2D widget:", error);
    }
  }, 80);
}

/*
  删除旧的 Live2D DOM
  不然换模型时容易叠在一起
*/
function removeExistingLive2DWidget() {
  const selectors = [
    "#live2d-widget",
    "#live2dcanvas",
    "canvas#live2dcanvas"
  ];

  selectors.forEach((selector) => {
    document.querySelectorAll(selector).forEach((node) => node.remove());
  });
}

/*
  切换到下一个模型
*/
function cycleLive2DModel() {
  LIVE2D_STATE.modelIndex =
    (LIVE2D_STATE.modelIndex + 1) % SITE_CONFIG.live2d.models.length;

  storeModelIndex(LIVE2D_STATE.modelIndex);
  updateCurrentModelName();

  renderLive2DModel(`已切换到 ${getCurrentModel().name}。${pickRandom(getCurrentModel().greetings)}`);
}

/*
  隐藏或显示 Live2D
*/
function setLive2DHidden(hidden, speak = true) {
  LIVE2D_STATE.hidden = hidden;
  storeHiddenState(hidden);

  document.body.classList.toggle("live2d-hidden", hidden);

  if (LIVE2D_STATE.ui.restoreButton) {
    LIVE2D_STATE.ui.restoreButton.classList.toggle("show", hidden);
  }

  if (hidden) {
    hideLive2DBubble();
    removeExistingLive2DWidget();

    if (speak) {
      /* 隐藏时不需要额外弹气泡，因为面板也一起隐藏 */
      console.log("Live2D hidden.");
    }
  } else {
    renderLive2DModel("我回来啦。需要我继续陪你调这个页面吗？");
  }
}

/*
  更新面板上显示的当前模型名
*/
function updateCurrentModelName() {
  if (LIVE2D_STATE.ui.modelName) {
    LIVE2D_STATE.ui.modelName.textContent = getCurrentModel().name;
  }
}

/*
  显示一条气泡消息
*/
function showLive2DMessage(text, options = {}) {
  if (LIVE2D_STATE.hidden) {
    return;
  }

  if (!LIVE2D_STATE.ui.bubble || !LIVE2D_STATE.ui.bubbleText) {
    return;
  }

  const duration = options.duration || SITE_CONFIG.live2d.bubbleDuration;
  const label = options.label || `Live2D · ${getCurrentModel().name}`;

  clearTimeout(LIVE2D_STATE.bubbleTimer);

  LIVE2D_STATE.ui.bubbleLabel.textContent = label;
  LIVE2D_STATE.ui.bubbleText.textContent = text;
  LIVE2D_STATE.ui.bubble.classList.add("show");

  LIVE2D_STATE.bubbleTimer = window.setTimeout(() => {
    hideLive2DBubble();
  }, duration);
}

/*
  收起气泡
*/
function hideLive2DBubble() {
  clearTimeout(LIVE2D_STATE.bubbleTimer);

  if (LIVE2D_STATE.ui.bubble) {
    LIVE2D_STATE.ui.bubble.classList.remove("show");
  }
}

/*
  定时闲聊
  每次随机一个时间间隔，避免太机械
*/
function scheduleNextIdleTalk() {
  clearTimeout(LIVE2D_STATE.idleTimer);

  const delay = randomInRange(
    SITE_CONFIG.live2d.idleIntervalMin,
    SITE_CONFIG.live2d.idleIntervalMax
  );

  LIVE2D_STATE.idleTimer = window.setTimeout(() => {
    if (!document.hidden && !LIVE2D_STATE.hidden) {
      const idlePool = [
        ...getCurrentModel().idleLines,
        ...SITE_CONFIG.live2d.generalLines
      ];
      showLive2DMessage(pickRandom(idlePool), {
        duration: 4800
      });
    }

    scheduleNextIdleTalk();
  }, delay);
}

/*
  悬停提示：
  鼠标放到导航、卡片、签名等区域时，
  看板娘会说对应的话
*/
function bindHoverHints() {
  HOVER_HINT_MAP.forEach((item) => {
    document.querySelectorAll(item.selector).forEach((element) => {
      element.addEventListener("mouseenter", () => {
        /*
          节流，避免鼠标快速扫过时疯狂刷屏
        */
        const now = Date.now();
        if (now - LIVE2D_STATE.lastHintAt < 1400) {
          return;
        }

        LIVE2D_STATE.lastHintAt = now;
        showLive2DMessage(pickRandom(item.lines), {
          duration: 3600
        });
      });
    });
  });
}

/*
  页面从后台切回前台时，给一句“欢迎回来”
*/
function bindVisibilityHint() {
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !LIVE2D_STATE.hidden) {
      showLive2DMessage("欢迎回来，继续慢慢完善这个小站吧。", {
        duration: 3600
      });
    }
  });
}

/*
  返回当前手动“闲聊”语料池
*/
function getManualTalkPool() {
  return [
    ...getCurrentModel().greetings,
    ...getCurrentModel().idleLines,
    ...SITE_CONFIG.live2d.generalLines,
    ...getPageMessageList()
  ];
}

/*
  获取当前页面欢迎词列表
*/
function getPageMessageList() {
  const pageKey = getCurrentPageKey();
  return PAGE_WELCOME_MESSAGES[pageKey] || PAGE_WELCOME_MESSAGES.default;
}

/*
  取当前页面的一句欢迎词
*/
function getPageWelcomeMessage() {
  return pickRandom(getPageMessageList());
}

/*
  当前页面 key
  例如：
  - /            -> index.html
  - /about.html  -> about.html
*/
function getCurrentPageKey() {
  const lastPart = window.location.pathname.split("/").pop();

  if (!lastPart) {
    return "index.html";
  }

  return lastPart.toLowerCase();
}

/*
  获取当前模型对象
*/
function getCurrentModel() {
  return SITE_CONFIG.live2d.models[LIVE2D_STATE.modelIndex] || SITE_CONFIG.live2d.models[0];
}

/* =========================================
   三、本地存储
   ========================================= */

/*
  读取当前模型下标
*/
function getStoredModelIndex() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.live2dModelIndex);
    const parsed = Number(raw);

    if (Number.isInteger(parsed) && parsed >= 0 && parsed < SITE_CONFIG.live2d.models.length) {
      return parsed;
    }
  } catch (error) {
    console.warn("Failed to read stored Live2D model index:", error);
  }

  return 0;
}

/*
  保存当前模型下标
*/
function storeModelIndex(index) {
  try {
    localStorage.setItem(STORAGE_KEYS.live2dModelIndex, String(index));
  } catch (error) {
    console.warn("Failed to store Live2D model index:", error);
  }
}

/*
  读取隐藏状态
*/
function getStoredHiddenState() {
  try {
    return localStorage.getItem(STORAGE_KEYS.live2dHidden) === "true";
  } catch (error) {
    console.warn("Failed to read stored Live2D hidden state:", error);
  }

  return false;
}

/*
  保存隐藏状态
*/
function storeHiddenState(hidden) {
  try {
    localStorage.setItem(STORAGE_KEYS.live2dHidden, hidden ? "true" : "false");
  } catch (error) {
    console.warn("Failed to store Live2D hidden state:", error);
  }
}

/* =========================================
   四、工具函数
   ========================================= */

/*
  从数组中随机取一项
*/
function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/*
  返回指定范围内的随机数
*/
function randomInRange(min, max) {
  return Math.random() * (max - min) + min;
}
