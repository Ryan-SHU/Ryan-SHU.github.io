/*
  =========================
  全站脚本说明
  =========================

  这个文件主要做两件事：

  1. 点击网页时，在点击位置生成一个“小花绽开”动画
     - 不需要额外图片
     - 花瓣由 CSS 画出来
     - JS 只负责创建 DOM 元素和随机参数

  2. 初始化一个简单的 Live2D 角色
     - 当前直接使用公开 demo 模型
     - 你以后如果有自己的 Live2D 模型，只需要替换模型地址即可

  你最常改的配置在下面 SITE_CONFIG 里。
*/

/* =========================
   全局配置
   ========================= */
const SITE_CONFIG = {
  /*
    是否启用“点击开花”效果
    true  = 开启
    false = 关闭
  */
  enableClickFlower: true,

  /*
    是否启用 Live2D
    true  = 开启
    false = 关闭

    如果你只是先想上线主页，不想现在就放 Live2D，
    把这里改成 false 就行。
  */
  enableLive2D: true,

  /*
    是否遵守系统“减少动态效果”设置
    如果用户系统设置了 reduce motion，
    那么点击动画和 Live2D 都可以选择不启动
  */
  respectReducedMotion: true,

  /*
    Live2D 模型地址
    当前使用公共 demo 模型

    如果你以后有自己的 Live2D 角色，
    需要替换成你自己的模型 json 地址。

    真正自定义 Live2D 一般需要：
    1. model.json 或 model3.json
    2. textures 纹理图
    3. motions 动作文件
    4. expressions 表情文件
  */
  live2dModelUrl:
    "https://unpkg.com/live2d-widget-model-hijiki/assets/hijiki.model.json",
};

/* 页面 DOM 加载完成后执行 */
document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 初始化点击开花效果 */
  if (SITE_CONFIG.enableClickFlower && !(SITE_CONFIG.respectReducedMotion && reduceMotion)) {
    initClickFlowerEffect();
  }

  /* 初始化 Live2D */
  if (SITE_CONFIG.enableLive2D && !(SITE_CONFIG.respectReducedMotion && reduceMotion)) {
    initLive2DWidget();
  }
});

/* =========================
   1. 点击开花效果
   ========================= */

/*
  给整个页面绑定 pointerdown 事件。
  这样鼠标点击、触屏点击都能触发。
*/
function initClickFlowerEffect() {
  document.addEventListener(
    "pointerdown",
    (event) => {
      /*
        只响应主键点击：
        - 鼠标左键
        - 触屏点击
        右键不触发
      */
      if (event.button !== undefined && event.button !== 0) {
        return;
      }

      createFlowerBurst(event.clientX, event.clientY);
    },
    { passive: true }
  );
}

/*
  在指定坐标创建一朵“绽开的小花”
*/
function createFlowerBurst(x, y) {
  /* 整个动画的根容器 */
  const burst = document.createElement("div");
  burst.className = "click-flower";
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;

  /* 花朵中心 */
  const center = document.createElement("span");
  center.className = "flower-center";
  burst.appendChild(center);

  /* 淡淡的扩散光环 */
  const ring = document.createElement("span");
  ring.className = "flower-ring";
  burst.appendChild(ring);

  /*
    花瓣数量
    这里设成 8 片，已经比较像“绽开”
    你可以改成 6 / 10 / 12
  */
  const petalCount = 8;

  /*
    花瓣色相列表
    这里刻意选了：
    - 粉色
    - 桃色
    - 紫粉
    这样更像花，而不是随机变成绿色蓝色那种奇怪效果
  */
  const petalHues = [330, 345, 8, 24, 290, 315];

  /* 创建每一片花瓣 */
  for (let i = 0; i < petalCount; i++) {
    const petal = document.createElement("span");
    petal.className = "flower-petal";

    /*
      每片花瓣的角度：
      360 度平均分布
    */
    petal.style.setProperty("--rotate", `${i * (360 / petalCount)}deg`);

    /*
      花瓣飞出去的距离
      稍微随机一下，会更自然
    */
    petal.style.setProperty("--distance", `${32 + Math.random() * 22}px`);

    /*
      花瓣大小
      也稍微随机一下，避免每次都太机械
    */
    petal.style.setProperty("--size", `${18 + Math.random() * 6}px`);

    /*
      动画时长
    */
    petal.style.setProperty("--duration", `${700 + Math.random() * 250}ms`);

    /*
      小范围延迟
      让花瓣不是完全同一帧炸开
    */
    petal.style.setProperty("--delay", `${Math.random() * 40}ms`);

    /*
      随机从花色列表选一个 hue
    */
    const hue = petalHues[Math.floor(Math.random() * petalHues.length)];
    petal.style.setProperty("--hue", hue);

    burst.appendChild(petal);
  }

  /*
    再加一些小亮点，让效果更灵动
  */
  const sparkCount = 6;

  for (let i = 0; i < sparkCount; i++) {
    const spark = document.createElement("span");
    spark.className = "flower-spark";

    /*
      随机方向飞散
      用极坐标更方便：
      angle = 角度
      radius = 半径
    */
    const angle = Math.random() * Math.PI * 2;
    const radius = 16 + Math.random() * 34;

    const dx = Math.cos(angle) * radius;
    const dy = Math.sin(angle) * radius;

    spark.style.setProperty("--dx", `${dx}px`);
    spark.style.setProperty("--dy", `${dy}px`);
    spark.style.setProperty("--duration", `${600 + Math.random() * 220}ms`);

    burst.appendChild(spark);
  }

  /* 挂到页面上 */
  document.body.appendChild(burst);

  /*
    动画结束后自动删除 DOM，
    防止页面里残留太多节点
  */
  window.setTimeout(() => {
    burst.remove();
  }, 1200);
}

/* =========================
   2. Live2D 初始化
   ========================= */

/*
  这是最简接入方式：
  - 使用 live2d-widget 的公共库
  - 使用公开 demo 模型

  如果以后你要换成自己的 Live2D 模型：
  只要把 SITE_CONFIG.live2dModelUrl 改掉即可
*/
function initLive2DWidget() {
  /*
    如果 CDN 没加载成功，window.L2Dwidget 会不存在
    这时直接跳过，不影响网站其它部分
  */
  if (!window.L2Dwidget) {
    console.warn("Live2D library not loaded. If you don't need it, ignore this warning.");
    return;
  }

  try {
    window.L2Dwidget.init({
      model: {
        /*
          公开 demo 模型地址
          以后换你自己的模型时改这里
        */
        jsonPath: SITE_CONFIG.live2dModelUrl,

        /*
          模型缩放比例
          可以调大一点或调小一点
        */
        scale: 1,
      },

      display: {
        /*
          角色显示位置：
          left / right
        */
        position: "right",

        /*
          角色宽高
          想更大可以改成：
          width: 220,
          height: 420
        */
        width: 180,
        height: 360,

        /*
          距离右侧、底部的偏移量
          hOffset 越大越往左移一点
          vOffset 为负数会更贴底部
        */
        hOffset: 18,
        vOffset: -16,
      },

      mobile: {
        /*
          手机端是否显示
          我这里默认关掉，避免手机屏幕太挤
          如果你想手机也显示，改成 true
        */
        show: false,
        scale: 0.8,
        motion: true,
      },

      react: {
        /*
          默认透明度 / hover 透明度
        */
        opacityDefault: 0.92,
        opacityOnHover: 1,
      },
    });
  } catch (error) {
    console.error("Failed to initialize Live2D widget:", error);
  }
}
