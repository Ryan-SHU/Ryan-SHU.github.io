/*
  =========================================
  script.js
  =========================================

  需要配合 style.css 中的这些类使用：

  .click-spark
  .spark-ring
  .spark-core
  .spark-dot
*/

/* =========================
   全局配置
   ========================= */
const SITE_CONFIG = {
  /*
    是否开启点击微光效果

    true  = 开启
    false = 关闭
  */
  enableClickSpark: true,

  /*
    是否尊重系统“减少动态效果”设置

    如果用户系统设置了 reduce motion，
    那么点击动效会自动关闭。
  */
  respectReducedMotion: false,

  /*
    点击特效参数
  */
  clickSpark: {
    /*
      每次点击产生的星屑数量

      推荐范围：
      5 ~ 12

      数量越多越梦幻，但也越容易显得乱。
    */
    particleCount: 10,

    /*
      星屑扩散的最小 / 最大距离

      数值越大，扩散范围越大。
    */
    minDistance: 18,
    maxDistance: 46,

    /*
      星屑动画最短 / 最长持续时间
      单位：毫秒
    */
    minDuration: 700,
    maxDuration: 1050,

    /*
      点击链接、按钮、输入框时是否跳过特效

      true  = 点击这些交互元素时不触发
      false = 点击任何地方都触发
    */
    ignoreInteractiveElements: false
  }
};

/* =========================
   页面加载完成后初始化
   ========================= */
document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (
    SITE_CONFIG.enableClickSpark &&
    !(SITE_CONFIG.respectReducedMotion && reduceMotion)
  ) {
    initClickSparkEffect();
  }
});

/* =========================
   初始化点击微光效果
   ========================= */
function initClickSparkEffect() {
  document.addEventListener(
    "pointerdown",
    (event) => {
      /*
        只响应主键点击：
        - 鼠标左键
        - 触屏点击

        鼠标右键、中键不触发。
      */
      if (event.button !== undefined && event.button !== 0) {
        return;
      }

      /*
        点击链接、按钮、输入框时默认不触发特效，
        避免页面交互区显得太乱。
      */
      if (SITE_CONFIG.clickSpark.ignoreInteractiveElements) {
        const target = event.target instanceof Element ? event.target : null;

        if (
          target &&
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
   创建一次点击微光效果
   ========================= */
function createClickSpark(x, y) {
  /*
    根容器
    它本身没有宽高，只是定位到点击坐标。
  */
  const root = document.createElement("div");
  root.className = "click-spark";
  root.style.left = `${x}px`;
  root.style.top = `${y}px`;

  /*
    外圈涟漪
  */
  const ring = document.createElement("span");
  ring.className = "spark-ring";
  root.appendChild(ring);

  /*
    中央柔光
  */
  const core = document.createElement("span");
  core.className = "spark-core";
  root.appendChild(core);

  /*
    星屑颜色池

    这里尽量使用：
    - 白色
    - 浅蓝
    - 浅紫
    - 极淡粉

    这样更适合你当前的深色背景和签名风格。
  */
  const colors = [
    "rgba(255, 255, 255, 0.92)",
    "rgba(219, 234, 254, 0.86)",
    "rgba(191, 219, 254, 0.78)",
    "rgba(233, 213, 255, 0.76)",
    "rgba(255, 228, 230, 0.72)"
  ];

  /*
    创建星屑颗粒
  */
  for (let i = 0; i < SITE_CONFIG.clickSpark.particleCount; i++) {
    const dot = document.createElement("span");
    dot.className = "spark-dot";

    /*
      让星屑均匀分布在圆周上，
      再加一点随机偏移，避免太机械。
    */
    const angle =
      (Math.PI * 2 * i) / SITE_CONFIG.clickSpark.particleCount +
      randomInRange(-0.28, 0.28);

    const distance = randomInRange(
      SITE_CONFIG.clickSpark.minDistance,
      SITE_CONFIG.clickSpark.maxDistance
    );

    /*
      dx / dy 是最终移动距离。
      dy 额外减一点，让星屑略微向上漂，视觉更轻。
    */
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance - randomInRange(2, 10);

    /*
      写入 CSS 变量，由 style.css 中的动画读取。
    */
    dot.style.setProperty("--dx", `${dx.toFixed(2)}px`);
    dot.style.setProperty("--dy", `${dy.toFixed(2)}px`);
    dot.style.setProperty("--size", `${randomInRange(2, 4.2).toFixed(1)}px`);
    dot.style.setProperty("--delay", `${randomInRange(0, 60).toFixed(0)}ms`);
    dot.style.setProperty(
      "--duration",
      `${randomInRange(
        SITE_CONFIG.clickSpark.minDuration,
        SITE_CONFIG.clickSpark.maxDuration
      ).toFixed(0)}ms`
    );
    dot.style.setProperty("--color", pickRandom(colors));

    root.appendChild(dot);
  }

  /*
    挂到页面上
  */
  document.body.appendChild(root);

  /*
    动画结束后删除 DOM，
    防止页面里积累太多无用节点。
  */
  const lifetime =
    SITE_CONFIG.clickSpark.maxDuration +
    260;

  window.setTimeout(() => {
    root.remove();
  }, lifetime);
}

/* =========================
   工具函数：随机取数组中的一项
   ========================= */
function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/* =========================
   工具函数：生成范围内随机数
   ========================= */
function randomInRange(min, max) {
  return Math.random() * (max - min) + min;
}
