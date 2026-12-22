/* 由 npm run build:client 从 src/client/ 生成，请勿直接编辑。 */
window.__ModuleLoader__.load({
  id: 'dsh-container-manager',
  factory: (__dshRequire) => {
var __cmPlugin = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/client/index.js
  var index_exports = {};
  __export(index_exports, {
    default: () => index_default
  });

  // src/client.css
  var client_default = `\r
/* ══════════════════════════════════════════════════════════\r
   设计令牌层\r
   所有组件只从这一层取值：改一处，全局跟着变。\r
   色彩全部映射 DSH 的 --dsw-alias-*，亮/暗主题自动切换。\r
   ══════════════════════════════════════════════════════════ */\r
[data-cm-page]{display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden;box-sizing:border-box;container-type:inline-size;\r
  padding-top:var(--dsh-frame-top-clearance,0px);color:var(--cm-text);\r
  background:var(--cm-canvas-glow),var(--cm-base);\r
  font-size:calc(var(--cm-f-md) + var(--dsh-content-font-delta,0px));line-height:1.5;-webkit-font-smoothing:antialiased;\r
  /* ── 颜色全部派生自 DSH 主题令牌 ──\r
     这里写的是**亮色基线**；暗色只覆盖 9 个会发光的令牌，见下面 body[data-ds-dark-theme] 那一块。\r
     宿主换主题 = 换这套 alias 令牌，面板自动跟上，不需要再改一次。\r
     色值只允许写在这一批 --cm-* 定义行里（test/theme.test.mjs 会过滤这些行）。 */\r
  --cm-text:var(--dsw-alias-label-primary,currentColor);\r
  --cm-text-2:var(--dsw-alias-label-secondary,currentColor);\r
  --cm-text-dim:var(--dsw-alias-label-secondary,#6b7280);\r
  --cm-base:var(--dsw-alias-bg-base,transparent);\r
  --cm-surface:var(--dsw-alias-card-fill,rgba(128,128,128,.08));\r
  --cm-surface-hover:var(--dsw-alias-card-fill-hover,rgba(128,128,128,.12));\r
  /* 凹槽 / 子卡 / 左栏：在底色与卡面之间取一档，亮暗两边都能分层 */\r
  --cm-layer-2:color-mix(in srgb,var(--cm-surface) 55%,var(--cm-base));\r
  --cm-active:var(--dsw-alias-button-elevated-fill,#e6e7ea);\r
  --cm-hover:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.1));\r
  --cm-selected:var(--dsw-alias-border-selected,#adb2b8);\r
  /* 强调色用 DSH 自己的静态蓝（和终端 readTermTheme() 同一套），不用 brand-primary ——\r
     那是反色令牌（亮色近黑、暗色近白），拿它当强调色会得到黑药丸 / 白药丸。 */\r
  --cm-accent:var(--dsw-static-blue-600,#2563eb);\r
  --cm-accent-hover:color-mix(in srgb,var(--cm-accent) 82%,var(--cm-text));\r
  --cm-on-accent:var(--dsw-static-neutral-bluish-00,#ffffff);\r
  --cm-ok:var(--dsw-alias-state-success-primary,#22c55e);\r
  --cm-warn:var(--dsw-alias-state-warn-primary,#f59e0b);\r
  --cm-warn-text:var(--dsw-alias-state-warn-label,#dd8629);\r
  --cm-danger:var(--dsw-alias-state-error-primary,#ef4444);\r
  --cm-idle:var(--dsw-alias-label-tertiary,#6b7280);\r
  /* 线条由文字色派生：亮色得「黑 8%」、暗色得「白 8%」，一条公式两套成立 */\r
  --cm-line-soft:color-mix(in srgb,var(--cm-text) 8%,transparent);\r
  --cm-line:color-mix(in srgb,var(--cm-text) 12%,transparent);\r
  --cm-line-strong:color-mix(in srgb,var(--cm-text) 20%,transparent);\r
  --cm-hairline:1px solid var(--cm-line-soft);\r
  /* 亮色不发光：用一圈强调色细描边代替光晕，同一个令牌名，两套视觉 */\r
  --cm-edge-light:color-mix(in srgb,var(--cm-text) 10%,transparent);\r
  --cm-toplight:linear-gradient(90deg,transparent,var(--cm-edge-light),transparent);\r
  --cm-glass:color-mix(in srgb,var(--cm-base) 84%,transparent);\r
  --cm-canvas-glow:linear-gradient(transparent,transparent);\r
  --cm-glow-accent:0 0 0 1px var(--cm-accent-line);\r
  --cm-glow-ok:0 0 0 1px var(--cm-ok-line);\r
  --cm-glow-warn:0 0 0 1px var(--cm-warn-line);\r
  --cm-glow-top:inset 0 1px 0 color-mix(in srgb,var(--cm-text) 4%,transparent);\r
  --cm-inset-groove:inset 0 1px 2px color-mix(in srgb,var(--cm-text) 6%,transparent);\r
  --cm-blur:blur(12px);\r
  /* ── 派生柔色：徽标、选中底、hover 都用它，避免满屏实心色块 ── */\r
  --cm-accent-soft:color-mix(in srgb,var(--cm-accent) 14%,transparent);\r
  --cm-accent-line:color-mix(in srgb,var(--cm-accent) 42%,transparent);\r
  --cm-danger-soft:color-mix(in srgb,var(--cm-danger) 14%,transparent);\r
  --cm-danger-line:color-mix(in srgb,var(--cm-danger) 42%,transparent);\r
  --cm-ok-soft:color-mix(in srgb,var(--cm-ok) 14%,transparent);\r
  --cm-ok-line:color-mix(in srgb,var(--cm-ok) 42%,transparent);\r
  --cm-warn-soft:color-mix(in srgb,var(--cm-warn) 16%,transparent);\r
  --cm-warn-line:color-mix(in srgb,var(--cm-warn) 42%,transparent);\r
  /* ── 间距刻度：8px 基准（4 / 8 / 12 / 16 / 20 / 24 / 32），卡片内边距 20、外边距 16 ── */\r
  --cm-s1:4px;--cm-s2:8px;--cm-s3:12px;--cm-s4:16px;--cm-s5:20px;--cm-s6:24px;--cm-s7:32px;\r
  /* ── 圆角刻度：大卡片 14、分区 12、列表项与输入框 10、标签胶囊 6（四档拉开不重复） ── */\r
  --cm-r-xs:6px;--cm-r-sm:10px;--cm-r-md:12px;--cm-r-lg:14px;--cm-r-full:999px;\r
  /* ── 字号刻度：封死 6 档（12 / 13 / 14 / 16 / 22 / 28）。下限 12：中文 11px 笔画发糊 ── */\r
  --cm-f-xs:12px;--cm-f-sm:13px;--cm-f-md:14px;--cm-f-lg:16px;--cm-f-xl:22px;--cm-f-2xl:28px;\r
  /* ── 动效：一条曲线走到底，时长克制 ── */\r
  --cm-ease:cubic-bezier(.2,.7,.3,1);\r
  --cm-fast:.14s;--cm-slow:.24s;\r
  /* ── 阴影：亮色是轻灰影，暗色靠分层暗影托起来（见分支） ── */\r
  --cm-shadow-sm:0 1px 2px rgba(0,0,0,.06);\r
  --cm-shadow-md:0 4px 14px rgba(0,0,0,.08),0 1px 2px rgba(0,0,0,.05);\r
  --cm-shadow-lg:0 12px 32px rgba(0,0,0,.12),0 2px 6px rgba(0,0,0,.06);\r
  --cm-ring:0 0 0 2px var(--dsw-focus-ring-color,var(--cm-accent));\r
  /* 等宽字体栈只有一个出处，13 处引用全走这个令牌 */\r
  --cm-mono:ui-monospace,'SFMono-Regular',Menlo,Consolas,monospace;}\r
\r
/* ── 暗色分支：只换这 9 个令牌，其余全部由上面派生 ──\r
   DSH 用 body[data-ds-dark-theme] 表示暗色（client.js 的 MutationObserver 已经在盯它给终端用），\r
   面板 CSS 注入在 document.head，所以这个后代选择器能命中面板根节点。 */\r
body[data-ds-dark-theme] [data-cm-page]{\r
  --cm-accent:var(--dsw-static-blue-400,#60a5fa);\r
  --cm-on-accent:#08131F;\r
  --cm-edge-light:rgba(255,255,255,.14);\r
  --cm-canvas-glow:radial-gradient(1100px 520px at 88% -12%,color-mix(in srgb,var(--cm-accent) 7%,transparent),transparent 68%),radial-gradient(900px 480px at 6% 108%,color-mix(in srgb,var(--cm-ok) 5%,transparent),transparent 70%);\r
  --cm-glow-accent:0 0 12px color-mix(in srgb,var(--cm-accent) 35%,transparent);\r
  --cm-glow-ok:0 0 8px color-mix(in srgb,var(--cm-ok) 50%,transparent);\r
  --cm-glow-warn:0 0 10px color-mix(in srgb,var(--cm-warn) 40%,transparent);\r
  --cm-glow-top:inset 0 1px 0 rgba(255,255,255,.06);\r
  --cm-inset-groove:inset 0 1px 3px rgba(0,0,0,.35);\r
  --cm-shadow-sm:0 1px 2px rgba(0,0,0,.35);\r
  --cm-shadow-md:0 6px 20px rgba(0,0,0,.45),0 1px 2px rgba(0,0,0,.4);\r
  --cm-shadow-lg:0 18px 48px rgba(0,0,0,.55),0 2px 8px rgba(0,0,0,.4);\r
}\r
\r
/* ── 顶栏 ── */\r
[data-cm-top]{display:flex;align-items:center;gap:var(--cm-s3);padding:var(--cm-s4) var(--cm-s6);\r
  border-bottom:1px solid var(--cm-line-soft);flex:none;position:relative;z-index:2;\r
  background:var(--cm-glass);backdrop-filter:var(--cm-blur);-webkit-backdrop-filter:var(--cm-blur);}\r
/* 顶栏底缘一道渐隐高光，把标题区和内容区切开，而不是靠一条实线 */\r
[data-cm-top]::after{content:'';position:absolute;left:0;right:0;bottom:-1px;height:1px;\r
  background:var(--cm-toplight);pointer-events:none;}\r
[data-cm-title]{font-size:var(--cm-f-lg);font-weight:650;letter-spacing:-.01em;line-height:1.3;}\r
[data-cm-sub]{font-size:var(--cm-f-xs);color:var(--cm-text-dim);letter-spacing:.01em;}\r
[data-cm-grow]{flex:1;min-width:0;}\r
\r
/* ── 按钮：软底 + 细描边 + focus ring，按下有 0.5px 位移 ── */\r
[data-cm-btn]{display:inline-flex;align-items:center;justify-content:center;gap:var(--cm-s2);\r
  border:1px solid var(--cm-line-strong);background:var(--cm-base);color:inherit;\r
  border-radius:var(--cm-r-sm);padding:5px 11px;font-size:var(--cm-f-sm);line-height:1.4;\r
  cursor:pointer;font-family:inherit;white-space:nowrap;\r
  transition:background-color var(--cm-fast) var(--cm-ease),border-color var(--cm-fast) var(--cm-ease),\r
    color var(--cm-fast) var(--cm-ease),box-shadow var(--cm-fast) var(--cm-ease),\r
    transform var(--cm-fast) var(--cm-ease);}\r
[data-cm-btn]:hover{background:var(--cm-hover);}\r
[data-cm-btn]:active{transform:translateY(.5px);background:var(--cm-active);}\r
[data-cm-btn]:focus-visible{outline:none;border-color:var(--cm-accent);box-shadow:var(--cm-ring);}\r
/* 主按钮：电光青渐变 + 发光。整个界面只有它和选中态发光，亮度才有意义。\r
   亮暗各自成立：亮色 glow 是 1px 细描边、暗色是真光晕，令牌层已分好。 */\r
[data-cm-btn][data-primary]{background:linear-gradient(180deg,var(--cm-accent-hover),var(--cm-accent));\r
  border-color:transparent;color:var(--cm-on-accent);font-weight:600;\r
  box-shadow:var(--cm-glow-accent),var(--cm-glow-top);}\r
[data-cm-btn][data-primary]:hover{background:linear-gradient(180deg,var(--cm-accent),var(--cm-accent-hover));\r
  box-shadow:var(--cm-glow-accent),var(--cm-shadow-md);}\r
[data-cm-btn][data-danger]{border-color:var(--cm-danger-line);color:var(--cm-danger);background:transparent;}\r
[data-cm-btn][data-danger]:hover{background:var(--cm-danger-soft);border-color:var(--cm-danger);}\r
[data-cm-btn][disabled]{opacity:.42;cursor:not-allowed;box-shadow:none;transform:none;}\r
/* 键盘焦点兜底：tab / segitem / rangeitem / 可点击行没有各自的 ring，这条统一给 */\r
[data-cm-page] button:focus-visible,[data-cm-page] a:focus-visible,\r
[data-cm-page] [tabindex]:focus-visible{outline:none;box-shadow:var(--cm-ring);}\r
\r
/* ── 两栏骨架 ── */\r
[data-cm-body]{display:flex;flex:1;min-height:0;}\r
[data-cm-stack]{display:flex;flex-direction:column;flex:1;min-height:0;}\r
/* 子 tab 条横跨整页，下面再接正文（容器页是左列表+右详情，其余是单页）。 */\r
[data-cm-subbar]{flex:none;min-width:0;}\r
[data-cm-subbar]:empty{display:none;}\r
[data-cm-subbar] [data-cm-tabs]{margin-bottom:0;}\r
[data-cm-list]{width:300px;flex:none;border-right:1px solid var(--cm-line-soft);\r
  background:var(--cm-layer-2);display:flex;flex-direction:column;min-height:0;}\r
[data-cm-search]{padding:var(--cm-s3) var(--cm-s3);border-bottom:1px solid var(--cm-line-soft);flex:none;}\r
/* 放大镜是装饰，不抢焦点：绝对定位压在输入框左侧，input 自己加左内边距让位 */\r
[data-cm-searchwrap]{position:relative;display:flex;align-items:center;}\r
[data-cm-sicon]{position:absolute;left:9px;top:50%;transform:translateY(-50%);\r
  display:flex;color:var(--cm-text-dim);pointer-events:none;}\r
[data-cm-search] input{width:100%;box-sizing:border-box;background:var(--cm-base);\r
  border:1px solid var(--cm-line-strong);border-radius:var(--cm-r-sm);color:inherit;\r
  padding:7px 10px 7px 30px;font-size:var(--cm-f-sm);font-family:inherit;outline:none;\r
  transition:border-color var(--cm-fast) var(--cm-ease),box-shadow var(--cm-fast) var(--cm-ease),\r
    background-color var(--cm-fast) var(--cm-ease);}\r
[data-cm-search] input::placeholder{color:var(--cm-text-dim);}\r
[data-cm-search] input:focus{border-color:var(--cm-accent);box-shadow:var(--cm-ring),var(--cm-glow-accent);\r
  background:var(--cm-layer-2);}\r
[data-cm-scroll]{overflow:auto;min-height:0;flex:1;padding:var(--cm-s2) var(--cm-s3) var(--cm-s6);}\r
\r
/* ── 滚动条：细、半透明、hover 才显形 ── */\r
[data-cm-scroll],[data-cm-dbody],[data-cm-logbox],[data-cm-pre],[data-cm-pending],\r
[data-cm-editor],[data-cm-term] .xterm-viewport{scrollbar-width:thin;\r
  scrollbar-color:var(--cm-line-strong) transparent;}\r
[data-cm-scroll]::-webkit-scrollbar,[data-cm-dbody]::-webkit-scrollbar,\r
[data-cm-logbox]::-webkit-scrollbar,[data-cm-pre]::-webkit-scrollbar,\r
[data-cm-pending]::-webkit-scrollbar,[data-cm-editor]::-webkit-scrollbar,\r
[data-cm-term] .xterm-viewport::-webkit-scrollbar{width:9px;height:9px;}\r
[data-cm-scroll]::-webkit-scrollbar-track,[data-cm-dbody]::-webkit-scrollbar-track,\r
[data-cm-logbox]::-webkit-scrollbar-track,[data-cm-pre]::-webkit-scrollbar-track,\r
[data-cm-pending]::-webkit-scrollbar-track,[data-cm-editor]::-webkit-scrollbar-track,\r
[data-cm-term] .xterm-viewport::-webkit-scrollbar-track{background:transparent;}\r
[data-cm-scroll]::-webkit-scrollbar-thumb,[data-cm-dbody]::-webkit-scrollbar-thumb,\r
[data-cm-logbox]::-webkit-scrollbar-thumb,[data-cm-pre]::-webkit-scrollbar-thumb,\r
[data-cm-pending]::-webkit-scrollbar-thumb,[data-cm-editor]::-webkit-scrollbar-thumb,\r
[data-cm-term] .xterm-viewport::-webkit-scrollbar-thumb{\r
  background:var(--cm-line-strong);border-radius:var(--cm-r-full);\r
  border:2px solid transparent;background-clip:content-box;}\r
[data-cm-scroll]::-webkit-scrollbar-thumb:hover,[data-cm-dbody]::-webkit-scrollbar-thumb:hover,\r
[data-cm-logbox]::-webkit-scrollbar-thumb:hover,[data-cm-pre]::-webkit-scrollbar-thumb:hover,\r
[data-cm-term] .xterm-viewport::-webkit-scrollbar-thumb:hover{\r
  background:var(--cm-text-dim);background-clip:content-box;}\r
\r
/* ── 分组标题 ── */\r
[data-cm-group]{margin-top:var(--cm-s3);}\r
[data-cm-ghead]{display:flex;align-items:center;gap:var(--cm-s2);padding:var(--cm-s1) var(--cm-s2);\r
  font-size:var(--cm-f-xs);font-weight:650;color:var(--cm-text-dim);letter-spacing:.06em;}\r
\r
\r
\r
/* ── 分段控件：同一页里几组性质相近、量级不同的配置 ── */\r
[data-cm-seg]{display:inline-flex;gap:2px;padding:2px;margin-bottom:var(--cm-s4);\r
  background:var(--cm-base);border:1px solid var(--cm-line-soft);border-radius:var(--cm-r-md);}\r
[data-cm-segitem]{appearance:none;border:0;background:transparent;cursor:pointer;\r
  font-family:inherit;font-size:var(--cm-f-sm);font-weight:500;color:var(--cm-text-dim);\r
  padding:5px 12px;border-radius:var(--cm-r-sm);\r
  transition:background-color var(--cm-fast) var(--cm-ease),color var(--cm-fast) var(--cm-ease);}\r
[data-cm-segitem]:hover{color:var(--cm-text-2);}\r
[data-cm-segitem][data-active]{background:var(--cm-surface);color:var(--cm-text);\r
  box-shadow:inset 0 0 0 1px var(--cm-line);}\r
\r
/* ── 概览页：状态头 / 数字块 / 折叠 / 危险区 ── */\r
[data-cm-hero]{display:flex;flex-direction:column;gap:var(--cm-s2);}\r
[data-cm-heroline]{display:flex;gap:var(--cm-s3);align-items:center;flex-wrap:wrap;}\r
[data-cm-heroname]{font-size:var(--cm-f-lg);font-weight:600;color:var(--cm-text);letter-spacing:-.01em;}\r
[data-cm-herosub]{font-size:var(--cm-f-md);color:var(--cm-text-2);font-variant-numeric:tabular-nums;}\r
\r
/* 状态词本身带色 —— 色只在「状态 / 可交互 / 危险」三个语义上出现。 */\r
[data-cm-statelabel]{font-size:var(--cm-f-sm);font-weight:600;letter-spacing:.02em;}\r
[data-cm-statelabel][data-tone="on"]{color:var(--cm-ok);}\r
[data-cm-statelabel][data-tone="warn"]{color:var(--cm-warn-text);}\r
[data-cm-statelabel][data-tone="off"]{color:var(--cm-text-dim);}\r
[data-cm-statelabel][data-tone="bad"]{color:var(--cm-danger);}\r
\r
/* CPU / 内存 / 进程 三块并排：这是首屏最该被看见的数字。\r
   2026-11-23 起它们不再自带一套样式，直接复用 Bento 的 [data-cm-tile]，\r
   免得同一屏上出现两种材质、两种字号。 */\r
[data-cm-numbers]{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));\r
  gap:var(--cm-s3);margin:var(--cm-s3) 0;}\r
/* 趋势符号：三次轮询的走向。代替 sparkline —— 4 秒采一个点画折线，\r
   线条的抖动来自轮询间隔而不是负载，那是撒谎。 */\r
[data-cm-trend]{font-size:var(--cm-f-md);font-weight:600;margin-left:var(--cm-s1);\r
  vertical-align:2px;}\r
[data-cm-trend][data-dir="up"]{color:var(--cm-warn-text);}\r
[data-cm-trend][data-dir="down"]{color:var(--cm-ok);}\r
[data-cm-trend][data-dir="flat"]{color:var(--cm-text-dim);}\r
/* 退出码徽标：只在对得上退出码非 0 时出现，红色但不铺满。 */\r
[data-cm-exitbad]{display:inline-flex;align-items:center;gap:4px;padding:1px 7px;\r
  border-radius:var(--cm-r-xs);font-size:var(--cm-f-xs);font-weight:600;\r
  color:var(--cm-danger);background:var(--cm-danger-soft);border:1px solid var(--cm-danger-line);\r
  font-variant-numeric:tabular-nums;}\r
/* 端口胶囊：把 0.0.0.0:8080->80/tcp 拆成能一眼扫的几段，而不是一整行字符串。 */\r
[data-cm-ports]{display:flex;flex-direction:column;gap:var(--cm-s2);margin-top:var(--cm-s3);}\r
[data-cm-portrow]{display:flex;align-items:center;gap:var(--cm-s2);flex-wrap:wrap;\r
  padding:var(--cm-s2) var(--cm-s3);border:1px solid var(--cm-line-soft);\r
  border-radius:var(--cm-r-sm);background:var(--cm-base);}\r
[data-cm-portpill]{display:inline-flex;align-items:center;padding:1px 7px;\r
  border-radius:var(--cm-r-xs);background:var(--cm-accent-soft);color:var(--cm-accent);\r
  border:1px solid var(--cm-accent-line);\r
  font-family:var(--cm-mono);font-size:var(--cm-f-xs);\r
  font-variant-numeric:tabular-nums;}\r
[data-cm-portpill][data-muted]{background:transparent;color:var(--cm-text-2);\r
  border-color:var(--cm-line);}\r
[data-cm-portarrow]{color:var(--cm-text-dim);font-size:var(--cm-f-xs);}\r
\r
/* 身份信息折叠：原生 details，零 JS。 */\r
[data-cm-details]{border:1px solid var(--cm-line-soft);border-radius:var(--cm-r-md);\r
  padding:var(--cm-s3) var(--cm-s4);margin-bottom:var(--cm-s4);}\r
[data-cm-details] summary{cursor:pointer;font-size:var(--cm-f-sm);font-weight:600;\r
  color:var(--cm-text-dim);letter-spacing:.04em;list-style:none;}\r
[data-cm-details] summary::-webkit-details-marker{display:none;}\r
[data-cm-details] summary::before{content:"\\25B8 ";display:inline-block;\r
  transition:transform var(--cm-fast) var(--cm-ease);}\r
[data-cm-details][open] summary::before{content:"\\25BE ";}\r
[data-cm-details] summary:hover{color:var(--cm-text-2);}\r
[data-cm-details] [data-cm-kv]{margin-top:var(--cm-s3);}\r
\r
/* 危险操作视觉后退：一条警示边框把它们圈住，不靠大红色块抢注意力。 */\r
[data-cm-dangerzone]{display:flex;gap:var(--cm-s2);align-items:center;flex-wrap:wrap;\r
  margin-top:var(--cm-s3);padding-top:var(--cm-s3);\r
  border-top:1px dashed var(--cm-danger-line);}\r
\r
/* ── 状态点：带一圈同色光晕，比纯色点更有辨识度 ── */\r
[data-cm-dot]{width:8px;height:8px;border-radius:var(--cm-r-full);flex:none;\r
  background:var(--cm-text-dim);color:var(--cm-text-dim);\r
  box-shadow:0 0 0 3px color-mix(in srgb,currentColor 16%,transparent);\r
  transition:background-color var(--cm-fast) var(--cm-ease),box-shadow var(--cm-fast) var(--cm-ease);}\r
[data-cm-dot][data-on]{background:var(--cm-ok);color:var(--cm-ok);}\r
[data-cm-dot][data-off]{background:var(--cm-text-dim);color:var(--cm-text-dim);}\r
[data-cm-dot][data-warn]{background:var(--cm-warn);color:var(--cm-warn);}\r
/* 异常退出以前和「已停止」长得一模一样（都是灰点），这两个人必须分得开。 */\r
[data-cm-dot][data-bad]{background:var(--cm-danger);color:var(--cm-danger);}\r
\r
\r
/* ── 列表行：一张微遥测卡（左指示条 + 双色 2px 进度） ── */\r
[data-cm-row]{position:relative;display:flex;align-items:center;gap:var(--cm-s2);padding:9px 10px;\r
  margin-bottom:var(--cm-s1);border-radius:var(--cm-r-sm);cursor:pointer;\r
  border:var(--cm-hairline);background:var(--cm-surface);overflow:hidden;\r
  transition:background-color var(--cm-fast) var(--cm-ease),border-color var(--cm-fast) var(--cm-ease);}\r
[data-cm-row]:hover{background:var(--cm-surface-hover);border-color:var(--cm-line-strong);}\r
[data-cm-row][data-active]{border-color:var(--cm-accent-line);\r
  background:linear-gradient(90deg,var(--cm-accent-soft),transparent 68%),var(--cm-surface);}\r
/* 选中态：左侧 2px 电光青竖条，比整行变色更安静也更准 */\r
[data-cm-row][data-active]::before{content:'';position:absolute;left:0;top:9px;bottom:9px;width:2px;\r
  border-radius:0 2px 2px 0;background:var(--cm-accent);box-shadow:var(--cm-glow-accent);}\r
/* 双色微进度：CPU 青、内存绿；内存那条只在有上限时才渲染 */\r
[data-cm-bars]{display:flex;gap:4px;margin-top:6px;height:2px;}\r
/* 轨道用 line-strong：空轨也要能看出「这是一根条」，而不是一道卡片分隔线 */\r
[data-cm-bars]>i{display:block;flex:1;height:2px;border-radius:2px;\r
  background:var(--cm-line-strong);overflow:hidden;}\r
/* min-width 是关键：CPU 0.77% 在 98px 轨道上只有 0.75px，纯按比例画等于没有。\r
   给一个 3px 下限，「有一点负载」和「真的 0」才能靠眼睛分开，比例仍由 width 决定。 */\r
[data-cm-bars]>i>b{display:block;height:100%;border-radius:2px;min-width:3px;}\r
[data-cm-bars]>i[data-kind='cpu']>b{background:var(--cm-accent);}\r
[data-cm-bars]>i[data-kind='mem']>b{background:var(--cm-ok);}\r
[data-cm-rmain]{flex:1;min-width:0;}\r
[data-cm-rname]{font-size:var(--cm-f-md);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.45;}\r
[data-cm-rmeta]{font-size:var(--cm-f-xs);color:var(--cm-text-dim);overflow:hidden;\r
  text-overflow:ellipsis;white-space:nowrap;line-height:1.45;}\r
[data-cm-live]{font-family:var(--cm-mono);font-size:var(--cm-f-xs);\r
  color:var(--cm-text-2);font-variant-numeric:tabular-nums;}\r
\r
/* ── 重建差量表：点之前得看清改了哪几项、原来是什么 ── */\r
[data-cm-diff]{margin-top:var(--cm-s4);padding-top:var(--cm-s3);\r
  border-top:1px dashed var(--cm-warn-line);display:flex;flex-direction:column;\r
  gap:var(--cm-s2);}\r
[data-cm-diff] [data-cm-portrow]{background:transparent;border-color:var(--cm-line);}\r
/* ── 占用条 ── */\r
/* 数据类元素只给「位移」一点过渡（0.22s，远小于 4 秒轮询，不会蠕动）；\r
   数字本身一律不加 transition —— 轮询重绘时数字滑动比瞬变更难读。 */\r
[data-cm-meter]{position:relative;height:3px;border-radius:var(--cm-r-full);\r
  background:var(--cm-line);margin-top:var(--cm-s1);}\r
[data-cm-meter][data-tall]{height:6px;}\r
[data-cm-meter] i{display:block;height:100%;background:var(--cm-ok);border-radius:inherit;\r
  transition:width .22s var(--cm-ease),background-color var(--cm-fast) var(--cm-ease);}\r
[data-cm-meter][data-warn] i{background:var(--cm-warn);}\r
[data-cm-meter][data-bad] i{background:var(--cm-danger);}\r
/* 第二阈值刻度：只在真有第二个上限（如 memory-reservation < memory）时才画。 */\r
[data-cm-meter] u{position:absolute;top:-2px;bottom:-2px;width:0;\r
  border-left:1px solid var(--cm-text-dim);pointer-events:none;}\r
[data-cm-host]{display:grid;grid-template-columns:1fr 1fr;gap:var(--cm-s4);margin-top:var(--cm-s2);}\r
[data-cm-formrow]{display:flex;gap:var(--cm-s2);align-items:center;margin:var(--cm-s3) 0;flex-wrap:wrap;}\r
[data-cm-check]{accent-color:var(--cm-accent);margin:0 2px 0 0;flex:none;width:13px;height:13px;cursor:pointer;}\r
[data-cm-bulk]{display:flex;gap:var(--cm-s2);align-items:center;padding:var(--cm-s2) var(--cm-s4);\r
  border-bottom:1px solid var(--cm-line);background:var(--cm-surface-hover);flex:none;font-size:var(--cm-f-xs);}\r
[data-cm-bulk] [data-cm-btn]{padding:2px 8px;font-size:var(--cm-f-xs);}\r
[data-cm-formrow] [data-cm-input]{flex:1;min-width:160px;}\r
[data-cm-nodehint]{font-size:var(--cm-f-xs);color:var(--cm-warn-text);padding:2px var(--cm-s2) var(--cm-s2);\r
  line-height:1.5;word-break:break-all;}\r
\r
/* ── 详情区 ── */\r
/* min-height:0 不能少：flex 子项的 min-height 默认 auto，意思是「不许比内容矮」，\r
   于是 data-cm-detail 会被内容撑高，里面 data-cm-dbody 的 overflow:auto 就拿不到可滚的高度，\r
   整页被顶出屏幕、被宿主裁掉 —— 看着就是「没有滚轮」。 */\r
[data-cm-detail]{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;}\r
[data-cm-tabs]{display:flex;gap:var(--cm-s1);padding:var(--cm-s3) var(--cm-s5) 0;\r
  border-bottom:1px solid var(--cm-line-soft);flex:none;}\r
/* 二级 tab：不堆边框，只留一条发光下划线 —— 描边越少，界面越整齐 */\r
[data-cm-tab]{position:relative;padding:8px 14px;font-size:var(--cm-f-sm);border-radius:0;cursor:pointer;\r
  border:0;background:transparent;color:var(--cm-text-dim);\r
  font-family:inherit;line-height:1.4;\r
  transition:color var(--cm-fast) var(--cm-ease);}\r
[data-cm-tab]:hover{color:var(--cm-text);}\r
[data-cm-tab][data-on]{color:var(--cm-text);}\r
[data-cm-tab][data-on]::after{content:'';position:absolute;left:10px;right:10px;bottom:-1px;\r
  height:2px;border-radius:2px;background:var(--cm-accent);box-shadow:var(--cm-glow-accent);}\r
[data-cm-dbody]{overflow:auto;min-height:0;flex:1;padding:var(--cm-s4) var(--cm-s6) var(--cm-s7);}\r
\r
/* ── 卡片：深色微透玻璃 + 1px 切面高光（悬浮只换边色，不抬升、不缩放） ── */\r
[data-cm-card]{position:relative;border:var(--cm-hairline);border-radius:var(--cm-r-lg);\r
  background:var(--cm-surface);padding:var(--cm-s5);margin-bottom:var(--cm-s4);\r
  backdrop-filter:var(--cm-blur);-webkit-backdrop-filter:var(--cm-blur);\r
  box-shadow:var(--cm-shadow-md),var(--cm-glow-top);\r
  transition:border-color var(--cm-slow) var(--cm-ease);}\r
/* 顶缘中间亮、两头透明的细线：整块卡片的精致感就来自这一道 */\r
[data-cm-card]::before{content:'';position:absolute;top:0;left:12%;right:12%;height:1px;\r
  background:var(--cm-toplight);pointer-events:none;}\r
[data-cm-card]:hover{border-color:var(--cm-line-strong);}\r
[data-cm-kv]{display:grid;grid-template-columns:96px 1fr;gap:var(--cm-s2) var(--cm-s4);font-size:var(--cm-f-sm);}\r
[data-cm-kv] b{font-weight:500;color:var(--cm-text-dim);}\r
[data-cm-mono]{font-family:var(--cm-mono);font-size:var(--cm-f-sm);word-break:break-all;}\r
[data-cm-pre]{background:var(--cm-base);border-radius:var(--cm-r-md);border:1px solid var(--cm-line-soft);\r
  padding:var(--cm-s3) var(--cm-s4);overflow:auto;max-height:60vh;\r
  font-family:var(--cm-mono);font-size:var(--cm-f-sm);white-space:pre-wrap;\r
  word-break:break-word;margin:0;line-height:1.55;}\r
[data-cm-actions]{display:flex;flex-wrap:wrap;row-gap:var(--cm-s2);gap:var(--cm-s2);margin-top:var(--cm-s4);}\r
\r
/* ── 表单控件：focus 用光晕而不是只换边框色 ── */\r
[data-cm-input],[data-cm-select]{background:var(--cm-base);border:1px solid var(--cm-line-strong);\r
  border-radius:var(--cm-r-sm);color:inherit;padding:5px 9px;font-size:var(--cm-f-sm);font-family:inherit;\r
  outline:none;box-sizing:border-box;\r
  transition:border-color var(--cm-fast) var(--cm-ease),box-shadow var(--cm-fast) var(--cm-ease);}\r
[data-cm-input]:focus,[data-cm-select]:focus{border-color:var(--cm-accent);box-shadow:var(--cm-ring);}\r
[data-cm-form]{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));\r
  gap:var(--cm-s3) var(--cm-s4);align-items:end;max-width:1000px;}\r
[data-cm-sec]{grid-column:1 / -1;margin:var(--cm-s5) 0 var(--cm-s1);font-size:var(--cm-f-xs);font-weight:650;\r
  color:var(--cm-text-dim);letter-spacing:.04em;text-transform:uppercase;}\r
[data-cm-field]{display:flex;flex-direction:column;gap:var(--cm-s1);min-width:0;}\r
[data-cm-field] label{font-size:var(--cm-f-xs);color:var(--cm-text-dim);}\r
[data-cm-checkline]{display:inline-flex;align-items:center;gap:var(--cm-s2);\r
  font-size:var(--cm-f-xs);color:var(--cm-text-2);cursor:pointer;margin-top:var(--cm-s2);}\r
\r
/* ── 待确认区 ── */\r
[data-cm-pending]{flex:none;border-top:1px solid var(--cm-line);background:var(--cm-layer-2);\r
  max-height:34vh;overflow:auto;}\r
[data-cm-phead]{display:flex;align-items:center;gap:var(--cm-s3);padding:var(--cm-s3) var(--cm-s6);\r
  font-size:var(--cm-f-sm);font-weight:650;}\r
[data-cm-prow]{display:flex;align-items:center;gap:var(--cm-s4);padding:var(--cm-s2) var(--cm-s6);\r
  border-top:1px solid var(--cm-line-soft);\r
  transition:background-color var(--cm-fast) var(--cm-ease);}\r
[data-cm-prow]:hover{background:var(--cm-hover);}\r
[data-cm-psummary]{flex:1;min-width:0;font-size:var(--cm-f-sm);}\r
[data-cm-pexpiry]{font-size:var(--cm-f-xs);color:var(--cm-text-dim);font-variant-numeric:tabular-nums;}\r
\r
/* 预演清单：确认之前把「会发生什么」摊开，危险项与保险项用不同色调区分 */\r
[data-cm-plan]{margin-top:var(--cm-s2);display:flex;flex-direction:column;gap:2px;\r
  font-size:var(--cm-f-xs);line-height:1.6;}\r
[data-cm-planitem]{color:var(--cm-text-2);}\r
[data-cm-planitem][data-tone='danger']{color:var(--cm-danger);}\r
[data-cm-planitem][data-tone='warn']{color:var(--cm-warn-text);}\r
[data-cm-planitem][data-tone='ok']{color:var(--cm-ok);}\r
[data-cm-planblock]{margin-top:var(--cm-s1);padding:2px 8px;border-radius:var(--cm-r-xs);\r
  color:var(--cm-warn-text);background:var(--cm-warn-soft);\r
  box-shadow:inset 0 0 0 1px var(--cm-warn-line);}\r
\r
/* ── 任务抽屉：长操作在地板上排队，进度与尾部输出都在这里 ── */\r
[data-cm-jobs]{flex:none;border-top:1px solid var(--cm-line);background:var(--cm-layer-2);\r
  max-height:32vh;overflow:auto;}\r
[data-cm-jhead]{display:flex;align-items:center;gap:var(--cm-s3);padding:var(--cm-s3) var(--cm-s6);\r
  font-size:var(--cm-f-sm);font-weight:650;}\r
[data-cm-jrow]{display:flex;align-items:center;gap:var(--cm-s3);padding:var(--cm-s2) var(--cm-s6);\r
  border-top:1px solid var(--cm-line-soft);}\r
[data-cm-jmain]{flex:1;min-width:0;font-size:var(--cm-f-sm);}\r
[data-cm-jlabel]{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\r
[data-cm-jmeta]{font-size:var(--cm-f-xs);color:var(--cm-text-dim);font-variant-numeric:tabular-nums;\r
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\r
[data-cm-jstate]{flex:none;font-size:var(--cm-f-xs);padding:1px 7px;border-radius:var(--cm-r-xs);\r
  color:var(--cm-text-2);background:var(--cm-surface);box-shadow:inset 0 0 0 1px var(--cm-line);}\r
[data-cm-jstate][data-tone='running']{color:var(--cm-accent);box-shadow:inset 0 0 0 1px var(--cm-accent-line);}\r
[data-cm-jstate][data-tone='failed']{color:var(--cm-danger);box-shadow:inset 0 0 0 1px var(--cm-danger-line);}\r
[data-cm-jstate][data-tone='done']{color:var(--cm-ok);box-shadow:inset 0 0 0 1px var(--cm-ok-line);}\r
[data-cm-jtail]{margin:0 var(--cm-s6) var(--cm-s3);max-height:22vh;}\r
\r
/* ── 时间窗切换（1h / 6h / 24h）：只在负载卡上用 ── */\r
[data-cm-range]{display:inline-flex;gap:2px;flex:none;}\r
[data-cm-rangeitem]{border:0;background:none;padding:0 4px;font:inherit;font-size:var(--cm-f-xs);\r
  color:var(--cm-text-dim);cursor:pointer;border-radius:var(--cm-r-xs);}\r
[data-cm-rangeitem][data-on]{color:var(--cm-accent);background:var(--cm-accent-soft);\r
  box-shadow:inset 0 0 0 1px var(--cm-accent-line);}\r
\r
/* ── 健康检查：状态徽章 + 最近几次输出 ── */\r
[data-cm-health]{margin-left:var(--cm-s2);padding:1px 7px;border-radius:var(--cm-r-xs);\r
  font-size:var(--cm-f-xs);font-weight:600;color:var(--cm-text-2);\r
  background:var(--cm-surface);box-shadow:inset 0 0 0 1px var(--cm-line);}\r
[data-cm-health][data-tone='healthy']{color:var(--cm-ok);background:var(--cm-ok-soft);\r
  box-shadow:inset 0 0 0 1px var(--cm-ok-line);}\r
[data-cm-health][data-tone='unhealthy']{color:var(--cm-danger);background:var(--cm-danger-soft);\r
  box-shadow:inset 0 0 0 1px var(--cm-danger-line);}\r
[data-cm-health][data-tone='starting']{color:var(--cm-warn-text);background:var(--cm-warn-soft);\r
  box-shadow:inset 0 0 0 1px var(--cm-warn-line);}\r
[data-cm-healthlog]{display:flex;flex-direction:column;gap:3px;font-size:var(--cm-f-xs);}\r
[data-cm-healthrow]{display:flex;gap:var(--cm-s2);align-items:baseline;min-width:0;\r
  color:var(--cm-text-2);}\r
[data-cm-healthrow][data-tone='bad']{color:var(--cm-danger);}\r
[data-cm-healthout]{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;\r
  font-family:var(--cm-mono);}\r
\r
/* ── 空态 / 提示条 ── */\r
[data-cm-empty]{padding:var(--cm-s7) var(--cm-s5);text-align:center;color:var(--cm-text-dim);\r
  font-size:var(--cm-f-sm);line-height:1.7;}\r
[data-cm-toast]{position:sticky;bottom:var(--cm-s4);margin:0 var(--cm-s6) var(--cm-s4);\r
  padding:var(--cm-s3) var(--cm-s4);border-radius:var(--cm-r-md);font-size:var(--cm-f-sm);line-height:1.5;\r
  background:var(--cm-layer-2);border:1px solid var(--cm-line-strong);\r
  box-shadow:var(--cm-shadow-lg);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);}\r
[data-cm-toast][data-bad]{border-color:var(--cm-danger-line);color:var(--cm-danger);}\r
[data-cm-warn]{color:var(--cm-warn-text);}\r
[data-cm-dim]{color:var(--cm-text-dim);}\r
\r
/* ── 胶囊标签 ── */\r
[data-cm-chips]{display:flex;gap:var(--cm-s2);flex-wrap:wrap;}\r
[data-cm-chip]{border:1px solid var(--cm-line-strong);border-radius:var(--cm-r-full);\r
  padding:3px 11px;font-size:var(--cm-f-xs);cursor:pointer;background:transparent;color:var(--cm-text-2);\r
  font-family:inherit;line-height:1.4;\r
  transition:background-color var(--cm-fast) var(--cm-ease),border-color var(--cm-fast) var(--cm-ease),\r
    color var(--cm-fast) var(--cm-ease);}\r
[data-cm-chip]:hover{background:var(--cm-hover);color:var(--cm-text);}\r
[data-cm-chip]:focus-visible{outline:none;box-shadow:var(--cm-ring);}\r
[data-cm-chip][data-on]{background:var(--cm-accent);border-color:transparent;color:var(--cm-on-accent);}\r
\r
/* ── 顶部导航：分段控件质感 ── */\r
[data-cm-nav]{display:flex;gap:2px;align-items:center;padding:3px;\r
  border-radius:var(--cm-r-md);background:var(--cm-layer-2);\r
  border:1px solid var(--cm-line-soft);box-shadow:var(--cm-inset-groove);}\r
[data-cm-nav] button{border:1px solid transparent;background:transparent;color:var(--cm-text-dim);\r
  font-family:inherit;font-size:var(--cm-f-sm);border-radius:var(--cm-r-sm);padding:5px 12px;cursor:pointer;\r
  line-height:1.4;\r
  transition:background-color var(--cm-fast) var(--cm-ease),color var(--cm-fast) var(--cm-ease),\r
    box-shadow var(--cm-fast) var(--cm-ease);}\r
[data-cm-nav] button:hover{background:var(--cm-hover);color:var(--cm-text);}\r
[data-cm-nav] button[data-on]{background:var(--cm-active);color:var(--cm-text);\r
  border-color:var(--cm-accent-line);box-shadow:var(--cm-glow-top),var(--cm-glow-accent);}\r
\r
/* ── compose 项目卡片 ── */\r
[data-cm-projgrid]{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:var(--cm-s3);}\r
[data-cm-projcard]{border:1px solid var(--cm-line-soft);border-radius:var(--cm-r-md);\r
  padding:var(--cm-s3) var(--cm-s4);cursor:pointer;background:var(--cm-surface);text-align:left;\r
  color:inherit;font-family:inherit;width:100%;box-shadow:var(--cm-shadow-sm);\r
  transition:background-color var(--cm-fast) var(--cm-ease),border-color var(--cm-fast) var(--cm-ease),\r
    box-shadow var(--cm-fast) var(--cm-ease),transform var(--cm-fast) var(--cm-ease);}\r
[data-cm-projcard]:hover{background:var(--cm-surface-hover);border-color:var(--cm-line-strong);\r
  box-shadow:var(--cm-shadow-md);transform:translateY(-1px);}\r
[data-cm-projcard][data-on]{border-color:var(--cm-accent-line);background:var(--cm-accent-soft);}\r
\r
/* ── 表格：独立边框 + 行 hover ── */\r
[data-cm-table]{width:100%;border-collapse:separate;border-spacing:0;font-size:var(--cm-f-sm);}\r
[data-cm-table] th{text-align:left;font-weight:650;font-size:var(--cm-f-xs);color:var(--cm-text-dim);\r
  padding:var(--cm-s2) var(--cm-s3);border-bottom:1px solid var(--cm-line-soft);\r
  white-space:nowrap;letter-spacing:.02em;}\r
[data-cm-table] td{padding:7px var(--cm-s3);border-bottom:1px solid var(--cm-line-soft);vertical-align:top;}\r
[data-cm-table] tbody tr{transition:background-color var(--cm-fast) var(--cm-ease);}\r
[data-cm-table] tbody tr:hover{background:var(--cm-hover);}\r
[data-cm-table] tbody tr:last-child td{border-bottom:0;}\r
\r
\r
[data-cm-netrow]{padding:var(--cm-s3) 0;border-top:1px solid var(--cm-line-soft);}\r
[data-cm-netrow]:first-of-type{border-top:0;}\r
[data-cm-editor]{width:100%;box-sizing:border-box;min-height:320px;resize:vertical;outline:none;\r
  background:var(--cm-base);color:inherit;border:1px solid var(--cm-line-strong);\r
  border-radius:var(--cm-r-md);padding:var(--cm-s3);\r
  font-family:var(--cm-mono);font-size:var(--cm-f-sm);line-height:1.6;\r
  transition:border-color var(--cm-fast) var(--cm-ease),box-shadow var(--cm-fast) var(--cm-ease);}\r
[data-cm-editor]:focus{border-color:var(--cm-accent);box-shadow:var(--cm-ring);}\r
[data-cm-logbox]{font-family:var(--cm-mono);font-size:var(--cm-f-sm);\r
  line-height:1.6;white-space:pre-wrap;word-break:break-all;max-height:360px;overflow:auto;\r
  background:var(--cm-base);border:1px solid var(--cm-line-soft);border-radius:var(--cm-r-md);\r
  padding:var(--cm-s3);margin:0;}\r
[data-cm-line]{display:flex;gap:var(--cm-s3);align-items:center;flex-wrap:wrap;}\r
\r
/* ── 状态标签：柔色底 + 同色描边 ── */\r
/* 容器视图的返回入口：跟普通 tab 同形，但更暗一档，读起来像「往回」 */\r
[data-cm-back]{margin-right:var(--cm-s3);color:var(--cm-text-dim);}\r
[data-cm-back]:hover{color:var(--cm-accent);}\r
[data-cm-tag]{font-size:var(--cm-f-xs);border-radius:var(--cm-r-full);padding:2px 8px;line-height:1.5;\r
  border:1px solid var(--cm-line-strong);white-space:nowrap;\r
  transition:border-color var(--cm-fast) var(--cm-ease),color var(--cm-fast) var(--cm-ease),\r
    background-color var(--cm-fast) var(--cm-ease);}\r
[data-cm-tag][data-ok]{border-color:var(--cm-ok-line);color:var(--cm-ok);background:var(--cm-ok-soft);}\r
[data-cm-tag][data-bad]{border-color:var(--cm-danger-line);color:var(--cm-danger);background:var(--cm-danger-soft);}\r
[data-cm-tag][data-warn]{border-color:var(--cm-warn-line);color:var(--cm-warn-text);background:var(--cm-warn-soft);}\r
[data-cm-hintbox]{font-size:var(--cm-f-sm);color:var(--cm-text-dim);margin-top:var(--cm-s2);line-height:1.6;}\r
/* ── Podman secret：名字一行，值永不回显 ── */\r
[data-cm-secrets]{display:flex;flex-direction:column;gap:var(--cm-s3);min-height:0;flex:1;}\r
[data-cm-srow]{display:flex;align-items:flex-start;gap:var(--cm-s2);padding:6px 0;\r
  border-top:1px solid var(--cm-line-soft);}\r
[data-cm-srow]:first-child{border-top:0;}\r
[data-cm-srow] [data-cm-btn]{flex:none;}\r
\r
/* ── Quadlet：一行一个 unit，状态点 + 文件 + 镜像 ── */\r
[data-cm-quadlet]{display:flex;flex-direction:column;gap:var(--cm-s3);min-height:0;flex:1;}\r
[data-cm-qrow]{display:flex;align-items:flex-start;gap:var(--cm-s2);padding:6px 0;\r
  border-top:1px solid var(--cm-line-soft);}\r
[data-cm-qrow]:first-child{border-top:0;}\r
[data-cm-qname]{font-size:var(--cm-f-sm);line-height:1.45;\r
  font-family:var(--cm-mono);word-break:break-all;}\r
[data-cm-qmeta]{font-size:var(--cm-f-xs);line-height:1.5;margin-top:1px;word-break:break-word;}\r
\r
/* ── 能力体检：一条一条列，状态点用 Dot，修复命令可复制 ── */\r
[data-cm-cap]{display:flex;flex-direction:column;gap:var(--cm-s3);min-height:0;flex:1;}\r
[data-cm-chipwrap]{display:flex;align-items:center;gap:var(--cm-s2);flex-wrap:wrap;}\r
[data-cm-capsum]{margin-bottom:var(--cm-s2);}\r
[data-cm-caplist]{display:flex;flex-direction:column;min-height:0;}\r
[data-cm-caprow]{display:flex;align-items:flex-start;gap:var(--cm-s2);\r
  padding:6px 0;border-top:1px solid var(--cm-line-soft);}\r
[data-cm-caprow]:first-child{border-top:0;}\r
[data-cm-capname]{font-size:var(--cm-f-sm);line-height:1.45;color:var(--cm-text);}\r
[data-cm-capdetail]{font-size:var(--cm-f-xs);line-height:1.5;margin-top:1px;word-break:break-word;}\r
[data-cm-caprow] [data-cm-btn]{flex:none;}\r
\r
/* ── 容器内网络排障：判读在上，原始输出折在下面 ── */\r
[data-cm-diag]{display:flex;flex-direction:column;gap:var(--cm-s3);min-height:0;flex:1;}\r
[data-cm-diaghost]{width:150px;flex:none;padding:4px 8px;font-size:var(--cm-f-sm);box-sizing:border-box;}\r
[data-cm-diagport]{width:72px;flex:none;padding:4px 8px;font-size:var(--cm-f-sm);box-sizing:border-box;}\r
[data-cm-dnotes]{display:flex;flex-direction:column;gap:var(--cm-s1);}\r
[data-cm-dnote]{font-size:var(--cm-f-sm);line-height:1.5;padding:5px var(--cm-s2);\r
  border-left:2px solid var(--cm-line-strong);color:var(--cm-text);}\r
[data-cm-dnote][data-level='warn']{border-left-color:var(--cm-danger);color:var(--cm-danger);}\r
[data-cm-dnote][data-level='ok']{border-left-color:var(--cm-accent);}\r
[data-cm-dnote][data-level='unknown']{border-left-color:var(--cm-line-strong);color:var(--cm-text-dim);}\r
[data-cm-dsecs]{display:flex;flex-direction:column;gap:var(--cm-s1);min-height:0;}\r
[data-cm-dsec]{border:1px solid var(--cm-line-soft);border-radius:var(--cm-r-sm);\r
  background:var(--cm-layer-2);overflow:hidden;}\r
[data-cm-dsec] summary{cursor:pointer;padding:5px var(--cm-s2);font-size:var(--cm-f-sm);\r
  color:var(--cm-text);list-style:none;}\r
[data-cm-dsec] summary::-webkit-details-marker{display:none;}\r
[data-cm-dsec] summary::before{content:'▸';display:inline-block;width:12px;\r
  color:var(--cm-text-dim);transition:transform var(--cm-fast) var(--cm-ease);}\r
[data-cm-dsec][open] summary::before{transform:rotate(90deg);}\r
[data-cm-dout]{margin:0;padding:var(--cm-s2);border-top:1px solid var(--cm-line-soft);\r
  font-family:var(--cm-mono);font-size:var(--cm-f-xs);\r
  line-height:1.55;white-space:pre-wrap;word-break:break-word;color:var(--cm-text);\r
  max-height:280px;overflow:auto;}\r
\r
/* ── 容器内文件：左边目录树，右边编辑器（窄屏上下堆） ── */\r
[data-cm-files]{display:flex;flex-direction:column;gap:var(--cm-s3);min-height:0;flex:1;}\r
[data-cm-fhead]{display:flex;align-items:center;gap:var(--cm-s2);flex-wrap:wrap;}\r
[data-cm-crumbs]{display:flex;align-items:center;gap:2px;flex:1;min-width:0;flex-wrap:wrap;\r
  font-family:var(--cm-mono);font-size:var(--cm-f-sm);}\r
[data-cm-crumb]{border:0;background:none;color:var(--cm-text-dim);cursor:pointer;\r
  padding:2px 5px;border-radius:var(--cm-r-xs);font:inherit;\r
  transition:background-color var(--cm-fast) var(--cm-ease),color var(--cm-fast) var(--cm-ease);}\r
[data-cm-crumb]:hover{background:var(--cm-hover);color:var(--cm-text);}\r
[data-cm-crumb]:focus-visible{outline:none;box-shadow:var(--cm-ring);}\r
[data-cm-crumbsep]{color:var(--cm-text-dim);opacity:.6;}\r
[data-cm-facts]{display:flex;align-items:center;gap:var(--cm-s2);flex-wrap:wrap;justify-content:flex-end;}\r
[data-cm-btn][data-cm-compact]{padding:3px 8px;font-size:var(--cm-f-xs);}\r
[data-cm-input][data-cm-fnew]{width:132px;flex:none;padding:4px 8px;font-size:var(--cm-f-sm);box-sizing:border-box;}\r
[data-cm-fgrid]{display:flex;gap:var(--cm-s4);min-height:0;flex:1;align-items:flex-start;}\r
[data-cm-fcol]{flex:0 0 300px;min-width:0;display:flex;flex-direction:column;\r
  border:1px solid var(--cm-line-soft);border-radius:var(--cm-r-md);background:var(--cm-layer-2);\r
  overflow:hidden;max-height:520px;}\r
[data-cm-flist]{overflow:auto;min-height:0;}\r
[data-cm-frow]{display:flex;align-items:center;gap:var(--cm-s2);padding:4px var(--cm-s2);\r
  border-bottom:1px solid var(--cm-line-soft);\r
  transition:background-color var(--cm-fast) var(--cm-ease);}\r
[data-cm-frow]:last-child{border-bottom:0;}\r
[data-cm-frow]:hover{background:var(--cm-surface-hover);}\r
[data-cm-frow][data-on]{background:var(--cm-accent-soft);}\r
[data-cm-fopen]{display:flex;align-items:center;gap:var(--cm-s2);border:0;background:none;\r
  color:inherit;font:inherit;cursor:pointer;flex:1;min-width:0;text-align:left;padding:0;}\r
[data-cm-fopen]:focus-visible{outline:none;box-shadow:var(--cm-ring);border-radius:var(--cm-r-xs);}\r
[data-cm-ficon]{flex:none;width:12px;color:var(--cm-text-dim);font-size:var(--cm-f-xs);}\r
[data-cm-ficon][data-kind='dir']{color:var(--cm-accent);}\r
[data-cm-fname]{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--cm-f-sm);}\r
[data-cm-fsize]{flex:none;color:var(--cm-text-dim);font-size:var(--cm-f-xs);\r
  font-variant-numeric:tabular-nums;}\r
[data-cm-feditor]{flex:1;min-width:0;display:flex;flex-direction:column;gap:var(--cm-s2);\r
  border:1px solid var(--cm-line-soft);border-radius:var(--cm-r-md);background:var(--cm-layer-2);\r
  padding:var(--cm-s3);min-height:0;}\r
[data-cm-feh]{display:flex;align-items:center;gap:var(--cm-s2);flex-wrap:wrap;}\r
[data-cm-fename]{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;\r
  font-family:var(--cm-mono);font-size:var(--cm-f-sm);}\r
[data-cm-ftext]{flex:1;min-height:240px;resize:vertical;width:100%;box-sizing:border-box;\r
  background:var(--cm-base);border:1px solid var(--cm-line-strong);border-radius:var(--cm-r-sm);\r
  color:inherit;font-family:var(--cm-mono);font-size:var(--cm-f-sm);\r
  line-height:1.55;padding:var(--cm-s2);outline:none;\r
  transition:border-color var(--cm-fast) var(--cm-ease),box-shadow var(--cm-fast) var(--cm-ease);}\r
[data-cm-ftext]:focus{border-color:var(--cm-accent);box-shadow:var(--cm-ring);}\r
@media (max-width:900px){\r
  [data-cm-fgrid]{flex-direction:column;}\r
  [data-cm-fcol]{flex:none;width:100%;max-height:340px;}\r
}\r
\r
/* ── 终端 ── */\r
[data-cm-term-wrap]{display:flex;flex-direction:column;min-height:0;gap:var(--cm-s2);}\r
[data-cm-term-bar]{display:flex;align-items:center;gap:var(--cm-s2);flex-wrap:wrap;}\r
[data-cm-term-bar-group]{display:inline-flex;align-items:center;gap:1px;\r
  border:1px solid var(--cm-line-strong);border-radius:var(--cm-r-sm);\r
  background:var(--cm-surface);overflow:hidden;}\r
[data-cm-term-bar-group]>button{border:0;background:transparent;color:var(--cm-text-dim);\r
  font:inherit;font-size:var(--cm-f-sm);line-height:1;padding:5px 8px;cursor:pointer;\r
  transition:background-color var(--cm-fast) var(--cm-ease),color var(--cm-fast) var(--cm-ease);}\r
[data-cm-term-bar-group]>button+button{border-left:1px solid var(--cm-line-soft);}\r
[data-cm-term-bar-group]>button:hover:not([disabled]){background:var(--cm-hover);color:var(--cm-text);}\r
[data-cm-term-bar-group]>button[disabled]{opacity:.4;cursor:not-allowed;}\r
[data-cm-term-bar-group]>[data-cm-term-size]{min-width:34px;text-align:center;\r
  font-variant-numeric:tabular-nums;color:var(--cm-text);cursor:default;font-size:var(--cm-f-sm);padding:5px 2px;}\r
[data-cm-term]{position:relative;height:clamp(260px,60vh,560px);min-height:0;\r
  border:1px solid var(--cm-line-strong);border-radius:var(--cm-r-md);\r
  padding:6px 4px 6px 8px;background:var(--cm-base);overflow:hidden;\r
  box-shadow:var(--cm-shadow-sm);\r
  transition:border-color var(--cm-fast) var(--cm-ease),box-shadow var(--cm-fast) var(--cm-ease);}\r
[data-cm-term]:focus-within{border-color:var(--cm-accent-line);\r
  box-shadow:var(--cm-shadow-md),0 0 0 1px var(--cm-accent-line);}\r
[data-cm-term] .xterm{height:100%;}\r
[data-cm-term] .xterm-viewport{background:transparent!important;}\r
[data-cm-term] .xterm-screen{cursor:text;}\r
/* 连接中 / 断线时浮一层，不用滚回顶部找按钮 */\r
[data-cm-term-overlay]{position:absolute;inset:0;z-index:10;display:flex;\r
  flex-direction:column;align-items:center;justify-content:center;gap:var(--cm-s3);\r
  padding:var(--cm-s4);text-align:center;\r
  background:color-mix(in srgb,var(--cm-base) 86%,transparent);\r
  backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);}\r
[data-cm-term-overlay][data-bad]{background:color-mix(in srgb,var(--cm-danger-soft) 45%,var(--cm-base));}\r
[data-cm-term-overlay] [data-cm-overlay-title]{font-size:var(--cm-f-md);font-weight:650;color:var(--cm-text);}\r
[data-cm-term-overlay] [data-cm-overlay-msg]{font-size:var(--cm-f-sm);color:var(--cm-text-dim);\r
  max-width:46ch;line-height:1.6;word-break:break-word;}\r
/* 全屏：铺到视口上，Esc 退出 */\r
[data-cm-term-wrap][data-cm-full]{position:fixed;inset:0;z-index:9000;\r
  background:var(--cm-base);padding:var(--cm-s4);gap:var(--cm-s3);}\r
[data-cm-term-wrap][data-cm-full] [data-cm-term]{flex:1;height:auto;}\r
[data-cm-term-wrap][data-cm-full]::after{content:'Esc 退出全屏';position:absolute;\r
  right:var(--cm-s5);bottom:var(--cm-s3);font-size:var(--cm-f-xs);color:var(--cm-text-dim);\r
  pointer-events:none;}\r
\r
/* ── 活动日志 ── */\r
[data-cm-audit]{display:flex;flex-direction:column;gap:1px;}\r
[data-cm-audit-row]{display:grid;grid-template-columns:88px 54px minmax(80px,0.9fr) minmax(90px,1fr) minmax(140px,1.6fr) 70px;\r
  gap:var(--cm-s3);padding:6px var(--cm-s3);border-radius:var(--cm-r-sm);font-size:var(--cm-f-sm);\r
  align-items:center;min-width:0;transition:background-color var(--cm-fast) var(--cm-ease);}\r
[data-cm-audit-row]>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\r
[data-cm-audit-row]:hover{background:var(--cm-hover);}\r
[data-cm-audit-row][data-head]{font-weight:650;color:var(--cm-text-dim);\r
  border-bottom:1px solid var(--cm-line);border-radius:0;position:sticky;top:0;\r
  background:var(--cm-base);z-index:1;}\r
[data-cm-audit-row][data-bad]{color:var(--cm-danger);}\r
[data-cm-audit-row][data-bad] span:last-child{font-weight:600;}\r
[data-cm-audit-tag]{font-family:var(--cm-mono);font-size:var(--cm-f-xs);\r
  padding:1px 6px;border:1px solid var(--cm-line);border-radius:var(--cm-r-sm);\r
  color:var(--cm-text-dim);}\r
[data-cm-audit-tag][data-panel]{border-color:var(--cm-ok-line);color:var(--cm-ok);background:var(--cm-ok-soft);}\r
\r
/* ── 端口胶囊：能点开的那种 ── */\r
a[data-cm-portpill]{text-decoration:none;}\r
a[data-cm-portpill]:hover{background:var(--cm-accent);color:var(--cm-on-accent);}\r
[data-cm-portext]{margin-left:3px;font-size:var(--cm-f-xs);opacity:.85;}\r
\r
/* 退出码后面跟一个短标签（SIGKILL / SIGSEGV），完整解释留在 title 里 */\r
[data-cm-exitshort]{font-style:normal;margin-left:5px;font-size:var(--cm-f-xs);\r
  opacity:.85;letter-spacing:.02em;}\r
\r
/* ── 窄屏（≤600px）：只修会溢出、会被裁的地方，不动信息密度 ── */\r
@media (max-width:600px){\r
  /* tab 栏：不换行、可横滚，别把四个标签竖着堆起来 */\r
  [data-cm-tabs]{overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;}\r
  [data-cm-tabs]::-webkit-scrollbar{display:none;}\r
  /* 容器行：允许折行，长镜像名不撑破 */\r
  [data-cm-row]{flex-wrap:wrap;row-gap:3px;}\r
  [data-cm-row]>*{min-width:0;}\r
  /* 宿主信息两块并排 → 单列 */\r
  [data-cm-host]{grid-template-columns:1fr;}\r
  /* 活动日志六列挤不下：只留 时间/动作/说明 三列，其余藏掉，表头同规则对齐 */\r
  [data-cm-audit-row]{grid-template-columns:64px 1fr auto;}\r
  [data-cm-audit-row]>span:nth-child(2),\r
  [data-cm-audit-row]>span:nth-child(4),\r
  [data-cm-audit-row]>span:nth-child(6){display:none;}\r
  /* 窄屏触控目标放大：可点元素统一过 24px 底线 */\r
  [data-cm-btn]{min-height:32px;}\r
  [data-cm-chip]{min-height:30px;}\r
  [data-cm-tab]{min-height:36px;}\r
}\r
/* 中间断点（≤700px）：双栏 body 转单栏，列表占上半、详情占下半 ——\r
   600-900px 区间的 detail 不再被 300px 左栏挤到只剩几百像素 */\r
@media (max-width:700px){\r
  [data-cm-body]{flex-direction:column;}\r
  [data-cm-list]{width:100%;max-height:42%;border-right:0;\r
    border-bottom:1px solid var(--cm-line-soft);}\r
  [data-cm-dbody]{padding:var(--cm-s3) var(--cm-s4) var(--cm-s5);}\r
}\r
@container (max-width:700px){\r
  [data-cm-body]{flex-direction:column;}\r
  [data-cm-list]{width:100%;max-height:42%;border-right:0;\r
    border-bottom:1px solid var(--cm-line-soft);}\r
  [data-cm-top],[data-cm-nav]{flex-wrap:wrap;}\r
}\r
\r
/* ═══ Obsidian Glass HUD：新增部件的材质与刻度 ═══ */\r
\r
/* 主按钮样式已并入基线段 data-primary（原来这里有一份后置覆盖，维护会漂移）。 */\r
\r
/* 刷新按钮的 4 秒脉冲环：和数据刷新同一个节拍，不是装饰动画 */\r
[data-cm-pulsedot]{position:relative;width:6px;height:6px;flex:none;border-radius:var(--cm-r-full);\r
  background:var(--cm-ok);box-shadow:var(--cm-glow-ok);}\r
[data-cm-pulsedot]::after{content:'';position:absolute;inset:-2px;border-radius:inherit;\r
  border:1px solid var(--cm-ok);opacity:0;animation:cm-pulse 4s var(--cm-ease) infinite;}\r
@keyframes cm-pulse{\r
  0%{opacity:.5;transform:scale(.72);}\r
  45%{opacity:0;transform:scale(1.55);}\r
  100%{opacity:0;transform:scale(1.55);}}\r
\r
/* 待确认计数：0 条时是灰字，有货才点亮成琥珀胶囊 —— 别用常亮的红点逼人习惯警报 */\r
[data-cm-pendingbadge]{color:var(--cm-text-dim);}\r
[data-cm-pendingbadge][data-on]{margin-left:6px;padding:0 7px;border-radius:var(--cm-r-xs);\r
  color:var(--cm-warn);font-weight:600;background:var(--cm-warn-soft);\r
  box-shadow:inset 0 0 0 1px var(--cm-warn-line);}\r
\r
/* 任务计数：跟待确认同一个规矩 —— 没活儿的时候是一句话，有活儿才点亮 */\r
[data-cm-jobbadge]{color:var(--cm-text-dim);border:0;background:none;font:inherit;\r
  padding:0;cursor:pointer;}\r
[data-cm-jobbadge][data-on]{margin-left:6px;padding:0 7px;border-radius:var(--cm-r-xs);\r
  color:var(--cm-accent);font-weight:600;background:var(--cm-accent-soft);\r
  box-shadow:inset 0 0 0 1px var(--cm-accent-line);}\r
\r
/* ── Bento：宿主三格遥测（负载 / 内存 / 主盘） ── */\r
[data-cm-bento]{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--cm-s3);\r
  margin-top:var(--cm-s1);}\r
[data-cm-tile]{position:relative;border:var(--cm-hairline);border-radius:var(--cm-r-sm);\r
  background:var(--cm-layer-2);padding:var(--cm-s3);min-width:0;overflow:hidden;}\r
[data-cm-tilehead]{display:flex;align-items:center;gap:6px;font-size:var(--cm-f-xs);\r
  color:var(--cm-text-dim);letter-spacing:.04em;}\r
[data-cm-tileicon]{display:flex;color:var(--cm-accent);opacity:.85;}\r
[data-cm-big]{font-size:var(--cm-f-2xl);font-weight:600;line-height:1.15;margin-top:4px;\r
  font-variant-numeric:tabular-nums;letter-spacing:-.02em;}\r
[data-cm-bigunit]{font-size:var(--cm-f-md);font-weight:500;color:var(--cm-text-2);margin-left:1px;}\r
[data-cm-tilesub]{font-size:var(--cm-f-xs);color:var(--cm-text-2);margin-top:2px;\r
  font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}\r
[data-cm-hint]{font-size:var(--cm-f-xs);color:var(--cm-text-dim);}\r
\r
/* 负载折线：线细、面积淡，最后一点标一个实心圆（当前值） */\r
[data-cm-spark]{display:block;width:100%;height:28px;margin-top:var(--cm-s2);}\r
[data-cm-spark-area]{fill:var(--cm-accent-soft);stroke:none;}\r
[data-cm-spark-line]{fill:none;stroke:var(--cm-accent);stroke-width:1.5;\r
  stroke-linejoin:round;stroke-linecap:round;}\r
[data-cm-spark-dot]{fill:var(--cm-accent);}\r
\r
/* ── 三格信息矩阵（面板 / 危险操作 / AI） ── */\r
[data-cm-matrix]{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--cm-s3);}\r
[data-cm-cell]{border:var(--cm-hairline);border-radius:var(--cm-r-sm);\r
  background:var(--cm-layer-2);padding:var(--cm-s3);min-width:0;}\r
[data-cm-cellhead]{display:flex;align-items:center;gap:6px;font-size:var(--cm-f-sm);\r
  margin-bottom:var(--cm-s1);}\r
[data-cm-cellhead] strong{font-weight:600;}\r
[data-cm-cellbody]{font-size:var(--cm-f-xs);color:var(--cm-text-2);line-height:1.65;}\r
\r
/* ── 节点：两张子卡 + 等宽技术徽章 ── */\r
[data-cm-nodes]{display:grid;grid-template-columns:repeat(2,1fr);gap:var(--cm-s3);}\r
[data-cm-nodecard]{border:var(--cm-hairline);border-radius:var(--cm-r-sm);\r
  background:var(--cm-layer-2);padding:var(--cm-s3);min-width:0;}\r
[data-cm-nodehead]{display:flex;align-items:center;gap:6px;font-size:var(--cm-f-sm);\r
  margin-bottom:var(--cm-s1);}\r
[data-cm-tech]{display:flex;flex-wrap:wrap;gap:4px;}\r
[data-cm-tip]{font-family:var(--cm-mono);font-size:var(--cm-f-xs);\r
  line-height:1.7;padding:0 6px;border-radius:var(--cm-r-xs);\r
  border:1px solid var(--cm-line-soft);background:var(--cm-layer-2);\r
  color:var(--cm-text-2);white-space:nowrap;}\r
\r
/* 配置页的分段控件：同一套凹槽 + 亮药丸语言 */\r
[data-cm-seg]{display:inline-flex;gap:2px;padding:3px;margin-bottom:var(--cm-s4);\r
  border-radius:var(--cm-r-md);background:var(--cm-layer-2);\r
  border:1px solid var(--cm-line-soft);box-shadow:var(--cm-inset-groove);}\r
[data-cm-segitem][data-active]{background:var(--cm-active);color:var(--cm-text);\r
  box-shadow:var(--cm-glow-top);}\r
\r
/* 窄屏：三格与两格全部退成单列，别横向挤成一坨 */\r
@media (max-width:600px){\r
  [data-cm-bento],[data-cm-matrix],[data-cm-nodes]{grid-template-columns:1fr;}\r
}\r
/* ── 骨架：首屏读取时的占位，shimmer 全部用主题令牌调色 ── */\r
[data-cm-skeleton]{display:flex;flex-direction:column;gap:var(--cm-s2);padding:var(--cm-s3);}\r
[data-cm-skeleton]>div{height:46px;border-radius:var(--cm-r-sm);\r
  background:linear-gradient(90deg,var(--cm-hover) 25%,var(--cm-surface-hover) 50%,var(--cm-hover) 75%);\r
  background-size:200% 100%;animation:cm-shimmer 1.4s linear infinite;}\r
[data-cm-skeleton]>div:nth-child(2){animation-delay:.12s;}\r
[data-cm-skeleton]>div:nth-child(3){animation-delay:.24s;}\r
@keyframes cm-shimmer{0%{background-position:200% 0;}100%{background-position:-200% 0;}}\r
\r
/* ── 遥测轻闪：数字变化时 DOM 重建（key=值），动画重放一次提示「更新了」 ── */\r
[data-cm-big]{animation:cm-tick .6s var(--cm-ease);}\r
@keyframes cm-tick{from{opacity:.35;}to{opacity:1;}}\r
\r
/* ── 系统监控页：沿用 Obsidian Glass 令牌与 Bento 材质 ── */\r
[data-cm-mon]{display:flex;flex-direction:column;gap:var(--cm-s4);min-height:0;}\r
[data-cm-mon-head]{margin-bottom:0;}\r
[data-cm-mon] [data-cm-card]{margin-bottom:0;}\r
[data-cm-mon-kpis]{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--cm-s3);}\r
[data-cm-mon-trends]{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:var(--cm-s3);margin-top:var(--cm-s2);}\r
[data-cm-mon-grid]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--cm-s4);align-items:start;}\r
[data-cm-mon-link]{border:0;background:transparent;color:var(--cm-accent);cursor:pointer;\r
  font-family:inherit;font-size:var(--cm-f-xs);font-weight:500;padding:1px 4px;border-radius:var(--cm-r-xs);\r
  transition:background-color var(--cm-fast) var(--cm-ease);}\r
[data-cm-mon-link]:hover{background:var(--cm-accent-soft);}\r
[data-cm-mon-swap]{margin-top:var(--cm-s2);padding-top:var(--cm-s2);border-top:1px solid var(--cm-line-soft);\r
  font-size:var(--cm-f-xs);font-variant-numeric:tabular-nums;}\r
[data-cm-mon-psistate][data-tone='on']{color:var(--cm-ok);}\r
[data-cm-mon-psistate][data-tone='warn']{color:var(--cm-warn-text);}\r
[data-cm-mon-psistate][data-tone='bad']{color:var(--cm-danger);}\r
[data-cm-mon-psistate][data-tone='off']{color:var(--cm-text-dim);}\r
[data-cm-mon-psilist]{display:flex;flex-direction:column;gap:3px;margin-top:var(--cm-s2);}\r
[data-cm-mon-psirow]{display:flex;align-items:center;justify-content:space-between;gap:var(--cm-s2);\r
  font-size:var(--cm-f-xs);font-variant-numeric:tabular-nums;}\r
[data-cm-mon-psilabel]{color:var(--cm-text-dim);}\r
[data-cm-mon-psival]{color:var(--cm-text-2);}\r
[data-cm-mon-cores]{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:var(--cm-s2);margin-top:var(--cm-s2);}\r
[data-cm-mon-core]{border:var(--cm-hairline);border-radius:var(--cm-r-sm);background:var(--cm-layer-2);\r
  padding:var(--cm-s2);font-size:var(--cm-f-xs);font-variant-numeric:tabular-nums;}\r
[data-cm-mon-list]{display:flex;flex-direction:column;gap:var(--cm-s2);margin-top:var(--cm-s2);}\r
[data-cm-mon-diskrow]{padding:var(--cm-s2) 0;border-top:1px solid var(--cm-line-soft);}\r
[data-cm-mon-diskrow]:first-child{border-top:0;padding-top:0;}\r
[data-cm-mon-kblock]{display:flex;flex-direction:column;gap:4px;}\r
[data-cm-mon-krow]{display:flex;align-items:center;gap:var(--cm-s2);padding:5px 0;\r
  border-top:1px solid var(--cm-line-soft);font-size:var(--cm-f-xs);font-variant-numeric:tabular-nums;}\r
[data-cm-mon-krow]:first-child{border-top:0;padding-top:0;}\r
[data-cm-mon-errlist]{display:flex;flex-direction:column;margin-top:var(--cm-s2);padding:var(--cm-s2);\r
  border:var(--cm-hairline);border-radius:var(--cm-r-sm);background:var(--cm-layer-2);}\r
[data-cm-mon-alert]{font-size:var(--cm-f-xs);padding:0 6px;border-radius:var(--cm-r-xs);white-space:nowrap;font-weight:500;}\r
[data-cm-mon-alert][data-tone='bad']{color:var(--cm-danger);background:var(--cm-danger-soft);border:1px solid var(--cm-danger-line);}\r
[data-cm-mon-alert][data-tone='warn']{color:var(--cm-warn-text);background:var(--cm-warn-soft);border:1px solid var(--cm-warn-line);}\r
[data-cm-mon-mount]{font-weight:600;color:var(--cm-text);word-break:break-all;}\r
[data-cm-mon-role]{font-size:var(--cm-f-xs);padding:0 6px;border-radius:var(--cm-r-xs);\r
  color:var(--cm-accent);background:var(--cm-accent-soft);border:1px solid var(--cm-accent-line);white-space:nowrap;}\r
[data-cm-mon-meta]{font-size:var(--cm-f-xs);margin-top:2px;font-variant-numeric:tabular-nums;word-break:break-word;}\r
[data-cm-mon-sub]{margin-top:var(--cm-s3);padding-top:var(--cm-s3);border-top:1px solid var(--cm-line-soft);}\r
[data-cm-mon-iorow]{display:flex;align-items:center;gap:var(--cm-s2);flex-wrap:wrap;padding:4px 0;\r
  font-size:var(--cm-f-xs);font-variant-numeric:tabular-nums;}\r
[data-cm-mon-hotrow]{width:100%;text-align:left;border:var(--cm-hairline);border-radius:var(--cm-r-sm);\r
  background:var(--cm-layer-2);color:inherit;padding:var(--cm-s2) var(--cm-s3);cursor:pointer;font-family:inherit;\r
  font-size:var(--cm-f-sm);transition:background-color var(--cm-fast) var(--cm-ease),border-color var(--cm-fast) var(--cm-ease);}\r
[data-cm-mon-hotrow]:hover{background:var(--cm-surface-hover);border-color:var(--cm-line-strong);}\r
[data-cm-mon-hotmain]{display:flex;flex-direction:column;gap:4px;}\r
[data-cm-mon-thermrow]{display:flex;align-items:center;gap:var(--cm-s2);padding:6px 0;\r
  border-top:1px solid var(--cm-line-soft);font-size:var(--cm-f-sm);font-variant-numeric:tabular-nums;}\r
[data-cm-mon-thermrow]:first-child{border-top:0;padding-top:0;}\r
[data-cm-mon-temp]{font-weight:600;}\r
[data-cm-mon-temp][data-tone='on']{color:var(--cm-ok);}\r
[data-cm-mon-temp][data-tone='warn']{color:var(--cm-warn-text);}\r
[data-cm-mon-temp][data-tone='bad']{color:var(--cm-danger);}\r
@media (max-width:1100px){\r
  [data-cm-mon-kpis]{grid-template-columns:repeat(2,minmax(0,1fr));}\r
}\r
@media (max-width:900px){\r
  [data-cm-mon-grid]{grid-template-columns:1fr;}\r
}\r
@media (max-width:600px){\r
  [data-cm-mon-kpis],[data-cm-mon-grid],[data-cm-mon-trends]{grid-template-columns:1fr;}\r
}\r
@container (max-width:700px){\r
  [data-cm-mon-kpis],[data-cm-mon-grid]{grid-template-columns:1fr;}\r
}\r
\r
/* ── nftables 防火墙只读视图 ── */\r
[data-cm-fw]{display:flex;flex-direction:column;gap:var(--cm-s3);min-height:0;}\r
[data-cm-fw] [data-cm-card]{margin-bottom:0;}\r
[data-cm-fw-policies]{display:flex;align-items:center;gap:var(--cm-s2);flex-wrap:wrap;margin-top:var(--cm-s2);}\r
[data-cm-fw-policy]{display:inline-flex;align-items:center;gap:6px;padding:2px 8px;border-radius:var(--cm-r-xs);\r
  border:var(--cm-hairline);background:var(--cm-layer-2);font-size:var(--cm-f-xs);color:var(--cm-text-2);white-space:nowrap;}\r
[data-cm-fw-policy][data-tone='warn']{border-color:var(--cm-warn-line);background:var(--cm-warn-soft);color:var(--cm-warn-text);}\r
[data-cm-fw-toolbar]{display:flex;align-items:center;gap:var(--cm-s2);flex-wrap:wrap;margin-top:var(--cm-s3);}\r
[data-cm-fw-search]{flex:1 1 220px;min-width:160px;}\r
[data-cm-fw-hits]{display:flex;flex-direction:column;gap:6px;margin-top:var(--cm-s2);}\r
[data-cm-fw-hitrow]{width:100%;text-align:left;cursor:pointer;font-family:inherit;color:inherit;\r
  padding:6px var(--cm-s3);border:var(--cm-hairline);border-radius:var(--cm-r-sm);background:var(--cm-layer-2);\r
  display:flex;align-items:center;gap:var(--cm-s2);flex-wrap:wrap;font-size:var(--cm-f-xs);font-variant-numeric:tabular-nums;\r
  transition:background-color var(--cm-fast) var(--cm-ease),border-color var(--cm-fast) var(--cm-ease);}\r
[data-cm-fw-hitrow]:hover{background:var(--cm-surface-hover);border-color:var(--cm-line-strong);}\r
[data-cm-fw-tables]{display:flex;flex-direction:column;gap:var(--cm-s2);}\r
[data-cm-fw-table]{margin-bottom:0;}\r
[data-cm-fw-summary]{display:inline-flex;align-items:center;gap:var(--cm-s2);flex-wrap:wrap;width:calc(100% - 18px);vertical-align:middle;}\r
[data-cm-fw-owner]{font-size:var(--cm-f-xs);padding:0 6px;border-radius:var(--cm-r-xs);white-space:nowrap;\r
  border:1px solid var(--cm-line-soft);background:var(--cm-layer-2);color:var(--cm-text-2);}\r
[data-cm-fw-owner][data-owner='container']{color:var(--cm-accent);background:var(--cm-accent-soft);border-color:var(--cm-accent-line);}\r
[data-cm-fw-owner][data-owner='other']{color:var(--cm-warn-text);background:var(--cm-warn-soft);border-color:var(--cm-warn-line);}\r
[data-cm-fw-tbody]{display:flex;flex-direction:column;gap:var(--cm-s2);margin-top:var(--cm-s2);}\r
[data-cm-fw-chain]{border:var(--cm-hairline);border-radius:var(--cm-r-sm);background:var(--cm-layer-2);padding:var(--cm-s2) var(--cm-s3);}\r
[data-cm-fw-chead]{margin-bottom:var(--cm-s2);}\r
[data-cm-fw-rules]{display:flex;flex-direction:column;gap:4px;}\r
[data-cm-fw-rule]{display:flex;align-items:baseline;gap:var(--cm-s2);padding:4px 0;\r
  border-top:1px solid var(--cm-line-soft);font-size:var(--cm-f-xs);font-variant-numeric:tabular-nums;}\r
[data-cm-fw-rule]:first-child{border-top:0;padding-top:0;}\r
[data-cm-fw-ruletext]{flex:1 1 auto;min-width:0;word-break:break-word;font-size:var(--cm-f-xs);color:var(--cm-text-2);line-height:1.5;}\r
[data-cm-fw-counter]{flex:none;font-size:var(--cm-f-xs);color:var(--cm-text-dim);white-space:nowrap;}\r
[data-cm-fw-verdict]{flex:none;font-family:var(--cm-mono);font-size:var(--cm-f-xs);padding:0 6px;border-radius:var(--cm-r-xs);\r
  border:1px solid var(--cm-line-soft);background:var(--cm-layer-2);color:var(--cm-text-2);white-space:nowrap;}\r
[data-cm-fw-verdict][data-tone='on']{color:var(--cm-ok);background:var(--cm-ok-soft);border-color:var(--cm-ok-line);}\r
[data-cm-fw-verdict][data-tone='warn']{color:var(--cm-warn-text);background:var(--cm-warn-soft);border-color:var(--cm-warn-line);}\r
[data-cm-fw-verdict][data-tone='bad']{color:var(--cm-danger);background:var(--cm-danger-soft);border-color:var(--cm-danger-line);}\r
[data-cm-fw-verdict][data-tone='accent']{color:var(--cm-accent);background:var(--cm-accent-soft);border-color:var(--cm-accent-line);}\r
[data-cm-fw-sets]{display:flex;flex-direction:column;gap:var(--cm-s1);}\r
[data-cm-fw-setelems]{display:flex;flex-wrap:wrap;gap:4px;margin-top:var(--cm-s2);}\r
@media (max-width:600px){\r
  [data-cm-fw-rule]{flex-wrap:wrap;}\r
}\r
\r
/* ── 尊重系统的降低动效偏好 ── */\r
@media (prefers-reduced-motion:reduce){\r
  [data-cm-page] *,[data-cm-page] *::before,[data-cm-page] *::after{\r
    transition-duration:.01ms!important;animation-duration:.01ms!important;\r
    animation-iteration-count:1!important;scroll-behavior:auto!important;}\r
}\r
`;

  // dsh-react:react
  var react_default = __dshRequire("react");

  // src/client-messages.json
  var client_messages_default = {
    容器台: "Containers",
    Podman: "Podman",
    LXC: "LXC",
    宿主网络: "Host network",
    系统监控: "System monitor",
    "完整监控 →": "Full monitor →",
    实时刷新开: "Live refresh on",
    已暂停刷新: "Live refresh paused",
    立即采样: "Sample now",
    采样中: "Sampling",
    "采样中…": "Sampling…",
    复制摘要: "Copy summary",
    宿主监控摘要已复制: "Host monitor summary copied",
    当前环境不支持剪贴板写入: "Clipboard write is not supported in this environment",
    "复制失败，请稍后重试": "Copy failed, please try again",
    "读不到宿主机监控数据：": "Failed to read host monitor metrics: ",
    "刷新受阻，正在退避重试：": "Refresh blocked, backing off: ",
    宿主机: "Host",
    "systemd 服务": "systemd service",
    "Podman 容器内": "Inside Podman container",
    "Docker 容器内": "Inside Docker container",
    容器内: "Inside container",
    "内核压力 PSI": "Kernel pressure (PSI)",
    运行时概况: "Runtime overview",
    宿主趋势: "Host trends",
    "1 分钟负载": "1-min load",
    "内存占用（%）": "Memory usage (%)",
    "CPU 占用（%）": "CPU usage (%)",
    "存储挂载与磁盘 IO": "Storage mounts & disk I/O",
    "没有可读的持久化挂载。": "No readable persistent mounts.",
    "块设备实时 IO（/proc/diskstats）": "Block device live I/O (/proc/diskstats)",
    容器资源热点: "Container resource hotspots",
    内核容量与网络总览: "Kernel capacity & network summary",
    "管理网卡 →": "Manage NICs →",
    "防火墙 →": "Firewall →",
    主网卡聚合吞吐: "Aggregate uplink throughput",
    "各接口无错包/丢包；单口详情与配置请前往「宿主网络 → 网卡」。": "No interface errors or drops; see Host network → Interface for per-NIC details.",
    "连接跟踪 conntrack": "Netfilter conntrack",
    "系统文件句柄（file-nr）": "Open file handles (file-nr)",
    "IPv4 路由转发（ip_forward）": "IPv4 forwarding (ip_forward)",
    已开启: "Enabled",
    硬件温度: "Hardware thermals",
    主机与插件运行时信息: "Host & plugin runtime details",
    型号: "Model",
    内核版本: "Kernel version",
    时区: "Timezone",
    "CPU 型号": "CPU model",
    指标来源: "Metric sources",
    "V8 堆 / RSS": "V8 heap / RSS",
    历史存储: "History store",
    "按 CPU": "By CPU",
    按内存: "By memory",
    各核: "Per core",
    收起各核: "Hide cores",
    平稳: "Healthy",
    轻微等待: "Mild stall",
    资源争用: "Contention",
    未开启: "Unavailable",
    "当前环境未暴露硬件温度传感器（虚拟机或容器内常见）。": "No thermal sensors exposed in this environment (common in VMs or containers).",
    "当前环境未暴露 /proc/pressure（内核未开启或权限受限）": "/proc/pressure is not exposed in this environment (disabled or restricted)",
    "当前没有运行中的容器，或各节点实时占用尚未回传。": "No running containers yet, or live stats are still loading.",
    "历史采样点不足（服务端每 30 秒落盘一次，稍等片刻即可出曲线）。": "Not enough history points yet (server records every 30s).",
    "正在读取宿主机内核指标…": "Reading host kernel metrics…",
    "正在建立差值基线…": "Calibrating baseline sample…",
    体检: "Health check",
    活动: "Activity",
    项目: "Projects",
    容器: "Container",
    镜像: "Images",
    卷: "Volumes",
    网络: "Network",
    Pod: "Pods",
    密钥: "Secret",
    Quadlet: "Quadlet",
    存储: "Storage",
    备份: "Back up",
    网卡: "Interface",
    路由: "Routes",
    DNS: "DNS",
    防火墙: "Firewall",
    诊断: "Diagnostics",
    概览: "Overview",
    新建: "Create",
    日志: "Logs",
    配置: "Configuration",
    终端: "Terminal",
    文件: "File",
    刷新: "Refresh",
    "读取中…": "Loading…",
    启动: "Start",
    停止: "Stop",
    重启: "Restart",
    删除: "Delete",
    创建: "Create",
    保存: "Save",
    取消: "Cancel",
    确认: "Confirm",
    重试: "Retry",
    关闭: "Off",
    开启: "Enable",
    下载: "Download",
    跟随: "Follow",
    暂停跟随: "Pause following",
    拉取: "Pull",
    拉取镜像: "Pull image",
    搜索: "Search",
    搜一下: "Search",
    登录: "Log in",
    恢复: "Restore",
    备份卷: "Back up volume",
    恢复卷: "Restore volume",
    导出: "Export",
    导入: "Import",
    快照: "Snapshot",
    克隆: "Clone",
    挂载: "Mount",
    回收站: "Trash",
    彻底删除: "Delete permanently",
    定时快照: "Scheduled snapshots",
    自动备份: "Automatic backup",
    默认存储配置: "Default storage configuration",
    "私有 registry": "Private registry",
    用户名: "Username",
    密码: "Password",
    容器名: "Container name",
    镜像名: "Image name",
    端口: "Port",
    环境变量: "Environment variables",
    挂载点: "Mount point",
    资源: "Resources",
    磁盘: "Disk",
    网络配置: "Network configuration",
    基本信息: "Basic info",
    安全: "Security",
    状态: "Status",
    运行中: "Running",
    已停止: "Stopped",
    失败: "Failed",
    成功: "Success",
    未知: "Unknown",
    没有数据: "No data",
    还没有容器: "No containers",
    "没有可用的 LXC 节点": "No LXC node available",
    "没有可用的 Podman 节点": "No Podman node available",
    "本机 Podman": "Local Podman",
    "本机 LXC": "Local LXC",
    待确认: "Pending confirmation",
    任务: "Tasks",
    活动日志: "Activity log",
    告警: "Alert",
    出口: "Destination",
    规则: "Rules",
    发送测试: "Send test",
    容量: "Capacity",
    内存: "Memory",
    CPU: "CPU",
    进程: "Processes",
    健康: "Healthy",
    全部隐藏: "Hide all",
    "共享 namespace（可选）": "Shared namespace (optional)",
    关掉: "Turn off",
    "关掉 IPv4": "Disable IPv4",
    "关掉 IPv6": "Disable IPv6",
    "关着的，点一下开启": "Off. Click to turn on",
    "其他（手填）": "Other (enter manually)",
    "内存 + swap": "Memory + swap",
    内存上限: "Memory limit",
    内存耗尽时: "When memory runs out",
    内存超限被杀: "Killed for exceeding the memory limit",
    内存软限: "Memory soft limit",
    "写…": "Write…",
    "写不进去：": "Cannot write:",
    "写之前会备份，写之后要「重启」才生效。": "Backs up before writing. Restart to apply changes.",
    "写入中…": "Writing…",
    "写回 compose 文件": "Write back to compose file",
    "写死进 lxc.net.0.hwaddr —— 你指定的值，撞了会被拦下来，不会偷偷换掉。": "Pin to lxc.net.0.hwaddr — your value is kept; conflicts are blocked, never silently changed.",
    "写死进 lxc.net.0.hwaddr —— 容器里 ip link 看到的永远是这一个。撞了会自动换一个。": "Pin to lxc.net.0.hwaddr — this is what ip link shows in the container. Conflicts are replaced automatically.",
    "写进 /var/lib/lxc/<名字>/config（写前自动备份）。主机名会顺手在运行中的容器里也改掉；": "Writes to /var/lib/lxc/<名字>/config (backs up first). Also updates the hostname in running containers;",
    "写进去就生效，容器不用重启。注意 podman inspect 里的 HostConfig 不会跟着变，": "Applies immediately without restarting the container. Note that HostConfig in podman inspect will not change,",
    "出口加好了，点「发一条测试」验证": 'Destination added. Click "Send a test" to verify.',
    "出口地址要以 http:// 或 https:// 开头。": "Destination URL must start with http:// or https://.",
    出错了: "Something went wrong",
    分区: "Partition",
    "分钟内只发一次。出口地址只显示掩码，token 不会打到面板上。": "Sends at most once per minute. The destination URL is masked, and the token never appears in the panel.",
    "创建 Pod": "Create Pod",
    "创建中…": "Creating…",
    创建后启动: "Start after creation",
    "创建（会挂起）": "Create (requires confirmation)",
    "删不掉：": "Could not delete:",
    删了: "Deleted",
    "删了下次建这个发行版要重新下一遍，所以走「待确认」。": "Deleting it means downloading this distro again next time, so confirmation is required.",
    删掉: "Delete",
    删掉了: "Deleted",
    "删除 Pod 已挂起，去待确认里点一下": 'Pod deletion is pending. Confirm it in "Pending".',
    "删除不可撤销，数据卷不会自动清": "Deletion cannot be undone. Data volumes are not removed automatically.",
    删除中: "Deleting",
    "删除中…": "Deleting…",
    删除卷: "Delete volume",
    "删除失败：": "Delete failed:",
    "删除容器、改网络会先挂起，在本页底部「待确认」里点确认才执行。": 'Container deletion and network changes require confirmation in "Pending" at the bottom of this page.',
    删除已挂起: "Deletion pending confirmation",
    "删除已挂起 —— 去页面底部「待确认」点一下。": 'Deletion pending — confirm it in "Pending" at the bottom of the page.',
    "删除已挂起，去待确认里点一下": 'Deletion pending. Confirm it in "Pending".',
    删除快照: "Delete snapshot",
    删除连接: "Delete connection",
    删除镜像: "Delete image",
    "到点自动导出选中的容器，并按「留几份 / 留几天」删旧归档。只做 LXC —— Podman 的备份正解是 compose 文件加卷，不假装打包 rootfs。": "Automatically exports selected containers on schedule and removes old archives based on retention count and age. LXC only — for Podman, back up compose files and volumes instead of pretending to package the rootfs.",
    "刷新一次；还不行就看 DSH 日志里的 [container-manager]。": "Refresh once. If it still fails, check [container-manager] in the DSH logs.",
    "加不了：": "Could not add:",
    加出口: "Add destination",
    "加载失败：": "Failed to load:",
    动作: "Action",
    匿名: "Anonymous",
    协议: "Protocol",
    占位: "Placeholder",
    占内存上限: "Memory reservation limit",
    危险: "Danger",
    危险动作: "Dangerous action",
    危险操作: "Dangerous operation",
    危险操作在执行前卡在这里: "Dangerous operations wait here for confirmation",
    危险操作等人确认太久: "Dangerous operation awaiting confirmation too long",
    即将变更: "Upcoming changes",
    卷备份已入队: "Volume backup queued",
    卷恢复已入队: "Volume restore queued",
    "卷（": "Volume (",
    发一条测试: "Send a test",
    "发不了：": "Could not send:",
    发行版: "Distro",
    "只动 NetworkManager 连接里的 ipv4.dns。改完那条连接要重启一次才生效，所以走待确认，主网卡会断一下。": "Changes only ipv4.dns in the NetworkManager connection. The connection must restart to apply, so confirmation is required; the primary network will briefly drop.",
    "只导实例，不带快照（推荐）": "Instance only, without snapshots (recommended)",
    只杀一个进程: "Kill one process only",
    只能建时设: "Can only be set at creation",
    只读: "Read-only",
    只读信息: "Read-only info",
    "可能是容器停了、会话过期，或者反代把连接掐了。": "The container may be stopped, the session expired, or the reverse proxy may have closed the connection.",
    同一件事在: "The same action within",
    名字: "Name",
    "名字（可选）": "Name (optional)",
    "名字，例如 db-password": "Name, e.g. db-password",
    启动与身份: "Startup and identity",
    启动中: "Starting",
    启动于: "Started at",
    启动命令: "Startup command",
    "启动命令（可选）": "Startup command (optional)",
    "启动命令（空格分隔，留空 = 用镜像的）": "Startup command (space-separated; blank uses the image default)",
    "启动延迟（秒）": "Startup delay (seconds)",
    启动顺序: "Startup order",
    启用: "Enable",
    "启用 lxcbr0": "Enable lxcbr0",
    告警出口: "Alert destination",
    命令不可执行: "Command is not executable",
    命令不存在: "Command not found",
    命令已复制: "Command copied",
    回到节点视图: "Back to node view",
    "回收站是空的。": "Trash is empty.",
    回滚: "Roll back",
    回滚到: "Roll back to",
    回滚到上次拉新重建前的镜像: "Roll back to the image from before the last pull and rebuild",
    在新标签打开: "Open in new tab",
    在涨: "Rising",
    在落: "Falling",
    "地址（每行一个，带前缀）": "Addresses (one per line, with prefix)",
    块设备权重: "Block device weight",
    基本与安全: "Basics and security",
    基本持平: "Stable",
    "处理中…": "Processing…",
    "备份失败：": "Backup failed:",
    "备份目录（绝对路径）": "Backup directory (absolute path)",
    备份策略已保存: "Backup policy saved",
    复制: "Copy",
    复制修复命令: "Copy fix command",
    "复制失败，手动选一下": "Copy failed. Select it manually.",
    "下载 .nft": "Download .nft",
    已复制: "Copied",
    "nftables 规则全文已复制": "nftables ruleset copied",
    "复制失败，可点右侧「下载 .nft」保存": 'Copy failed; click "Download .nft" to save instead',
    "规则全文超过 200 KB，下载或复制的 .nft 已被截断；如需完整导出请在宿主机执行 sudo nft list ruleset。": "Ruleset exceeds 200 KB so copied/downloaded .nft is truncated; run sudo nft list ruleset on the host for a complete export.",
    "搜索端口、链名、规则或集合…": "Search port, chain, rule, or set…",
    点一行定位规则链: "Click a row to locate its chain",
    "当前没有加载任何 nftables 规则表。": "No nftables tables are currently loaded.",
    "没有匹配当前筛选条件的规则。": "No firewall rules match the current filter.",
    "无规则，走默认策略": "No rules; uses default policy",
    空集合: "Empty set",
    宿主: "Host",
    托管: "Managed",
    内存受压: "Mem pressure",
    复制这个值: "Copy value",
    "多网卡、macvlan、mtu 这些只能在这里改；切换时会把表单里的值带过去。": "Multiple NICs, macvlan, and MTU can only be changed here. Values are carried over when switching.",
    大小: "Size",
    子网: "Subnet",
    "存不了：": "Could not save:",
    存成镜像: "Save as image",
    安全选项: "Security options",
    "安全选项（空格分隔）": "Security options (space-separated)",
    完成: "Done",
    定时快照完成: "Scheduled snapshot completed",
    定时快照策略已保存: "Snapshot schedule saved",
    "审查变更并重建（": "Review changes and rebuild (",
    "容器 ID": "Container ID",
    容器不健康: "Container unhealthy",
    "容器内挂载点，例如 data": "Mount point in container, e.g. data",
    容器参数: "Container arguments",
    容器反复重启: "Container keeps restarting",
    容器台配置: "Container manager settings",
    "容器根目录（如 /opt/dsh-container）": "Container root directory (e.g. /opt/dsh-container)",
    "容器没在跑，进不去终端。": "The container is not running, so the terminal is unavailable.",
    "容器没在运行。Podman 列目录要进容器里跑命令，所以现在列不出来；已经知道路径的单个文件仍可读写。": "The container is not running. Podman directory listings require commands inside the container, so they are unavailable now; individual files at known paths can still be read and written.",
    "容器没在运行。诊断要进容器里跑 ip / getent / nc，起它一下再来。": "The container is not running. Diagnostics require ip / getent / nc inside the container. Start it and try again.",
    容器磁盘: "Container disk",
    容器端口: "Container port",
    "容器端口看不懂：": "Invalid container port:",
    容器路径: "Container path",
    "容器里没挂在卷上的数据会丢。面板的做法是「先建新的、起来之后换名字、再删旧的」，": "Data not on volumes will be lost. The panel creates a new container, starts it, swaps names, then removes the old one,",
    宿主盘占用: "Host disk usage",
    宿主端口: "Host port",
    "宿主端口看不懂：": "Invalid host port:",
    "宿主网卡（": "Host interface (",
    宿主路径: "Host path",
    "密码直接交给 podman login --password-stdin，不写入插件配置、审计或会话。": "The password goes directly to podman login --password-stdin and is not stored in plugin settings, audits, or sessions.",
    对端: "Peer",
    "对端读不到：": "Could not read from peer:",
    导入这个: "Import this",
    导出了: "Exported",
    导出容器: "Export container",
    "导出的是整份 rootfs：ext4 + loop 上一个 8G 容器就是 8G 归档，慢也占盘。": "The export contains the entire rootfs: an 8G container on ext4 + loop produces an 8G archive, which is slow and disk-intensive.",
    小时: "Hours",
    小时一次: "Hourly",
    展开原始数据: "Show raw data",
    工作目录: "Working directory",
    "左侧「容器」——数据每 4 秒刷新一次。": '"Containers" on the left — data refreshes every 4 seconds.',
    "已保存。": "Saved.",
    已保存并生效: "Saved and applied",
    已克隆成: "Cloned as",
    "已入队：": "Queued:",
    已写入: "Written",
    "已写入 cgroup，立即生效，不用重启容器": "Written to cgroup. Applies immediately; no container restart needed.",
    "已写入 lxc-net 配置并重启（若失败看提示）": "Written to lxc-net configuration and restarted (check the message if it fails)",
    "已写回，旧文件有备份。": "Written back. The previous file is backed up.",
    "已写进 config": "Written to config",
    "已写进 config。容器没在运行，下次启动生效": "Written to config. Applies on next start while the container is stopped.",
    已冻结: "Frozen",
    已创建: "Created",
    已删除: "Deleted",
    已删除卷: "Volume deleted",
    已删除归档: "Archive deleted",
    已刷新: "Refreshed",
    已取消: "Cancelled",
    "已取消。": "Cancelled.",
    已启动: "Started",
    已回滚: "Rolled back",
    已导入: "Imported",
    已导出: "Exported",
    "已开启，点一下关掉": "On. Click to turn off",
    已开始建快照: "Snapshot creation started",
    "已执行。": "Done.",
    "已把配置填进「新建」，环境变量的值不会回填（面板只读得到键名）。": 'Settings were copied to "Create". Environment variable values are not copied; the panel can only read their names.',
    已拉取: "Pulled",
    "已挂起 —— 去底部「待确认」点一下才会真正重建": 'Pending confirmation — click "Pending" at the bottom to rebuild.',
    "已挂起，去下面「待确认」点确认才会真删。": 'Pending confirmation — click "Pending" below to delete.',
    "已挂起，去下面「待确认」点确认；确认后会重启容器。": 'Pending confirmation — click "Pending" below. The container will restart after confirmation.',
    "已挂起，去待确认里点一下": 'Pending confirmation — click "Pending".',
    "已挂起，在下面「待确认」里点一次才执行：": 'Pending confirmation — click "Pending" below to run:',
    "已挂起，在下面「待确认」里点确认：": 'Pending confirmation — confirm in "Pending" below:',
    "已挂起，等待你在下面「待确认」里点确认：": 'Pending confirmation — confirm in "Pending" below:',
    "已按新参数重建，容器 ID 变了": "Rebuilt with new settings. The container ID has changed.",
    已接管: "Adopted",
    已提交成镜像: "Committed as an image",
    已断开: "Disconnected",
    已暂停: "Paused",
    已生效: "Applied",
    "已立即生效：cgroup 改了，config 也写好了（下次开机还是这个值）": "Applied immediately: cgroup updated and config saved (this value will persist after reboot).",
    "已请求取消，正在收尾": "Cancellation requested. Finishing up.",
    已过期: "Expired",
    已运行: "Running",
    已连接: "Connected",
    已退出: "Exited",
    已重启: "Restarted",
    已重建: "Rebuilt",
    已重新入队: "Requeued",
    "并装 podman-compose": "and install podman-compose",
    "应用中…": "Applying…",
    应用限制: "Apply limits",
    "建不了：": "Could not create:",
    "% · 内存": "% · Memory",
    "+ 新建": "+ New",
    "-0.img，数据盘按 -1、-2 往下排；都落在 /opt/dsh-container/lxc/": "-0.img; data disks continue with -1, -2, and so on. All are stored under /opt/dsh-container/lxc/",
    "/rootfs；数据盘仍然是 loop 镜像，落在 /opt/dsh-container/lxc/": "/rootfs; data disks are still loop images stored under /opt/dsh-container/lxc/",
    "1 小时": "1 hour",
    "1..10000，默认 100": "1..10000, default 100",
    "1.1.1.1 8.8.8.8（空格隔开，留空 = 清空）": "1.1.1.1 8.8.8.8 (space-separated; empty = clear)",
    "1.5 = 一个半核，留空 = 不限": "1.5 = one and a half cores; empty = unlimited",
    "1.5，留空 = 不限": "1.5; empty = unlimited",
    "1.5，留空不限": "1.5; empty = unlimited",
    "10.0.3.1，可留空": "10.0.3.1; optional",
    "24 小时": "24 hours",
    "256m / 1g，留空 = 不限": "256m / 1g; empty = unlimited",
    "256m / 1g，留空不限": "256m / 1g; empty = unlimited",
    "256m，留空不限": "256m; empty = unlimited",
    "2天14小时": "2d 14h",
    "3小时20分": "3h 20m",
    "42秒": "42s",
    "5 分": "5 min",
    "512m，留空 = 不限": "512m; empty = unlimited",
    "512m，留空不限": "512m; empty = unlimited",
    "5分": "5 min",
    "6 小时": "6 hours",
    "8.8.8.8 或 baidu.com": "8.8.8.8 or baidu.com",
    "<名字>": "<名字>",
    "AI 有 20 个工具，能读、能建、能改名、能提交镜像，但确认按钮只在人手里。": "AI has 20 tools: it can read, create, rename, and commit images, but only you can confirm.",
    "AI 权限": "AI permissions",
    "AI 现在是": "AI is now",
    "CPU 上限": "CPU limit",
    "CPU 权重": "CPU weight",
    "CPU 核心数": "CPU core count",
    "CPU 核数": "CPU cores",
    "CPU 绑核": "CPU pinning",
    "CPU 配额（核）": "CPU quota (cores)",
    "DHCPv6 不在 LXC 配置里写死地址，靠容器内的客户端去拿 —— 宿主那边得有 RA 或 DHCPv6 服务，否则拿不到。": "DHCPv6 does not hard-code an address in the LXC config; the client inside the container obtains one. The host must provide RA or a DHCPv6 service, or no address is assigned.",
    "DHCPv6 靠容器内的客户端与宿主的 RA / DHCPv6 服务拿地址，插件不写死配置。": "DHCPv6 gets its address through the client in the container and the host's RA / DHCPv6 service; the plugin does not hard-code the config.",
    "DNS（空格或逗号分隔）": "DNS (space- or comma-separated)",
    "Docker Hub 上没搜到「": "No results on Docker Hub for “",
    "Esc 退出全屏": "Esc to exit fullscreen",
    "IO 权重": "I/O weight",
    "IPv4 地址": "IPv4 address",
    "IPv4 方式": "IPv4 method",
    "IPv4 网关": "IPv4 gateway",
    "IPv6 地址": "IPv6 address",
    "IPv6 网关": "IPv6 gateway",
    "JSON 得是一个非空数组，第一项是网卡对象。": "JSON must be a non-empty array whose first item is a network interface object.",
    "JSON 解析失败。": "Failed to parse JSON.",
    "JSON 解析失败，先改好再收起来：": "Fix the JSON errors before collapsing:",
    "JSON 里的 hwaddr 格式不对：": "Invalid hwaddr format in JSON:",
    "LXC 模板给每份缓存标了过期时间，到期后建容器会重新下载。": "LXC templates mark each cache with an expiry time; creating a container after expiry downloads it again.",
    "LXC 的默认网络": "Default LXC network",
    "LXC 网卡": "LXC network interface",
    "LXC 能用的存储后端：": "Available LXC storage backends:",
    "LXC 要联网从 images.linuxcontainers.org 拉 rootfs，慢的话几分钟；rootless/权限问题会原样报错，不会假装成功。": "LXC needs to download rootfs from images.linuxcontainers.org; slow downloads can take a few minutes. Rootless and permission errors are shown as-is, never reported as success.",
    "LXC 默认存储配置已保存": "Default LXC storage settings saved",
    "LXC 默认走 NAT（lxcbr0，10.0.3.0/24）：容器拿内网地址，出网由宿主转发，跟宿主网段隔离。": "LXC uses NAT by default (lxcbr0, 10.0.3.0/24): containers get private addresses, outbound traffic is forwarded by the host, and they are isolated from the host subnet.",
    "MAC 地址": "MAC address",
    "MAC 撞车已自动避让：": "MAC collision avoided automatically:",
    "MAC 格式不对：要 6 组两位十六进制，例如 00:16:3e:8a:1c:44。": "Invalid MAC format: use 6 pairs of two hexadecimal digits, e.g. 00:16:3e:8a:1c:44.",
    "MTU（留空 = 自动）": "MTU (empty = automatic)",
    "NetworkManager 连接": "NetworkManager connection",
    "PID 上限": "PID limit",
    "Pod 名": "Pod name",
    "Pod 已创建": "Pod created",
    "Pod 让一组容器共享网络、PID 等 namespace。当前 compose 路径仍固定 --in-pod=false。": "A Pod lets a group of containers share network, PID, and other namespaces. The compose path still uses --in-pod=false.",
    "Podman 删除会先停容器并改名进这里；恢复会保留原运行状态，彻底删除才真的删。": "Podman deletion stops the container and moves it here under a new name. Restoring preserves its original running state; only permanent deletion actually removes it.",
    "Podman 容器配置": "Podman container configuration",
    "Podman 的容器配置用「概览 → 展开原始数据」看。要改端口/网络归属，目前只能重建容器（第一版不提供一键重建）。": "View Podman container configuration under Overview → Expand raw data. Changing ports or network membership currently requires rebuilding the container (no one-click rebuild in v1).",
    "Quadlet 文件长这样（Podman 4.4+ 才有生成器）": "A Quadlet file looks like this (the generator requires Podman 4.4+)",
    "TOKEN_EXPIRY / AUTH_MODE 这类明显不是口令的键不打码。要看哪条单独点「显示」。": "Keys such as TOKEN_EXPIRY / AUTH_MODE that are clearly not passwords are not masked. Click Show to reveal a specific value.",
    "WebSocket 连不上（可能被反代挡了，或者会话过期）": "WebSocket connection failed (possibly blocked by a reverse proxy, or the session expired)",
    "\\r\\n[进程已退出": "\\r\\n[Process exited",
    "active-backup（主备）": "active-backup (active/standby)",
    "addon-fit 加载了但没挂上 FitAddon": "addon-fit loaded, but FitAddon was not attached",
    "always —— 总是重启": "always — always restart",
    "balance-rr（轮询）": "balance-rr (round robin)",
    "capabilities、init 命令、启动顺序是启动那一刻才读的，改完要重启容器。": "Capabilities, the init command, and startup order are read at startup; restart the container after changing them.",
    "cgroup 实时值：cpuset=": "Live cgroup value: cpuset=",
    "compose 文件有问题": "Invalid compose file",
    "compose 项目里的「命名卷」会出现在这里；bind mount 用的是宿主目录，不在这。": "Named volumes from compose projects appear here; bind mounts use host directories and do not.",
    "dir 后端没有磁盘大小，rootfs 直接长在宿主文件系统上": "The dir backend has no disk size; rootfs grows directly on the host filesystem",
    "dir 后端直接使用宿主目录，磁盘大小设置不生效；空间由所在分区决定。": "The dir backend uses a host directory directly, so disk size settings have no effect. Available space depends on the partition.",
    "dir（宿主上的目录，不占 loop 设备）": "dir (directory on the host; no loop device)",
    "dsh 建的 LXC 容器都从这里取系统镜像。第一次建某个发行版会下载一份存下来，之后就是秒级。": "LXC containers created by dsh get their system images from here. The first container for a distro downloads and caches an image; later creations take seconds.",
    "dsh-container-manager: 面板样式": "dsh-container-manager: panel styles",
    "entrypoint（空格分隔，留空 = 用镜像的）": "entrypoint (space-separated; empty = use the image's)",
    "ext4 上每个快照都是整份 rootfs 复制，占盘也慢；只清理本策略创建的快照，不动手工快照。": "On ext4, every snapshot is a full copy of rootfs, using disk space and taking time. Only snapshots created by this policy are cleaned up; manual snapshots are left untouched.",
    "fe80::1，可留空": "fe80::1; optional",
    "https://ntfy.sh/你的主题 或 https://api.day.app/你的key": "https://ntfy.sh/你的主题 or https://api.day.app/你的key",
    "init 命令": "init command",
    "internal（无出站）": "internal (no outbound access)",
    "json（POST 结构化体）": "json (structured POST body)",
    "loop 大小": "loop size",
    "loop（一块虚拟磁盘，可限大小）": "loop (a virtual disk with a configurable size)",
    "lxcbr0 在": "lxcbr0 exists",
    "lxcbr0 没起": "lxcbr0 is not running",
    "macvlan 已加载": "macvlan loaded",
    "macvlan 未加载": "macvlan not loaded",
    "miimon（毫秒）": "miimon (ms)",
    "nft 需要 root。本机 sudo -n 可用时才能读；读不到不代表没有规则。": "nft requires root. It can be read only when sudo -n is available on this host; a read failure does not mean there are no rules.",
    "no —— 不自动重启": "no — do not restart automatically",
    "on-failure —— 非零退出才重启": "on-failure — restart only on non-zero exit",
    "ping 中…": "Pinging…",
    "podman run · 需重建生效": "podman run · rebuild required",
    "podman update · 立即生效": "podman update · applies immediately",
    "podman-compose 还没就绪": "podman-compose is not ready",
    "podman（默认）": "podman (default)",
    "registry 登录成功": "Registry login successful",
    "rootfs 后端": "rootfs backend",
    "rootfs 是": "rootfs is",
    "rootfs 是宿主上的目录 /var/lib/lxc/": "rootfs is the host directory /var/lib/lxc/",
    "rootless Podman 建 macvlan/ipvlan 网络需要 CAP_NET_ADMIN（宿主上要有 root 通道）；驱动一般已在内核里。失败时错误会原样显示。": "Rootless Podman requires CAP_NET_ADMIN to create macvlan/ipvlan networks (root access on the host is required); the drivers are usually already in the kernel. Errors are shown as-is.",
    "rootless Podman 绑不了 1024 以下的宿主端口；镜像名写全一点（docker.io/library/...）拉取更稳。": "Rootless Podman cannot bind host ports below 1024. Use fully qualified image names (docker.io/library/...) for more reliable pulls.",
    "swap 上限": "Swap limit",
    "systemd 管的容器定义。改完文件要「重新生成」才生效。": "Container definitions managed by systemd. After editing the file, regenerate the unit for changes to take effect.",
    "unit 已重新生成": "Unit regenerated",
    "unless-stopped —— 除非手动停掉": "unless-stopped — unless stopped manually",
    "xterm 挂不到容器上：": "Failed to attach xterm to the container:",
    "· 15 分": "· 15 min",
    "· 丢包": "· packet loss",
    "· 二进制": "· binary",
    "· 任务": "· tasks",
    "· 允许": "· allowed",
    "· 容器内 shell": "· container shell",
    "· 已启用": "· enabled",
    "· 收": "· received",
    "· 未启用": "· disabled",
    "· 还没握过手": "· no handshake yet",
    "← 全部容器": "← All containers",
    "← 全部项目": "← All projects",
    "★官方": "★ Official",
    "一个目录一个项目：compose.yaml / compose.yml / docker-compose.yaml / docker-compose.yml 都认，优先取第一个匹配。": "One directory per project: compose.yaml / compose.yml / docker-compose.yaml / docker-compose.yml are supported; the first match is used.",
    "一行一个：宿主:容器，例如 8080:80；只写容器端口就表示随机映射；末尾加 /udp 走 UDP。": "One per line: host:container, e.g. 8080:80. A container port alone means a random mapping; append /udp for UDP.",
    "一行一个：宿主路径 容器路径。写进 lxc.mount.entry，容器下次启动时生效。": "One per line: host path container path. Written to lxc.mount.entry and applied the next time the container starts.",
    一键安装: "One-click install",
    "上。改这两项要删了重建。": ". Changing these two requires deleting and rebuilding.",
    上传: "Upload",
    上传文件到当前目录: "Upload a file to the current directory",
    上限: "Limit",
    "上面这套 NAT 归插件管，能替你建、替你修。想跟宿主同网段，得你先在「宿主网络 → 网卡 → ＋ 新建连接」": "The NAT setup above is managed by the plugin, which can create and repair it. To use the host's subnet, first create a connection under Host Network → Interface → + New Connection",
    "下载 rootfs 并创建…（可能要几分钟）": "Download rootfs and create… (may take a few minutes)",
    下载于: "Downloaded on",
    "不可撤销，数据卷不会自动清。": "This cannot be undone; data volumes are not removed automatically.",
    不可用: "Unavailable",
    "不可用：": "Unavailable:",
    不开: "Off",
    不接网络: "No network",
    不管: "Ignore",
    "不管 IPv4": "Ignore IPv4",
    "不管 IPv6": "Ignore IPv6",
    不要把这条当默认路由: "Do not use this as the default route",
    不通: "Unreachable",
    不限: "Unlimited",
    且不超过: "and no more than",
    "丢弃 capabilities": "Drop capabilities",
    "丢弃 capabilities（空格分隔）": "Drop capabilities (space-separated)",
    "丢弃的 capabilities": "Dropped capabilities",
    "个 —": " —",
    个任务在跑: " tasks running",
    个任务排队: " tasks queued",
    个包: " packets",
    个容器: " containers",
    "个容器 /": " containers /",
    "个容器 ·": " containers ·",
    "个容器不属于任何项目（手工 podman run 的）。": " containers are not part of any project (created manually with podman run).",
    个有新版: " with newer versions",
    个服务在跑: " services running",
    个比不了: " could not be compared",
    个网络: " networks",
    "个这轮没查（一次最多 12 个）": " not checked this round (up to 12 at a time)",
    "个镜像，": " images,",
    主机名: "Hostname",
    "也不会把物理网卡插进去（那会断你自己的网）。桥建好之后，新建容器时的网桥下拉里就能选到它。": "It also does not attach the physical network interface (that would disconnect your network). Once the bridge is created, it appears in the bridge dropdown when creating a container.",
    人点的: "User-initiated",
    "从左边选一个项目，看它的服务、端口和 YAML。": "Select a project on the left to view its services, ports, and YAML.",
    从归档导入: "Import from archive",
    "从这台机往外 ping。填 IP 或域名，不带参数。": "Ping from this host. Enter an IP address or hostname without options.",
    以太网: "Ethernet",
    "任一步失败都会把旧容器放回去，不会先删后建。": "If any step fails, the old container is restored; it is not deleted before the new one is created.",
    "任务（": "Tasks (",
    "份 /": " /",
    份旧归档: " old archives",
    "份）": ")",
    优先级: "Priority",
    "优先级（越小越优先）": "Priority (lower runs first)",
    会建: "Will create",
    "会挡住：": "Will block:",
    "传…": "Uploading…",
    传上去了: "Uploaded",
    "传不上去：": "Upload failed:",
    "例如 /app": "e.g. /app",
    "例如 0-1 或 0,2": "e.g. 0-1 or 0,2",
    "例如 1.5，留空不改": "e.g. 1.5; empty = no change",
    "例如 1000:1000": "e.g. 1000:1000",
    "例如 4，留空不绑核": "e.g. 4; empty = no pinning",
    "例如 512m / 1g": "e.g. 512m / 1g",
    "例如 512，留空 = 不限": "e.g. 512; empty = unlimited",
    "例如 NET_ADMIN": "e.g. NET_ADMIN",
    "例如 SYS_ADMIN": "e.g. SYS_ADMIN",
    "例如 br-lab": "e.g. br-lab",
    "例如 host / bridge / 网络名": "e.g. host / bridge / 网络名",
    "例如 no-new-privileges": "e.g. no-new-privileges",
    "例如 public": "e.g. public",
    "例如 web-01": "e.g. web-01",
    "保存中…": "Saving…",
    "保存后先挂起，确认时写进 /var/lib/lxc/<名字>/config（自动备份）并重启容器生效。": "Saving queues the change for confirmation; on confirmation, writes /var/lib/lxc/<名字>/config (with an automatic backup) and restarts the container to apply it.",
    "保存失败：": "Save failed:",
    "保存时会先解析一遍：写坏了会报第几行第几列，文件不动。注释和别的服务都保留。": "Saving parses the file first: syntax errors report the line and column, and the file is left unchanged. Comments and other services are preserved.",
    保存默认值: "Save defaults",
    "保存（会挂起）": "Save (requires confirmation)",
    信息: "Info",
    修改: "Edit",
    候选: "Candidates",
    "值写完就再也读不回来（podman 本身不给回读），所以这里只列名字。挂到容器上用 --secret 名字。": "Once written, a value cannot be read back (podman itself does not support this), so only names are listed here. Mount it in a container with --secret 名字.",
    "值（只在这台浏览器里待一会）": "Value (kept in this browser temporarily)",
    停止中: "Stopping",
    停用: "Disable",
    健康检查: "Health check",
    健康检查中: "Health check in progress",
    健康检查失败: "Health check failed",
    "先 pull 这个服务的镜像，再只重建它（别的服务不动）": "Run pull for this service's image first, then rebuild only this service (other services are untouched)",
    "先勾几个容器。": "Select a few containers first.",
    "先在「概览」里启动它，再回来开终端。": "Start it under Overview first, then return to open the terminal.",
    "先在左边选一个容器。": "Select a container on the left first.",
    "先填 Pod 名。": "Enter a Pod name first.",
    "先填个关键词，比如 nginx。": "Enter a keyword first, e.g. nginx.",
    "先看「概览」里节点不可用的原因；LXC 需要先装 helper（sudo bash helper/install-helper.sh）。": "Check Overview for why the node is unavailable; LXC requires the helper first (sudo bash helper/install-helper.sh).",
    "先选一个容器。": "Select a container first.",
    "克隆 MAC": "Clone MAC",
    "克隆中…": "Cloning…",
    全屏: "Fullscreen",
    全部: "All",
    全部服务: "All services",
    建好了: "Created",
    "建完会立刻激活。team 需要 teamd，这台机没有，所以不在列表里。": "It activates immediately after creation. team requires teamd, which is not installed on this host, so it is not listed.",
    建容器时的限制: "Container creation limits",
    建快照: "Create snapshot",
    建目录: "Create directory",
    "开启 STP": "Enable STP",
    开始: "Start",
    开机自动连接: "Auto-connect at boot",
    开机自启: "Start at boot",
    "开着但一个容器都没选，等于没开。": "Enabled with no containers selected has no effect.",
    "开着但一个容器都没选，等于没开。上面点容器名加进来。": "Enabled with no containers selected has no effect. Select container names above to add them.",
    异常: "Error",
    异常退出: "Exited unexpectedly",
    "张表）": "tables)",
    归档: "Archive",
    "归档必须是 lxc export 产出的 .tar / .tar.gz / .tar.xz；导入后的容器是停止状态，名字不能和现有的重。": "Archives must be .tar / .tar.gz / .tar.xz files created by lxc export. Imported containers are stopped, and their names must not conflict with existing ones.",
    "归档目录（留空 = 默认 /var/lib/dsh-container-manager/exports）": "Archive directory (blank = default /var/lib/dsh-container-manager/exports)",
    "归档绝对路径，例如 /var/lib/dsh-container-manager/exports/xxx.tar.gz": "Absolute archive path, e.g. /var/lib/dsh-container-manager/exports/xxx.tar.gz",
    "归档落在宿主的备份目录里，容器本身不动。": "Archives are stored in the host backup directory; containers are left unchanged.",
    "归档路径与新容器名都要给。": "Both an archive path and a new container name are required.",
    "归档（": "Archive (",
    "当前 helper 支持 loop 虚拟磁盘与 dir 目录后端；btrfs/zfs/lvm 要装对应工具后才会有秒级快照能力。": "The current helper supports loop virtual disks and the dir storage backend. btrfs/zfs/lvm require their respective tools for instant snapshots.",
    "当前以原始 JSON 为准，上面的字段不参与保存。": "The raw JSON is authoritative; the fields above are not saved.",
    "当前是快照模式；点「跟随」查看增量日志。": "Snapshot mode is active. Click Follow to view incremental logs.",
    "当前没有改动。动哪一项，下面的按钮才会亮。": "No changes yet. The buttons below light up when you edit a field.",
    "当前终端通道只支持本机 Podman 与 LXC，避免误连本机同名容器。": "The current terminal channel supports only local Podman and LXC to avoid accidentally connecting to same-named containers on this host.",
    "快照备注（可选）": "Snapshot note (optional)",
    "快照（": "Snapshot (",
    "总上限，-1 = 不限": "Total limit, -1 = unlimited",
    恢复中: "Resuming",
    "恢复失败：": "Restore failed:",
    "恢复已挂起，去待确认里点确认": "Restore is pending. Confirm it in Pending confirmation.",
    "意味着容器直接进这个网段，和宿主同级；要 DHCP 才拿得到地址。": "This places the container directly on the subnet at the same level as the host; DHCP is required to obtain an address.",
    手动: "Manual",
    打开这个文件: "Open this file",
    批量: "Batch",
    "把上面这几行发给汐，就能直接定位。": "Send the lines above to Xi to pinpoint the issue.",
    "拉取失败：": "Pull failed:",
    拉新重建: "Pull and recreate",
    "拉镜像并创建…": "Pull image and create…",
    挂在哪块网卡上: "Parent interface",
    "挂载点已写入 config": "Mount points written to config",
    "挂载要写成 /宿主:/容器[:ro]：": "Mounts must use /宿主:/容器[:ro]:",
    "挂载（一行一条）": "Mounts (one per line)",
    排队: "Queue",
    排队中: "Queuing",
    "探…": "Probing…",
    "探测中…": "Probing…",
    接口: "Interface",
    "接口名（留空 = 用连接名）": "Interface name (blank = connection name)",
    接口调的: "API",
    接管现有容器: "Adopt existing container",
    "提交中…": "Submitting…",
    "提交已在「待确认」里挂起 —— 去页面底部点一下才真的做。": "Commit is pending in Pending confirmation. Click it at the bottom of the page to proceed.",
    "提交（会先挂起）": "Commit (confirmation required)",
    "搜…": "Searching…",
    "搜不了：": "Search failed:",
    搜索域: "Search domain",
    操作: "Actions",
    收起: "Collapse",
    "收起原始 JSON": "Collapse raw JSON",
    收起输出: "Collapse output",
    "改 DNS": "Change DNS",
    "改 DNS 已挂起，去待确认里点一下": "DNS change is pending. Confirm it in Pending confirmation.",
    "改不了：": "Could not change:",
    "改动已挂起，去待确认里点一下": "Changes are pending. Confirm them in Pending confirmation.",
    改名: "Rename",
    "改名了：": "Renamed:",
    "改某条连接的 DNS": "Change DNS for a connection",
    改端口: "Change ports",
    "改过，没保存": "Changed, not saved",
    放哪: "Location",
    放大字号: "Increase font size",
    "数据已过期：": "Stale data:",
    "整份复制 rootfs 成一个新容器（停止状态）。源容器得先停掉；ext4 上很占磁盘。": "Copies the entire rootfs into a new stopped container. The source container must be stopped first; this uses a lot of disk space on ext4.",
    "整组一起终止（oom.group）": "Kill the entire group (oom.group)",
    文件比容器新: "File is newer than the container",
    "文件：": "File:",
    新名字: "New name",
    "新名字不能空。": "New name cannot be blank.",
    新增: "Add",
    "新增 capabilities": "Add capabilities",
    "新增 capabilities（空格分隔）": "Add capabilities (space-separated)",
    新容器名: "New container name",
    新容器后端: "New container backend",
    "新建 LXC 容器": "Create LXC container",
    "新建 Podman 容器": "Create Podman container",
    "新建只从面板走：AI 那边（container_secret）会被明确拒绝，密钥不该经过模型。": "Secrets must be created from the panel. container_secret explicitly rejects AI requests because secrets should not pass through the model.",
    "新建已挂起，去待确认里点一下": "Creation is pending. Confirm it in Pending confirmation.",
    新建网络: "Create network",
    新建连接: "Create connection",
    "新旧名字一样，不用改。": "The new and old names are the same; no change needed.",
    新目录名: "New directory name",
    方式: "Method",
    "无 endpoint": "No endpoint",
    无参数变更: "No parameter changes",
    无变化: "No changes",
    日常: "Common",
    时间: "Time",
    显示: "Show",
    暂停: "Pause",
    暂停中: "Pausing",
    更多: "More",
    更新: "Update",
    最新: "Up to date",
    最近: "Recent",
    "最近 300 行。": "Last 300 lines.",
    "最近发过：": "Last sent:",
    "最近：": "Recent:",
    有效到: "Valid until",
    有新版: "Update available",
    有未保存的改动: "Unsaved changes",
    服务: "Service",
    未分组容器: "Ungrouped containers",
    未启动: "Not started",
    未知原因: "Unknown reason",
    未知错误: "Unknown error",
    未设上限: "No limit set",
    "本机没装 skopeo，远端 digest 问不到 —— 装上才能真的比。": "skopeo is not installed on this host, so remote digests cannot be checked. Install it to compare versions.",
    权限: "Permissions",
    "条 · 谁点过危险操作、AI 发起过什么，都记在 audit.jsonl 里": "entries · Dangerous-operation confirmations and AI-initiated actions are recorded in audit.jsonl",
    "条发出，": "sent,",
    "条失败：": "failed:",
    条待确认: "pending confirmation",
    条链: "chains",
    来源: "Source",
    架构: "Architecture",
    查了: "Checked",
    查更新: "Check for updates",
    标签: "Tag",
    "核心数，例如 4，留空 = 不绑核": "Number of CPU cores, e.g. 4; blank = no CPU pinning",
    根目录: "Root directory",
    "根目录已保存：": "Root directory saved:",
    "根目录没配或不可用时先在上面填一个。": "If the root directory is not configured or unavailable, enter one above first.",
    "格式不对：要 6 组两位十六进制，例如 00:16:3e:8a:1c:44。": "Invalid format: enter six pairs of hexadecimal digits, e.g. 00:16:3e:8a:1c:44.",
    检查中: "Checking",
    模式: "Mode",
    次要: "More",
    次采样: "samples",
    "次采样，峰值": "samples, peak",
    "正在打开容器内的 shell…": "Opening a shell inside the container…",
    正常: "Healthy",
    "段错误 SIGSEGV": "Segmentation fault SIGSEGV",
    "每 2 秒拉取增量日志；切到后台时暂停。": "Fetches incremental logs every 2 seconds; pauses when in the background.",
    每个容器的虚拟磁盘: "Virtual disk for each container",
    比不了: "Cannot compare",
    没成功: "Failed",
    "没有 IPv4": "No IPv4",
    没有可判定的项: "No items to report",
    "没有可用的 LXC 节点。": "No LXC node available.",
    "没有可用的 LXC 节点（要装 root helper）。": "No LXC node available (install the root helper).",
    "没有可用的 Podman 节点。": "No Podman node available.",
    "没有可用的节点。": "No node available.",
    "没有可用的节点，建不了容器。": "No node available; cannot create a container.",
    "没有可用节点。": "No node available.",
    "没有填任何限制项。": "No limits specified.",
    "没有改任何参数，不需要重建。": "No parameters changed; no rebuild needed.",
    没有改动: "No changes",
    "没有网络信息。": "No network information.",
    "没有配置 nameserver。": "No nameserver configured.",
    测试告警发出: "Test alert sent",
    "浏览器不给剪贴板权限，手动选一下": "Clipboard access was denied by the browser. Select manually.",
    清屏: "Clear screen",
    "清屏（只清显示，不动 shell 的历史）": "Clear screen (display only; shell history is preserved)",
    清空: "Clear",
    "渲染出错，已经拦在这里（页面其它部分还能用）": "A rendering error was contained here; the rest of the page still works",
    渲染失败: "Rendering failed",
    "点「立即生效」就写进 cgroup，容器在跑也不用重启；同一份值会写回 config，下次开机照旧。留空 = 不限（权重留空 = 内核默认 100）。": "Click Apply now to write to cgroup without restarting a running container. The same values are written back to config for the next boot. Blank = unlimited (blank weight = kernel default 100).",
    "点「编辑」改配置。启停、删除、新建都会先挂起，等你在待确认里点。": "Click Edit to change settings. Start, stop, delete, and create actions must be confirmed in Pending confirmation.",
    "点一个填进上面的框：": "Click one to fill the field above:",
    "点一行展开邻居表。速率与驱动来自 /sys。": "Click a row to expand the neighbor table. Rates and drivers come from /sys.",
    版本: "Version",
    特权模式: "Privileged mode",
    "特权模式（--privileged，容器内等于宿主 root）": "Privileged mode (--privileged; equivalent to host root inside the container)",
    状态问不到: "Status unavailable",
    "环境变量要写成 KEY=VALUE：": "Environment variables must use KEY=VALUE:",
    "环境变量（一行一条）": "Environment variables (one per line)",
    "现在到期的：": "Expiring now:",
    "现在没有到期的。": "Nothing is expiring now.",
    现在没有在跑的任务: "No running tasks",
    现在跑一轮: "Run now",
    "留空 = 不设": "Blank = unset",
    "留空 = 发行版默认 init（例如 /sbin/init；填 /bin/sh 就是直接进 shell）": "Blank = distro default init (e.g. /sbin/init; /bin/sh starts a shell directly)",
    "留空 = 用容器名": "Blank = use the container name",
    "留空 = 用真 MAC": "Blank = use the real MAC",
    "留空 = 随机": "Blank = random",
    留空用镜像自带的: "Blank = use the image default",
    留空用随机名: "Blank = use a random name",
    "登录失败：": "Login failed:",
    "登录私有 registry": "Log in to private registry",
    的端口: "port",
    的能力: "capabilities",
    监听端口: "Listen port",
    目录: "Directory",
    "目录建不了：": "Could not create directory:",
    "目录：": "Directory:",
    目标: "Target",
    "直接编辑原始 JSON": "Edit raw JSON directly",
    真删: "Delete permanently",
    确认删: "Confirm deletion",
    确认删除: "Confirm deletion",
    确认挂起删除: "Confirm pending deletion",
    确认重建: "Confirm rebuild",
    磁盘大小: "Disk size",
    私钥: "Private key",
    "空格分隔，例如 sys_module mac_admin mac_override；留空 = 不丢弃": "Space-separated, e.g. sys_module mac_admin mac_override; blank = drop none",
    立即生效: "Apply now",
    端口与挂载: "Ports & Mounts",
    "端口协议只支持 tcp/udp：": "Port protocol must be tcp/udp:",
    端口映射: "Port mapping",
    "端口行看不懂：": "Invalid port entry:",
    "端口（一行一条）": "Ports (one per line)",
    "等几秒再起，留空 = 0": "Seconds to wait before starting; blank = 0",
    "筛选容器 / 镜像 / 状态": "Filter containers / images / status",
    算了: "Cancel",
    "管，别手改": "Managed; don't edit manually",
    类型: "Type",
    "类型的连接 —— 插件不会替你在宿主上建桥，": "connection — the plugin won't create the bridge on the host for you,",
    "系统 DNS（/etc/resolv.conf）": "System DNS (/etc/resolv.conf)",
    系统镜像缓存: "System image cache",
    累计: "Total",
    "累计丢包 ": "Cumulative drops ",
    "累计错误 ": "Cumulative errors ",
    "终端写入失败：": "Terminal write failed:",
    终端出错: "Terminal error",
    绑核: "CPU pinning",
    结果: "Result",
    "缓存已过期，下次建会重新下载": "Cache expired; the next creation will download it again",
    编辑: "Edit",
    缩小字号: "Decrease font size",
    网关: "Gateway",
    "网关（可选）": "Gateway (optional)",
    网卡与资源: "Interfaces & Resources",
    "网卡数组（JSON）": "Interface array (JSON)",
    网桥: "Bridge",
    网络与地址: "Network & Addresses",
    网络操作已挂起: "Network operation pending",
    网络模式: "Network mode",
    自动: "Automatic",
    "自动（DHCP）": "Automatic (DHCP)",
    "至少要有一块网卡。": "At least one interface is required.",
    节点: "Node",
    "虚拟接口（dummy）": "Virtual interface (dummy)",
    "被 SIGKILL（常见于内存超限）": "Killed by SIGKILL (often due to memory limits)",
    "被 SIGTERM 终止": "Terminated by SIGTERM",
    被中断: "Interrupted",
    装好了: "Installed",
    "要备份的容器：": "Containers to back up:",
    "要快照的容器：": "Containers to snapshot:",
    要恢复的归档绝对路径: "Absolute path of the archive to restore",
    "要桥接得自己建桥。": "To use bridging, create the bridge yourself.",
    "要给个镜像名，比如 local/名字:日期。": "Provide an image name, e.g. local/名字:日期.",
    要重启容器才生效: "Restart the container for changes to take effect",
    说明: "Description",
    "读 nft 规则中…": "Reading nft rules…",
    "读 quadlet 目录…": "Reading quadlet directories…",
    "读…": "Reading…",
    读不了: "Could not read",
    读不到: "Not available",
    "读不到实时占用：": "Could not read live resource usage:",
    "读不到容器台数据：": "Could not read container manager data:",
    "读不到宿主网络：": "Could not read host network:",
    "读不到活动日志：": "Could not read activity logs:",
    读不到磁盘: "Disk unavailable",
    读不到配置: "Configuration unavailable",
    "读不到防火墙。": "Could not read the firewall.",
    "读不到项目：": "Could not read project:",
    "读取失败：": "Read failed:",
    "读取容器配置…": "Reading container configuration…",
    "读本地文件失败。": "Could not read the local file.",
    "读目录…": "Reading directory…",
    "读详情失败：": "Could not read details:",
    "读连接配置中…": "Reading connection configuration…",
    "读项目详情失败：": "Could not read project details:",
    负载: "Load",
    资源限制: "Resource limits",
    "资源（CPU / 内存 / 进程 / IO）": "Resources (CPU / memory / processes / IO)",
    "走 podman update，保存后会读回来核对是否真的生效 —— rootless podman 4.3.1 常常只写配置、不写 cgroup，那种情况会直接报错而不是假装成功。重启策略 / 端口 / 挂载改不了，要换就「以此配置新建」再删旧的。": "Uses podman update and verifies the saved values afterward — rootless podman 4.3.1 often writes the config but not the cgroup, so that case reports an error instead of pretending it worked. Restart policy / ports / mounts are fixed; choose “Create with this config” and delete the old container to replace them.",
    超过先回收: "Reclaim excess memory",
    "超过先回收、不直接 OOM，留空 = 不限": "Reclaim excess memory instead of OOM; blank = unlimited",
    "越大越后启动，留空 = 默认": "Higher values start later; blank = default",
    "跑…": "Running…",
    跑一遍: "Run once",
    "跑不了：": "Could not run:",
    跑着: "Running",
    "路由表（": "Routes (",
    "跳过了：": "Skipped:",
    身份信息: "Identity",
    "转发延迟（秒）": "Forwarding delay (seconds)",
    输出: "Output",
    过期: "Expired",
    "运行中的主机名没改成功（容器里可能没有 hostname 命令），重启后按 config 生效": "Could not change the hostname of the running container (the container may not have the hostname command); restart for the config to take effect",
    运行时限制: "Runtime limits",
    运行用户: "Run as user",
    返回: "Back",
    "返回格式不对。": "Unexpected response format.",
    还原: "Reset",
    还没启用: "Not enabled yet",
    "还没有 Pod。": "No Pods yet.",
    "还没有 lxcbr0（在下面点一次「启用 lxcbr0」）。": "lxcbr0 does not exist yet (click “Enable lxcbr0” below).",
    "还没有 secret。": "No secret entries yet.",
    "还没有任务。克隆、快照、导出、提交镜像这类会跑几分钟的操作都会落到这里。": "No jobs yet. Operations such as cloning, snapshots, exports, and image commits that take several minutes appear here.",
    "还没有出口 —— 告警只会留在面板里，没人会收到通知。": "No endpoint yet — alerts stay in the panel, and no notifications are sent.",
    "还没有卷。": "No volumes yet.",
    "还没有容器。": "No containers yet.",
    "还没有快照。": "No snapshots yet.",
    "还没有数据。": "No data yet.",
    "还没有检查记录（容器刚起来时正常）。": "No health check records yet (normal right after a container starts).",
    "还没有结果。": "No results yet.",
    "还没有缓存。建一个 LXC 容器就会在这里落一份。": "No cache yet. Creating an LXC container will add one here.",
    "还没有网络。": "No networks yet.",
    "还没有规则，先添加一条。": "No rules yet. Add one first.",
    还没有邻居记录: "No neighbor records yet",
    "还没有镜像。": "No images yet.",
    "还没有项目。基础目录下的每个一级子目录，只要里面有 compose 文件，就会成为一个项目。": "No projects yet. Each first-level subdirectory under the base directory with a compose file becomes a project.",
    "这个 compose 文件里没有服务。": "This compose file has no services.",
    这个文件: "This file",
    "这个目录下还没有 compose 项目。建一个子目录，把 docker-compose.yml 放进去就会出现在这里。": "No compose projects in this directory yet. Create a subdirectory and place docker-compose.yml inside to see it here.",
    "这个目录是空的。": "This directory is empty.",
    "这个目录里还没有归档。": "No archives in this directory yet.",
    "这个筛选下还没有记录。": "No records match this filter.",
    这个节点不可用: "This node is unavailable",
    "这些参数在 podman run 那一刻就定死了，改只能重建容器：会换一个新的容器 ID，": "These parameters are fixed by podman run; changing them requires rebuilding the container with a new container ID,",
    "这些目录里还没有 quadlet 文件。": "No quadlet files in these directories yet.",
    "这些键本插件还不支持：": "Keys not supported by this plugin:",
    "这台建的时候没写 hwaddr，MAC 由内核随机生成 —— 容器每重启一次就可能变。填上并保存就固定了。": "No hwaddr was set when this was created, so the kernel generated a random MAC — it may change on every container restart. Enter one and save to keep it fixed.",
    这台机: "This host",
    "这台机还用不了 Quadlet。": "Quadlet is not available on this host yet.",
    这块内容: "This content",
    "这是二进制文件，面板里只给下载，不在文本框里改。": "This is a binary file. Download it from the panel; text editing is disabled.",
    "这条连接是只读的，改不动。": "This connection is read-only.",
    这轮没有到期的东西: "Nothing is due this run",
    "这道闸门管的是 AI 能「发起」什么，不是替人省确认：危险操作永远还要你在待确认里点一下。": "This gate controls what the AI can initiate, not whether you confirm it. Dangerous operations still require a click in Pending confirmation.",
    "这里只读骨架。改防火墙能一下把自己关在外面，所以本面板不做写；要看全文用下面的「复制规则」。": "This is a read-only skeleton. A firewall change can lock you out immediately, so this panel does not write rules. Use “Copy rules” below to get the full configuration.",
    这里还没攒够历史: "Not enough history yet",
    "进容器跑诊断…": "Running diagnostics inside the container…",
    进这个目录: "Open this directory",
    "远端 SSH 节点的终端暂未开放。": "Terminal access is not yet available for remote SSH nodes.",
    连不上: "Connection failed",
    "连接中…": "Connecting…",
    连接名: "Connection name",
    连接已断开: "Disconnected",
    连续失败: "Consecutive failures",
    连通性诊断: "Connectivity check",
    "退出全屏（Esc）": "Exit full screen (Esc)",
    退出后自动删除: "Remove automatically on exit",
    "退出后自动删除容器（--rm）": "Remove the container automatically on exit (--rm)",
    退出码: "Exit code",
    "选一个容器…": "Select a container…",
    选了: "Selected",
    通用: "General",
    "那是 podman 4.3.1 的老毛病——要看真实上限得读容器内的 cgroup，别拿 inspect 当没生效的证据。": "That's a known podman 4.3.1 issue — read the cgroup inside the container to see the actual limit. inspect does not prove the limit was not applied.",
    邻居: "Neighbors",
    "配置里还有 deny 名单挡着这些工具：": "The configuration deny-list also blocks these tools:",
    里建一块: "and create a",
    重启中: "Restarting",
    重启策略: "Restart policy",
    "重建 lxcbr0": "Rebuild lxcbr0",
    重新探测: "Probe again",
    "重新生成 unit": "Regenerate unit",
    重新读取: "Reload",
    重新连接: "Reconnect",
    重连: "Reconnect",
    链路聚合: "Link aggregation",
    "键名里带 SECRET / KEY / PASS / TOKEN / PWD / AUTH / CREDENTIAL 的默认打码；": "Keys containing SECRET / KEY / PASS / TOKEN / PWD / AUTH / CREDENTIAL are masked by default;",
    "镜像名要带 registry 或本地能解析到；拉取会走网络，慢的话多等一会。「搜一下」是去 Docker Hub 按关键词找，不通也不挡你直接填名字。": "The image name must include a registry or resolve locally. Pulling uses the network, so allow extra time if it is slow. “Search” looks for keywords on Docker Hub; if it is unavailable, you can still enter a name directly.",
    "镜像名，比如 local/名字:日期": "Image name, e.g. local/名字:日期",
    镜像缓存: "Image cache",
    "镜像（": "Images (",
    "长操作在地板上排队，刷新页面不会打断它": "Long-running operations are queued in the background; refreshing the page will not interrupt them",
    "长操作（克隆 / 快照 / 导出 / 提交）在队列里跑，关掉页面也继续": "Long-running operations (clone / snapshot / export / commit) continue in the queue even after the page is closed",
    "问仓库…": "Checking registry…",
    阈值: "Threshold",
    "防火墙 zone": "Firewall zone",
    随机: "Random",
    随机换一个: "Randomize",
    隐藏: "Hide",
    "需要在本机建一个 venv 并装上 podman-compose。": "Create a venv on this host and install podman-compose.",
    静态: "Static",
    "静态 IPv4 要给地址（带前缀，例如 10.0.3.230/24）。": "Static IPv4 requires an address with a prefix, e.g. 10.0.3.230/24.",
    "静态 IPv6 要给地址（带前缀，例如 2408:8207::5/64）。": "Static IPv6 requires an address with a prefix, e.g. 2408:8207::5/64.",
    "静态路由（每行：目的 网关 metric）": "Static routes (one per line: destination gateway metric)",
    面板: "Panel",
    项受限: "restricted",
    项可用: "available",
    "项太多，只列了前 2000 个。": "Too many items to show; only the first 2000 are listed.",
    项没探出来: "unknown",
    项缺失: "missing",
    "项）": "items)",
    额外数据盘: "Extra data disks",
    驱动: "Driver",
    高级: "Advanced",
    "（podman/ 与 lxc/ 会在下面自动出现）": "(podman/ and lxc/ appear automatically below)",
    "（上次": "(last ",
    "（写成 8080:80 或 8080:80/udp）": "(use 8080:80 or 8080:80/udp)",
    "（备份": "(backups ",
    "（已用": "(used ",
    "（未固定，每次启动可能变）": "(not fixed; may change on every start)",
    "（未配置）": "(not configured)",
    "（比容器新，改完记得重建）": "(newer than the container; rebuild after editing)",
    "（没有 LXC 容器）": "(no LXC containers)",
    "（没有输出）": "(no output)",
    "（空）": "(empty)",
    "（运行中）": "(running)",
    "（还没导过）": "(never exported)",
    "（还没有输出）": "(no output yet)",
    "（这个节点上没有容器）": "(no containers on this node)",
    "＋ 加一块数据盘": "+ Add a data disk",
    "＋ 加一条挂载": "+ Add a mount",
    "＋ 加一条环境变量": "+ Add an environment variable",
    "＋ 加一条端口": "+ Add a port",
    "＋ 新建连接": "+ New connection",
    "，失败": ", failed",
    "，挂载在": ", attached to",
    "，换成": ", replaced by",
    "，要联网，可能几分钟。": ", requires network access and may take a few minutes.",
    "，超过 8MB，不在面板里打开。用「终端」看它。": ", over 8MB, so it will not open in the panel. Use “Terminal” to view it.",
    "，超过 8MB，传不上去。用「终端」里的工具传大文件。": ", over 8MB, so the panel will not upload it. Use the tools in “Terminal” for large files.",
    "，还有": ", plus",
    "：成了": ": succeeded",
    "？当前 rootfs 会被覆盖，容器会被停掉。": "? The current rootfs will be overwritten and the container will be stopped.",
    "？还有容器在用它时会失败。确认后还要在下面「待确认」点一次。": "? It will fail while any container still uses it. After confirming, click once more in “Pending confirmation” below.",
    "？里面的数据会一起没，找不回来。": "? All data inside will be permanently lost.",
    "DHCPv6 靠容器里的客户端与宿主的 RA / DHCPv6 服务拿地址，插件不写死配置。": "DHCPv6 gets its address through the client inside the container and the host's RA / DHCPv6 service; the plugin does not hard-code the config."
  };

  // src/client/runtime.js
  var rawH = react_default.createElement;
  function isEnglish() {
    const locale = String(typeof document !== "undefined" && document.documentElement && document.documentElement.lang || typeof navigator !== "undefined" && navigator.language || "zh-CN").toLowerCase();
    return locale.startsWith("en");
  }
  var t = (value) => {
    if (!isEnglish() || typeof value !== "string") return value;
    return Object.hasOwn(client_messages_default, value) ? client_messages_default[value] : value;
  };
  var translateChild = (value) => {
    if (Array.isArray(value)) return value.map(translateChild);
    return t(value);
  };
  var h = (type, props, ...children) => {
    let nextProps = props;
    if (props && typeof props === "object") {
      nextProps = { ...props };
      for (const key of ["placeholder", "title", "aria-label", "alt", "label"]) {
        if (typeof nextProps[key] === "string") nextProps[key] = t(nextProps[key]);
      }
    }
    return rawH(type, nextProps, ...children.map(translateChild));
  };
  var API = "/api/container-manager";
  var PANEL_ID = "containers";
  var REFRESH_MS = 4e3;
  var baseHeaders = () => ({
    "x-cm-request": "1",
    "x-cm-principal": "panel"
  });
  async function jget(path, options = {}) {
    const res = await fetch(API + path, {
      credentials: "same-origin",
      headers: baseHeaders(),
      ...options && options.signal ? { signal: options.signal } : {}
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || body.ok === false) {
      const error = body && body.error ? body.error : {};
      const failure = new Error(error.message || "HTTP " + res.status);
      failure.code = error.code;
      failure.hint = error.hint;
      throw failure;
    }
    return body.data;
  }
  var JOB_SINK = { open: () => {
  } };
  function noteJobResult(result) {
    if (!result || result.status !== "job" || !result.job) return null;
    try {
      JOB_SINK.open();
    } catch {
    }
    return result.message || "已入队：" + (result.job.label || result.job.id);
  }
  async function jpost(path, payload) {
    const res = await fetch(API + path, {
      method: "POST",
      credentials: "same-origin",
      headers: { ...baseHeaders(), "content-type": "application/json" },
      body: JSON.stringify(payload ?? {})
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || body.ok === false) {
      const error = body && body.error ? body.error : {};
      const failure = new Error(error.message || "HTTP " + res.status);
      failure.code = error.code;
      failure.hint = error.hint;
      throw failure;
    }
    return body.data;
  }

  // src/client/format.js
  function stateTone(state) {
    const text = String(state || "").toLowerCase();
    if (text === "running" || text === "up") return "on";
    if (text === "dead" || text === "error" || text === "oomkilled" || text === "failed") return "bad";
    if (/^(restarting|starting|stopping|pausing|unpausing|removing|created|configured|paused|frozen)$/.test(text)) return "warn";
    return "off";
  }
  function containerTone(container) {
    const tone = stateTone(container && container.state);
    const code = container && container.exitCode;
    if (tone === "off" && code !== null && code !== void 0 && Number(code) !== 0) return "bad";
    return tone;
  }
  function exitCodeHint(code) {
    const n = Number(code);
    if (!Number.isFinite(n) || n === 0) return "";
    if (n === 137) return "被 SIGKILL（常见于内存超限）";
    if (n === 139) return "段错误 SIGSEGV";
    if (n === 143) return "被 SIGTERM 终止";
    if (n === 126) return "命令不可执行";
    if (n === 127) return "命令不存在";
    return "";
  }
  function exitCodeShort(code) {
    const n = Number(code);
    if (!Number.isFinite(n) || n === 0) return "";
    if (n === 137) return "SIGKILL";
    if (n === 139) return "SIGSEGV";
    if (n === 143) return "SIGTERM";
    if (n === 126) return "EACCES";
    if (n === 127) return "ENOENT";
    return "";
  }
  var STATE_LABELS = {
    running: "运行中",
    up: "运行中",
    exited: "已退出",
    stopped: "已停止",
    paused: "已暂停",
    pausing: "暂停中",
    unpausing: "恢复中",
    frozen: "已冻结",
    created: "未启动",
    configured: "未启动",
    restarting: "重启中",
    starting: "启动中",
    stopping: "停止中",
    removing: "删除中",
    dead: "异常退出",
    error: "异常",
    failed: "失败",
    oomkilled: "内存超限被杀"
  };
  function stateLabel(state) {
    const text = String(state || "").toLowerCase();
    return STATE_LABELS[text] ?? (text || "未知");
  }
  function containerIps(container) {
    return (container.networks ?? []).map((network) => network.ip).filter(Boolean);
  }
  var CPU_HISTORY = /* @__PURE__ */ new Map();
  var CPU_SAMPLES = 3;
  function pushCpuSamples(byNode) {
    for (const [nodeId, value] of byNode) {
      const rows = value && Array.isArray(value.containers) ? value.containers : [];
      for (const row of rows) {
        const key = nodeId + "/" + row.name;
        const series = CPU_HISTORY.get(key) || [];
        series.push(Number(row.cpuPercent) || 0);
        while (series.length > CPU_SAMPLES) series.shift();
        CPU_HISTORY.set(key, series);
      }
    }
  }
  function trendOf(series) {
    const list = Array.isArray(series) ? series.map(Number).filter(Number.isFinite) : [];
    if (list.length < 2) return null;
    const delta = list[list.length - 1] - list[0];
    const span = list.length + " 次采样";
    if (delta > 1.5) return { dir: "up", text: "↗", title: "近 " + span + "在涨" };
    if (delta < -1.5) return { dir: "down", text: "↘", title: "近 " + span + "在落" };
    return { dir: "flat", text: "→", title: "近 " + span + "基本持平" };
  }
  var LOAD_HISTORY = [];
  var LOAD_SAMPLES = 20;
  function pushHostLoad(byNode) {
    for (const value of byNode.values()) {
      const host = value && value.host;
      const one = host && host.ok && host.load ? Number(host.load.one) : NaN;
      if (!Number.isFinite(one)) continue;
      LOAD_HISTORY.push(one);
      while (LOAD_HISTORY.length > LOAD_SAMPLES) LOAD_HISTORY.shift();
      return;
    }
  }
  function sizeText(bytes) {
    const value = Number(bytes);
    if (!Number.isFinite(value) || value <= 0) return "0 B";
    const units = ["B", "KB", "MB", "GB", "TB"];
    let size = value;
    let index = 0;
    while (size >= 1024 && index < units.length - 1) {
      size /= 1024;
      index += 1;
    }
    return (size >= 100 ? Math.round(size) : Math.round(size * 10) / 10) + " " + units[index];
  }
  function formatUptime(seconds) {
    if (seconds === null || seconds === void 0 || seconds === "") return "";
    const total = Math.floor(Number(seconds));
    if (!Number.isFinite(total) || total < 0) return "";
    const days = Math.floor(total / 86400);
    const hours = Math.floor(total % 86400 / 3600);
    const minutes = Math.floor(total % 3600 / 60);
    if (days > 0) return days + "天" + (hours ? hours + "小时" : "");
    if (hours > 0) return hours + "小时" + (minutes ? minutes + "分" : "");
    if (minutes > 0) return minutes + "分";
    return total % 60 + "秒";
  }
  function downloadText(filename, text) {
    try {
      const blob = new Blob([String(text ?? "")], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4e3);
    } catch {
    }
  }
  function stampName(containerName) {
    const now = /* @__PURE__ */ new Date();
    const pad = (value) => String(value).padStart(2, "0");
    const day = now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate());
    const time = pad(now.getHours()) + pad(now.getMinutes());
    return "local/" + String(containerName || "container") + ":" + day + "-" + time;
  }
  var JOB_STATE_TEXT = {
    queued: "排队",
    running: "跑着",
    done: "完成",
    failed: "失败",
    cancelled: "已取消",
    interrupted: "被中断"
  };
  function jobClock(iso) {
    const at = Date.parse(iso);
    if (!Number.isFinite(at)) return String(iso ?? "");
    const date = new Date(at);
    return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:${String(date.getSeconds()).padStart(2, "0")}`;
  }
  function expiryText(iso) {
    const left = Date.parse(iso) - Date.now();
    if (!Number.isFinite(left)) return "";
    if (left <= 0) return "已过期";
    const seconds = Math.round(left / 1e3);
    if (seconds < 60) return `${seconds} 秒后过期`;
    return `${Math.round(seconds / 60)} 分钟后过期`;
  }
  function formatBytesShort(bytes) {
    const value = Number(bytes);
    if (!Number.isFinite(value) || value <= 0) return "";
    for (const [suffix, size] of [["g", 1024 ** 3], ["m", 1024 ** 2], ["k", 1024]]) {
      if (value >= size && value % size === 0) return value / size + suffix;
    }
    return String(value);
  }
  function cpusetCount(text) {
    const raw = String(text ?? "").trim();
    if (!raw) return "";
    let total = 0;
    for (const part of raw.split(",")) {
      const piece = part.trim();
      if (!piece) continue;
      if (piece.includes("-")) {
        const bounds = piece.split("-").map((item) => Number(item));
        if (Number.isFinite(bounds[0]) && Number.isFinite(bounds[1]) && bounds[1] >= bounds[0]) total += bounds[1] - bounds[0] + 1;
      } else if (Number.isFinite(Number(piece))) {
        total += 1;
      }
    }
    return total > 0 ? String(total) : "";
  }
  function humanBytes(bytes) {
    if (bytes === "" || bytes === null || bytes === void 0) return "";
    const value = Number(bytes);
    if (!Number.isFinite(value) || value < 0) return "";
    if (value >= 1024 ** 3) return (value / 1024 ** 3).toFixed(1).replace(/\.0$/, "") + "g";
    if (value >= 1024 ** 2) return Math.round(value / 1024 ** 2) + "m";
    if (value >= 1024) return Math.round(value / 1024) + "k";
    return String(value);
  }
  function cpuQuotaFromMax(text) {
    const parts = String(text ?? "").trim().split(/\s+/);
    if (parts.length < 2) return "";
    const quota = Number(parts[0]);
    const period = Number(parts[1]);
    if (!Number.isFinite(quota) || !Number.isFinite(period) || period <= 0) return "";
    return String(Math.round(quota / period * 100) / 100);
  }
  function ioWeightValue(text) {
    const match = /default\s+(\d+)/.exec(String(text ?? ""));
    return match ? match[1] : "";
  }
  function draftFrom(container, detail) {
    const d = detail || {};
    const portsText = (d.ports || []).filter((item) => item && item.hostPort).map((item) => (item.hostIp ? item.hostIp + ":" : "") + item.hostPort + ":" + item.containerPort + (item.protocol && item.protocol !== "tcp" ? "/" + item.protocol : "")).join("\n");
    const volumesText = (d.mounts || []).filter((item) => item && item.source && item.destination).map((item) => item.source + ":" + item.destination + (item.rw === false ? ":ro" : "")).join("\n");
    const envText = Array.isArray(d.envKeys) ? d.envKeys.map((key) => key + "=").join("\n") : "";
    const draft = {
      at: Date.now(),
      nodeId: container.nodeId,
      name: "",
      image: d.image || container.image || "",
      network: d.networks && d.networks.length === 1 ? d.networks[0].name : "",
      portsText,
      envText,
      volumesText,
      commandText: Array.isArray(d.command) ? d.command.join(" ") : "",
      restart: d.restartPolicy && d.restartPolicy.Name && d.restartPolicy.Name !== "no" ? d.restartPolicy.Name : "no",
      memory: d.limits && d.limits.memory ? formatBytesShort(d.limits.memory) : "",
      cpus: d.limits && d.limits.cpus ? String(d.limits.cpus) : ""
    };
    if (container.runtime === "lxc" || d.nics && d.nics.length > 0) {
      const nic = (d.nics || [])[0];
      draft.distro = container.template ? String(container.template).split("/")[0] : void 0;
      draft.release = container.template ? String(container.template).split("/")[1] : void 0;
      draft.arch = container.template ? String(container.template).split("/")[2] : void 0;
      draft.lxcNet = nic && nic.link ? nic.link : "lxcbr0";
      draft.ipMode = nic && nic.ipv4 && nic.ipv4.address ? "static" : "dhcp";
      draft.ipAddress = nic && nic.ipv4 && nic.ipv4.address ? nic.ipv4.address : "";
      draft.autostart = Boolean(d.autostart);
    }
    return draft;
  }
  var SECRET_ENV_KEY = /(SECRET|KEY|PASS|TOKEN|PWD|AUTH|CREDENTIAL)/i;
  var NOT_SECRET_KEY = /(_EXPIRY|_TTL|_TIMEOUT|_MS|_SECONDS?|_COUNT|_LEN|_LENGTH|_SIZE|_URL|_URI|_MODE|_ENABLED|_ENABLE|_TYPE|_NAME|_PATH|_PORT|_HOST|_FILE|_DIR|_MAX|_MIN|_AGE|_AT|_INTERVAL|_RETRY)$/i;
  function isSecretKey(key) {
    const text = String(key || "");
    if (NOT_SECRET_KEY.test(text)) return false;
    return SECRET_ENV_KEY.test(text);
  }
  var REBUILD_FIELDS = [
    ["ports", "端口映射"],
    ["volumes", "挂载点"],
    ["env", "环境变量"],
    ["restart", "重启策略"],
    ["command", "启动命令"],
    ["entrypoint", "entrypoint"],
    ["network", "网络模式"],
    ["hostname", "主机名"],
    ["user", "运行用户"],
    ["workdir", "工作目录"],
    ["privileged", "特权模式"],
    ["autoRemove", "退出后自动删除"],
    ["pidsLimit", "PID 上限"],
    ["capAdd", "新增 capabilities"],
    ["capDrop", "丢弃 capabilities"],
    ["securityOpt", "安全选项"]
  ];
  function draftValueText(value) {
    if (Array.isArray(value)) return value.length + " 项";
    if (typeof value === "boolean") return value ? "开" : "关";
    const text = value === void 0 || value === null ? "" : String(value).trim();
    return text === "" ? "（空）" : text;
  }
  function envDiff(before, after) {
    const toMap = (rows) => {
      const map = /* @__PURE__ */ new Map();
      for (const row of Array.isArray(rows) ? rows : []) {
        const key = String(row && row.key || "").trim();
        if (key) map.set(key, String(row.value === void 0 || row.value === null ? "" : row.value));
      }
      return map;
    };
    const a = toMap(before);
    const b = toMap(after);
    let added = 0;
    let changed = 0;
    let removed = 0;
    for (const [key, value] of b) {
      if (!a.has(key)) added += 1;
      else if (a.get(key) !== value) changed += 1;
    }
    for (const key of a.keys()) if (!b.has(key)) removed += 1;
    const parts = [];
    if (added) parts.push("新增 " + added);
    if (changed) parts.push("修改 " + changed);
    if (removed) parts.push("删除 " + removed);
    return parts.join(" · ") || "无变化";
  }
  function diffDraft(baseline, draft) {
    if (!baseline || !draft) return [];
    const out = [];
    for (const [key, label] of REBUILD_FIELDS) {
      const a = baseline[key];
      const b = draft[key];
      if (JSON.stringify(a === void 0 ? null : a) === JSON.stringify(b === void 0 ? null : b)) continue;
      out.push({
        key,
        label,
        before: key === "env" ? draftValueText(a) : draftValueText(a),
        after: key === "env" ? envDiff(a, b) : draftValueText(b)
      });
    }
    return out;
  }
  async function copyText(text) {
    const value = String(text ?? "");
    if (!value) return false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch {
    }
    if (typeof document === "undefined" || !document.body) return false;
    const box = document.createElement("textarea");
    box.value = value;
    box.setAttribute("readonly", "");
    box.style.position = "fixed";
    box.style.opacity = "0";
    box.style.pointerEvents = "none";
    document.body.appendChild(box);
    try {
      box.focus();
      box.select();
      return Boolean(document.execCommand && document.execCommand("copy"));
    } catch {
      return false;
    } finally {
      box.remove();
    }
  }
  function parsePortLines(text) {
    const out = [];
    for (const raw of String(text || "").split("\n")) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      const slash = line.split("/");
      const left = slash[0];
      const protocol = String(slash[1] || "tcp").trim().toLowerCase();
      if (protocol !== "tcp" && protocol !== "udp") throw new Error("端口协议只支持 tcp/udp：" + line);
      const parts = String(left).split(":").map((part) => part.trim());
      const port = { containerPort: 0, protocol };
      if (parts.length === 1) {
        port.containerPort = Number(parts[0]);
      } else if (parts.length === 2) {
        port.hostPort = Number(parts[0]);
        port.containerPort = Number(parts[1]);
      } else if (parts.length === 3) {
        port.hostIp = parts[0];
        port.hostPort = Number(parts[1]);
        port.containerPort = Number(parts[2]);
      } else {
        throw new Error("端口行看不懂：" + line + "（写成 8080:80 或 8080:80/udp）");
      }
      if (!Number.isInteger(port.containerPort) || port.containerPort <= 0) throw new Error("容器端口看不懂：" + line);
      if (port.hostPort !== void 0 && (!Number.isInteger(port.hostPort) || port.hostPort <= 0)) throw new Error("宿主端口看不懂：" + line);
      out.push(port);
    }
    return out;
  }
  function parseEnvLines(text) {
    const out = {};
    for (const raw of String(text || "").split("\n")) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      const index = line.indexOf("=");
      if (index <= 0) throw new Error("环境变量要写成 KEY=VALUE：" + line);
      out[line.slice(0, index).trim()] = line.slice(index + 1);
    }
    return out;
  }
  function parseVolumeLines(text) {
    const out = [];
    for (const raw of String(text || "").split("\n")) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      const parts = line.split(":");
      if (parts.length < 2 || !parts[0] || !parts[1]) throw new Error("挂载要写成 /宿主:/容器[:ro]：" + line);
      const volume = { source: parts[0], destination: parts[1] };
      if (parts.length > 2 && String(parts[2]).trim() === "ro") volume.ro = true;
      out.push(volume);
    }
    return out;
  }
  function randomMac() {
    const tail = Array.from({ length: 3 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, "0"));
    return "00:16:3e:" + tail.join(":");
  }
  var MAC_RE = /^([0-9a-fA-F]{2}:){5}[0-9a-fA-F]{2}$/;
  function macSwapText(swaps) {
    if (!Array.isArray(swaps) || swaps.length === 0) return "";
    return "　MAC 撞车已自动避让：" + swaps.map((one) => one.from + " 归 " + one.owner + "，换成 " + one.to).join("；") + "。";
  }
  var FILE_VIEW_LIMIT = 8 * 1024 * 1024;
  function fileParentOf(path) {
    if (!path || path === "/") return "/";
    const cut = String(path).lastIndexOf("/");
    return cut <= 0 ? "/" : String(path).slice(0, cut);
  }
  function downloadBytes(name, base64) {
    try {
      const binary = atob(String(base64 ?? ""));
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = name || "download.bin";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4e3);
    } catch {
    }
  }
  var AUDIT_FILTERS = [
    ["all", "全部"],
    ["panel", "人点的"],
    ["api", "接口调的"],
    ["danger", "危险动作"]
  ];
  var AUDIT_DANGER = ["delete", "destroy", "down", "adopt", "remove", "snapshot", "restore", "commit", "network"];
  function clockText(iso) {
    const at = Date.parse(iso);
    if (!Number.isFinite(at)) return String(iso || "");
    const date = new Date(at);
    const pad = (value) => String(value).padStart(2, "0");
    return pad(date.getMonth() + 1) + "-" + pad(date.getDate()) + " " + pad(date.getHours()) + ":" + pad(date.getMinutes()) + ":" + pad(date.getSeconds());
  }
  function auditOk(row) {
    if (!row) return true;
    if (typeof row.ok === "boolean") return row.ok;
    if (row.detail && typeof row.detail.ok === "boolean") return row.detail.ok;
    const result = String(row.error || row.result || "");
    if (!result) return true;
    return !/fail|error|失败/i.test(result);
  }
  function bondOption(options, key) {
    const match = new RegExp("(?:^|,)" + key + "=([^,]+)").exec(String(options ?? ""));
    return match ? match[1].trim() : "";
  }
  function linesOf(text) {
    return String(text ?? "").split(/\n/).map((line) => line.trim()).filter(Boolean);
  }
  function draftFromConnection(data) {
    return {
      method: data.ipv4.method || "auto",
      addresses: (data.ipv4.addresses || []).join("\n"),
      gateway: data.ipv4.gateway || "",
      dns: (data.ipv4.dns || []).join(" "),
      dnsSearch: (data.ipv4.dnsSearch || []).join(" "),
      routes: (data.ipv4.routes || []).join("\n"),
      neverDefault: Boolean(data.ipv4.neverDefault),
      ipv6Method: data.ipv6.method || "auto",
      ipv6Addresses: (data.ipv6.addresses || []).join("\n"),
      ipv6Gateway: data.ipv6.gateway || "",
      ipv6Dns: (data.ipv6.dns || []).join(" "),
      mtu: data.ethernet.mtu ? String(data.ethernet.mtu) : "",
      clonedMac: data.ethernet.clonedMac || "",
      autoconnect: Boolean(data.autoconnect),
      autoconnectPriority: String(data.autoconnectPriority ?? 0),
      zone: data.zone || "",
      bridgeStp: Boolean(data.bridge.stp),
      bridgePriority: data.bridge.priority ? String(data.bridge.priority) : "",
      bridgeForwardDelay: data.bridge.forwardDelay ? String(data.bridge.forwardDelay) : "",
      bondMode: bondOption(data.bond.options, "mode") || "active-backup",
      bondMiimon: bondOption(data.bond.options, "miimon") || "100",
      wgPort: data.wireguard.listenPort ? String(data.wireguard.listenPort) : ""
    };
  }
  function patchFromDraft(draft, data) {
    const patch = {
      method: draft.method,
      addresses: linesOf(draft.addresses),
      gateway: draft.gateway.trim(),
      dns: linesOf(draft.dns.replace(/,/g, " ")).join(" ").split(/\s+/).filter(Boolean),
      dnsSearch: linesOf(draft.dnsSearch.replace(/,/g, " ")).join(" ").split(/\s+/).filter(Boolean),
      routes: linesOf(draft.routes),
      neverDefault: Boolean(draft.neverDefault),
      autoconnect: Boolean(draft.autoconnect),
      autoconnectPriority: Number(draft.autoconnectPriority) || 0,
      zone: draft.zone.trim(),
      ipv6: {
        method: draft.ipv6Method,
        addresses: linesOf(draft.ipv6Addresses),
        gateway: draft.ipv6Gateway.trim(),
        dns: linesOf(draft.ipv6Dns.replace(/,/g, " ")).join(" ").split(/\s+/).filter(Boolean)
      }
    };
    if (data.type !== "802-3-ethernet" || true) {
      patch.mtu = draft.mtu ? Number(draft.mtu) : 0;
      patch.clonedMac = draft.clonedMac.trim();
    }
    if (data.type === "bridge") {
      patch.bridge = {
        stp: Boolean(draft.bridgeStp),
        priority: Number(draft.bridgePriority) || 32768,
        forwardDelay: Number(draft.bridgeForwardDelay) || 15
      };
    }
    if (data.type === "bond") {
      patch.bond = { mode: draft.bondMode, miimon: Number(draft.bondMiimon) || 100 };
    }
    if (data.type === "wireguard") {
      patch.wireguard = { listenPort: Number(draft.wgPort) || 0 };
    }
    return patch;
  }

  // src/client/ui.js
  function Dot({ tone }) {
    const props = { "data-cm-dot": "" };
    if (tone) props["data-" + tone] = "";
    return h("span", props);
  }
  var GLYPHS = {
    search: [["circle", { cx: 11, cy: 11, r: 8 }], ["path", { d: "m21 21-4.3-4.3" }]],
    refresh: [
      ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" }],
      ["path", { d: "M21 3v5h-5" }],
      ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" }],
      ["path", { d: "M8 16H3v5" }]
    ],
    shield: [["path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }]],
    wrench: [["path", { d: "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" }]],
    activity: [["path", { d: "M22 12h-4l-3 9L9 3l-3 9H2" }]],
    cpu: [
      ["rect", { x: 4, y: 4, width: 16, height: 16, rx: 2 }],
      ["rect", { x: 9, y: 9, width: 6, height: 6 }],
      ["path", { d: "M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2" }]
    ],
    boxes: [
      ["rect", { x: 3, y: 3, width: 7, height: 7, rx: 1 }],
      ["rect", { x: 14, y: 3, width: 7, height: 7, rx: 1 }],
      ["rect", { x: 3, y: 14, width: 7, height: 7, rx: 1 }],
      ["rect", { x: 14, y: 14, width: 7, height: 7, rx: 1 }]
    ],
    disk: [
      ["path", { d: "M22 12H2" }],
      ["path", { d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" }],
      ["path", { d: "M6 16h.01M10 16h.01" }]
    ],
    gauge: [
      ["path", { d: "m12 14 4-4" }],
      ["path", { d: "M3.34 19a10 10 0 1 1 17.32 0" }]
    ],
    network: [
      ["rect", { x: 16, y: 16, width: 6, height: 6, rx: 1 }],
      ["rect", { x: 2, y: 16, width: 6, height: 6, rx: 1 }],
      ["rect", { x: 9, y: 2, width: 6, height: 6, rx: 1 }],
      ["path", { d: "M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" }],
      ["path", { d: "M12 12V8" }]
    ],
    thermometer: [["path", { d: "M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" }]]
  };
  function Glyph({ name, size }) {
    const parts = GLYPHS[name] || [];
    const px = size || 14;
    return h("svg", {
      width: px,
      height: px,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.8,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
      focusable: "false"
    }, ...parts.map((part, index) => h(part[0], { key: index, ...part[1] })));
  }
  function DataTile({ icon, label, value, unit, sub, trail, extra }) {
    return h(
      "div",
      { "data-cm-tile": "" },
      h(
        "div",
        { "data-cm-tilehead": "" },
        icon ? h("span", { "data-cm-tileicon": "" }, h(Glyph, { name: icon, size: 13 })) : null,
        label
      ),
      /* key=值：值变了 React 重建这个 DOM，CSS 的 cm-tick 动画重放一次，提示「更新了」 */
      h(
        "div",
        { "data-cm-big": "", key: String(value) },
        value,
        unit ? h("span", { "data-cm-bigunit": "" }, unit) : null,
        trail || null
      ),
      sub ? h("div", { "data-cm-tilesub": "" }, sub) : null,
      extra || null
    );
  }
  function InfoCell({ icon, title, hint }) {
    return h(
      "div",
      { "data-cm-cell": "" },
      h(
        "div",
        { "data-cm-cellhead": "" },
        h("span", { "data-cm-tileicon": "" }, h(Glyph, { name: icon, size: 14 })),
        h("strong", null, title)
      ),
      h("div", { "data-cm-cellbody": "" }, hint)
    );
  }
  function kv(entries) {
    const children = [];
    entries.forEach(([key, value], index) => {
      if (value === null || value === void 0 || value === "") return;
      children.push(h("b", { key: "k" + index }, key));
      children.push(h("span", { key: "v" + index, "data-cm-mono": typeof value === "string" && /^[a-f0-9]{12,}$/.test(value) ? "" : void 0 }, value));
    });
    return h("div", { "data-cm-kv": "" }, children);
  }
  var PaneBoundary = class extends react_default.Component {
    constructor(props) {
      super(props);
      this.state = { error: null };
      this.retry = this.retry.bind(this);
    }
    static getDerivedStateFromError(error) {
      return { error };
    }
    componentDidCatch(error, info) {
      try {
        console.error("[container-manager] " + (this.props.label || "面板") + " 渲染失败", error, info);
      } catch {
      }
    }
    retry() {
      this.setState({ error: null });
    }
    render() {
      const error = this.state.error;
      if (!error) return this.props.children;
      const where = this.props.label || "这块内容";
      const text = String(error && (error.stack || error.message) || error || "未知错误");
      const head = text.split("\n").slice(0, 8).join("\n");
      return h(
        "div",
        { "data-cm-card": "", "data-cm-crash": "" },
        h("div", { "data-cm-warn": "" }, where + " 渲染出错，已经拦在这里（页面其它部分还能用）"),
        h("pre", { "data-cm-pre": "" }, head),
        h(
          "div",
          { "data-cm-actions": "" },
          h("button", { "data-cm-btn": "", "data-primary": "", onClick: this.retry }, "重试"),
          h("button", { "data-cm-btn": "", onClick: () => {
            try {
              window.location.reload();
            } catch {
            }
          } }, "刷新页面")
        ),
        h(
          "div",
          { "data-cm-dim": "", style: { marginTop: "6px" } },
          "把上面这几行发给汐，就能直接定位。"
        )
      );
    }
  };
  function useStats(nodeIds) {
    const ids = Array.isArray(nodeIds) ? nodeIds.filter(Boolean) : [];
    const key = ids.join(",");
    const [byNode, setByNode] = react_default.useState(/* @__PURE__ */ new Map());
    const [problems, setProblems] = react_default.useState(/* @__PURE__ */ new Map());
    react_default.useEffect(() => {
      const list = key ? key.split(",") : [];
      if (list.length === 0) return void 0;
      let cancelled = false;
      let timer = null;
      const tick = async () => {
        const values = /* @__PURE__ */ new Map();
        const failures = /* @__PURE__ */ new Map();
        await Promise.all(list.map(async (id) => {
          try {
            const data = await jget("/stats?node=" + encodeURIComponent(id));
            values.set(id, data);
          } catch (e) {
            failures.set(id, e && e.message ? e.message : String(e));
          }
        }));
        if (cancelled) return;
        pushCpuSamples(values);
        pushHostLoad(values);
        setByNode(values);
        setProblems(failures);
        timer = window.setTimeout(tick, 1e4);
      };
      tick();
      return () => {
        cancelled = true;
        if (timer) window.clearTimeout(timer);
      };
    }, [key]);
    const out = /* @__PURE__ */ new Map();
    for (const id of key ? key.split(",") : []) {
      const value = byNode.get(id) || null;
      const rows = value && Array.isArray(value.containers) ? value.containers : [];
      const byName = /* @__PURE__ */ new Map();
      for (const row of rows) byName.set(row.name, row);
      out.set(id, { value, problem: problems.get(id) || null, rows, byName });
    }
    return out;
  }
  function useHostHistory(nodeId, minutes) {
    const [state, setState] = react_default.useState({ series: [], info: null, problem: null });
    react_default.useEffect(() => {
      if (!nodeId) return void 0;
      let cancelled = false;
      let timer = null;
      const tick = async () => {
        try {
          const data = await jget("/metrics?node=" + encodeURIComponent(nodeId) + "&minutes=" + encodeURIComponent(minutes) + "&points=120");
          if (!cancelled) {
            setState({
              series: Array.isArray(data.series) ? data.series : [],
              info: data.info || null,
              problem: null
            });
          }
        } catch (e) {
          if (!cancelled) {
            setState((prev) => ({ ...prev, problem: e && e.message ? e.message : String(e) }));
          }
        }
        if (!cancelled) timer = window.setTimeout(tick, 6e4);
      };
      tick();
      return () => {
        cancelled = true;
        if (timer) window.clearTimeout(timer);
      };
    }, [nodeId, minutes]);
    return state;
  }
  function HostSpark({ series }) {
    const list = (Array.isArray(series) ? series : []).map(Number).filter(Number.isFinite);
    if (list.length < 2) return null;
    const width = 100;
    const height = 26;
    const peak = Math.max(...list);
    const scale = peak > 0 ? peak : 1;
    const step = width / (list.length - 1);
    const at = (value, index) => (index * step).toFixed(2) + "," + (height - value / scale * (height - 3) - 1.5).toFixed(2);
    const points = list.map(at).join(" ");
    const tail = at(list[list.length - 1], list.length - 1).split(",");
    return h(
      "svg",
      {
        "data-cm-spark": "",
        viewBox: "0 0 " + width + " " + height,
        preserveAspectRatio: "none",
        "aria-hidden": "true",
        focusable: "false",
        title: "近 " + list.length + " 次采样，峰值 " + peak.toFixed(2)
      },
      h("polygon", { "data-cm-spark-area": "", points: "0," + height + " " + points + " " + width + "," + height }),
      h("polyline", { "data-cm-spark-line": "", points, vectorEffect: "non-scaling-stroke" }),
      h("circle", { "data-cm-spark-dot": "", cx: tail[0], cy: tail[1], r: 1.5 })
    );
  }
  function RowBars({ usage }) {
    if (!usage) return null;
    const cpu = Math.max(0, Math.min(100, Number(usage.cpuPercent) || 0));
    const limit = Number(usage.memLimit) || 0;
    const mem = limit > 0 ? Math.max(0, Math.min(100, (Number(usage.memUsed) || 0) / limit * 100)) : null;
    if (!(cpu > 0.5) && (mem === null || !(mem > 0.5))) return null;
    const bars = [h(
      "i",
      { key: "cpu", "data-kind": "cpu", title: "CPU " + cpu.toFixed(1) + "%" },
      h("b", { style: { width: cpu.toFixed(1) + "%" } })
    )];
    if (mem !== null) {
      bars.push(h(
        "i",
        { key: "mem", "data-kind": "mem", title: "占内存上限 " + mem.toFixed(0) + "%" },
        h("b", { style: { width: mem.toFixed(1) + "%" } })
      ));
    }
    return h("div", { "data-cm-bars": "" }, bars);
  }
  function Meter({ percent, tick, tall }) {
    const value = Math.max(0, Math.min(100, Number(percent) || 0));
    const props = { "data-cm-meter": "" };
    if (tall) props["data-tall"] = "";
    if (value >= 90) props["data-bad"] = "";
    else if (value >= 75) props["data-warn"] = "";
    const mark = Number(tick) > 0 && Number(tick) < 100 ? h("u", { "data-cm-tick": "", style: { left: Number(tick) + "%" } }) : null;
    return h("div", props, h("i", { style: { width: value + "%" } }), mark);
  }
  function TabContent({ render }) {
    return render();
  }
  function useHostNet() {
    const [data, setData] = react_default.useState(null);
    const [problem, setProblem] = react_default.useState(null);
    react_default.useEffect(() => {
      let cancelled = false;
      let timer = null;
      const tick = async () => {
        try {
          const value = await jget("/net/host");
          if (cancelled) return;
          setData(value);
          setProblem(null);
        } catch (e) {
          if (cancelled) return;
          setProblem(e && e.message ? e.message : String(e));
        }
        if (!cancelled) timer = window.setTimeout(tick, 1e4);
      };
      tick();
      return () => {
        cancelled = true;
        if (timer) window.clearTimeout(timer);
      };
    }, []);
    return { data, problem };
  }
  function planBlock(plan) {
    if (!plan || !Array.isArray(plan.items) || plan.items.length === 0) return null;
    return h(
      "div",
      { "data-cm-plan": "" },
      ...plan.items.map((entry, index) => h("div", {
        key: index,
        "data-cm-planitem": "",
        "data-tone": entry.tone || "info"
      }, entry.text)),
      Array.isArray(plan.blockers) && plan.blockers.length > 0 ? h("div", { "data-cm-planblock": "" }, "会挡住：" + plan.blockers.join("；")) : null
    );
  }
  function fieldWide(label, input) {
    return h("div", { "data-cm-field": "", style: { gridColumn: "1 / -1" } }, h("label", null, label), input);
  }
  function sec(label) {
    return h("div", { "data-cm-sec": "" }, label);
  }
  function linesBox(value, onChange, placeholder) {
    return h("textarea", {
      "data-cm-input": "",
      value,
      placeholder,
      spellCheck: false,
      style: { minHeight: "62px", resize: "vertical", fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "var(--cm-f-sm)", lineHeight: "1.55" },
      onChange: (event) => onChange(event.target.value)
    });
  }
  function field(label, input) {
    return h("div", { "data-cm-field": "" }, h("label", null, label), input);
  }
  var VIEWS = [
    ["podman", "Podman"],
    ["lxc", "LXC"],
    ["monitor", "系统监控"],
    ["host", "宿主网络"],
    ["capability", "体检"],
    ["activity", "活动"]
  ];
  var PODMAN_TABS = [
    ["projects", "项目"],
    ["containers", "容器"],
    ["images", "镜像"],
    ["volumes", "卷"],
    ["networks", "网络"],
    ["pods", "Pod"],
    ["secrets", "密钥"],
    ["quadlet", "Quadlet"]
  ];
  var LXC_TABS = [
    ["containers", "容器"],
    ["images", "镜像"],
    ["networks", "网络"],
    ["storage", "存储"],
    ["backup", "备份"]
  ];
  var HOST_TABS = [
    ["interfaces", "网卡"],
    ["routes", "路由"],
    ["dns", "DNS"],
    ["firewall", "防火墙"],
    ["diagnose", "诊断"]
  ];
  function ContainerIcon({ size }) {
    const edge = typeof size === "number" ? size : 18;
    return h(
      "svg",
      {
        width: edge,
        height: edge,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true"
      },
      h("path", { d: "M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z" }),
      h("path", { d: "M4 7.5 12 12l8-4.5M12 12v9" }),
      h("circle", { cx: 19.2, cy: 5.2, r: 2.2, fill: "var(--dsw-alias-state-success-primary,#22c55e)", stroke: "none" })
    );
  }

  // src/client/host-net.js
  function ConnectionEditor({ name, busy, run, onClose }) {
    const [state, setState] = react_default.useState({ loading: true, error: null, data: null });
    const [draft, setDraft] = react_default.useState(null);
    react_default.useEffect(() => {
      let cancelled = false;
      setState({ loading: true, error: null, data: null });
      jget("/net/connections/" + encodeURIComponent(name) + "/full").then((data2) => {
        if (cancelled) return;
        setState({ loading: false, error: null, data: data2 });
        setDraft(draftFromConnection(data2));
      }).catch((e) => {
        if (cancelled) return;
        setState({ loading: false, error: e && e.message ? e.message : String(e), data: null });
      });
      return () => {
        cancelled = true;
      };
    }, [name]);
    if (state.loading) return h("div", { "data-cm-card": "" }, h("div", { "data-cm-dim": "" }, "读连接配置中…"));
    if (state.error) {
      return h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-warn": "" }, state.error),
        h("button", { "data-cm-btn": "", style: { marginTop: "8px" }, onClick: onClose }, "返回")
      );
    }
    const data = state.data;
    const set = (key) => (e) => setDraft(Object.assign({}, draft, { [key]: e.target.value }));
    const check = (key) => (e) => setDraft(Object.assign({}, draft, { [key]: e.target.checked }));
    const save = () => {
      const patch = patchFromDraft(draft, data);
      run(jpost("/net/connections/" + encodeURIComponent(name), { patch }), "改动已挂起，去待确认里点一下");
    };
    return h(
      "div",
      { "data-cm-card": "" },
      h(
        "div",
        { "data-cm-ghead": "", style: { paddingLeft: 0 } },
        "编辑 " + data.name,
        h("span", { "data-cm-dim": "", style: { marginLeft: "8px", fontWeight: "400" } }, data.type)
      ),
      data.readOnly ? h("div", { "data-cm-warn": "", style: { marginBottom: "8px" } }, "这条连接是只读的，改不动。") : null,
      h("div", { "data-cm-sec": "" }, "通用"),
      h(
        "div",
        { "data-cm-formrow": "" },
        field("连接名", h("input", { "data-cm-input": "", value: data.name, disabled: true })),
        field("接口", h("input", { "data-cm-input": "", value: data.interfaceName, disabled: true })),
        field("优先级", h("input", { "data-cm-input": "", type: "number", value: draft.autoconnectPriority, onChange: set("autoconnectPriority") })),
        field("防火墙 zone", h("input", { "data-cm-input": "", value: draft.zone, placeholder: "例如 public", onChange: set("zone") }))
      ),
      h(
        "label",
        { "data-cm-check": "" },
        h("input", { type: "checkbox", checked: draft.autoconnect, onChange: check("autoconnect") }),
        "开机自动连接"
      ),
      h("div", { "data-cm-sec": "" }, "IPv4"),
      h(
        "div",
        { "data-cm-formrow": "" },
        field("方式", h(
          "select",
          { "data-cm-input": "", value: draft.method, onChange: set("method") },
          ...[["auto", "自动（DHCP）"], ["manual", "手动"], ["disabled", "关掉 IPv4"], ["ignore", "不管 IPv4"]].map((pair) => h("option", { key: pair[0], value: pair[0] }, pair[1]))
        )),
        field("网关", h("input", { "data-cm-input": "", value: draft.gateway, placeholder: "留空 = 不设", onChange: set("gateway") }))
      ),
      field("地址（每行一个，带前缀）", h("textarea", {
        "data-cm-input": "",
        rows: 2,
        value: draft.addresses,
        placeholder: "192.168.1.10/24",
        onChange: set("addresses")
      })),
      field("DNS（空格或逗号分隔）", h("input", { "data-cm-input": "", value: draft.dns, placeholder: "203.0.113.53 1.1.1.1", onChange: set("dns") })),
      field("搜索域", h("input", { "data-cm-input": "", value: draft.dnsSearch, placeholder: "lan example.com", onChange: set("dnsSearch") })),
      field("静态路由（每行：目的 网关 metric）", h("textarea", {
        "data-cm-input": "",
        rows: 2,
        value: draft.routes,
        placeholder: "10.0.0.0/8 10.1.1.1 50",
        onChange: set("routes")
      })),
      h(
        "label",
        { "data-cm-check": "" },
        h("input", { type: "checkbox", checked: draft.neverDefault, onChange: check("neverDefault") }),
        "不要把这条当默认路由"
      ),
      h("div", { "data-cm-sec": "" }, "IPv6"),
      h(
        "div",
        { "data-cm-formrow": "" },
        field("方式", h(
          "select",
          { "data-cm-input": "", value: draft.ipv6Method, onChange: set("ipv6Method") },
          ...[["auto", "自动"], ["manual", "手动"], ["disabled", "关掉 IPv6"], ["ignore", "不管 IPv6"]].map((pair) => h("option", { key: pair[0], value: pair[0] }, pair[1]))
        )),
        field("网关", h("input", { "data-cm-input": "", value: draft.ipv6Gateway, onChange: set("ipv6Gateway") }))
      ),
      field("地址（每行一个，带前缀）", h("textarea", {
        "data-cm-input": "",
        rows: 2,
        value: draft.ipv6Addresses,
        placeholder: "fd00::10/64",
        onChange: set("ipv6Addresses")
      })),
      field("DNS", h("input", { "data-cm-input": "", value: draft.ipv6Dns, placeholder: "2400:3200::1", onChange: set("ipv6Dns") })),
      data.type === "802-3-ethernet" ? h(
        "div",
        null,
        h("div", { "data-cm-sec": "" }, "以太网"),
        h(
          "div",
          { "data-cm-formrow": "" },
          field("MTU（留空 = 自动）", h("input", { "data-cm-input": "", type: "number", value: draft.mtu, placeholder: "1500", onChange: set("mtu") })),
          field("克隆 MAC", h("input", { "data-cm-input": "", value: draft.clonedMac, placeholder: "留空 = 用真 MAC", onChange: set("clonedMac") }))
        )
      ) : null,
      data.type === "bridge" ? h(
        "div",
        null,
        h("div", { "data-cm-sec": "" }, "网桥"),
        h(
          "label",
          { "data-cm-check": "" },
          h("input", { type: "checkbox", checked: draft.bridgeStp, onChange: check("bridgeStp") }),
          "开启 STP"
        ),
        h(
          "div",
          { "data-cm-formrow": "" },
          field("优先级（越小越优先）", h("input", { "data-cm-input": "", type: "number", value: draft.bridgePriority, placeholder: "32768", onChange: set("bridgePriority") })),
          field("转发延迟（秒）", h("input", { "data-cm-input": "", type: "number", value: draft.bridgeForwardDelay, placeholder: "15", onChange: set("bridgeForwardDelay") }))
        )
      ) : null,
      data.type === "bond" ? h(
        "div",
        null,
        h("div", { "data-cm-sec": "" }, "链路聚合"),
        h(
          "div",
          { "data-cm-formrow": "" },
          field("模式", h(
            "select",
            { "data-cm-input": "", value: draft.bondMode, onChange: set("bondMode") },
            ...[
              ["active-backup", "active-backup（主备）"],
              ["balance-rr", "balance-rr（轮询）"],
              ["balance-xor", "balance-xor"],
              ["802.3ad", "802.3ad（LACP）"],
              ["broadcast", "broadcast"]
            ].map((pair) => h("option", { key: pair[0], value: pair[0] }, pair[1]))
          )),
          field("miimon（毫秒）", h("input", { "data-cm-input": "", type: "number", value: draft.bondMiimon, placeholder: "100", onChange: set("bondMiimon") }))
        )
      ) : null,
      data.type === "vlan" ? h(
        "div",
        null,
        h("div", { "data-cm-sec": "" }, "VLAN"),
        h(
          "div",
          { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } },
          "VLAN id " + (data.vlan.id || "—") + "，挂载在 " + (data.vlan.parent || "—") + " 上。改这两项要删了重建。"
        )
      ) : null,
      data.type === "wireguard" ? h(
        "div",
        null,
        h("div", { "data-cm-sec": "" }, "WireGuard"),
        h(
          "div",
          { "data-cm-formrow": "" },
          field("监听端口", h("input", { "data-cm-input": "", type: "number", value: draft.wgPort, onChange: set("wgPort") })),
          field("私钥", h("input", { "data-cm-input": "", value: data.wireguard.privateKey || "", disabled: true }))
        ),
        h(
          "div",
          { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)", marginBottom: "6px" } },
          data.wireguard.peerError ? "对端读不到：" + data.wireguard.peerError : "对端 " + (data.wireguard.peers || []).length + " 个"
        ),
        ...(data.wireguard.peers || []).map((peer) => h(
          "div",
          { key: peer.publicKey, "data-cm-netrow": "" },
          h("div", { "data-cm-mono": "", style: { fontSize: "var(--cm-f-xs)" } }, peer.publicKey.slice(0, 20) + "…"),
          h(
            "div",
            { "data-cm-dim": "", "data-cm-mono": "", style: { fontSize: "var(--cm-f-xs)" } },
            (peer.endpoint || "无 endpoint") + " · 允许 " + (peer.allowedIps || []).join(", ") + " · 收 " + sizeText(peer.rxBytes) + " 发 " + sizeText(peer.txBytes) + (peer.latestHandshake ? " · " + new Date(peer.latestHandshake * 1e3).toLocaleString() : " · 还没握过手")
          )
        ))
      ) : null,
      h(
        "div",
        { "data-cm-formrow": "", style: { marginTop: "12px" } },
        h("button", { "data-cm-btn": "", "data-primary": "", disabled: busy, onClick: save }, "保存（会挂起）"),
        h("button", { "data-cm-btn": "", onClick: onClose }, "收起"),
        h("button", {
          "data-cm-btn": "",
          "data-danger": "",
          disabled: busy,
          onClick: () => run(
            jpost("/net/connections/" + encodeURIComponent(name) + "/delete", {}),
            "删除已挂起，去待确认里点一下"
          )
        }, "删除连接")
      )
    );
  }
  function HostInterfacesView({ hostNet, busy, run, editing, onEdit }) {
    const [openIf, setOpenIf] = react_default.useState("");
    const [netCreating, setNetCreating] = react_default.useState(false);
    const data = hostNet.data;
    const rateRef = react_default.useRef(null);
    const [rates, setRates] = react_default.useState({});
    react_default.useEffect(() => {
      if (!data || !data.ok || !Array.isArray(data.interfaces)) return;
      const now = Date.now();
      const prev = rateRef.current;
      if (prev && now > prev.at) {
        const seconds = (now - prev.at) / 1e3;
        const next = {};
        for (const item of data.interfaces) {
          const before = prev.stats[item.name];
          if (!before) continue;
          next[item.name] = {
            rx: Math.max(0, (item.stats.rxBytes - before.rx) / seconds),
            tx: Math.max(0, (item.stats.txBytes - before.tx) / seconds)
          };
        }
        setRates(next);
      }
      const snapshot = {};
      for (const item of data.interfaces) {
        snapshot[item.name] = { rx: item.stats.rxBytes, tx: item.stats.txBytes };
      }
      rateRef.current = { at: now, stats: snapshot };
    }, [data]);
    if (!data || !data.ok) {
      return h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-warn": "" }, hostNet.problem ? "读不到宿主网络：" + hostNet.problem : "读取中…")
      );
    }
    const neighbors = data.neighbors || [];
    const toggleIf = (name) => setOpenIf(openIf === name ? "" : name);
    return h(
      "div",
      null,
      h(
        "div",
        { "data-cm-formrow": "", style: { marginBottom: "10px" } },
        h("button", {
          "data-cm-btn": "",
          ...netCreating ? {} : { "data-primary": "" },
          onClick: () => setNetCreating(!netCreating)
        }, netCreating ? "收起" : "＋ 新建连接")
      ),
      netCreating ? h(ConnectionCreateForm, { busy, run, onClose: () => setNetCreating(false) }) : null,
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "宿主网卡（" + data.interfaces.length + "）"),
        h(
          "div",
          { "data-cm-dim": "", style: { marginBottom: "4px", fontSize: "var(--cm-f-xs)" } },
          "点一行展开邻居表。速率与驱动来自 /sys。"
        ),
        ...data.interfaces.map((item) => {
          const open = openIf === item.name;
          const mine = neighbors.filter((entry) => entry.device === item.name);
          return h(
            "div",
            { key: item.name, "data-cm-netrow": "" },
            h(
              "div",
              {
                style: { display: "flex", gap: "8px", alignItems: "center", cursor: "pointer" },
                onClick: () => toggleIf(item.name)
              },
              h(Dot, { tone: item.state === "up" ? "on" : "off" }),
              h("strong", null, item.name),
              h("span", { "data-cm-dim": "" }, item.type + (item.driver ? " · " + item.driver : "")),
              h("div", { "data-cm-grow": "" }),
              item.speed ? h("span", { "data-cm-dim": "", "data-cm-mono": "" }, item.speed + " Mb/s") : null,
              rates[item.name] ? h(
                "span",
                { "data-cm-mono": "", style: { fontSize: "var(--cm-f-xs)", color: "var(--cm-accent)" } },
                sizeText(rates[item.name].rx) + "/s ↓ " + sizeText(rates[item.name].tx) + "/s ↑"
              ) : null,
              h(
                "span",
                { "data-cm-dim": "", "data-cm-mono": "" },
                sizeText(item.stats.rxBytes) + " ↓ / " + sizeText(item.stats.txBytes) + " ↑"
              ),
              h("span", { "data-cm-dim": "" }, open ? "−" : "+")
            ),
            h(
              "div",
              { "data-cm-mono": "", style: { fontSize: "var(--cm-f-sm)", marginTop: "2px" } },
              (item.addresses || []).filter((entry) => entry.family === "inet").map((entry) => entry.address + "/" + entry.prefix).join("  ") || "没有 IPv4"
            ),
            h(
              "div",
              { "data-cm-dim": "", "data-cm-mono": "", style: { fontSize: "var(--cm-f-xs)", marginTop: "1px" } },
              "MTU " + item.mtu + " · MAC " + item.mac
            ),
            open ? h(
              "div",
              { style: { marginTop: "6px" } },
              h(
                "div",
                { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)", marginBottom: "2px" } },
                mine.length ? "邻居 " + mine.length + " 条" : "还没有邻居记录"
              ),
              ...mine.slice(0, 15).map((entry) => h("div", {
                key: entry.address,
                "data-cm-mono": "",
                style: { fontSize: "var(--cm-f-xs)", color: "var(--cm-text-dim)" }
              }, entry.address + "  " + (entry.mac || "—") + "  " + entry.state))
            ) : null
          );
        })
      ),
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "NetworkManager 连接"),
        h(
          "div",
          { "data-cm-dim": "", style: { marginBottom: "6px", fontSize: "var(--cm-f-xs)" } },
          "点「编辑」改配置。启停、删除、新建都会先挂起，等你在待确认里点。"
        ),
        ...(data.connections || []).map((conn) => h(
          "div",
          { key: conn.name, "data-cm-netrow": "" },
          h(
            "div",
            { style: { display: "flex", gap: "8px", alignItems: "center" } },
            h(Dot, { tone: conn.state === "activated" ? "on" : "off" }),
            h("strong", null, conn.name),
            h("span", { "data-cm-dim": "" }, conn.type + (conn.device ? " / " + conn.device : "")),
            h("div", { "data-cm-grow": "" }),
            h("span", { "data-cm-dim": "", "data-cm-mono": "" }, conn.state)
          ),
          h(
            "div",
            { "data-cm-formrow": "", style: { marginTop: "4px" } },
            h("button", {
              "data-cm-btn": "",
              onClick: () => onEdit(editing === conn.name ? "" : conn.name)
            }, editing === conn.name ? "收起" : "编辑"),
            conn.device ? h("button", {
              "data-cm-btn": "",
              disabled: busy,
              onClick: () => run(
                jpost("/net/connections/" + encodeURIComponent(conn.name) + "/state", { up: conn.state !== "activated" }),
                (conn.state === "activated" ? "停用" : "启用") + "已挂起，去待确认里点一下"
              )
            }, conn.state === "activated" ? "停用" : "启用") : null
          )
        ))
      ),
      editing ? h(ConnectionEditor, { name: editing, busy, run, onClose: () => onEdit("") }) : null
    );
  }
  var CONNECTION_TYPE_CHOICES = [
    ["bridge", "网桥"],
    ["bond", "链路聚合"],
    ["vlan", "VLAN"],
    ["wireguard", "WireGuard"],
    ["ethernet", "以太网"],
    ["macvlan", "macvlan"],
    ["dummy", "虚拟接口（dummy）"]
  ];
  function ConnectionCreateForm({ busy, run, onClose }) {
    const [type, setType] = react_default.useState("bridge");
    const [name, setName] = react_default.useState("");
    const [ifname, setIfname] = react_default.useState("");
    const [parent, setParent] = react_default.useState("");
    const [vlanId, setVlanId] = react_default.useState("10");
    const [method, setMethod] = react_default.useState("manual");
    const [addresses, setAddresses] = react_default.useState("");
    const [gateway, setGateway] = react_default.useState("");
    const [dns, setDns] = react_default.useState("");
    const needIfname = type === "ethernet" || type === "bridge" || type === "bond" || type === "wireguard";
    const needParent = type === "vlan" || type === "macvlan";
    const canSubmit = name.trim().length > 0 && !busy;
    const submit = () => {
      const spec = { type, name: name.trim() };
      if (needIfname) spec.interfaceName = ifname.trim() || name.trim();
      if (needParent) spec.parent = parent.trim();
      if (type === "vlan") spec.vlanId = Number(vlanId) || 0;
      spec.patch = {
        method,
        addresses: linesOf(addresses),
        gateway: gateway.trim(),
        dns: linesOf(dns.replace(/,/g, " ")).join(" ").split(/\s+/).filter(Boolean)
      };
      run(jpost("/net/connections/create", spec), "新建已挂起，去待确认里点一下");
    };
    return h(
      "div",
      { "data-cm-card": "" },
      h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "新建连接"),
      h(
        "div",
        { "data-cm-dim": "", style: { marginBottom: "8px", fontSize: "var(--cm-f-xs)" } },
        "建完会立刻激活。team 需要 teamd，这台机没有，所以不在列表里。"
      ),
      h(
        "div",
        { "data-cm-formrow": "" },
        field("类型", h(
          "select",
          { "data-cm-input": "", value: type, onChange: (e) => setType(e.target.value) },
          ...CONNECTION_TYPE_CHOICES.map((pair) => h("option", { key: pair[0], value: pair[0] }, pair[1]))
        )),
        field("连接名", h("input", { "data-cm-input": "", value: name, placeholder: "例如 br-lab", onChange: (e) => setName(e.target.value) }))
      ),
      needIfname ? field("接口名（留空 = 用连接名）", h("input", { "data-cm-input": "", value: ifname, placeholder: name || "br-lab", onChange: (e) => setIfname(e.target.value) })) : null,
      needParent ? h(
        "div",
        { "data-cm-formrow": "" },
        field("挂在哪块网卡上", h("input", { "data-cm-input": "", value: parent, placeholder: "enp125s0f0", onChange: (e) => setParent(e.target.value) })),
        type === "vlan" ? field("VLAN id", h("input", { "data-cm-input": "", type: "number", value: vlanId, onChange: (e) => setVlanId(e.target.value) })) : null
      ) : null,
      h(
        "div",
        { "data-cm-formrow": "" },
        field("IPv4 方式", h(
          "select",
          { "data-cm-input": "", value: method, onChange: (e) => setMethod(e.target.value) },
          ...[["manual", "手动"], ["auto", "自动（DHCP）"], ["disabled", "关掉"], ["ignore", "不管"]].map((pair) => h("option", { key: pair[0], value: pair[0] }, pair[1]))
        )),
        field("网关", h("input", { "data-cm-input": "", value: gateway, placeholder: "留空 = 不设", onChange: (e) => setGateway(e.target.value) }))
      ),
      field("地址（每行一个，带前缀）", h("textarea", {
        "data-cm-input": "",
        rows: 2,
        value: addresses,
        placeholder: "10.99.0.1/24",
        onChange: (e) => setAddresses(e.target.value)
      })),
      field("DNS", h("input", { "data-cm-input": "", value: dns, placeholder: "留空 = 不设", onChange: (e) => setDns(e.target.value) })),
      h(
        "div",
        { "data-cm-formrow": "", style: { marginTop: "10px" } },
        h("button", { "data-cm-btn": "", "data-primary": "", disabled: !canSubmit, onClick: submit }, "创建（会挂起）"),
        h("button", { "data-cm-btn": "", onClick: onClose }, "收起")
      )
    );
  }
  function HostRoutesView({ hostNet }) {
    const data = hostNet.data;
    if (!data || !data.ok) {
      return h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-warn": "" }, hostNet.problem ? "读不到宿主网络：" + hostNet.problem : "读取中…")
      );
    }
    return h(
      "div",
      { "data-cm-card": "" },
      h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "路由表（" + data.routes.length + "）"),
      h(
        "table",
        { "data-cm-table": "" },
        h("thead", null, h(
          "tr",
          null,
          h("th", null, "目标"),
          h("th", null, "网关"),
          h("th", null, "网卡"),
          h("th", null, "来源"),
          h("th", null, "metric")
        )),
        h("tbody", null, ...data.routes.map((route, index) => h(
          "tr",
          { key: route.destination + "#" + index },
          h("td", { "data-cm-mono": "" }, route.destination),
          h("td", { "data-cm-mono": "", "data-cm-dim": "" }, route.gateway || "—"),
          h("td", { "data-cm-mono": "" }, route.device || "—"),
          h("td", { "data-cm-dim": "" }, route.protocol || "—"),
          h("td", { "data-cm-dim": "" }, route.metric ? String(route.metric) : "—")
        )))
      )
    );
  }
  function ConnectionDnsForm({ connections, busy, run }) {
    const [picked, setPicked] = react_default.useState("");
    const [dns, setDns] = react_default.useState("");
    const usable = (connections || []).filter((item) => item.device);
    const value = picked || (usable[0] ? usable[0].name : "");
    return h(
      "div",
      { "data-cm-card": "" },
      h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "改某条连接的 DNS"),
      h(
        "div",
        { "data-cm-dim": "", style: { marginBottom: "8px", fontSize: "var(--cm-f-xs)" } },
        "只动 NetworkManager 连接里的 ipv4.dns。改完那条连接要重启一次才生效，所以走待确认，主网卡会断一下。"
      ),
      h(
        "div",
        { "data-cm-formrow": "" },
        h("select", {
          value,
          onChange: (e) => setPicked(e.target.value),
          "data-cm-input": "",
          style: { flex: "0 0 210px" }
        }, ...usable.map((item) => h("option", { key: item.name, value: item.name }, item.name))),
        h("input", {
          "data-cm-input": "",
          placeholder: "1.1.1.1 8.8.8.8（空格隔开，留空 = 清空）",
          value: dns,
          onChange: (e) => setDns(e.target.value),
          style: { flex: "1 1 auto" }
        }),
        h("button", {
          "data-cm-btn": "",
          disabled: busy || !value,
          onClick: () => run(
            jpost("/net/connections/" + encodeURIComponent(value), {
              patch: { dns: dns.trim() ? dns.trim().split(/\s+/) : [] }
            }),
            "改 DNS 已挂起，去待确认里点一下"
          )
        }, "改 DNS")
      )
    );
  }
  var NFT_OWNER_LABELS = {
    host: "宿主",
    podman: "Podman",
    lxc: "LXC",
    docker: "Docker",
    tailscale: "Tailscale"
  };
  var NFT_HOOK_LABELS = {
    input: "入站",
    forward: "转发",
    output: "出站",
    prerouting: "路由前",
    postrouting: "路由后"
  };
  function nftOwnerCategory(table) {
    if (!table) return "host";
    if (table.owner === "podman" || table.owner === "lxc" || table.owner === "docker") return "container";
    if (table.owner === "tailscale" || table.managedBy) return "other";
    return "host";
  }
  function nftCategoryRank(table) {
    const cat = nftOwnerCategory(table);
    if (cat === "host") return 0;
    if (cat === "container") return 1;
    return 2;
  }
  function compactManagedBy(raw) {
    const cleaned = String(raw || "").replace(/,\s*do not touch!?$/i, "").trim();
    return cleaned || String(raw || "").trim();
  }
  function nftVerdictTone(verdict) {
    if (verdict === "drop" || verdict === "reject") return "bad";
    if (verdict === "dnat" || verdict === "snat" || verdict === "masquerade" || verdict === "redirect" || verdict === "tproxy") return "warn";
    if (verdict === "jump" || verdict === "goto" || verdict === "vmap") return "accent";
    if (verdict === "accept") return "on";
    return "off";
  }
  function nftTableKey(table) {
    return String(table.family || "") + "/" + String(table.name || "");
  }
  function filterNftTables(tables, category, query) {
    const needle = String(query || "").trim().toLowerCase();
    const out = [];
    for (const table of Array.isArray(tables) ? tables : []) {
      if (category !== "all" && nftOwnerCategory(table) !== category) continue;
      const chains = Array.isArray(table.chains) ? table.chains : [];
      const sets = Array.isArray(table.sets) ? table.sets : [];
      const flowtables = Array.isArray(table.flowtables) ? table.flowtables : [];
      if (!needle) {
        out.push({ ...table, chains, sets, flowtables, matchCount: 0 });
        continue;
      }
      const tableMetaHit = (table.family + " " + table.name + " " + (table.managedBy || "") + " " + (NFT_OWNER_LABELS[table.owner] || "")).toLowerCase().includes(needle);
      if (tableMetaHit) {
        const visibleRuleCount = chains.reduce((sum, chain) => sum + (Array.isArray(chain.rules) ? chain.rules.length : 0), 0);
        out.push({ ...table, chains, sets, flowtables, matchCount: visibleRuleCount });
        continue;
      }
      const matchedChains = [];
      let matchCount = 0;
      for (const chain of chains) {
        const chainHeader = (chain.name + " " + (chain.hook || "") + " " + (chain.type || "") + " " + (chain.priority || "") + " " + (chain.policy || "")).toLowerCase();
        const rules = Array.isArray(chain.rules) ? chain.rules : [];
        if (chainHeader.includes(needle)) {
          matchedChains.push(chain);
          matchCount += Math.max(1, rules.length);
          continue;
        }
        const matchedRules = rules.filter((rule) => ((rule.text || "") + " " + (rule.verdict || "") + " " + (rule.jumpTarget || "") + " " + (rule.comment || "")).toLowerCase().includes(needle));
        if (matchedRules.length > 0) {
          matchedChains.push({ ...chain, rules: matchedRules });
          matchCount += matchedRules.length;
        }
      }
      const matchedSets = sets.filter(
        (item) => (item.name + " " + (item.type || "") + " " + (item.elements || []).join(" ")).toLowerCase().includes(needle)
      );
      const matchedFlowtables = flowtables.filter(
        (item) => (item.name + " " + (item.hook || "") + " " + (item.devices || []).join(" ")).toLowerCase().includes(needle)
      );
      matchCount += matchedSets.length + matchedFlowtables.length;
      if (matchedChains.length > 0 || matchedSets.length > 0 || matchedFlowtables.length > 0) {
        out.push({ ...table, chains: matchedChains, sets: matchedSets, flowtables: matchedFlowtables, matchCount });
      }
    }
    return out.sort((left, right) => {
      const rankDiff = nftCategoryRank(left) - nftCategoryRank(right);
      if (rankDiff !== 0) return rankDiff;
      const ruleDiff = (right.ruleCount || 0) - (left.ruleCount || 0);
      return ruleDiff !== 0 ? ruleDiff : nftTableKey(left).localeCompare(nftTableKey(right));
    });
  }
  function FirewallView(props) {
    const {
      data,
      loading,
      error,
      category: rawCategory,
      query: rawQuery,
      copied,
      onChangeCategory,
      onChangeQuery,
      onRefresh,
      onCopyRaw,
      onDownloadRaw
    } = props || {};
    const category = rawCategory || "all";
    const query = rawQuery || "";
    if (loading && !data) return h("div", { "data-cm-card": "" }, h("div", { "data-cm-dim": "" }, "读 nft 规则中…"));
    if (error) {
      return h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-warn": "" }, error),
        onRefresh ? h("button", { "data-cm-btn": "", style: { marginTop: "var(--cm-s2)" }, onClick: onRefresh }, "重试") : null
      );
    }
    if (!data || !data.ok) {
      return h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-warn": "" }, data && data.reason || "读不到防火墙。"),
        h(
          "div",
          { "data-cm-dim": "", style: { marginTop: "var(--cm-s2)", fontSize: "var(--cm-f-xs)" } },
          "nft 需要 root。本机 sudo -n 可用时才能读；读不到不代表没有规则。"
        ),
        onRefresh ? h("button", { "data-cm-btn": "", style: { marginTop: "var(--cm-s2)" }, onClick: onRefresh }, "重试") : null
      );
    }
    const ruleset = data.ruleset || null;
    const tables = ruleset && Array.isArray(ruleset.tables) ? ruleset.tables : Array.isArray(data.tables) ? data.tables.map((item) => ({
      family: item.family,
      name: item.name,
      owner: "host",
      managedBy: item.managedBy || "",
      chains: [],
      sets: [],
      flowtables: [],
      ruleCount: 0,
      chainCountFallback: Number(item.chains) || 0
    })) : [];
    const summary = ruleset && ruleset.summary || {
      tableCount: tables.length,
      chainCount: tables.reduce((sum, item) => sum + (item.chains.length || item.chainCountFallback || 0), 0),
      baseChainCount: 0,
      ruleCount: 0,
      setCount: 0,
      dnatCount: 0,
      hooks: [],
      dropHits: []
    };
    const countsByCategory = { all: tables.length, host: 0, container: 0, other: 0 };
    for (const table of tables) countsByCategory[nftOwnerCategory(table)] += 1;
    const visibleTables = filterNftTables(tables, category, query);
    const searching = Boolean(String(query || "").trim());
    const keyHooks = (Array.isArray(summary.hooks) ? summary.hooks : []).filter((item) => item.hook === "input" || item.hook === "forward" || item.hook === "output" || item.hasDropPolicy);
    const dropHits = (Array.isArray(summary.dropHits) ? summary.dropHits : []).filter((hit) => category === "all" || nftOwnerCategory(hit) === category);
    return h(
      "div",
      { "data-cm-fw": "" },
      /* ── 1. 摘要、默认策略与检索条 ── */
      h(
        "div",
        { "data-cm-card": "" },
        h(
          "div",
          { "data-cm-line": "" },
          h(Glyph, { name: "shield", size: 14 }),
          h("strong", null, "防火墙"),
          h(
            "span",
            { "data-cm-dim": "" },
            "nftables 只读 · " + summary.tableCount + " 张表 · " + summary.ruleCount + " 条规则" + (summary.dnatCount > 0 ? " · " + summary.dnatCount + " 条 NAT" : "")
          ),
          h("div", { "data-cm-grow": "" }),
          data.at ? h("span", { "data-cm-hint": "", "data-cm-mono": "" }, jobClock(data.at)) : null,
          onRefresh ? h("button", { "data-cm-btn": "", "data-cm-compact": "", disabled: loading, onClick: onRefresh }, loading ? "读取中…" : "刷新") : null,
          data.raw && onCopyRaw ? h("button", { "data-cm-btn": "", "data-cm-compact": "", onClick: onCopyRaw }, copied ? "已复制" : "复制") : null,
          data.raw && onDownloadRaw ? h("button", { "data-cm-btn": "", "data-cm-compact": "", onClick: onDownloadRaw }, "下载 .nft") : null
        ),
        keyHooks.length > 0 ? h(
          "div",
          { "data-cm-fw-policies": "" },
          ...keyHooks.map((item) => h(
            "span",
            {
              key: item.hook,
              "data-cm-fw-policy": "",
              "data-tone": item.hasDropPolicy ? "warn" : "on",
              title: item.chains.map((c) => c.family + "/" + c.table + " (" + c.policy + ")").join(" · ")
            },
            h(Dot, { tone: item.hasDropPolicy ? "warn" : "on" }),
            (NFT_HOOK_LABELS[item.hook] || item.hook) + " · " + (item.hasDropPolicy ? "默认拦截" : "默认放行")
          ))
        ) : null,
        data.rawTruncated ? h(
          "div",
          { "data-cm-warn": "", style: { marginTop: "var(--cm-s2)" } },
          "规则全文超过 200 KB，下载或复制的 .nft 已被截断；如需完整导出请在宿主机执行 sudo nft list ruleset。"
        ) : null,
        h(
          "div",
          { "data-cm-fw-toolbar": "" },
          h(
            "div",
            { "data-cm-chips": "" },
            ...[
              ["all", "全部"],
              ["host", "宿主"],
              ["container", "容器"],
              ["other", "托管"]
            ].filter((pair) => pair[0] === "all" || countsByCategory[pair[0]] > 0).map((pair) => h("button", {
              key: pair[0],
              "data-cm-chip": "",
              ...category === pair[0] ? { "data-on": "" } : {},
              onClick: () => onChangeCategory && onChangeCategory(pair[0])
            }, pair[1] + "（" + countsByCategory[pair[0]] + "）"))
          ),
          h("input", {
            "data-cm-input": "",
            "data-cm-fw-search": "",
            value: query,
            placeholder: "搜索端口、链名、规则或集合…",
            onChange: (e) => onChangeQuery && onChangeQuery(e.target.value)
          }),
          query && onChangeQuery ? h("button", { "data-cm-btn": "", "data-cm-compact": "", onClick: () => onChangeQuery("") }, "清空") : null
        )
      ),
      /* ── 2. 近期拦截（仅当有实际丢包命中且未搜索时，最多 3 条紧凑行） ── */
      dropHits.length > 0 && !searching ? h(
        "div",
        { "data-cm-card": "" },
        h(
          "div",
          { "data-cm-ghead": "", style: { paddingLeft: 0 } },
          "近期拦截（" + dropHits.length + "）",
          h("div", { "data-cm-grow": "" }),
          h("span", { "data-cm-hint": "" }, "点一行定位规则链")
        ),
        h(
          "div",
          { "data-cm-fw-hits": "" },
          ...dropHits.slice(0, 3).map((hit, index) => h(
            "button",
            {
              key: hit.family + "/" + hit.table + "/" + hit.chain + "#" + index,
              "data-cm-fw-hitrow": "",
              title: hit.text,
              onClick: () => onChangeQuery && onChangeQuery(hit.chain)
            },
            h("span", { "data-cm-fw-verdict": "", "data-tone": "bad" }, hit.logPrefix || hit.verdict),
            h("span", { "data-cm-mono": "" }, hit.family + "/" + hit.table + " · " + hit.chain),
            h("span", { "data-cm-grow": "" }),
            h("span", { "data-cm-mono": "", "data-cm-dim": "" }, hit.packets + " 包 · " + sizeText(hit.bytes))
          ))
        )
      ) : null,
      /* ── 3. 规则表（宿主在前、容器次之、托管在后；原生 details） ── */
      visibleTables.length === 0 ? h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-dim": "" }, tables.length === 0 ? "当前没有加载任何 nftables 规则表。" : "没有匹配当前筛选条件的规则。")
      ) : h(
        "div",
        { "data-cm-fw-tables": "" },
        ...visibleTables.map((table) => {
          const chains = Array.isArray(table.chains) ? table.chains : [];
          const sets = Array.isArray(table.sets) ? table.sets : [];
          const flowtables = Array.isArray(table.flowtables) ? table.flowtables : [];
          const activeChains = chains.filter((chain) => chain.rules && chain.rules.length > 0 || chain.isBase && chain.policy === "drop" || searching).sort((left, right) => {
            if (left.isBase !== right.isBase) return left.isBase ? -1 : 1;
            return left.name.localeCompare(right.name);
          });
          const hiddenEmptyCount = chains.length - activeChains.length;
          const badgeText = table.managedBy ? compactManagedBy(table.managedBy) : NFT_OWNER_LABELS[table.owner] || table.owner;
          return h(
            "details",
            {
              key: nftTableKey(table) + (searching ? ":search" : ":base"),
              "data-cm-details": "",
              "data-cm-fw-table": "",
              open: searching ? true : void 0
            },
            h(
              "summary",
              null,
              h(
                "span",
                { "data-cm-fw-summary": "" },
                h("strong", { "data-cm-mono": "" }, table.family + " " + table.name),
                h("span", {
                  "data-cm-fw-owner": "",
                  "data-owner": nftOwnerCategory(table)
                }, badgeText),
                h("span", { "data-cm-grow": "" }),
                h(
                  "span",
                  { "data-cm-dim": "", "data-cm-mono": "" },
                  searching && table.matchCount > 0 ? "命中 " + table.matchCount + " 项" : (table.ruleCount || 0) + " 条规则" + (sets.length > 0 ? " · " + sets.length + " 集合" : "")
                )
              )
            ),
            h(
              "div",
              { "data-cm-fw-tbody": "" },
              activeChains.length === 0 ? h(
                "div",
                { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } },
                hiddenEmptyCount > 0 ? "仅有 " + hiddenEmptyCount + " 条空链（默认放行）。" : "此表没有规则。"
              ) : activeChains.map((chain) => h(
                "div",
                { key: chain.name, "data-cm-fw-chain": "" },
                h(
                  "div",
                  { "data-cm-line": "", "data-cm-fw-chead": "" },
                  h("strong", { "data-cm-mono": "" }, chain.name),
                  chain.isBase && chain.hook ? h(
                    "span",
                    { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } },
                    NFT_HOOK_LABELS[chain.hook] || chain.hook
                  ) : null,
                  chain.isBase && chain.policy ? h("span", {
                    "data-cm-fw-verdict": "",
                    "data-tone": chain.policy === "drop" ? "warn" : "on"
                  }, "policy " + chain.policy) : null,
                  h("div", { "data-cm-grow": "" }),
                  h(
                    "span",
                    { "data-cm-dim": "", "data-cm-mono": "", style: { fontSize: "var(--cm-f-xs)" } },
                    (chain.rules || []).length + " 条"
                  )
                ),
                (chain.rules || []).length === 0 ? h("div", { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } }, "无规则，走默认策略") : h(
                  "div",
                  { "data-cm-fw-rules": "" },
                  ...(chain.rules || []).map((rule, idx) => h(
                    "div",
                    { key: idx, "data-cm-fw-rule": "" },
                    h("span", { "data-cm-fw-verdict": "", "data-tone": nftVerdictTone(rule.verdict) }, rule.verdict || "rule"),
                    h("span", { "data-cm-mono": "", "data-cm-fw-ruletext": "" }, rule.text),
                    rule.packets > 0 ? h("span", { "data-cm-mono": "", "data-cm-fw-counter": "" }, rule.packets + " 包") : null
                  ))
                )
              )),
              hiddenEmptyCount > 0 && activeChains.length > 0 ? h(
                "div",
                { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } },
                "另有 " + hiddenEmptyCount + " 条空链（默认放行）已折叠。"
              ) : null,
              flowtables.length > 0 ? h(
                "div",
                { "data-cm-dim": "", "data-cm-mono": "", style: { fontSize: "var(--cm-f-xs)" } },
                "flowtable: " + flowtables.map((ft) => ft.name + (ft.devices?.length ? " (" + ft.devices.join(", ") + ")" : "")).join(" · ")
              ) : null,
              sets.length > 0 ? h(
                "div",
                { "data-cm-fw-sets": "" },
                ...sets.map((item) => h(
                  "details",
                  { key: item.kind + ":" + item.name, "data-cm-details": "", style: { marginBottom: "var(--cm-s1)" } },
                  h(
                    "summary",
                    null,
                    "@" + item.name + "（" + item.elementCount + " 项）"
                  ),
                  item.elements.length === 0 ? h("div", { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } }, "空集合") : h(
                    "div",
                    { "data-cm-fw-setelems": "" },
                    ...item.elements.map((elem, idx) => h("span", { key: idx, "data-cm-tip": "" }, elem)),
                    item.elementCount > item.elements.length ? h(
                      "span",
                      { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } },
                      "… 共 " + item.elementCount + " 项"
                    ) : null
                  )
                ))
              ) : null
            )
          );
        })
      )
    );
  }
  function FirewallPane({ onToast } = {}) {
    const [state, setState] = react_default.useState({ loading: true, data: null, error: null });
    const [category, setCategory] = react_default.useState("all");
    const [query, setQuery] = react_default.useState("");
    const [copied, setCopied] = react_default.useState(false);
    const mountedRef = react_default.useRef(true);
    const seqRef = react_default.useRef(0);
    const copyTimerRef = react_default.useRef(null);
    react_default.useEffect(() => {
      mountedRef.current = true;
      return () => {
        mountedRef.current = false;
        seqRef.current += 1;
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      };
    }, []);
    const load = react_default.useCallback(async () => {
      const seq = seqRef.current + 1;
      seqRef.current = seq;
      setState((prev) => ({ loading: true, data: prev.data, error: null }));
      try {
        const value = await jget("/net/firewall");
        if (!mountedRef.current || seqRef.current !== seq) return;
        setState({ loading: false, data: value, error: null });
      } catch (e) {
        if (!mountedRef.current || seqRef.current !== seq) return;
        setState((prev) => ({ loading: false, data: prev.data, error: e && e.message ? e.message : String(e) }));
      }
    }, []);
    react_default.useEffect(() => {
      load();
    }, [load]);
    const copyRaw = async () => {
      const raw = state.data && state.data.raw ? state.data.raw : "";
      if (!raw) return;
      const ok = await copyText(raw);
      if (!mountedRef.current) return;
      if (ok) {
        setCopied(true);
        if (onToast) onToast("nftables 规则全文已复制");
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => {
          copyTimerRef.current = null;
          if (mountedRef.current) setCopied(false);
        }, 2e3);
      } else if (onToast) {
        onToast({ bad: true, text: "复制失败，可点右侧「下载 .nft」保存" });
      }
    };
    return h(FirewallView, {
      data: state.data,
      loading: state.loading,
      error: state.error,
      category,
      query,
      copied,
      onChangeCategory: setCategory,
      onChangeQuery: setQuery,
      onRefresh: load,
      onCopyRaw: () => {
        void copyRaw();
      },
      onDownloadRaw: () => {
        if (state.data && state.data.raw) downloadText("nft-ruleset.nft", state.data.raw);
      }
    });
  }
  function DiagnosePane() {
    const [target, setTarget] = react_default.useState("");
    const [count, setCount] = react_default.useState(4);
    const [busy, setBusy] = react_default.useState(false);
    const [result, setResult] = react_default.useState(null);
    const [error, setError] = react_default.useState(null);
    const ping = async () => {
      const host = target.trim();
      if (!host) return;
      setBusy(true);
      setError(null);
      setResult(null);
      try {
        setResult(await jpost("/net/diagnose", { target: host, count }));
      } catch (e) {
        setError(e && e.message ? e.message : String(e));
      } finally {
        setBusy(false);
      }
    };
    return h(
      "div",
      { "data-cm-card": "" },
      h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "连通性诊断"),
      h(
        "div",
        { "data-cm-dim": "", style: { marginBottom: "8px", fontSize: "var(--cm-f-xs)" } },
        "从这台机往外 ping。填 IP 或域名，不带参数。"
      ),
      h(
        "div",
        { "data-cm-formrow": "" },
        h("input", {
          "data-cm-input": "",
          placeholder: "8.8.8.8 或 baidu.com",
          value: target,
          onChange: (e) => setTarget(e.target.value),
          onKeyDown: (e) => {
            if (e.key === "Enter") ping();
          },
          style: { flex: "1 1 auto" }
        }),
        h("select", {
          value: String(count),
          onChange: (e) => setCount(Number(e.target.value)),
          "data-cm-input": "",
          style: { flex: "0 0 90px" }
        }, [1, 2, 4, 6, 10].map((n) => h("option", { key: n, value: String(n) }, n + " 个包"))),
        h("button", { "data-cm-btn": "", disabled: busy || !target.trim(), onClick: ping }, busy ? "ping 中…" : "ping")
      ),
      error ? h("div", { "data-cm-warn": "", style: { marginTop: "8px" } }, error) : null,
      result ? h(
        "div",
        { style: { marginTop: "10px" } },
        h(
          "div",
          { style: { display: "flex", gap: "8px", alignItems: "center" } },
          h(Dot, { tone: result.ok ? "on" : "off" }),
          h("strong", null, result.target),
          h("span", { "data-cm-dim": "" }, result.ok ? "通" : "不通")
        ),
        result.rtt ? h(
          "div",
          { "data-cm-mono": "", style: { fontSize: "var(--cm-f-sm)", marginTop: "4px" } },
          "rtt min/avg/max = " + result.rtt.min + " / " + result.rtt.avg + " / " + result.rtt.max + " ms",
          result.lossPercent ? " · 丢包 " + result.lossPercent + "%" : ""
        ) : h("div", { "data-cm-dim": "", style: { marginTop: "4px", fontSize: "var(--cm-f-sm)" } }, result.reason || ""),
        h(
          "pre",
          { "data-cm-mono": "", style: { margin: "6px 0 0", fontSize: "var(--cm-f-xs)", whiteSpace: "pre-wrap" } },
          result.output || ""
        )
      ) : null
    );
  }
  function HostDnsView({ hostNet, busy, run }) {
    const data = hostNet.data;
    const dns = data && data.dns ? data.dns : [];
    return h(
      "div",
      null,
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "系统 DNS（/etc/resolv.conf）"),
        dns.length === 0 ? h("div", { "data-cm-dim": "" }, "没有配置 nameserver。") : h("div", { "data-cm-mono": "", style: { fontSize: "var(--cm-f-sm)" } }, dns.join("\n"))
      ),
      h(ConnectionDnsForm, { connections: data && data.connections ? data.connections : [], busy, run })
    );
  }

  // src/client/ops.js
  var CHECK_TONE = { ok: "on", degraded: "warn", missing: "bad", unknown: "off" };
  function CapabilityPane({ nodes, onToast }) {
    const usable = nodes.filter((node) => node.available);
    const [nodeId, setNodeId] = react_default.useState(usable[0] ? usable[0].id : null);
    const [data, setData] = react_default.useState(null);
    const [error, setError] = react_default.useState("");
    const [busy, setBusy] = react_default.useState(false);
    const load = react_default.useCallback(async (refresh) => {
      if (!nodeId) return;
      setBusy(true);
      setError("");
      try {
        setData(await jget("/capabilities?node=" + encodeURIComponent(nodeId) + (refresh ? "&refresh=1" : "")));
      } catch (err) {
        setData(null);
        setError(err && err.message ? err.message : String(err));
      } finally {
        setBusy(false);
      }
    }, [nodeId]);
    react_default.useEffect(() => {
      load(false);
    }, [load]);
    if (usable.length === 0) {
      return h("div", { "data-cm-card": "" }, h("div", { "data-cm-warn": "" }, "没有可用的节点。"));
    }
    const checks = data && Array.isArray(data.checks) ? data.checks : [];
    const counts = {};
    for (const check of checks) counts[check.state] = (counts[check.state] || 0) + 1;
    function copyFix(text) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text);
          if (onToast) onToast("命令已复制");
        } else if (onToast) {
          onToast("浏览器不给剪贴板权限，手动选一下");
        }
      } catch {
        if (onToast) onToast("复制失败，手动选一下");
      }
    }
    return h(
      "div",
      { "data-cm-cap": "" },
      h(
        "div",
        { "data-cm-chipwrap": "" },
        h(
          "div",
          { "data-cm-chips": "" },
          nodes.map((node) => h("button", {
            key: node.id,
            "data-cm-chip": "",
            ...node.id === nodeId ? { "data-on": "" } : {},
            disabled: !node.available,
            title: node.available ? node.label : node.reason || "这个节点不可用",
            onClick: () => {
              if (node.available) setNodeId(node.id);
            }
          }, node.label))
        ),
        h("button", {
          "data-cm-btn": "",
          disabled: busy || !nodeId,
          onClick: () => load(true)
        }, busy ? "探…" : "重新探测")
      ),
      error ? h("div", { "data-cm-warn": "" }, error) : null,
      !error && !data ? h("div", { "data-cm-dim": "" }, "探测中…") : null,
      data ? h(
        "div",
        null,
        h(
          "div",
          {
            "data-cm-card": "",
            "data-cm-capsum": ""
          },
          h("div", { "data-cm-ghead": "", style: { paddingLeft: 0, margin: 0 } }, data.node + " 的能力"),
          h(
            "div",
            { "data-cm-dim": "" },
            [
              counts.ok ? counts.ok + " 项可用" : "",
              counts.degraded ? counts.degraded + " 项受限" : "",
              counts.missing ? counts.missing + " 项缺失" : "",
              counts.unknown ? counts.unknown + " 项没探出来" : ""
            ].filter(Boolean).join(" · ") || "没有可判定的项"
          ),
          data.lxcBackends && data.lxcBackends.length ? h("div", { "data-cm-dim": "" }, "LXC 能用的存储后端：" + data.lxcBackends.join(" / ")) : null
        ),
        h(
          "div",
          { "data-cm-caplist": "" },
          checks.map((check) => h(
            "div",
            { key: check.id, "data-cm-caprow": "" },
            h(Dot, { tone: CHECK_TONE[check.state] || "off" }),
            h(
              "div",
              { "data-cm-grow": "" },
              h(
                "div",
                { "data-cm-capname": "" },
                check.label,
                h("span", { "data-cm-dim": "", style: { marginLeft: "8px" } }, check.id)
              ),
              h("div", { "data-cm-dim": "", "data-cm-capdetail": "" }, check.detail)
            ),
            check.fix ? h("button", {
              "data-cm-btn": "",
              "data-cm-compact": "",
              title: check.fix,
              onClick: () => copyFix(check.fix)
            }, "复制修复命令") : null
          ))
        ),
        h(AuthzCard, { onToast }),
        h(AlertsCard, { onToast })
      ) : null
    );
  }
  function AlertsCard({ onToast }) {
    const [data, setData] = react_default.useState(null);
    const [error, setError] = react_default.useState("");
    const [busy, setBusy] = react_default.useState(false);
    const [hookUrl, setHookUrl] = react_default.useState("");
    const [hookKind, setHookKind] = react_default.useState("json");
    const load = react_default.useCallback(async () => {
      try {
        setData(await jget("/alerts"));
        setError("");
      } catch (err) {
        setError(err && err.message ? err.message : String(err));
      }
    }, []);
    react_default.useEffect(() => {
      load();
    }, [load]);
    async function saveRules(rules2) {
      setBusy(true);
      try {
        await jpost("/alerts/rules", { rules: rules2 });
        await load();
      } catch (err) {
        setError("存不了：" + (err && err.message ? err.message : String(err)));
      } finally {
        setBusy(false);
      }
    }
    function toggleRule(rule) {
      const rules2 = (data.rules || []).map((item) => item.kind === rule.kind ? { ...item, enabled: item.enabled === false } : item);
      saveRules(rules2);
    }
    async function addRule(kind) {
      if ((data.rules || []).some((rule) => rule.kind === kind)) return;
      const threshold = kind === "disk" ? 85 : kind === "pending" ? 10 : 3;
      await saveRules([...data.rules || [], { id: kind, kind, threshold, enabled: true }]);
    }
    async function addHook() {
      const url = hookUrl.trim();
      if (!/^https?:\/\//.test(url)) {
        setError("出口地址要以 http:// 或 https:// 开头。");
        return;
      }
      setBusy(true);
      try {
        await jpost("/alerts/webhooks/add", {
          id: "hook-" + Date.now().toString(36),
          name: hookKind + " 出口",
          url,
          kind: hookKind,
          enabled: true
        });
        setHookUrl("");
        await load();
        onToast && onToast("出口加好了，点「发一条测试」验证");
      } catch (err) {
        setError("加不了：" + (err && err.message ? err.message : String(err)));
      } finally {
        setBusy(false);
      }
    }
    async function removeHook(id) {
      setBusy(true);
      try {
        await jpost("/alerts/webhooks/delete", { id });
        await load();
      } catch (err) {
        setError("删不掉：" + (err && err.message ? err.message : String(err)));
      } finally {
        setBusy(false);
      }
    }
    async function sendTest() {
      setBusy(true);
      try {
        const result = await jpost("/alerts/test", {});
        const sent = (result.sent || []).length;
        const failed = (result.failed || []).length;
        onToast && onToast(failed > 0 ? { bad: true, text: sent + " 条发出，" + failed + " 条失败：" + (result.failed[0].message || "") } : "测试告警发出 " + sent + " 条");
        await load();
      } catch (err) {
        setError("发不了：" + (err && err.message ? err.message : String(err)));
      } finally {
        setBusy(false);
      }
    }
    if (!data) {
      return error ? h("div", { "data-cm-card": "" }, h("div", { "data-cm-warn": "" }, error)) : null;
    }
    const rules = data.rules || [];
    const hooks = data.webhooks || [];
    const KIND_TEXT = { unhealthy: "容器不健康", restarts: "容器反复重启", disk: "宿主盘占用", pending: "危险操作等人确认太久" };
    return h(
      "div",
      { "data-cm-card": "" },
      h(
        "div",
        { "data-cm-line": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0, margin: 0 } }, "告警出口"),
        h("div", { "data-cm-grow": "" }),
        h("button", { "data-cm-btn": "", disabled: busy || hooks.length === 0, onClick: sendTest }, "发一条测试")
      ),
      h(
        "div",
        { "data-cm-dim": "", style: { marginTop: "4px" } },
        "同一件事在 " + (data.dedupeMinutes || 30) + " 分钟内只发一次。出口地址只显示掩码，token 不会打到面板上。"
      ),
      h(
        "div",
        { "data-cm-facts": "", style: { marginTop: "8px", flexWrap: "wrap" } },
        rules.length === 0 ? h("span", { "data-cm-dim": "" }, "还没有规则，先添加一条。") : rules.map((rule) => h("button", {
          key: rule.kind,
          "data-cm-chip": "",
          ...rule.enabled === false ? {} : { "data-on": "" },
          title: "阈值 " + rule.threshold,
          disabled: busy,
          onClick: () => toggleRule(rule)
        }, (KIND_TEXT[rule.kind] || rule.kind) + " ≥ " + rule.threshold))
      ),
      h(
        "div",
        { "data-cm-facts": "", style: { marginTop: "8px", flexWrap: "wrap" } },
        ...Object.entries(KIND_TEXT).filter(([kind]) => !rules.some((rule) => rule.kind === kind)).map(([kind, label]) => h("button", { key: "add-" + kind, "data-cm-btn": "", disabled: busy, onClick: () => addRule(kind) }, "＋ " + label))
      ),
      hooks.length === 0 ? h("div", { "data-cm-warn": "", style: { marginTop: "8px" } }, "还没有出口 —— 告警只会留在面板里，没人会收到通知。") : h(
        "div",
        { style: { marginTop: "8px" } },
        ...hooks.map((hook) => h(
          "div",
          { key: hook.id, "data-cm-line": "" },
          h(Dot, { tone: hook.enabled ? "on" : "off" }),
          h("span", { "data-cm-mono": "", style: { fontSize: "var(--cm-f-xs)" } }, hook.url),
          h("span", { "data-cm-dim": "" }, hook.kind),
          h("div", { "data-cm-grow": "" }),
          h("button", { "data-cm-btn": "", "data-cm-compact": "", disabled: busy, onClick: () => removeHook(hook.id) }, "删")
        ))
      ),
      h(
        "div",
        { "data-cm-formrow": "", style: { marginTop: "8px" } },
        h(
          "select",
          {
            "data-cm-select": "",
            value: hookKind,
            onChange: (event) => setHookKind(event.target.value)
          },
          h("option", { value: "json" }, "json（POST 结构化体）"),
          h("option", { value: "ntfy" }, "ntfy"),
          h("option", { value: "bark" }, "bark")
        ),
        h("input", {
          "data-cm-input": "",
          style: { flex: "1", minWidth: "240px" },
          placeholder: "https://ntfy.sh/你的主题 或 https://api.day.app/你的key",
          value: hookUrl,
          onChange: (event) => setHookUrl(event.target.value)
        }),
        h("button", { "data-cm-btn": "", disabled: busy || !hookUrl.trim(), onClick: addHook }, "加出口")
      ),
      (data.recent || []).length > 0 ? h(
        "div",
        { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)", marginTop: "6px" } },
        "最近发过：" + data.recent.slice(-3).map((item) => item.title).join(" / ")
      ) : null,
      error ? h("div", { "data-cm-warn": "", style: { marginTop: "6px" } }, error) : null
    );
  }
  function AuthzCard({ onToast }) {
    const [data, setData] = react_default.useState(null);
    const [error, setError] = react_default.useState("");
    const [busy, setBusy] = react_default.useState(false);
    const load = react_default.useCallback(async () => {
      try {
        setData(await jget("/authz"));
        setError("");
      } catch (err) {
        setError(err && err.message ? err.message : String(err));
      }
    }, []);
    react_default.useEffect(() => {
      load();
    }, [load]);
    async function pick(role) {
      setBusy(true);
      try {
        await jpost("/authz/set", { role });
        await load();
        if (onToast) onToast("AI 现在是 " + role);
      } catch (err) {
        setError("改不了：" + (err && err.message ? err.message : String(err)));
      } finally {
        setBusy(false);
      }
    }
    if (!data) {
      return error ? h("div", { "data-cm-card": "" }, h("div", { "data-cm-warn": "" }, error)) : null;
    }
    const matrix = Array.isArray(data.matrix) ? data.matrix : [];
    return h(
      "div",
      { "data-cm-card": "" },
      h("div", { "data-cm-ghead": "", style: { paddingLeft: 0, margin: 0 } }, "AI 权限"),
      h(
        "div",
        { "data-cm-dim": "", style: { marginTop: "4px" } },
        "这道闸门管的是 AI 能「发起」什么，不是替人省确认：危险操作永远还要你在待确认里点一下。"
      ),
      h(
        "div",
        { "data-cm-facts": "", style: { marginTop: "8px", flexWrap: "wrap" } },
        matrix.map((row) => h("button", {
          key: row.role,
          "data-cm-btn": "",
          "data-cm-compact": "",
          ...row.role === data.role ? { "data-primary": "" } : {},
          disabled: busy,
          title: row.text,
          onClick: () => pick(row.role)
        }, row.role))
      ),
      h(
        "div",
        { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)", marginTop: "6px" } },
        (matrix.find((row) => row.role === data.role) || {}).text || ""
      ),
      data.deny && data.deny.length > 0 ? h(
        "div",
        { "data-cm-warn": "", style: { marginTop: "6px" } },
        "配置里还有 deny 名单挡着这些工具：" + data.deny.join("、")
      ) : null,
      error ? h("div", { "data-cm-warn": "", style: { marginTop: "6px" } }, error) : null
    );
  }
  function TrashPane() {
    const [items, setItems] = react_default.useState([]);
    const [error, setError] = react_default.useState("");
    const [busy, setBusy] = react_default.useState(false);
    const load = react_default.useCallback(async () => {
      try {
        setItems(await jget("/trash"));
        setError("");
      } catch (e) {
        setError(e.message);
      }
    }, []);
    react_default.useEffect(() => {
      load();
    }, [load]);
    async function act(op, id) {
      setBusy(true);
      setError("");
      try {
        await jpost("/trash/" + op, { id });
        await load();
      } catch (e) {
        setError(e.message);
      } finally {
        setBusy(false);
      }
    }
    return h(
      "div",
      { "data-cm-card": "" },
      h(
        "div",
        { "data-cm-line": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0, margin: 0 } }, "回收站"),
        h("div", { "data-cm-grow": "" }),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: load }, "刷新")
      ),
      h("div", { "data-cm-dim": "" }, "Podman 删除会先停容器并改名进这里；恢复会保留原运行状态，彻底删除才真的删。"),
      error ? h("div", { "data-cm-warn": "" }, error) : null,
      items.length === 0 ? h("div", { "data-cm-empty": "" }, "回收站是空的。") : items.map((item) => h(
        "div",
        { key: item.id, "data-cm-line": "" },
        h(
          "div",
          { "data-cm-grow": "" },
          h("div", null, item.originalName),
          h("div", { "data-cm-dim": "" }, item.node + " · " + item.createdAt)
        ),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: () => act("restore", item.id) }, "恢复"),
        h("button", { "data-cm-btn": "", "data-danger": "", disabled: busy, onClick: () => act("purge", item.id) }, "彻底删除")
      ))
    );
  }
  function ActivityPane() {
    const [rows, setRows] = react_default.useState([]);
    const [loading, setLoading] = react_default.useState(true);
    const [error, setError] = react_default.useState(null);
    const [filter, setFilter] = react_default.useState("all");
    const [limit, setLimit] = react_default.useState(300);
    const alive = react_default.useRef(true);
    const load = react_default.useCallback(async () => {
      try {
        const value = await jget("/audit?limit=" + limit);
        if (!alive.current) return;
        setRows(Array.isArray(value) ? value : []);
        setError(null);
      } catch (e) {
        if (alive.current) setError(e instanceof Error ? e : new Error(String(e)));
      } finally {
        if (alive.current) setLoading(false);
      }
    }, [limit]);
    react_default.useEffect(() => {
      alive.current = true;
      load();
    }, [load]);
    const shown = rows.filter((row) => {
      if (filter === "panel") return row.principal === "panel";
      if (filter === "api") return row.principal === "api";
      if (filter === "danger") {
        const action = String(row.action || "").toLowerCase();
        return AUDIT_DANGER.some((word) => action.includes(word));
      }
      return true;
    });
    return h(
      "div",
      null,
      h(
        "div",
        { "data-cm-card": "" },
        h(
          "div",
          { style: { display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" } },
          h("div", { "data-cm-ghead": "", style: { paddingLeft: 0, margin: 0 } }, "活动日志"),
          h("div", { "data-cm-grow": "" }),
          ...AUDIT_FILTERS.map((entry) => h("button", {
            key: entry[0],
            "data-cm-chip": "",
            ...filter === entry[0] ? { "data-on": "" } : {},
            onClick: () => setFilter(entry[0])
          }, entry[1])),
          h("button", { "data-cm-btn": "", disabled: loading, onClick: () => {
            setLoading(true);
            load();
          } }, "刷新")
        ),
        h(
          "div",
          { "data-cm-dim": "", style: { margin: "6px 0 10px", fontSize: "var(--cm-f-xs)" } },
          "最近 " + shown.length + " 条 · 谁点过危险操作、AI 发起过什么，都记在 audit.jsonl 里"
        )
      ),
      h(
        "div",
        { "data-cm-card": "" },
        error ? h("div", { "data-cm-warn": "" }, "读不到活动日志：" + error) : loading && rows.length === 0 ? h(
          "div",
          { "data-cm-skeleton": "" },
          h("div", { key: "sk1" }),
          h("div", { key: "sk2" }),
          h("div", { key: "sk3" })
        ) : shown.length === 0 ? h("div", { "data-cm-empty": "" }, "这个筛选下还没有记录。") : h(
          "div",
          { "data-cm-audit": "" },
          h(
            "div",
            { "data-cm-audit-row": "", "data-head": "" },
            h("span", null, "时间"),
            h("span", null, "谁"),
            h("span", null, "动作"),
            h("span", null, "目标"),
            h("span", null, "说明"),
            h("span", null, "结果")
          ),
          ...shown.map((row, index) => {
            const ok = auditOk(row);
            const target = [row.node, row.target].filter(Boolean).join(" / ");
            return h(
              "div",
              {
                key: String(row.ts || row.at || "") + "#" + index,
                "data-cm-audit-row": "",
                ...ok ? {} : { "data-bad": "" }
              },
              h("span", { "data-cm-mono": "" }, clockText(row.ts || row.at)),
              h("span", null, h("span", { "data-cm-audit-tag": "", ...row.principal === "panel" ? { "data-panel": "" } : {} }, row.principal || "?")),
              h("span", { "data-cm-mono": "", title: String(row.action || "") }, String(row.action || "—")),
              h("span", { title: target }, target || "—"),
              h(
                "span",
                {
                  title: row.detail && row.detail.args ? String(row.detail.args) : "",
                  "data-cm-dim": ""
                },
                row.detail && row.detail.intent ? String(row.detail.intent) + (row.detail.reversibleText ? " · " + row.detail.reversibleText : "") : "—"
              ),
              h("span", null, ok ? "ok" : String(row.error || row.result || "fail"))
            );
          })
        )
      ),
      h(TrashPane)
    );
  }
  var xtermPromise = null;
  var fitPromise = null;
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("加载失败：" + src));
      document.head.appendChild(script);
    });
  }
  function ensureXterm() {
    if (window.Terminal) return Promise.resolve();
    if (xtermPromise) return xtermPromise;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = API + "/static/xterm/xterm.css";
    document.head.appendChild(link);
    xtermPromise = loadScript(API + "/static/xterm/xterm.js").then(() => {
      if (!window.Terminal) throw new Error("xterm.js 加载了但没有 window.Terminal");
    });
    return xtermPromise;
  }
  function ensureFit() {
    if (window.FitAddon && window.FitAddon.FitAddon) return Promise.resolve();
    if (fitPromise) return fitPromise;
    fitPromise = loadScript(API + "/static/xterm/addon-fit.js").then(() => {
      if (!window.FitAddon || !window.FitAddon.FitAddon) throw new Error("addon-fit 加载了但没挂上 FitAddon");
    });
    return fitPromise;
  }
  function readTermTheme() {
    const fallback = {
      background: "#101114",
      foreground: "#e6e6e6",
      cursor: "#e6e6e6",
      selectionBackground: "rgba(128,128,128,.3)"
    };
    if (typeof window === "undefined" || !document.body) return fallback;
    const style = window.getComputedStyle(document.body);
    const read = (name, fb) => {
      const value = (style.getPropertyValue(name) || "").trim();
      return value || fb;
    };
    return {
      background: read("--dsw-alias-bg-layer-1", fallback.background),
      foreground: read("--dsw-alias-label-primary", fallback.foreground),
      cursor: read("--dsw-alias-label-primary", fallback.cursor),
      selectionBackground: read("--dsw-alias-interactive-bg-hover-accent", fallback.selectionBackground),
      // 亮色主题下终端是白底，xterm 默认那套深色 ANSI 调色板会看不见（尤其黄和青色），
      // 所以把常用的几个换成 DSH 自己的静态色板。
      black: read("--dsw-static-neutral-bluish-1000", "#0f1115"),
      red: read("--dsw-static-red-600", "#dc2626"),
      green: read("--dsw-static-green-500", "#22c55e"),
      yellow: read("--dsw-static-amber-600", "#dd8629"),
      blue: read("--dsw-static-blue-600", "#2563eb"),
      magenta: read("--dsw-static-violet-600", "#7c3aed"),
      cyan: read("--dsw-static-blue-400", "#60a5fa"),
      white: read("--dsw-static-neutral-bluish-00", "#ffffff"),
      brightBlack: read("--dsw-alias-label-tertiary", "#8b9096")
    };
  }
  function terminalSocketUrl(nodeId, name) {
    const scheme = window.location.protocol === "https:" ? "wss" : "ws";
    const query = "?node=" + encodeURIComponent(nodeId) + "&ref=" + encodeURIComponent(name);
    return scheme + "://" + window.location.host + API + "/terminal" + query;
  }
  function terminalStreamUrl(nodeId, name) {
    const query = "?node=" + encodeURIComponent(nodeId) + "&ref=" + encodeURIComponent(name);
    return API + "/terminal-stream" + query;
  }
  function TerminalPane({ nodeId, name }) {
    const TERM_SIZE_KEY = "cm-terminal-font-size";
    const TERM_MIN_SIZE = 11;
    const TERM_MAX_SIZE = 20;
    const TERM_DEFAULT_SIZE = 13;
    const readTermFontSize = () => {
      try {
        const saved = Number(window.localStorage.getItem(TERM_SIZE_KEY));
        if (Number.isFinite(saved) && saved >= TERM_MIN_SIZE && saved <= TERM_MAX_SIZE) return saved;
      } catch {
      }
      return TERM_DEFAULT_SIZE;
    };
    const saveTermFontSize = (size) => {
      try {
        window.localStorage.setItem(TERM_SIZE_KEY, String(size));
      } catch {
      }
    };
    const hostRef = react_default.useRef(null);
    const termRef = react_default.useRef(null);
    const fitRef = react_default.useRef(null);
    const socketRef = react_default.useRef(null);
    const streamSessionRef = react_default.useRef(null);
    const inputChainRef = react_default.useRef(Promise.resolve());
    const [fontSize, setFontSize] = react_default.useState(() => readTermFontSize());
    const [full, setFull] = react_default.useState(false);
    const [state, setState] = react_default.useState("loading");
    const [message, setMessage] = react_default.useState("");
    const [tick, setTick] = react_default.useState(0);
    const sizeRef = react_default.useRef(fontSize);
    sizeRef.current = fontSize;
    react_default.useEffect(() => {
      saveTermFontSize(fontSize);
    }, [fontSize]);
    react_default.useEffect(() => {
      const term = termRef.current;
      if (!term) return;
      try {
        term.options.fontSize = fontSize;
      } catch {
      }
      try {
        fitRef.current?.fit();
      } catch {
      }
    }, [fontSize]);
    react_default.useEffect(() => {
      if (!full) return void 0;
      const onKey = (event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        setFull(false);
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, [full]);
    react_default.useEffect(() => {
      let disposed = false;
      let term = null;
      let fit = null;
      let socket = null;
      let observer = null;
      let themeWatcher = null;
      let streamController = null;
      let streamReader = null;
      const fail = (text) => {
        if (disposed) return;
        setState("error");
        setMessage(text);
      };
      const sendInput = (data) => {
        const live = socketRef.current;
        if (live && live.readyState !== 1) return;
        if (live) {
          try {
            live.send(JSON.stringify({ type: "input", data }));
          } catch {
          }
          return;
        }
        const sessionId = streamSessionRef.current;
        if (!sessionId) return;
        const body = JSON.stringify({ type: "input", data });
        const previous = inputChainRef.current || Promise.resolve();
        const next = previous.catch(() => {
        }).then(async () => {
          if (disposed) return;
          const id = streamSessionRef.current;
          if (!id) return;
          const response = await fetch(API + "/terminal-input?session=" + encodeURIComponent(id), {
            method: "POST",
            credentials: "same-origin",
            headers: { ...baseHeaders(), "content-type": "application/json" },
            body
          });
          if (!response.ok) {
            const payload = await response.json().catch(() => ({}));
            const error = payload && payload.error ? payload.error : {};
            throw new Error(error.message || "输入写不进去：HTTP " + response.status);
          }
          await response.json().catch(() => {
          });
        });
        inputChainRef.current = next.catch(() => {
        });
        next.catch((error) => {
          if (disposed) return;
          fail("终端输入失败：" + (error && error.message ? error.message : String(error)));
        });
      };
      Promise.all([ensureXterm(), ensureFit()]).then(() => {
        if (disposed || !hostRef.current) return;
        term = new window.Terminal({
          theme: readTermTheme(),
          cursorBlink: true,
          cursorStyle: "block",
          fontSize: sizeRef.current,
          lineHeight: 1.2,
          fontFamily: "'JetBrains Mono','Cascadia Code',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace",
          scrollback: 5e3,
          allowProposedApi: false,
          macOptionIsMeta: true,
          rightClickSelectsWord: true
        });
        termRef.current = term;
        fit = new window.FitAddon.FitAddon();
        fitRef.current = fit;
        try {
          term.loadAddon(fit);
        } catch {
        }
        try {
          term.open(hostRef.current);
        } catch (openError) {
          fail("xterm 挂不到容器上：" + (openError && openError.message ? openError.message : String(openError)));
          return;
        }
        try {
          fit.fit();
        } catch {
        }
        term.attachCustomKeyEventHandler((event) => {
          if (event.type !== "keydown") return true;
          const key = String(event.key || "").toLowerCase();
          if (event.ctrlKey && event.shiftKey && key === "c") {
            const picked = term.getSelection();
            if (picked) {
              try {
                navigator.clipboard.writeText(picked);
              } catch {
              }
              try {
                term.clearSelection();
              } catch {
              }
            }
            return false;
          }
          if (event.ctrlKey && event.shiftKey && key === "v") {
            try {
              navigator.clipboard.readText().then((text) => {
                if (text) sendInput(text);
              }).catch(() => {
              });
            } catch {
            }
            return false;
          }
          return true;
        });
        const applyFrame = (frame) => {
          if (disposed || !frame || typeof frame.type !== "string") return;
          if (frame.type === "data" && typeof frame.data === "string") {
            try {
              term.write(frame.data);
            } catch (writeError) {
              fail("终端写入失败：" + (writeError && writeError.message ? writeError.message : String(writeError)));
            }
            return;
          }
          if (frame.type === "ready") {
            setState("ready");
            try {
              term.focus();
            } catch {
            }
            return;
          }
          if (frame.type === "error") {
            fail(frame.message || "终端出错");
            return;
          }
          if (frame.type === "exit") {
            term.write("\r\n[进程已退出" + (frame.code != null ? "，code=" + frame.code : "") + "]\r\n");
            setState("closed");
            return;
          }
        };
        const startStream = () => {
          if (disposed) return;
          streamSessionRef.current = null;
          streamController = new AbortController();
          void (async () => {
            try {
              const response = await fetch(terminalStreamUrl(nodeId, name), {
                credentials: "same-origin",
                headers: baseHeaders(),
                signal: streamController.signal
              });
              if (disposed) return;
              if (!response.ok || !response.body) {
                const payload = await response.json().catch(() => ({}));
                const error = payload && payload.error ? payload.error : {};
                throw new Error(error.message || "HTTP " + response.status);
              }
              const sessionId = response.headers.get("x-terminal-session");
              if (!sessionId) throw new Error("服务端没有返回终端会话号。");
              if (disposed) return;
              streamSessionRef.current = sessionId;
              const reader = response.body.getReader();
              streamReader = reader;
              const decoder = new TextDecoder();
              let buffer = "";
              while (!disposed) {
                const { value, done } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                let newline = buffer.indexOf("\n");
                while (newline >= 0) {
                  const line = buffer.slice(0, newline);
                  buffer = buffer.slice(newline + 1);
                  if (line.trim()) {
                    try {
                      applyFrame(JSON.parse(line));
                    } catch {
                    }
                  }
                  newline = buffer.indexOf("\n");
                }
              }
              const tail = (buffer + decoder.decode()).trim();
              if (tail) {
                try {
                  applyFrame(JSON.parse(tail));
                } catch {
                }
              }
              if (!disposed) setState((prev) => prev === "error" ? prev : "closed");
            } catch (error) {
              if (disposed || error && error.name === "AbortError") return;
              fail("终端流断开：" + (error && error.message ? error.message : String(error)));
            }
          })();
        };
        const startSocket = () => {
          let wsOpened = false;
          let fallingBack = false;
          const ws = new WebSocket(terminalSocketUrl(nodeId, name));
          socket = ws;
          socketRef.current = ws;
          ws.onopen = () => {
            if (disposed) return;
            wsOpened = true;
            setState("ready");
            try {
              ws.send(JSON.stringify({ type: "resize", cols: term.cols, rows: term.rows }));
            } catch {
            }
            try {
              term.focus();
            } catch {
            }
          };
          ws.onmessage = (event) => {
            let frame = null;
            try {
              frame = JSON.parse(event.data);
            } catch {
              return;
            }
            applyFrame(frame);
          };
          ws.onerror = () => {
            if (disposed) return;
            if (!wsOpened && !fallingBack) {
              fallingBack = true;
              try {
                ws.close();
              } catch {
              }
              if (socket === ws) {
                socket = null;
                socketRef.current = null;
              }
              startStream();
              return;
            }
            fail("WebSocket 连不上（可能被反代挡了，或者会话过期）");
          };
          ws.onclose = () => {
            if (disposed || fallingBack) return;
            setState((prev) => prev === "error" ? prev : "closed");
          };
        };
        if (window.location.protocol === "dsh-app:") startStream();
        else startSocket();
        term.onData(sendInput);
        if (typeof ResizeObserver === "function") {
          observer = new ResizeObserver(() => {
            try {
              fit.fit();
            } catch {
            }
          });
          observer.observe(hostRef.current);
        }
        if (typeof MutationObserver === "function" && document.body) {
          themeWatcher = new MutationObserver(() => {
            if (disposed || !term) return;
            try {
              term.options.theme = readTermTheme();
            } catch {
            }
          });
          themeWatcher.observe(document.body, { attributes: true, attributeFilter: ["data-ds-dark-theme"] });
        }
      }).catch((error) => fail(error && error.message ? error.message : String(error)));
      return () => {
        disposed = true;
        streamSessionRef.current = null;
        inputChainRef.current = Promise.resolve();
        if (streamController) {
          try {
            streamController.abort();
          } catch {
          }
        }
        if (streamReader) {
          try {
            streamReader.cancel().catch(() => {
            });
          } catch {
          }
        }
        if (observer) {
          try {
            observer.disconnect();
          } catch {
          }
        }
        if (themeWatcher) {
          try {
            themeWatcher.disconnect();
          } catch {
          }
        }
        if (socket) {
          try {
            socket.close();
          } catch {
          }
        }
        if (term) {
          try {
            term.dispose();
          } catch {
          }
        }
        termRef.current = null;
        fitRef.current = null;
        socketRef.current = null;
      };
    }, [nodeId, name, tick]);
    const statusLabel = state === "ready" ? "已连接" : state === "loading" ? "连接中…" : state === "closed" ? "已断开" : "出错了";
    const statusTag = state === "ready" ? { "data-ok": "" } : state === "error" ? { "data-bad": "" } : state === "closed" ? { "data-warn": "" } : {};
    const canNarrow = fontSize > TERM_MIN_SIZE;
    const canWiden = fontSize < TERM_MAX_SIZE;
    const overlay = state === "ready" ? null : h(
      "div",
      { "data-cm-term-overlay": "", ...state === "error" ? { "data-bad": "" } : {} },
      h("div", { "data-cm-overlay-title": "" }, state === "loading" ? "连接中…" : state === "closed" ? "连接已断开" : "连不上"),
      h(
        "div",
        { "data-cm-overlay-msg": "" },
        state === "loading" ? "正在打开容器内的 shell…" : state === "error" ? message || "未知错误" : "可能是容器停了、会话过期，或者反代把连接掐了。"
      ),
      h("button", {
        "data-cm-btn": "",
        "data-primary": "",
        type: "button",
        onClick: () => setTick((value) => value + 1)
      }, "重新连接")
    );
    return h(
      "div",
      { "data-cm-term-wrap": "", ...full ? { "data-cm-full": "" } : {} },
      h(
        "div",
        { "data-cm-term-bar": "" },
        h("span", { "data-cm-tag": "", ...statusTag }, statusLabel),
        h("span", { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } }, name + " · 容器内 shell"),
        h("div", { "data-cm-grow": "" }),
        h(
          "div",
          { "data-cm-term-bar-group": "" },
          h("button", { type: "button", title: "缩小字号", disabled: !canNarrow, onClick: () => setFontSize((value) => Math.max(TERM_MIN_SIZE, value - 1)) }, "A−"),
          h("span", { "data-cm-term-size": "" }, String(fontSize)),
          h("button", { type: "button", title: "放大字号", disabled: !canWiden, onClick: () => setFontSize((value) => Math.min(TERM_MAX_SIZE, value + 1)) }, "A＋")
        ),
        h(
          "div",
          { "data-cm-term-bar-group": "" },
          h("button", { type: "button", title: "清屏（只清显示，不动 shell 的历史）", onClick: () => {
            try {
              termRef.current?.clear();
            } catch {
            }
          } }, "清屏"),
          h("button", { type: "button", title: full ? "退出全屏（Esc）" : "全屏", onClick: () => setFull((value) => !value) }, full ? "还原" : "全屏"),
          h("button", { type: "button", title: "重新连接", onClick: () => setTick((value) => value + 1) }, "重连")
        )
      ),
      h("div", { "data-cm-term": "", ref: hostRef }, overlay)
    );
  }

  // src/client/system-monitor.js
  var LIVE_POLL_MS = 5e3;
  var MAX_BACKOFF_MS = 3e4;
  var WARMUP_DELAY_MS = 650;
  var MAX_WARMUP_ROUNDS = 2;
  var THERMAL_WARN_C = 65;
  var THERMAL_BAD_C = 80;
  var PSI_WARN_PERCENT = 5;
  var PSI_BAD_PERCENT = 20;
  var PSI_FULL_BAD_PERCENT = 5;
  var MAX_HOTSPOT_ROWS = 8;
  var ENV_LABELS = {
    host: "宿主机",
    systemd: "systemd 服务",
    podman: "Podman 容器内",
    docker: "Docker 容器内",
    container: "容器内"
  };
  function computePollBackoffMs(baseMs, failures, maxMs = MAX_BACKOFF_MS) {
    const count = Math.max(0, Math.floor(Number(failures) || 0));
    if (count === 0) return baseMs;
    return Math.min(maxMs, baseMs * 2 ** Math.min(count, 4));
  }
  function createMonitorPoller(options) {
    const opts = options || {};
    const fetchSnapshot = opts.fetchSnapshot;
    const onWarmupDone = opts.onWarmupDone;
    const isHidden = opts.isHidden || (() => typeof document !== "undefined" && Boolean(document.hidden));
    const schedule = opts.schedule || ((fn, delayMs) => setTimeout(fn, delayMs));
    const cancelSchedule = opts.cancelSchedule || ((id) => clearTimeout(id));
    const createAbortController = opts.createAbortController || (() => typeof AbortController === "function" ? new AbortController() : null);
    const baseMs = opts.baseMs ?? LIVE_POLL_MS;
    const warmupMs = opts.warmupMs ?? WARMUP_DELAY_MS;
    const maxBackoffMs = opts.maxBackoffMs ?? MAX_BACKOFF_MS;
    const maxWarmupRounds = opts.maxWarmupRounds ?? MAX_WARMUP_ROUNDS;
    let disposed = false;
    let live = opts.initialLive !== false;
    let pendingInitial = false;
    let pollSeq = 0;
    let timer = null;
    let controller = null;
    let warmupRounds = 0;
    let failures = 0;
    const clearTimer = () => {
      if (timer !== null) {
        cancelSchedule(timer);
        timer = null;
      }
    };
    const poll = async (force, showSpin, { manual = false } = {}) => {
      if (disposed) return null;
      if (!manual && isHidden()) {
        clearTimer();
        return null;
      }
      pendingInitial = false;
      clearTimer();
      if (controller) controller.abort();
      const seq = ++pollSeq;
      const current = createAbortController();
      controller = current;
      let data = null;
      try {
        data = await fetchSnapshot(force, current ? current.signal : void 0, showSpin);
      } catch {
        data = null;
      } finally {
        if (controller === current) controller = null;
      }
      if (disposed || current && current.signal.aborted || seq !== pollSeq) return null;
      if (data) {
        failures = 0;
        const hasCpuSample = Boolean(
          data.cpu && data.cpu.usagePercent !== null && data.cpu.usagePercent !== void 0
        );
        if (hasCpuSample) {
          warmupRounds = 0;
          if (onWarmupDone) onWarmupDone(false);
        } else if (!data.cpu || warmupRounds >= maxWarmupRounds) {
          if (onWarmupDone) onWarmupDone(true);
        }
      } else {
        failures += 1;
      }
      if (!live || isHidden()) return data;
      const needsWarmup = Boolean(
        data && data.cpu && (data.cpu.usagePercent === null || data.cpu.usagePercent === void 0) && warmupRounds < maxWarmupRounds
      );
      const delay = needsWarmup ? warmupMs : computePollBackoffMs(baseMs, failures, maxBackoffMs);
      clearTimer();
      timer = schedule(() => {
        timer = null;
        if (disposed || !live || isHidden()) return;
        if (needsWarmup) warmupRounds += 1;
        void poll(needsWarmup, false);
      }, delay);
      return data;
    };
    return {
      start() {
        if (disposed) return;
        if (isHidden()) {
          pendingInitial = true;
          return;
        }
        pendingInitial = false;
        void poll(false, false);
      },
      setLive(nextLive) {
        const normalized = Boolean(nextLive);
        if (normalized === live) return;
        live = normalized;
        if (!live) {
          clearTimer();
          return;
        }
        if (!disposed && !isHidden()) {
          pendingInitial = false;
          void poll(false, false);
        }
      },
      refreshManual() {
        if (disposed) return Promise.resolve(null);
        return poll(true, true, { manual: true });
      },
      handleVisibilityChange() {
        if (disposed) return;
        if (isHidden()) {
          clearTimer();
          return;
        }
        if (live || pendingInitial) {
          pendingInitial = false;
          void poll(false, false);
        }
      },
      dispose() {
        disposed = true;
        pendingInitial = false;
        clearTimer();
        if (controller) {
          controller.abort();
          controller = null;
        }
      }
    };
  }
  function formatRateText(bytesPerSec) {
    if (bytesPerSec === null || bytesPerSec === void 0 || !Number.isFinite(Number(bytesPerSec))) return "—";
    return sizeText(Number(bytesPerSec)) + "/s";
  }
  function formatFreqMhz(mhz) {
    const value = Number(mhz);
    if (!Number.isFinite(value) || value <= 0) return "";
    return value >= 1e3 ? (value / 1e3).toFixed(2) + " GHz" : Math.round(value) + " MHz";
  }
  function classifyPsiLevel(pressure) {
    if (!pressure || !pressure.cpu && !pressure.memory && !pressure.io) return "none";
    const someValues = [
      pressure.cpu && pressure.cpu.some ? pressure.cpu.some.avg10 : 0,
      pressure.memory && pressure.memory.some ? pressure.memory.some.avg10 : 0,
      pressure.io && pressure.io.some ? pressure.io.some.avg10 : 0
    ].map(Number).filter(Number.isFinite);
    const fullValues = [
      pressure.memory && pressure.memory.full ? pressure.memory.full.avg10 : 0,
      pressure.io && pressure.io.full ? pressure.io.full.avg10 : 0
    ].map(Number).filter(Number.isFinite);
    const maxSome = someValues.length ? Math.max(...someValues) : 0;
    const maxFull = fullValues.length ? Math.max(...fullValues) : 0;
    if (maxSome >= PSI_BAD_PERCENT || maxFull >= PSI_FULL_BAD_PERCENT) return "bad";
    if (maxSome >= PSI_WARN_PERCENT || maxFull >= 1) return "warn";
    return "ok";
  }
  function thermalTone(sensor) {
    if (!sensor || sensor.celsius === null || sensor.celsius === void 0) return "off";
    const value = Number(sensor.celsius);
    if (!Number.isFinite(value)) return "off";
    const maxVal = sensor && sensor.maxCelsius !== null && sensor.maxCelsius !== void 0 ? Number(sensor.maxCelsius) : NaN;
    const critVal = sensor && sensor.critCelsius !== null && sensor.critCelsius !== void 0 ? Number(sensor.critCelsius) : NaN;
    const hwLimit = Number.isFinite(maxVal) && maxVal > 0 ? maxVal : Number.isFinite(critVal) && critVal > 0 ? critVal : null;
    const badLimit = hwLimit !== null ? Math.min(THERMAL_BAD_C, hwLimit) : THERMAL_BAD_C;
    const warnLimit = Math.min(THERMAL_WARN_C, Math.max(0, badLimit - 10));
    if (value >= badLimit) return "bad";
    if (value >= warnLimit) return "warn";
    return "on";
  }
  var VIRTUAL_IFACE_PATTERN = /^(?:veth|podman|cni-podman|docker|br-|virbr|lxcbr|cni|flannel|cali|kube|dummy|tunl|sit|ip6tnl)/i;
  function summarizeNetworkFallback(network) {
    const list = Array.isArray(network) ? network : [];
    const candidates = [];
    const errorInterfaces = [];
    for (const iface of list) {
      if (!iface || !iface.name) continue;
      const isVirtual = Boolean(iface.virtual) || VIRTUAL_IFACE_PATTERN.test(iface.name);
      const errors = (Number(iface.rxErrors) || 0) + (Number(iface.txErrors) || 0);
      const dropped = (Number(iface.rxDropped) || 0) + (Number(iface.txDropped) || 0);
      if (errors > 0 || dropped > 0) errorInterfaces.push({ name: iface.name, errors, dropped });
      if (iface.internal || isVirtual) continue;
      candidates.push(iface);
    }
    const physicalSet = candidates.filter((iface) => iface.physical === true && !iface.stacked);
    const nonStackedSet = physicalSet.length > 0 ? physicalSet : candidates.filter((iface) => !iface.stacked);
    const aggregateSet = nonStackedSet.length > 0 ? nonStackedSet : candidates;
    let rxSum = 0;
    let txSum = 0;
    let hasRate = false;
    let activePrimaryCount = 0;
    for (const iface of aggregateSet) {
      if (iface.linkUp === true || iface.operState === "up") activePrimaryCount += 1;
      if (iface.rxBytesPerSec !== null && iface.rxBytesPerSec !== void 0 && Number.isFinite(Number(iface.rxBytesPerSec))) {
        rxSum += Number(iface.rxBytesPerSec);
        hasRate = true;
      }
      if (iface.txBytesPerSec !== null && iface.txBytesPerSec !== void 0 && Number.isFinite(Number(iface.txBytesPerSec))) {
        txSum += Number(iface.txBytesPerSec);
        hasRate = true;
      }
    }
    errorInterfaces.sort((a, b) => b.errors + b.dropped - (a.errors + a.dropped));
    return {
      rxBytesPerSec: hasRate ? rxSum : null,
      txBytesPerSec: hasRate ? txSum : null,
      primaryCount: aggregateSet.length,
      activePrimaryCount,
      totalCount: list.length,
      errorInterfaces: errorInterfaces.slice(0, 6)
    };
  }
  function extractNumericSeries(list, pick) {
    const out = [];
    for (const item of Array.isArray(list) ? list : []) {
      if (!item) continue;
      const raw = pick(item);
      if (raw === null || raw === void 0 || raw === "") continue;
      const num = Number(raw);
      if (Number.isFinite(num)) out.push(num);
    }
    return out;
  }
  function peakOf(series) {
    let max = -Infinity;
    for (const value of series) {
      if (value > max) max = value;
    }
    return max;
  }
  function formatMonitorSummary(snapshot, workloadSummary) {
    if (!snapshot) return "";
    const host = snapshot.host || {};
    const cpu = snapshot.cpu || {};
    const mem = snapshot.memory || {};
    const load = cpu.load || {};
    const lines = [
      "主机：" + (host.hostname || "—") + " · " + (host.osPrettyName || "—") + "（" + (ENV_LABELS[host.environment] || host.environment || "宿主机") + "）",
      "内核：" + (host.kernelRelease || "—") + " · " + (host.arch || "—") + (host.uptimeSeconds ? " · 已运行 " + formatUptime(host.uptimeSeconds) : ""),
      "CPU：" + (cpu.model || "—") + "（" + (cpu.logicalCores || "?") + " 核" + (cpu.usagePercent !== null && cpu.usagePercent !== void 0 ? "，当前 " + cpu.usagePercent.toFixed(1) + "%" : "") + "；负载 " + Number(load.one || 0).toFixed(2) + " / " + Number(load.five || 0).toFixed(2) + " / " + Number(load.fifteen || 0).toFixed(2) + "）",
      "内存：" + sizeText(mem.usedBytes) + " / " + sizeText(mem.totalBytes) + "（" + Number(mem.usedPercent || 0).toFixed(1) + "%，可用 " + sizeText(mem.availableBytes) + "）"
    ];
    if (mem.swapTotalBytes > 0) {
      lines.push("Swap：" + sizeText(mem.swapUsedBytes) + " / " + sizeText(mem.swapTotalBytes) + "（" + Number(mem.swapPercent || 0).toFixed(1) + "%）");
    }
    if (snapshot.pressure) {
      const p = snapshot.pressure;
      const parts = [];
      if (p.cpu && p.cpu.some) parts.push("CPU some=" + p.cpu.some.avg10 + "%");
      if (p.memory && p.memory.some) parts.push("内存 some=" + p.memory.some.avg10 + "%" + (p.memory.full ? "/full=" + p.memory.full.avg10 + "%" : ""));
      if (p.io && p.io.some) parts.push("IO some=" + p.io.some.avg10 + "%" + (p.io.full ? "/full=" + p.io.full.avg10 + "%" : ""));
      if (parts.length > 0) lines.push("PSI 压力（10s）：" + parts.join(" · "));
    }
    if (snapshot.kernel) {
      const k = snapshot.kernel;
      const kParts = [];
      if (k.conntrack) {
        kParts.push("conntrack " + k.conntrack.count + (k.conntrack.max ? "/" + k.conntrack.max + "（" + k.conntrack.usedPercent + "%）" : ""));
      }
      if (k.fileHandles) {
        kParts.push("文件句柄 " + k.fileHandles.allocated + (k.fileHandles.max ? "/" + k.fileHandles.max : " / 不限"));
      }
      if (k.ipForward !== null && k.ipForward !== void 0) {
        kParts.push("IPv4 转发 " + (k.ipForward ? "已开启" : "未开启"));
      }
      if (kParts.length > 0) lines.push("内核容量：" + kParts.join(" · "));
    }
    const netSummary = snapshot.networkSummary || summarizeNetworkFallback(snapshot.network);
    if (netSummary.primaryCount > 0) {
      lines.push("网络总吞吐：↓ " + formatRateText(netSummary.rxBytesPerSec) + "  ↑ " + formatRateText(netSummary.txBytesPerSec) + "（活动主口 " + netSummary.activePrimaryCount + "/" + netSummary.primaryCount + "）");
    }
    for (const disk of (snapshot.disks || []).slice(0, 8)) {
      const roleText = disk.roles && disk.roles.length > 0 ? "[" + disk.roles.join(",") + "] " : "";
      lines.push("磁盘 " + disk.mountPoint + "：" + roleText + sizeText(disk.usedBytes) + " / " + sizeText(disk.totalBytes) + "（" + Number(disk.usedPercent || 0).toFixed(1) + "%，剩余 " + sizeText(disk.availableBytes) + "）");
    }
    if (workloadSummary) {
      lines.push("容器：运行中 " + workloadSummary.running + " / 共 " + workloadSummary.total + "（可用节点 " + workloadSummary.nodesReady + "/" + workloadSummary.nodesTotal + "）");
    }
    return lines.join("\n");
  }
  function collectHotspots(liveByNode, nodes, sortBy) {
    const nodeMap = /* @__PURE__ */ new Map();
    for (const node of Array.isArray(nodes) ? nodes : []) nodeMap.set(node.id, node);
    const items = [];
    if (liveByNode && typeof liveByNode.entries === "function") {
      for (const [nodeId, entry] of liveByNode.entries()) {
        const node = nodeMap.get(nodeId);
        const rows = entry && Array.isArray(entry.rows) ? entry.rows : [];
        for (const row of rows) {
          if (!row || !row.name) continue;
          items.push({
            nodeId,
            nodeLabel: node ? node.label : nodeId,
            nodeKind: node ? node.kind : "podman",
            name: row.name,
            cpuPercent: Number(row.cpuPercent) || 0,
            memUsed: Number(row.memUsed) || 0,
            memLimit: Number(row.memLimit) || 0,
            memPercent: Number(row.memPercent) || 0,
            pids: Number(row.pids) || 0,
            oomKills: Number(row.oomKills) || 0,
            memHighEvents: Number(row.memHighEvents) || 0,
            cpuThrottledCount: Number(row.cpuThrottledCount) || 0
          });
        }
      }
    }
    return items.sort((left, right) => {
      if (sortBy === "mem") {
        const diff2 = right.memUsed - left.memUsed;
        return diff2 !== 0 ? diff2 : right.cpuPercent - left.cpuPercent;
      }
      const diff = right.cpuPercent - left.cpuPercent;
      return diff !== 0 ? diff : right.memUsed - left.memUsed;
    }).slice(0, MAX_HOTSPOT_ROWS);
  }
  function renderPsiRow(label, entry, hideFull) {
    if (!entry || !entry.some) {
      return h(
        "div",
        { key: label, "data-cm-mon-psirow": "" },
        h("span", { "data-cm-dim": "" }, label),
        h("span", { "data-cm-dim": "" }, "—")
      );
    }
    const some = entry.some;
    const full = !hideFull && entry.full ? entry.full : null;
    return h(
      "div",
      { key: label, "data-cm-mon-psirow": "" },
      h("span", { "data-cm-mon-psilabel": "" }, label),
      h(
        "span",
        { "data-cm-mono": "", "data-cm-mon-psival": "" },
        "some ",
        Number(some.avg10).toFixed(1),
        "% / ",
        Number(some.avg60).toFixed(1),
        "%",
        full ? " · full " + Number(full.avg10).toFixed(1) + "%" : ""
      )
    );
  }
  function SystemMonitorView(props) {
    const {
      snapshot,
      loading,
      refreshing,
      error,
      liveRefresh,
      warmupDone,
      showPerCore,
      hotspotSort,
      workloadSummary,
      hotspots,
      hostHistory,
      activeMinutes,
      onToggleLive,
      onRefresh,
      onCopySummary,
      onTogglePerCore,
      onChangeHotspotSort,
      onChangeMinutes,
      onOpenWorkload,
      onOpenHostNet
    } = props || {};
    const isLive = liveRefresh !== false;
    const sortMode = hotspotSort || "cpu";
    const summary = workloadSummary || { total: 0, running: 0, nodesTotal: 0, nodesReady: 0, podmanTotal: 0, lxcTotal: 0 };
    const hotspotRows = Array.isArray(hotspots) ? hotspots : [];
    const minutes = Number(activeMinutes) || 60;
    if (loading && !snapshot) {
      return h(
        "div",
        { "data-cm-mon": "" },
        h(
          "div",
          { "data-cm-card": "" },
          h("div", { "data-cm-dim": "" }, "正在读取宿主机内核指标…"),
          h("div", { "data-cm-skeleton": "" }, h("div", { key: "a" }), h("div", { key: "b" }))
        )
      );
    }
    if (!snapshot) {
      return h(
        "div",
        { "data-cm-mon": "" },
        h(
          "div",
          { "data-cm-card": "" },
          h("div", { "data-cm-warn": "" }, "读不到宿主机监控数据：", error || "未知错误"),
          h(
            "div",
            { "data-cm-actions": "", style: { marginTop: "var(--cm-s3)" } },
            h("button", { "data-cm-btn": "", "data-primary": "", onClick: onRefresh }, "重试")
          )
        )
      );
    }
    const host = snapshot.host || {};
    const cpu = snapshot.cpu || {};
    const mem = snapshot.memory || {};
    const load = cpu.load || {};
    const pressure = snapshot.pressure || null;
    const kernel = snapshot.kernel || null;
    const cgroup = snapshot.cgroup || null;
    const disks = Array.isArray(snapshot.disks) ? snapshot.disks : [];
    const diskIo = Array.isArray(snapshot.diskIo) ? snapshot.diskIo : [];
    const network = Array.isArray(snapshot.network) ? snapshot.network : [];
    const netSummary = snapshot.networkSummary || summarizeNetworkFallback(network);
    const thermals = Array.isArray(snapshot.thermals) ? snapshot.thermals : [];
    const runtimeInfo = snapshot.runtime || {};
    const cpuReady = cpu.usagePercent !== null && cpu.usagePercent !== void 0;
    const cpuVal = cpuReady ? Number(cpu.usagePercent).toFixed(1) : warmupDone || !isLive ? "—" : "采样中";
    const cpuDetailParts = [];
    if (cpu.userPercent !== null && cpu.userPercent !== void 0) cpuDetailParts.push("用户 " + Number(cpu.userPercent).toFixed(1) + "%");
    if (cpu.systemPercent !== null && cpu.systemPercent !== void 0) cpuDetailParts.push("内核 " + Number(cpu.systemPercent).toFixed(1) + "%");
    if (cpu.iowaitPercent !== null && cpu.iowaitPercent !== void 0 && cpu.iowaitPercent > 0) {
      cpuDetailParts.push("IO 等待 " + Number(cpu.iowaitPercent).toFixed(1) + "%");
    }
    if (cpu.stealPercent !== null && cpu.stealPercent !== void 0 && cpu.stealPercent >= 0.5) {
      cpuDetailParts.push("宿主机抢占 " + Number(cpu.stealPercent).toFixed(1) + "%");
    }
    const freqParts = [
      cpu.logicalCores ? cpu.logicalCores + " 核" : "",
      cpu.curSpeedMhz ? formatFreqMhz(cpu.curSpeedMhz) : cpu.maxSpeedMhz ? "最高 " + formatFreqMhz(cpu.maxSpeedMhz) : "",
      cpu.governor || ""
    ].filter(Boolean);
    const psiLevel = classifyPsiLevel(pressure);
    const psiHeadline = psiLevel === "none" ? "未开启" : psiLevel === "bad" ? "资源争用" : psiLevel === "warn" ? "轻微等待" : "平稳";
    const psiTone = psiLevel === "bad" ? "bad" : psiLevel === "warn" ? "warn" : psiLevel === "ok" ? "on" : "off";
    const seriesRaw = hostHistory && Array.isArray(hostHistory.series) ? hostHistory.series : [];
    const loadSeries = extractNumericSeries(seriesRaw, (pt) => pt.load);
    const memSeries = extractNumericSeries(seriesRaw, (pt) => pt.memPercent);
    const cpuSeries = extractNumericSeries(seriesRaw, (pt) => pt.cpuPercent);
    const cgroupParts = [];
    if (cgroup && cgroup.memoryLimitBytes) {
      const curText = cgroup.memoryCurrentBytes !== null && cgroup.memoryCurrentBytes !== void 0 ? sizeText(cgroup.memoryCurrentBytes) + " / " : "";
      cgroupParts.push("内存 " + curText + sizeText(cgroup.memoryLimitBytes));
    }
    if (cgroup && cgroup.cpuQuotaCores) {
      cgroupParts.push("CPU " + cgroup.cpuQuotaCores + " 核");
    }
    if (cgroup && cgroup.memoryOomKills > 0) {
      cgroupParts.push("OOM ×" + cgroup.memoryOomKills);
    }
    return h(
      "div",
      { "data-cm-mon": "" },
      /* ── 1. 宿主摘要与控制条 ── */
      h(
        "div",
        { "data-cm-card": "", "data-cm-mon-head": "" },
        h(
          "div",
          { "data-cm-line": "" },
          h("strong", { "data-cm-heroname": "" }, host.hostname || "本机"),
          h("span", { "data-cm-tag": "" }, ENV_LABELS[host.environment] || host.environment || "宿主机"),
          h(
            "span",
            { "data-cm-dim": "" },
            [host.osPrettyName, host.kernelRelease ? "内核 " + host.kernelRelease : "", host.arch, host.uptimeSeconds ? "已运行 " + formatUptime(host.uptimeSeconds) : ""].filter(Boolean).join(" · ")
          ),
          h("div", { "data-cm-grow": "" }),
          snapshot.collectedAt ? h("span", { "data-cm-hint": "", "data-cm-mono": "" }, jobClock(snapshot.collectedAt)) : null,
          h("button", {
            "data-cm-chip": "",
            ...isLive ? { "data-on": "" } : {},
            onClick: onToggleLive
          }, isLive ? "实时刷新开" : "已暂停刷新"),
          h("button", {
            "data-cm-btn": "",
            "data-cm-compact": "",
            disabled: refreshing,
            onClick: onRefresh
          }, refreshing ? "采样中…" : "立即采样"),
          h("button", {
            "data-cm-btn": "",
            "data-cm-compact": "",
            onClick: onCopySummary
          }, "复制摘要")
        ),
        error ? h("div", { "data-cm-warn": "", style: { marginTop: "var(--cm-s2)" } }, "刷新受阻，正在退避重试：", error) : null
      ),
      /* ── 2. 核心四格遥测（CPU / 内存 / PSI 压力 / 宿主概况） ── */
      h(
        "div",
        { "data-cm-mon-kpis": "" },
        // CPU 格
        h(
          "div",
          { key: "cpu", "data-cm-tile": "" },
          h(
            "div",
            { "data-cm-tilehead": "" },
            h("span", { "data-cm-tileicon": "" }, h(Glyph, { name: "activity", size: 13 })),
            "CPU",
            h("div", { "data-cm-grow": "" }),
            Array.isArray(cpu.perCorePercent) && cpu.perCorePercent.length > 0 ? h("button", {
              "data-cm-mon-link": "",
              onClick: onTogglePerCore
            }, showPerCore ? "收起各核" : "各核") : null
          ),
          h(
            "div",
            { "data-cm-big": "", key: String(cpuVal) },
            cpuVal,
            cpuReady ? h("span", { "data-cm-bigunit": "" }, "%") : null
          ),
          h(
            "div",
            { "data-cm-tilesub": "" },
            cpuDetailParts.length > 0 ? cpuDetailParts.join(" · ") : warmupDone || !isLive ? cpu.model || "—" : "正在建立差值基线…"
          ),
          h(
            "div",
            { "data-cm-tilesub": "" },
            "负载 " + Number(load.one || 0).toFixed(2) + " / " + Number(load.five || 0).toFixed(2) + " / " + Number(load.fifteen || 0).toFixed(2) + (freqParts.length ? " · " + freqParts.join(" · ") : "")
          ),
          cpuReady ? h(Meter, { percent: cpu.usagePercent, tall: true }) : null
        ),
        // 内存与 Swap 格
        h(
          "div",
          { key: "mem", "data-cm-tile": "" },
          h(
            "div",
            { "data-cm-tilehead": "" },
            h("span", { "data-cm-tileicon": "" }, h(Glyph, { name: "cpu", size: 13 })),
            "内存"
          ),
          h(
            "div",
            { "data-cm-big": "", key: String(mem.usedPercent || 0) },
            Number(mem.usedPercent || 0).toFixed(1),
            h("span", { "data-cm-bigunit": "" }, "%")
          ),
          h("div", { "data-cm-tilesub": "" }, sizeText(mem.usedBytes) + " / " + sizeText(mem.totalBytes)),
          h(
            "div",
            { "data-cm-tilesub": "" },
            "可用 " + sizeText(mem.availableBytes) + (mem.cachedBytes !== null && mem.cachedBytes !== void 0 ? " · 缓存 " + sizeText(mem.cachedBytes) : "") + (mem.dirtyBytes && mem.dirtyBytes >= 1024 * 1024 ? " · 脏页 " + sizeText(mem.dirtyBytes) : "")
          ),
          h(Meter, { percent: mem.usedPercent, tall: true }),
          mem.swapTotalBytes > 0 ? h(
            "div",
            { "data-cm-mon-swap": "" },
            h("span", { "data-cm-dim": "" }, "Swap " + sizeText(mem.swapUsedBytes) + " / " + sizeText(mem.swapTotalBytes) + "（" + Number(mem.swapPercent || 0).toFixed(0) + "%）"),
            h(Meter, { percent: mem.swapPercent })
          ) : null
        ),
        // PSI 内核压力格
        h(
          "div",
          { key: "psi", "data-cm-tile": "" },
          h(
            "div",
            { "data-cm-tilehead": "" },
            h("span", { "data-cm-tileicon": "" }, h(Glyph, { name: "gauge", size: 13 })),
            "内核压力 PSI",
            h("div", { "data-cm-grow": "" }),
            h(Dot, { tone: psiTone })
          ),
          h("div", { "data-cm-big": "", "data-cm-mon-psistate": "", "data-tone": psiTone }, psiHeadline),
          pressure ? h(
            "div",
            { "data-cm-mon-psilist": "" },
            renderPsiRow("CPU", pressure.cpu, true),
            renderPsiRow("内存", pressure.memory, false),
            renderPsiRow("IO", pressure.io, false)
          ) : h("div", { "data-cm-tilesub": "" }, "当前环境未暴露 /proc/pressure（内核未开启或权限受限）")
        ),
        // 容器宿主与插件状态格
        h(
          "div",
          { key: "host-summary", "data-cm-tile": "" },
          h(
            "div",
            { "data-cm-tilehead": "" },
            h("span", { "data-cm-tileicon": "" }, h(Glyph, { name: "boxes", size: 13 })),
            "运行时概况"
          ),
          h(
            "div",
            { "data-cm-big": "" },
            String(summary.running),
            h("span", { "data-cm-bigunit": "" }, " / " + summary.total + " 运行中")
          ),
          h(
            "div",
            { "data-cm-tilesub": "" },
            "节点 " + summary.nodesReady + "/" + summary.nodesTotal + " · Podman " + summary.podmanTotal + " · LXC " + summary.lxcTotal
          ),
          cgroupParts.length > 0 ? h("div", { "data-cm-tilesub": "" }, "cgroup 限额：" + cgroupParts.join(" · ")) : h(
            "div",
            { "data-cm-tilesub": "" },
            "插件内存 " + sizeText(runtimeInfo.rssBytes) + (runtimeInfo.uptimeSeconds ? " · 已运行 " + formatUptime(runtimeInfo.uptimeSeconds) : "")
          )
        )
      ),
      /* ── 2.5 可展开每核 CPU 分布 ── */
      showPerCore && Array.isArray(cpu.perCorePercent) && cpu.perCorePercent.length > 0 ? h(
        "div",
        { "data-cm-card": "" },
        h(
          "div",
          { "data-cm-ghead": "", style: { paddingLeft: 0 } },
          "各逻辑核占用（" + cpu.perCorePercent.length + " 核）",
          cpu.procsRunning !== null && cpu.procsRunning !== void 0 ? h("span", { "data-cm-hint": "" }, "可运行队列 " + cpu.procsRunning + (cpu.procsBlocked ? " · IO 阻塞 " + cpu.procsBlocked : "")) : null
        ),
        h(
          "div",
          { "data-cm-mon-cores": "" },
          ...cpu.perCorePercent.map((pct, index) => {
            const coreId = Array.isArray(cpu.perCoreIds) && Number.isInteger(cpu.perCoreIds[index]) ? cpu.perCoreIds[index] : index;
            return h(
              "div",
              { key: "c" + coreId, "data-cm-mon-core": "" },
              h(
                "div",
                { "data-cm-line": "" },
                h("span", { "data-cm-mono": "", "data-cm-dim": "" }, "C" + coreId),
                h("div", { "data-cm-grow": "" }),
                h("span", { "data-cm-mono": "" }, Number(pct).toFixed(0) + "%")
              ),
              h(Meter, { percent: pct })
            );
          })
        )
      ) : null,
      /* ── 3. 宿主历史趋势 ── */
      h(
        "div",
        { "data-cm-card": "" },
        h(
          "div",
          { "data-cm-ghead": "", style: { paddingLeft: 0 } },
          "宿主趋势",
          h("div", { "data-cm-grow": "" }),
          h(
            "div",
            { "data-cm-range": "" },
            ...[["60", "1h"], ["360", "6h"], ["1440", "24h"]].map((entry) => h("button", {
              key: entry[0],
              "data-cm-rangeitem": "",
              ...String(minutes) === entry[0] ? { "data-on": "" } : {},
              onClick: () => onChangeMinutes && onChangeMinutes(Number(entry[0]))
            }, entry[1]))
          )
        ),
        loadSeries.length >= 2 || memSeries.length >= 2 || cpuSeries.length >= 2 ? h(
          "div",
          { "data-cm-mon-trends": "" },
          h(
            "div",
            { key: "t-load", "data-cm-tile": "" },
            h(
              "div",
              { "data-cm-tilehead": "" },
              "1 分钟负载",
              h("div", { "data-cm-grow": "" }),
              h("span", { "data-cm-mono": "" }, loadSeries.length >= 2 ? "峰值 " + peakOf(loadSeries).toFixed(2) : "—")
            ),
            h(HostSpark, { series: loadSeries })
          ),
          h(
            "div",
            { key: "t-mem", "data-cm-tile": "" },
            h(
              "div",
              { "data-cm-tilehead": "" },
              "内存占用（%）",
              h("div", { "data-cm-grow": "" }),
              h("span", { "data-cm-mono": "" }, memSeries.length >= 2 ? "峰值 " + peakOf(memSeries).toFixed(1) + "%" : "—")
            ),
            h(HostSpark, { series: memSeries })
          ),
          cpuSeries.length >= 2 ? h(
            "div",
            { key: "t-cpu", "data-cm-tile": "" },
            h(
              "div",
              { "data-cm-tilehead": "" },
              "CPU 占用（%）",
              h("div", { "data-cm-grow": "" }),
              h("span", { "data-cm-mono": "" }, "峰值 " + peakOf(cpuSeries).toFixed(1) + "%")
            ),
            h(HostSpark, { series: cpuSeries })
          ) : null
        ) : h("div", { "data-cm-dim": "" }, "历史采样点不足（服务端每 30 秒落盘一次，稍等片刻即可出曲线）。")
      ),
      /* ── 4. 主体双栏：存储挂载 & 块设备 IO  |  容器资源热点 ── */
      h(
        "div",
        { "data-cm-mon-grid": "" },
        // 存储挂载 + 块 IO
        h(
          "div",
          { "data-cm-card": "" },
          h(
            "div",
            { "data-cm-ghead": "", style: { paddingLeft: 0 } },
            h(Glyph, { name: "disk", size: 13 }),
            "存储挂载与磁盘 IO",
            h("div", { "data-cm-grow": "" }),
            h("span", { "data-cm-hint": "" }, disks.length + " 个持久化挂载")
          ),
          disks.length === 0 ? h("div", { "data-cm-dim": "" }, "没有可读的持久化挂载。") : h(
            "div",
            { "data-cm-mon-list": "" },
            ...disks.map((disk) => h(
              "div",
              { key: disk.mountPoint, "data-cm-mon-diskrow": "" },
              h(
                "div",
                { "data-cm-line": "" },
                h("span", { "data-cm-mono": "", "data-cm-mon-mount": "" }, disk.mountPoint),
                disk.fsType ? h("span", { "data-cm-tip": "" }, disk.fsType) : null,
                ...(disk.roles || []).map((role) => h("span", { key: role, "data-cm-mon-role": "" }, role)),
                h("div", { "data-cm-grow": "" }),
                h("span", { "data-cm-mono": "" }, Number(disk.usedPercent || 0).toFixed(1) + "%")
              ),
              h(
                "div",
                { "data-cm-dim": "", "data-cm-mon-meta": "" },
                sizeText(disk.usedBytes) + " / " + sizeText(disk.totalBytes) + " · 可用 " + sizeText(disk.availableBytes) + (disk.device ? " · " + disk.device : "")
              ),
              h(Meter, { percent: disk.usedPercent })
            ))
          ),
          diskIo.length > 0 ? h(
            "div",
            { "data-cm-mon-sub": "" },
            h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "块设备实时 IO（/proc/diskstats）"),
            ...diskIo.map((dev) => h(
              "div",
              { key: dev.name, "data-cm-mon-iorow": "" },
              h("span", { "data-cm-mono": "" }, dev.name),
              h(
                "span",
                { "data-cm-mono": "", "data-cm-dim": "" },
                "读 " + formatRateText(dev.readBytesPerSec) + " · 写 " + formatRateText(dev.writeBytesPerSec)
              ),
              h("div", { "data-cm-grow": "" }),
              h(
                "span",
                { "data-cm-mono": "", "data-cm-dim": "" },
                (dev.busyPercent !== null && dev.busyPercent !== void 0 ? "繁忙 " + Number(dev.busyPercent).toFixed(0) + "%" : warmupDone || !isLive ? "—" : "采样中") + (dev.inFlight > 0 ? " · 队列 " + dev.inFlight : "")
              )
            ))
          ) : null
        ),
        // 容器资源热点
        h(
          "div",
          { "data-cm-card": "" },
          h(
            "div",
            { "data-cm-ghead": "", style: { paddingLeft: 0 } },
            h(Glyph, { name: "boxes", size: 13 }),
            "容器资源热点",
            h("div", { "data-cm-grow": "" }),
            h(
              "div",
              { "data-cm-range": "" },
              h("button", {
                "data-cm-rangeitem": "",
                ...sortMode === "cpu" ? { "data-on": "" } : {},
                onClick: () => onChangeHotspotSort && onChangeHotspotSort("cpu")
              }, "按 CPU"),
              h("button", {
                "data-cm-rangeitem": "",
                ...sortMode === "mem" ? { "data-on": "" } : {},
                onClick: () => onChangeHotspotSort && onChangeHotspotSort("mem")
              }, "按内存")
            )
          ),
          hotspotRows.length === 0 ? h("div", { "data-cm-dim": "" }, "当前没有运行中的容器，或各节点实时占用尚未回传。") : h(
            "div",
            { "data-cm-mon-list": "" },
            ...hotspotRows.map((item) => h(
              "button",
              {
                key: item.nodeId + "/" + item.name,
                "data-cm-mon-hotrow": "",
                onClick: () => onOpenWorkload && onOpenWorkload(item.nodeId, item.name, item.nodeKind)
              },
              h(
                "div",
                { "data-cm-mon-hotmain": "" },
                h(
                  "div",
                  { "data-cm-line": "" },
                  h("strong", null, item.name),
                  h("span", { "data-cm-tip": "" }, item.nodeLabel),
                  item.oomKills > 0 ? h("span", { "data-cm-mon-alert": "", "data-tone": "bad" }, "OOM ×" + item.oomKills) : null,
                  item.oomKills === 0 && item.memHighEvents > 0 ? h("span", { "data-cm-mon-alert": "", "data-tone": "warn" }, "内存受压") : null,
                  item.cpuThrottledCount > 0 ? h("span", { "data-cm-mon-alert": "", "data-tone": "warn" }, "限流 " + item.cpuThrottledCount) : null,
                  h("div", { "data-cm-grow": "" }),
                  h("span", { "data-cm-mono": "" }, "CPU " + item.cpuPercent.toFixed(1) + "%"),
                  h(
                    "span",
                    { "data-cm-mono": "", "data-cm-dim": "" },
                    sizeText(item.memUsed) + (item.memLimit > 0 ? " / " + sizeText(item.memLimit) : "")
                  )
                ),
                item.memLimit > 0 ? h(Meter, { percent: item.memPercent }) : null
              )
            ))
          )
        )
      ),
      /* ── 5. 底栏双卡：宿主内核与网络总览（不重复罗列网卡表）  |  硬件温度与系统细节 ── */
      h(
        "div",
        { "data-cm-mon-grid": "" },
        // 容器宿主内核容量与网络总吞吐
        h(
          "div",
          { "data-cm-card": "" },
          h(
            "div",
            { "data-cm-ghead": "", style: { paddingLeft: 0 } },
            h(Glyph, { name: "network", size: 13 }),
            "内核容量与网络总览",
            h("div", { "data-cm-grow": "" }),
            onOpenHostNet ? h("button", {
              "data-cm-mon-link": "",
              onClick: () => onOpenHostNet("interfaces")
            }, "管理网卡 →") : null,
            onOpenHostNet ? h("button", {
              "data-cm-mon-link": "",
              onClick: () => onOpenHostNet("firewall")
            }, "防火墙 →") : null
          ),
          // 聚合主网卡吞吐：完整接口/IP/邻居/NM 连接留给「宿主网络 → 网卡」
          h(
            "div",
            { "data-cm-mon-kblock": "" },
            h(
              "div",
              { "data-cm-line": "" },
              h("span", { "data-cm-dim": "" }, "主网卡聚合吞吐"),
              h("span", { "data-cm-tip": "" }, "活动 " + netSummary.activePrimaryCount + "/" + netSummary.primaryCount + " · 共 " + netSummary.totalCount + " 口"),
              h("div", { "data-cm-grow": "" }),
              h("span", { "data-cm-mono": "" }, "↓ " + formatRateText(netSummary.rxBytesPerSec) + "  ↑ " + formatRateText(netSummary.txBytesPerSec))
            ),
            netSummary.errorInterfaces && netSummary.errorInterfaces.length > 0 ? h(
              "div",
              { "data-cm-mon-errlist": "" },
              ...netSummary.errorInterfaces.map((item) => h(
                "div",
                { key: item.name, "data-cm-mon-krow": "" },
                h(Dot, { tone: "off" }),
                h("span", { "data-cm-mono": "" }, item.name),
                h("div", { "data-cm-grow": "" }),
                h(
                  "span",
                  { "data-cm-mono": "", "data-cm-dim": "" },
                  [
                    item.errors > 0 ? t("累计错误 ") + item.errors : "",
                    item.dropped > 0 ? t("累计丢包 ") + item.dropped : ""
                  ].filter(Boolean).join(" · ")
                )
              ))
            ) : h("div", { "data-cm-dim": "", "data-cm-mon-meta": "" }, "各接口无错包/丢包；单口详情与配置请前往「宿主网络 → 网卡」。")
          ),
          // Linux 容器宿主内核容量：conntrack / file-nr / ip_forward
          kernel ? h(
            "div",
            { "data-cm-mon-sub": "" },
            kernel.conntrack ? h(
              "div",
              { "data-cm-mon-kblock": "" },
              h(
                "div",
                { "data-cm-line": "" },
                h("span", { "data-cm-dim": "" }, "连接跟踪 conntrack"),
                h("div", { "data-cm-grow": "" }),
                h(
                  "span",
                  { "data-cm-mono": "" },
                  kernel.conntrack.count + (kernel.conntrack.max ? " / " + kernel.conntrack.max + "（" + Number(kernel.conntrack.usedPercent || 0).toFixed(1) + "%）" : "")
                )
              ),
              kernel.conntrack.usedPercent !== null && kernel.conntrack.usedPercent !== void 0 ? h(Meter, { percent: kernel.conntrack.usedPercent }) : null
            ) : null,
            kernel.fileHandles ? h(
              "div",
              { "data-cm-mon-krow": "" },
              h("span", { "data-cm-dim": "" }, "系统文件句柄（file-nr）"),
              h("div", { "data-cm-grow": "" }),
              h(
                "span",
                { "data-cm-mono": "" },
                kernel.fileHandles.allocated + (kernel.fileHandles.max ? " / " + kernel.fileHandles.max : " / 不限")
              )
            ) : null,
            kernel.ipForward !== null && kernel.ipForward !== void 0 ? h(
              "div",
              { "data-cm-mon-krow": "" },
              h("span", { "data-cm-dim": "" }, "IPv4 路由转发（ip_forward）"),
              h("div", { "data-cm-grow": "" }),
              h(Dot, { tone: kernel.ipForward ? "on" : "warn" }),
              h("span", { "data-cm-mono": "" }, kernel.ipForward ? "已开启" : "未开启")
            ) : null
          ) : null
        ),
        // 硬件温度 + 系统运行时折叠
        h(
          "div",
          { "data-cm-card": "" },
          h(
            "div",
            { "data-cm-ghead": "", style: { paddingLeft: 0 } },
            h(Glyph, { name: "thermometer", size: 13 }),
            "硬件温度"
          ),
          thermals.length === 0 ? h("div", { "data-cm-dim": "" }, "当前环境未暴露硬件温度传感器（虚拟机或容器内常见）。") : h(
            "div",
            { "data-cm-mon-list": "" },
            ...thermals.map((sensor) => {
              const tone = thermalTone(sensor);
              const limitLabel = sensor.maxCelsius ? "上限 " + sensor.maxCelsius + "℃" : sensor.critCelsius ? "临界 " + sensor.critCelsius + "℃" : "";
              return h(
                "div",
                { key: sensor.label, "data-cm-mon-thermrow": "" },
                h(Dot, { tone }),
                h("span", null, sensor.label),
                h("div", { "data-cm-grow": "" }),
                limitLabel ? h("span", { "data-cm-dim": "", "data-cm-mono": "" }, limitLabel) : null,
                h("span", { "data-cm-mono": "", "data-cm-mon-temp": "", "data-tone": tone }, Number(sensor.celsius).toFixed(1) + "℃")
              );
            })
          ),
          h(
            "details",
            { "data-cm-details": "", style: { marginTop: "var(--cm-s4)", marginBottom: 0 } },
            h("summary", null, "主机与插件运行时信息"),
            kv([
              ["型号", host.machineModel || "—"],
              ["内核版本", host.kernelVersion || host.kernelRelease || "—"],
              ["时区", host.timezone || "—"],
              ["CPU 型号", cpu.model || "—"],
              ["指标来源", [cpu.source ? "CPU:" + cpu.source : "", mem.source ? "内存:" + mem.source : ""].filter(Boolean).join(" · ") || "—"],
              ["Node / PID", (runtimeInfo.nodeVersion || "—") + " / " + (runtimeInfo.pid || "—")],
              ["V8 堆 / RSS", sizeText(runtimeInfo.heapUsedBytes) + " / " + sizeText(runtimeInfo.rssBytes)],
              ["历史存储", runtimeInfo.metrics ? runtimeInfo.metrics.samples + " 条 · " + sizeText(runtimeInfo.metrics.bytes) + "（留 " + runtimeInfo.metrics.keepDays + " 天）" : "—"]
            ])
          )
        )
      )
    );
  }
  function SystemMonitorPane({
    nodes,
    workloads,
    liveByNode,
    hostHistory,
    hostMinutes,
    onChangeMinutes,
    onOpenWorkload,
    onOpenHostNet,
    onToast
  }) {
    const safeNodes = Array.isArray(nodes) ? nodes : [];
    const safeWorkloads = Array.isArray(workloads) ? workloads : [];
    const activeMinutes = Number(hostMinutes) || 60;
    const [snapshot, setSnapshot] = react_default.useState(null);
    const [loading, setLoading] = react_default.useState(true);
    const [refreshing, setRefreshing] = react_default.useState(false);
    const [liveRefresh, setLiveRefresh] = react_default.useState(true);
    const [warmupDone, setWarmupDone] = react_default.useState(false);
    const [showPerCore, setShowPerCore] = react_default.useState(false);
    const [hotspotSort, setHotspotSort] = react_default.useState("cpu");
    const [error, setError] = react_default.useState("");
    const mountedRef = react_default.useRef(true);
    const seqRef = react_default.useRef(0);
    const liveRefreshRef = react_default.useRef(liveRefresh);
    const pollerRef = react_default.useRef(null);
    react_default.useEffect(() => {
      mountedRef.current = true;
      return () => {
        mountedRef.current = false;
        seqRef.current += 1;
      };
    }, []);
    const fetchSnapshot = react_default.useCallback(async (force, signal, showSpin) => {
      const seq = seqRef.current + 1;
      seqRef.current = seq;
      if (showSpin) setRefreshing(true);
      try {
        const data = await jget("/system" + (force ? "?refresh=1" : ""), { signal });
        if (!mountedRef.current || seqRef.current !== seq) return null;
        setSnapshot(data);
        setError("");
        return data;
      } catch (err) {
        if (!mountedRef.current || signal && signal.aborted || seqRef.current !== seq) return null;
        setError(err && err.message ? err.message : String(err));
        return null;
      } finally {
        if (mountedRef.current && seqRef.current === seq) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }, []);
    react_default.useEffect(() => {
      const poller = createMonitorPoller({
        fetchSnapshot,
        onWarmupDone: setWarmupDone,
        initialLive: liveRefreshRef.current
      });
      pollerRef.current = poller;
      poller.start();
      const onVisibility = () => {
        poller.handleVisibilityChange();
      };
      if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVisibility);
      return () => {
        poller.dispose();
        if (pollerRef.current === poller) pollerRef.current = null;
        if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVisibility);
      };
    }, [fetchSnapshot]);
    function handleToggleLive() {
      const next = !liveRefreshRef.current;
      liveRefreshRef.current = next;
      setLiveRefresh(next);
      if (pollerRef.current) pollerRef.current.setLive(next);
    }
    function handleManualRefresh() {
      if (pollerRef.current) void pollerRef.current.refreshManual();
    }
    const workloadSummary = react_default.useMemo(() => ({
      total: safeWorkloads.length,
      running: safeWorkloads.filter((item) => item && item.state === "running").length,
      nodesTotal: safeNodes.length,
      nodesReady: safeNodes.filter((item) => item && item.available).length,
      podmanTotal: safeWorkloads.filter((item) => item && item.runtime === "podman").length,
      lxcTotal: safeWorkloads.filter((item) => item && item.runtime === "lxc").length
    }), [safeWorkloads, safeNodes]);
    const hotspots = react_default.useMemo(
      () => collectHotspots(liveByNode, safeNodes, hotspotSort),
      [liveByNode, safeNodes, hotspotSort]
    );
    async function copySummary() {
      const summaryText = formatMonitorSummary(snapshot, workloadSummary);
      if (!summaryText) return;
      const ok = await copyText(summaryText);
      if (onToast) onToast(ok ? "宿主监控摘要已复制" : { bad: true, text: "复制失败，请稍后重试" });
    }
    return h(SystemMonitorView, {
      snapshot,
      loading,
      refreshing,
      error,
      liveRefresh,
      warmupDone,
      showPerCore,
      hotspotSort,
      workloadSummary,
      hotspots,
      hostHistory,
      activeMinutes,
      onToggleLive: handleToggleLive,
      onRefresh: handleManualRefresh,
      onCopySummary: () => {
        void copySummary();
      },
      onTogglePerCore: () => setShowPerCore((prev) => !prev),
      onChangeHotspotSort: setHotspotSort,
      onChangeMinutes,
      onOpenWorkload,
      onOpenHostNet
    });
  }

  // src/client/podman.js
  var COMPOSE_REFRESH_MS = 12e3;
  function SecretsPane({ nodeId, onToast }) {
    const [data, setData] = react_default.useState(null);
    const [error, setError] = react_default.useState("");
    const [busy, setBusy] = react_default.useState(false);
    const [draftName, setDraftName] = react_default.useState("");
    const [draftValue, setDraftValue] = react_default.useState("");
    const [removing, setRemoving] = react_default.useState("");
    const load = react_default.useCallback(async () => {
      setBusy(true);
      setError("");
      try {
        setData(await jget("/secrets?node=" + encodeURIComponent(nodeId)));
      } catch (err) {
        setData(null);
        setError(err && err.message ? err.message : String(err));
      } finally {
        setBusy(false);
      }
    }, [nodeId]);
    react_default.useEffect(() => {
      load();
    }, [load]);
    async function create() {
      const name = draftName.trim();
      if (!name || !draftValue) return;
      setError("");
      try {
        await jpost("/secrets/create", { node: nodeId, name, value: draftValue });
        setDraftName("");
        setDraftValue("");
        if (onToast) onToast("建好了 " + name);
        load();
      } catch (err) {
        setError("建不了：" + (err && err.message ? err.message : String(err)));
      }
    }
    async function remove(name) {
      setError("");
      try {
        await jpost("/secrets/delete", { node: nodeId, name });
        setRemoving("");
        if (onToast) onToast("删掉了 " + name);
        load();
      } catch (err) {
        setError("删不掉：" + (err && err.message ? err.message : String(err)));
      }
    }
    const items = data && Array.isArray(data.items) ? data.items : [];
    return h(
      "div",
      { "data-cm-secrets": "" },
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0, margin: 0 } }, "Podman secret"),
        h(
          "div",
          { "data-cm-dim": "", style: { marginTop: "4px" } },
          "值写完就再也读不回来（podman 本身不给回读），所以这里只列名字。挂到容器上用 --secret 名字。"
        ),
        h(
          "div",
          { "data-cm-formrow": "", style: { marginTop: "10px" } },
          h("input", {
            "data-cm-input": "",
            value: draftName,
            placeholder: "名字，例如 db-password",
            onChange: (event) => setDraftName(event.target.value)
          }),
          h("input", {
            "data-cm-input": "",
            type: "password",
            value: draftValue,
            placeholder: "值（只在这台浏览器里待一会）",
            onChange: (event) => setDraftValue(event.target.value)
          }),
          h("button", {
            "data-cm-btn": "",
            "data-primary": "",
            disabled: busy || !draftName.trim() || !draftValue,
            onClick: create
          }, "建")
        ),
        h(
          "div",
          { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)", marginTop: "4px" } },
          "新建只从面板走：AI 那边（container_secret）会被明确拒绝，密钥不该经过模型。"
        )
      ),
      error ? h("div", { "data-cm-warn": "" }, error) : null,
      h(
        "div",
        { "data-cm-card": "" },
        busy && !data ? h("div", { "data-cm-dim": "" }, "读…") : null,
        items.length === 0 && data ? h("div", { "data-cm-dim": "" }, "还没有 secret。") : null,
        items.map((item) => h(
          "div",
          { key: item.id || item.name, "data-cm-srow": "" },
          h(
            "div",
            { "data-cm-grow": "" },
            h("div", { "data-cm-qname": "" }, item.name),
            h(
              "div",
              { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } },
              [item.driver, "建 " + item.createdAt, item.updatedAt && item.updatedAt !== item.createdAt ? "改 " + item.updatedAt : ""].filter(Boolean).join(" · ")
            )
          ),
          removing === item.name ? h(
            "span",
            { "data-cm-facts": "" },
            h("button", { "data-cm-btn": "", "data-cm-compact": "", "data-danger": "", onClick: () => remove(item.name) }, "真删"),
            h("button", { "data-cm-btn": "", "data-cm-compact": "", onClick: () => setRemoving("") }, "算了")
          ) : h("button", { "data-cm-btn": "", "data-cm-compact": "", onClick: () => setRemoving(item.name) }, "删")
        ))
      )
    );
  }
  var QUADLET_SAMPLE = [
    "[Unit]",
    "Description=demo container",
    "",
    "[Container]",
    "Image=docker.io/library/alpine:3.22",
    "PublishPort=8080:80",
    "Volume=demo-data.volume:/data",
    "",
    "[Install]",
    "WantedBy=default.target"
  ].join("\n");
  function PodsPane({ nodeId, onToast, onPending }) {
    const [pods, setPods] = react_default.useState([]);
    const [error, setError] = react_default.useState("");
    const [busy, setBusy] = react_default.useState(false);
    const [name, setName] = react_default.useState("");
    const [share, setShare] = react_default.useState("");
    const load = react_default.useCallback(async () => {
      if (!nodeId) return;
      try {
        setPods(await jget("/pods?node=" + encodeURIComponent(nodeId)));
        setError("");
      } catch (err) {
        setError(err && err.message ? err.message : String(err));
      }
    }, [nodeId]);
    react_default.useEffect(() => {
      load();
    }, [load]);
    async function act(action, podName) {
      setBusy(true);
      setError("");
      try {
        const result = await jpost("/pods/action", { node: nodeId, name: podName, action });
        if (result && result.status === "pending") {
          if (onPending) onPending();
          if (onToast) onToast("删除 Pod 已挂起，去待确认里点一下");
        } else {
          if (onToast) onToast("Pod " + podName + "：" + action + " 完成");
          await load();
        }
      } catch (err) {
        setError(err && err.message ? err.message : String(err));
      } finally {
        setBusy(false);
      }
    }
    async function create() {
      if (!name.trim()) {
        setError("先填 Pod 名。");
        return;
      }
      setBusy(true);
      setError("");
      try {
        await jpost("/pods", { node: nodeId, name: name.trim(), share: share.trim() });
        setName("");
        setShare("");
        if (onToast) onToast("Pod 已创建");
        await load();
      } catch (err) {
        setError(err && err.message ? err.message : String(err));
      } finally {
        setBusy(false);
      }
    }
    return h(
      "div",
      { "data-cm-quadlet": "" },
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0, margin: 0 } }, "Podman Pod"),
        h("div", { "data-cm-dim": "" }, "Pod 让一组容器共享网络、PID 等 namespace。当前 compose 路径仍固定 --in-pod=false。"),
        h(
          "div",
          { "data-cm-formrow": "", style: { marginTop: "8px" } },
          field("Pod 名", h("input", { "data-cm-input": "", value: name, onChange: (event) => setName(event.target.value) })),
          field("共享 namespace（可选）", h("input", { "data-cm-input": "", value: share, placeholder: "net,pid", onChange: (event) => setShare(event.target.value) }))
        ),
        h(
          "div",
          { "data-cm-actions": "" },
          h("button", { "data-cm-btn": "", "data-primary": "", disabled: busy || !nodeId, onClick: create }, busy ? "处理中…" : "创建 Pod"),
          h("button", { "data-cm-btn": "", disabled: busy, onClick: load }, "刷新")
        )
      ),
      error ? h("div", { "data-cm-warn": "" }, error) : null,
      pods.length === 0 ? h("div", { "data-cm-card": "" }, h("div", { "data-cm-dim": "" }, "还没有 Pod。")) : h(
        "div",
        { "data-cm-card": "" },
        pods.map((pod) => h(
          "div",
          { key: pod.id || pod.name, "data-cm-qrow": "" },
          h("span", { "data-cm-dot": "", ...pod.state === "running" ? { "data-on": "" } : { "data-off": "" } }),
          h(
            "div",
            { "data-cm-grow": "" },
            h("div", { "data-cm-qname": "" }, pod.name),
            h("div", { "data-cm-dim": "", "data-cm-qmeta": "" }, [pod.status, pod.containers + " 个容器", pod.infraId ? "infra " + pod.infraId.slice(0, 12) : ""].filter(Boolean).join(" · "))
          ),
          h(
            "span",
            { "data-cm-facts": "" },
            h("button", { "data-cm-btn": "", "data-cm-compact": "", disabled: busy, onClick: () => act("start", pod.name) }, "启动"),
            h("button", { "data-cm-btn": "", "data-cm-compact": "", disabled: busy, onClick: () => act("stop", pod.name) }, "停止"),
            h("button", { "data-cm-btn": "", "data-cm-compact": "", "data-danger": "", disabled: busy, onClick: () => act("remove", pod.name) }, "删除")
          )
        ))
      )
    );
  }
  function QuadletPane({ nodeId, onToast }) {
    const [data, setData] = react_default.useState(null);
    const [error, setError] = react_default.useState("");
    const [busy, setBusy] = react_default.useState(false);
    const load = react_default.useCallback(async () => {
      setBusy(true);
      setError("");
      try {
        setData(await jget("/quadlets?node=" + encodeURIComponent(nodeId)));
      } catch (err) {
        setData(null);
        setError(err && err.message ? err.message : String(err));
      } finally {
        setBusy(false);
      }
    }, [nodeId]);
    react_default.useEffect(() => {
      load();
    }, [load]);
    async function act(op, unit) {
      setError("");
      try {
        const result = await jpost("/quadlets/" + op, { node: nodeId, unit });
        if (onToast) onToast(result && result.unit ? "已 " + op + " " + result.unit : "unit 已重新生成");
        load();
      } catch (err) {
        setError(err && err.message ? err.message : String(err));
      }
    }
    if (error && !data) {
      return h("div", { "data-cm-card": "" }, h("div", { "data-cm-warn": "" }, error));
    }
    if (!data) return h("div", { "data-cm-dim": "" }, busy ? "读 quadlet 目录…" : "还没有数据。");
    const supported = data.supported === true;
    const items = Array.isArray(data.items) ? data.items : [];
    const dirs = Array.isArray(data.dirs) ? data.dirs : [];
    const head = h(
      "div",
      { "data-cm-card": "" },
      h("div", { "data-cm-ghead": "", style: { paddingLeft: 0, margin: 0 } }, "Quadlet"),
      h(
        "div",
        { "data-cm-dim": "" },
        supported ? "systemd 管的容器定义。改完文件要「重新生成」才生效。" : "这台机还用不了 Quadlet。"
      ),
      supported ? h(
        "div",
        { "data-cm-facts": "", style: { marginTop: "8px", justifyContent: "flex-start" } },
        h("button", { "data-cm-btn": "", disabled: busy, onClick: () => act("reload") }, "重新生成 unit"),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: load }, busy ? "读…" : "刷新")
      ) : h("div", { "data-cm-hintbox": "", style: { marginTop: "8px" } }, data.reason || ""),
      h("div", { "data-cm-dim": "", style: { marginTop: "6px" } }, "目录：" + dirs.join("  /  ")),
      supported ? null : h(
        "details",
        { "data-cm-dsec": "", style: { marginTop: "10px" } },
        h("summary", {}, "Quadlet 文件长这样（Podman 4.4+ 才有生成器）"),
        h("pre", { "data-cm-dout": "" }, QUADLET_SAMPLE)
      )
    );
    if (!supported || items.length === 0) {
      return h(
        "div",
        { "data-cm-quadlet": "" },
        head,
        supported ? h(
          "div",
          { "data-cm-card": "" },
          h("div", { "data-cm-dim": "" }, "这些目录里还没有 quadlet 文件。")
        ) : null,
        error ? h("div", { "data-cm-warn": "" }, error) : null
      );
    }
    return h(
      "div",
      { "data-cm-quadlet": "" },
      head,
      error ? h("div", { "data-cm-warn": "" }, error) : null,
      h(
        "div",
        { "data-cm-card": "" },
        items.map((item) => h(
          "div",
          { key: item.path, "data-cm-qrow": "" },
          h("span", { "data-cm-dot": "", ...item.state && item.state.activeState === "active" ? { "data-on": "" } : item.state && item.state.loadState === "not-found" ? { "data-bad": "" } : { "data-off": "" } }),
          h(
            "div",
            { "data-cm-grow": "" },
            h(
              "div",
              { "data-cm-qname": "" },
              item.unit,
              h(
                "span",
                { "data-cm-dim": "", style: { marginLeft: "8px" } },
                item.state ? item.state.activeState + " / " + item.state.loadState : "状态问不到"
              )
            ),
            h(
              "div",
              { "data-cm-dim": "", "data-cm-qmeta": "" },
              [
                item.file,
                item.image || "",
                item.pod ? "pod " + item.pod : "",
                item.publish && item.publish.length ? item.publish.join(" ") : ""
              ].filter(Boolean).join(" · ")
            )
          ),
          supported ? h(
            "span",
            { "data-cm-facts": "" },
            h("button", { "data-cm-btn": "", "data-cm-compact": "", disabled: busy, onClick: () => act("start", item.unit) }, "启动"),
            h("button", { "data-cm-btn": "", "data-cm-compact": "", disabled: busy, onClick: () => act("stop", item.unit) }, "停止")
          ) : null
        ))
      )
    );
  }
  function ProjectsPane({ onOpenContainer, onPending }) {
    const [data, setData] = react_default.useState(null);
    const [runtime, setRuntime] = react_default.useState(null);
    const [error, setError] = react_default.useState(null);
    const [loading, setLoading] = react_default.useState(true);
    const [busy, setBusy] = react_default.useState(false);
    const [toast, setToast] = react_default.useState(null);
    const [selected, setSelected] = react_default.useState(null);
    const [detail, setDetail] = react_default.useState(null);
    const [tab, setTab] = react_default.useState("services");
    const [rootDraft, setRootDraft] = react_default.useState("");
    const [portTarget, setPortTarget] = react_default.useState(null);
    const [recreateTarget, setRecreateTarget] = react_default.useState("");
    const alive = react_default.useRef(true);
    const rootTouched = react_default.useRef(false);
    const refresh = react_default.useCallback(async () => {
      try {
        const list = await jget("/compose/projects");
        if (!alive.current) return;
        setData(list);
        setError(null);
        if (!rootTouched.current) setRootDraft(list && list.layout ? list.layout.root || "" : "");
      } catch (e) {
        if (!alive.current) return;
        setError(e && e.message ? e.message : String(e));
      } finally {
        if (alive.current) setLoading(false);
      }
      try {
        const rt = await jget("/compose/runtime");
        if (alive.current) setRuntime(rt);
      } catch {
        if (alive.current) setRuntime(null);
      }
    }, []);
    react_default.useEffect(() => {
      alive.current = true;
      refresh();
      let timer = null;
      const tick = () => {
        timer = setTimeout(() => {
          if (document.hidden) {
            tick();
            return;
          }
          refresh().then(tick, tick);
        }, COMPOSE_REFRESH_MS);
      };
      timer = setTimeout(tick, COMPOSE_REFRESH_MS);
      return () => {
        alive.current = false;
        if (timer) clearTimeout(timer);
      };
    }, [refresh]);
    react_default.useEffect(() => {
      if (!toast) return void 0;
      const timer = setTimeout(() => setToast(null), 6e3);
      return () => clearTimeout(timer);
    }, [toast]);
    const openProject = async (name) => {
      setSelected(name);
      setTab("services");
      setPortTarget(null);
      setDetail(null);
      try {
        const value = await jget("/compose/projects/" + encodeURIComponent(name));
        if (alive.current) setDetail(value);
      } catch (e) {
        if (alive.current) setToast({ bad: true, text: "读项目详情失败：" + (e && e.message ? e.message : String(e)) });
      }
    };
    const reloadDetail = async (name) => {
      const target = name || selected;
      if (!target) return;
      try {
        const value = await jget("/compose/projects/" + encodeURIComponent(target));
        if (alive.current) setDetail(value);
      } catch {
      }
    };
    async function act(promise, successText) {
      setBusy(true);
      try {
        const result = await promise;
        if (result && result.status === "pending") {
          setToast("已挂起，在下面「待确认」里点一次才执行：" + (result.message || result.summary || ""));
          if (onPending) onPending();
        } else if (result && result.ok === false) {
          setToast({ bad: true, text: (result.message || "没成功") + (result.hint ? " " + result.hint : "") });
        } else if (successText) {
          setToast(successText);
        }
        await refresh();
        await reloadDetail();
        return result;
      } catch (e) {
        setToast({ bad: true, text: e && e.message ? e.message : String(e) });
        return null;
      } finally {
        setBusy(false);
      }
    }
    async function saveRoot() {
      const value = rootDraft.trim();
      if (!value) return;
      setBusy(true);
      try {
        const saved = await jpost("/config", { compose: { root: value } });
        rootTouched.current = false;
        setToast("根目录已保存：" + value + "（podman/ 与 lxc/ 会在下面自动出现）");
        if (saved && saved.layout && saved.layout.problem) {
          setToast({ bad: true, text: "目录建不了：" + (saved.layout.problem.detail || "") + (saved.layout.problem.hint ? " — " + saved.layout.problem.hint : "") });
        }
        await refresh();
      } catch (e) {
        setToast({ bad: true, text: e && e.message ? e.message : String(e) });
      } finally {
        setBusy(false);
      }
    }
    function projectName(project) {
      return project && (project.name || project.projectName) || "";
    }
    function projectPorts(project) {
      const ports = [];
      for (const service of project.services || []) {
        for (const port of service.expectedPorts || []) {
          if (port && port.raw) ports.push(port.raw);
        }
      }
      return ports;
    }
    const projects = data && Array.isArray(data.projects) ? data.projects : [];
    const orphans = data && Array.isArray(data.orphans) ? data.orphans : [];
    const leftChildren = [];
    leftChildren.push(h(
      "div",
      { key: "root", "data-cm-search": "", style: { display: "flex", gap: "6px" } },
      h("input", {
        key: "root-input",
        placeholder: "容器根目录（如 /opt/dsh-container）",
        value: rootDraft,
        onChange: (event) => {
          rootTouched.current = true;
          setRootDraft(event.target.value);
        },
        onKeyDown: (event) => {
          if (event.key === "Enter") saveRoot();
        }
      }),
      h("button", {
        key: "root-save",
        "data-cm-btn": "",
        disabled: busy || !rootDraft.trim(),
        onClick: saveRoot
      }, "存")
    ));
    if (selected && detail) {
      leftChildren.push(h(
        "div",
        { key: "back", "data-cm-search": "", style: { display: "flex", gap: "6px" } },
        h("button", { key: "back-btn", "data-cm-btn": "", onClick: () => {
          setSelected(null);
          setDetail(null);
          setTab("services");
        } }, "← 全部项目")
      ));
    }
    const rows = [];
    for (const project of projects) {
      const name = projectName(project);
      const running = project.counts ? project.counts.running : 0;
      const total = project.counts ? project.counts.total : 0;
      const ports = projectPorts(project);
      rows.push(h(
        "button",
        {
          key: "p-" + name,
          "data-cm-projcard": "",
          ...selected === name ? { "data-on": "" } : {},
          onClick: () => openProject(name)
        },
        h(
          "div",
          { "data-cm-line": "" },
          h(Dot, { tone: project.broken ? "warn" : running > 0 ? "on" : "off" }),
          h("strong", null, name),
          h("div", { "data-cm-grow": "" }),
          h("span", {
            "data-cm-tag": "",
            ...project.broken ? { "data-bad": "" } : running > 0 ? { "data-ok": "" } : {}
          }, project.broken ? "读不了" : running + "/" + total)
        ),
        h(
          "div",
          { key: "meta", "data-cm-dim": "", style: { marginTop: "4px", fontSize: "var(--cm-f-xs)" } },
          project.broken ? project.problem || "compose 文件有问题" : [project.fileName, project.stale ? "文件比容器新" : null].filter(Boolean).join(" · ")
        ),
        ports.length > 0 ? h(
          "div",
          { key: "ports", "data-cm-dim": "", style: { marginTop: "2px", fontSize: "var(--cm-f-xs)", wordBreak: "break-all" } },
          ports.slice(0, 5).join("  ") + (ports.length > 5 ? "  …" : "")
        ) : null
      ));
    }
    if (rows.length === 0) {
      rows.push(h(
        "div",
        { key: "no-project", "data-cm-hintbox": "" },
        loading ? "读取中…" : "这个目录下还没有 compose 项目。建一个子目录，把 docker-compose.yml 放进去就会出现在这里。"
      ));
    }
    leftChildren.push(h("div", { key: "scroll", "data-cm-scroll": "" }, ...rows));
    if (orphans.length > 0) {
      leftChildren.push(h(
        "div",
        { key: "orphans", "data-cm-group": "", style: { borderTop: "1px solid var(--cm-line)" } },
        h("div", { "data-cm-ghead": "" }, "未分组容器"),
        h(
          "div",
          { "data-cm-dim": "", style: { padding: "0 6px 6px", fontSize: "var(--cm-f-xs)" } },
          orphans.length + " 个容器不属于任何项目（手工 podman run 的）。"
        ),
        ...orphans.slice(0, 8).map((item) => h(
          "div",
          {
            key: "o-" + item.name,
            "data-cm-row": "",
            onClick: () => onOpenContainer && onOpenContainer(item.nodeId, item.name)
          },
          h(Dot, { tone: item.running ? "on" : "off" }),
          h(
            "div",
            { "data-cm-rmain": "" },
            h("div", { "data-cm-rname": "" }, item.name),
            h("div", { "data-cm-rmeta": "" }, [item.state, item.image].filter(Boolean).join(" · "))
          )
        ))
      ));
    }
    const left = h("div", { key: "left", "data-cm-list": "" }, ...leftChildren);
    function emptyState() {
      return h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "项目"),
        h(
          "div",
          { "data-cm-dim": "" },
          projects.length === 0 ? "还没有项目。基础目录下的每个一级子目录，只要里面有 compose 文件，就会成为一个项目。" : "从左边选一个项目，看它的服务、端口和 YAML。"
        ),
        h(
          "div",
          { "data-cm-hintbox": "" },
          "一个目录一个项目：compose.yaml / compose.yml / docker-compose.yaml / docker-compose.yml 都认，优先取第一个匹配。"
        )
      );
    }
    function runtimeCard() {
      if (!runtime) return null;
      if (runtime.ready) return null;
      return h(
        "div",
        { "data-cm-card": "", style: { borderColor: "color-mix(in srgb,var(--cm-warn) 50%,transparent)" } },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "podman-compose 还没就绪"),
        h("div", { "data-cm-dim": "" }, runtime.hint || "需要在本机建一个 venv 并装上 podman-compose。"),
        h(
          "div",
          { "data-cm-line": "", style: { marginTop: "8px" } },
          h("button", {
            "data-cm-btn": "",
            "data-primary": "",
            disabled: busy,
            onClick: () => act(jpost("/compose/runtime/install"), "装好了")
          }, "一键安装"),
          h(
            "span",
            { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } },
            "会建 " + (runtime.venv || "venv") + " 并装 podman-compose " + (runtime.expected || "") + "，要联网，可能几分钟。"
          )
        )
      );
    }
    function detailView() {
      if (!selected) return emptyState();
      if (!detail) return h("div", { "data-cm-empty": "" }, "读取中…");
      const name = projectName(detail);
      const counts = detail.counts || { running: 0, total: 0 };
      return h(
        "div",
        null,
        h(
          "div",
          { "data-cm-card": "" },
          h(
            "div",
            { "data-cm-line": "" },
            h(Dot, { tone: counts.running > 0 ? "on" : "off" }),
            h("strong", { style: { fontSize: "var(--cm-f-lg)" } }, name),
            h("span", { "data-cm-dim": "" }, counts.running + "/" + counts.total + " 个服务在跑"),
            h("div", { "data-cm-grow": "" }),
            h("button", { "data-cm-btn": "", "data-primary": "", disabled: busy, onClick: () => act(jpost("/compose/projects/" + encodeURIComponent(name) + "/up"), "已启动") }, "启动"),
            h("button", { "data-cm-btn": "", disabled: busy, onClick: () => act(jpost("/compose/projects/" + encodeURIComponent(name) + "/restart"), "已重启") }, "重启"),
            h("button", { "data-cm-btn": "", "data-danger": "", disabled: busy, onClick: () => act(jpost("/compose/projects/" + encodeURIComponent(name) + "/down"), "已停止") }, "停止"),
            h("button", { "data-cm-btn": "", disabled: busy, onClick: () => act(jpost("/compose/projects/" + encodeURIComponent(name) + "/adopt"), "已接管") }, "接管现有容器")
          ),
          h(
            "div",
            { "data-cm-hintbox": "" },
            "文件：" + (detail.file || "") + (detail.stale ? "（比容器新，改完记得重建）" : "")
          ),
          detail.unsupported && detail.unsupported.length > 0 ? h(
            "div",
            { "data-cm-warn": "", style: { marginTop: "6px" } },
            "这些键本插件还不支持：" + detail.unsupported.map((item) => (item.service ? item.service + "." : "") + item.key).join("、")
          ) : null
        ),
        h(
          "div",
          { "data-cm-tabs": "", style: { paddingLeft: 0 } },
          ...["services", "yaml", "logs"].map((key) => h("button", {
            key,
            "data-cm-tab": "",
            ...tab === key ? { "data-on": "" } : {},
            onClick: () => setTab(key)
          }, key === "services" ? "服务" : key === "yaml" ? "YAML" : "日志"))
        ),
        tab === "yaml" ? h(YamlEditor, { key: "yaml:" + name, projectName: name, onSaved: () => {
          reloadDetail(name);
          refresh();
        } }) : tab === "logs" ? h(ProjectLogs, { key: "logs:" + name, projectName: name, services: (detail.services || []).map((item) => item.name) }) : servicesView(detail, name)
      );
    }
    function servicesView(project, name) {
      const services = project.services || [];
      if (services.length === 0) return h("div", { "data-cm-empty": "" }, "这个 compose 文件里没有服务。");
      return h(
        "div",
        null,
        h(
          "div",
          { "data-cm-card": "" },
          h(
            "table",
            { "data-cm-table": "" },
            h("thead", null, h(
              "tr",
              null,
              h("th", null, "服务"),
              h("th", null, "镜像"),
              h("th", null, "状态"),
              h("th", null, "端口"),
              h("th", null, "")
            )),
            h("tbody", null, ...services.map((service) => h(
              "tr",
              { key: service.name },
              h("td", null, service.name),
              h("td", { "data-cm-dim": "" }, service.image || "—"),
              h("td", null, h("span", {
                "data-cm-tag": "",
                ...service.state === "running" ? { "data-ok": "" } : service.state === "missing" ? { "data-bad": "" } : {}
              }, service.state)),
              h("td", null, (service.expectedPorts || []).map((port) => port.raw).join(", ") || "—"),
              h("td", null, h(
                "span",
                { "data-cm-facts": "" },
                h("button", {
                  "data-cm-btn": "",
                  "data-cm-compact": "",
                  disabled: busy,
                  onClick: () => setPortTarget(portTarget === service.name ? null : service.name)
                }, "改端口"),
                project.rollbacks && project.rollbacks[name + "/" + service.name] ? h("button", {
                  "data-cm-btn": "",
                  "data-cm-compact": "",
                  disabled: busy,
                  title: "回滚到上次拉新重建前的镜像",
                  onClick: () => act(
                    jpost("/compose/projects/" + encodeURIComponent(name) + "/services/" + encodeURIComponent(service.name) + "/rollback"),
                    "已回滚 " + service.name
                  )
                }, "回滚") : null,
                recreateTarget === service.name ? h(
                  "span",
                  { "data-cm-facts": "" },
                  h("button", {
                    "data-cm-btn": "",
                    "data-cm-compact": "",
                    "data-danger": "",
                    disabled: busy,
                    onClick: () => act(
                      jpost("/compose/projects/" + encodeURIComponent(name) + "/services/" + encodeURIComponent(service.name) + "/recreate"),
                      "已重建 " + service.name
                    ).then(() => setRecreateTarget(""))
                  }, "确认重建"),
                  h("button", { "data-cm-btn": "", "data-cm-compact": "", disabled: busy, onClick: () => setRecreateTarget("") }, "算了")
                ) : h("button", {
                  "data-cm-btn": "",
                  "data-cm-compact": "",
                  disabled: busy,
                  title: "先 pull 这个服务的镜像，再只重建它（别的服务不动）",
                  onClick: () => setRecreateTarget(service.name)
                }, "拉新重建")
              ))
            )))
          )
        ),
        portTarget ? h(PortEditor, {
          key: "ports:" + name + ":" + portTarget,
          projectName: name,
          service: services.find((item) => item.name === portTarget) || { name: portTarget, expectedPorts: [] },
          onDone: () => {
            setPortTarget(null);
            reloadDetail(name);
            refresh();
          }
        }) : null
      );
    }
    const right = h(
      "div",
      { key: "right", "data-cm-detail": "", style: { flex: "1" } },
      h(
        "div",
        { "data-cm-dbody": "" },
        error ? h(
          "div",
          { "data-cm-card": "" },
          h("div", { "data-cm-warn": "" }, "读不到项目：" + error),
          h("div", { "data-cm-hintbox": "" }, "根目录没配或不可用时先在上面填一个。")
        ) : h("div", null, h("div", { key: "runtime", style: { display: "contents" } }, runtimeCard()), h("div", { key: "main", style: { display: "contents" } }, detailView()))
      )
    );
    const toastView = toast ? h("div", { key: "toast", "data-cm-toast": "", ...toast && toast.bad ? { "data-bad": "" } : {} }, toast && toast.text ? t(toast.text) : t(String(toast))) : null;
    return h(
      "div",
      { "data-cm-body": "", style: { flex: "1", minHeight: "0" } },
      left,
      right,
      toastView
    );
  }
  function PortEditor({ projectName, service, onDone }) {
    const current = (service.expectedPorts || []).map((port) => port.raw).join("\n");
    const [text, setText] = react_default.useState(current);
    const [busy, setBusy] = react_default.useState(false);
    const [error, setError] = react_default.useState(null);
    async function save() {
      setBusy(true);
      setError(null);
      try {
        const ports = text.split("\n").map((line) => line.trim()).filter(Boolean);
        const result = await jpost("/compose/projects/" + encodeURIComponent(projectName) + "/services/" + encodeURIComponent(service.name) + "/ports", { ports });
        if (onDone) onDone(result);
      } catch (e) {
        setError(e && e.message ? e.message : String(e));
      } finally {
        setBusy(false);
      }
    }
    return h(
      "div",
      { "data-cm-card": "" },
      h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "改 " + service.name + " 的端口"),
      h(
        "div",
        { "data-cm-dim": "", style: { marginBottom: "6px" } },
        "一行一个：宿主:容器，例如 8080:80；只写容器端口就表示随机映射；末尾加 /udp 走 UDP。"
      ),
      h("textarea", {
        "data-cm-editor": "",
        style: { minHeight: "90px" },
        value: text,
        placeholder: "8080:80\n127.0.0.1:9000:9000/udp",
        onChange: (event) => setText(event.target.value)
      }),
      error ? h("div", { "data-cm-warn": "", style: { marginTop: "6px" } }, error) : null,
      h(
        "div",
        { "data-cm-line": "", style: { marginTop: "8px" } },
        h("button", { "data-cm-btn": "", "data-primary": "", disabled: busy, onClick: save }, busy ? "保存中…" : "写回 compose 文件"),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: () => onDone && onDone(null) }, "取消"),
        h("span", { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } }, "写之前会备份，写之后要「重启」才生效。")
      )
    );
  }
  function YamlEditor({ projectName, onSaved }) {
    const [text, setText] = react_default.useState("");
    const [original, setOriginal] = react_default.useState("");
    const [busy, setBusy] = react_default.useState(false);
    const [error, setError] = react_default.useState(null);
    const [note, setNote] = react_default.useState(null);
    const [loading, setLoading] = react_default.useState(true);
    react_default.useEffect(() => {
      let alive = true;
      jget("/compose/projects/" + encodeURIComponent(projectName) + "/yaml").then((value) => {
        if (!alive) return;
        setText(value.text || "");
        setOriginal(value.text || "");
        setNote("文件：" + value.file + "（备份 " + (value.backups || []).length + " 份）");
      }).catch((e) => {
        if (alive) setError(e && e.message ? e.message : String(e));
      }).finally(() => {
        if (alive) setLoading(false);
      });
      return () => {
        alive = false;
      };
    }, [projectName]);
    async function save() {
      setBusy(true);
      setError(null);
      try {
        await jpost("/compose/projects/" + encodeURIComponent(projectName) + "/yaml", { text });
        setOriginal(text);
        setNote("已写回，旧文件有备份。");
        if (onSaved) onSaved();
      } catch (e) {
        setError(e && e.message ? e.message : String(e));
      } finally {
        setBusy(false);
      }
    }
    if (loading) return h("div", { "data-cm-empty": "" }, "读取中…");
    const dirty = text !== original;
    return h(
      "div",
      null,
      h(
        "div",
        { "data-cm-line": "" },
        h("button", { "data-cm-btn": "", "data-primary": "", disabled: busy || !dirty, onClick: save }, busy ? "保存中…" : "保存"),
        h("button", { "data-cm-btn": "", disabled: busy || !dirty, onClick: () => setText(original) }, "还原"),
        h("span", { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } }, dirty ? "有未保存的改动" : "没有改动"),
        h("div", { "data-cm-grow": "" }),
        h("span", { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } }, note || "")
      ),
      error ? h("div", { "data-cm-warn": "", style: { marginTop: "8px" } }, error) : null,
      h("textarea", {
        "data-cm-editor": "",
        spellCheck: false,
        value: text,
        onChange: (event) => setText(event.target.value)
      }),
      h(
        "div",
        { "data-cm-hintbox": "" },
        "保存时会先解析一遍：写坏了会报第几行第几列，文件不动。注释和别的服务都保留。"
      )
    );
  }
  function ProjectLogs({ projectName, services }) {
    const [service, setService] = react_default.useState("");
    const [text, setText] = react_default.useState("");
    const [busy, setBusy] = react_default.useState(false);
    const [error, setError] = react_default.useState(null);
    const load = react_default.useCallback(async (target) => {
      setBusy(true);
      setError(null);
      try {
        const query = "/compose/projects/" + encodeURIComponent(projectName) + "/logs?tail=300" + (target ? "&service=" + encodeURIComponent(target) : "");
        const value = await jget(query);
        setText(value.text || "（没有输出）");
      } catch (e) {
        setError(e && e.message ? e.message : String(e));
        setText("");
      } finally {
        setBusy(false);
      }
    }, [projectName]);
    react_default.useEffect(() => {
      load("");
    }, [load]);
    return h(
      "div",
      { "data-cm-card": "" },
      h(
        "div",
        { "data-cm-line": "", style: { marginBottom: "8px" } },
        h(
          "select",
          {
            "data-cm-input": "",
            value: service,
            onChange: (event) => {
              setService(event.target.value);
              load(event.target.value);
            }
          },
          h("option", { value: "" }, "全部服务"),
          ...(services || []).map((name) => h("option", { key: name, value: name }, name))
        ),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: () => load(service) }, busy ? "读取中…" : "刷新"),
        h("span", { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } }, "最近 300 行。")
      ),
      error ? h("div", { "data-cm-warn": "" }, error) : null,
      h("pre", { "data-cm-logbox": "" }, text)
    );
  }
  function ImagesPane({ nodeId, onToast, onPending }) {
    const [items, setItems] = react_default.useState([]);
    const [loading, setLoading] = react_default.useState(true);
    const [error, setError] = react_default.useState(null);
    const [busy, setBusy] = react_default.useState(false);
    const [reference, setReference] = react_default.useState("");
    const [confirmTarget, setConfirmTarget] = react_default.useState(null);
    const [searching, setSearching] = react_default.useState(false);
    const [found, setFound] = react_default.useState(null);
    const [updates, setUpdates] = react_default.useState(null);
    const [checking, setChecking] = react_default.useState(false);
    const [registryHost, setRegistryHost] = react_default.useState("");
    const [registryUser, setRegistryUser] = react_default.useState("");
    const [registryPass, setRegistryPass] = react_default.useState("");
    const load = react_default.useCallback(async () => {
      if (!nodeId) {
        setLoading(false);
        return;
      }
      try {
        const value = await jget("/images?node=" + encodeURIComponent(nodeId));
        setItems(Array.isArray(value) ? value : []);
        setError(null);
      } catch (e) {
        setError(e && e.message ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    }, [nodeId]);
    react_default.useEffect(() => {
      load();
    }, [load]);
    async function loginRegistry() {
      if (!registryHost.trim() || !registryUser.trim() || !registryPass) return;
      setBusy(true);
      try {
        await jpost("/registry/login", { node: nodeId, registry: registryHost.trim(), username: registryUser.trim(), password: registryPass });
        setRegistryPass("");
        onToast && onToast("registry 登录成功");
      } catch (e) {
        onToast && onToast({ bad: true, text: "登录失败：" + (e && e.message ? e.message : String(e)) });
      } finally {
        setBusy(false);
      }
    }
    async function pull() {
      const name = reference.trim();
      if (!name) return;
      setBusy(true);
      try {
        await jpost("/images/pull", { node: nodeId, reference: name });
        onToast && onToast("已拉取 " + name);
        setReference("");
        await load();
      } catch (e) {
        onToast && onToast({ bad: true, text: "拉取失败：" + (e && e.message ? e.message : String(e)) });
      } finally {
        setBusy(false);
      }
    }
    async function checkUpdates() {
      setChecking(true);
      try {
        const value = await jget("/image-updates?node=" + encodeURIComponent(nodeId) + "&limit=12");
        const map = {};
        for (const row of value && value.items || []) map[row.reference] = row;
        setUpdates({ map, summary: value });
      } catch (e) {
        setUpdates({ map: {}, summary: { ok: false, reason: e && e.message ? e.message : String(e) } });
      } finally {
        setChecking(false);
      }
    }
    const updateOf = (item) => updates && updates.map ? updates.map[item.reference] : null;
    const UPDATE_LABEL = { current: "最新", stale: "有新版", unknown: "比不了" };
    const UPDATE_TONE = { current: "on", stale: "warn", unknown: "off" };
    async function search() {
      const keyword = reference.trim();
      if (!keyword) {
        onToast && onToast({ bad: true, text: "先填个关键词，比如 nginx。" });
        return;
      }
      setSearching(true);
      try {
        const value = await jget("/images/search?q=" + encodeURIComponent(keyword));
        setFound(value && typeof value === "object" ? value : { ok: false, results: [], reason: "返回格式不对。" });
      } catch (e) {
        setFound({ ok: false, results: [], reason: e && e.message ? e.message : String(e) });
      } finally {
        setSearching(false);
      }
    }
    async function remove(name) {
      setBusy(true);
      try {
        const result = await jpost("/images/delete", { node: nodeId, reference: name });
        if (result && result.status === "pending") {
          onToast && onToast("已挂起，在下面「待确认」里点确认：" + (result.summary || ""));
          if (onPending) onPending();
        } else {
          onToast && onToast("已删除 " + name);
        }
        setConfirmTarget(null);
        await load();
      } catch (e) {
        onToast && onToast({ bad: true, text: "删除失败：" + (e && e.message ? e.message : String(e)) });
      } finally {
        setBusy(false);
      }
    }
    const searchItems = found && found.ok ? found.results.map((row) => h("button", {
      key: row.name,
      "data-cm-btn": "",
      style: { justifyContent: "flex-start", textAlign: "left", fontFamily: "ui-monospace,Menlo,Consolas,monospace", fontSize: "var(--cm-f-xs)" },
      onClick: () => {
        setReference(row.name);
        setFound(null);
      }
    }, row.name + (row.official ? "  ★官方" : "") + (row.pulls ? "  " + row.pulls + " pulls" : "") + (row.description ? "  — " + row.description.slice(0, 40) : ""))) : [];
    const searchView = !found ? null : !found.ok ? h("div", { "data-cm-warn": "" }, "搜不了：" + (found.reason || "未知原因")) : searchItems.length === 0 ? h("div", { "data-cm-dim": "" }, "Docker Hub 上没搜到「" + reference.trim() + "」。") : h(
      "div",
      { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } },
      "点一个填进上面的框：",
      h("div", { style: { marginTop: "4px", display: "flex", flexDirection: "column", gap: "2px" } }, ...searchItems)
    );
    if (!nodeId) return h("div", { "data-cm-empty": "" }, "没有可用的 Podman 节点。");
    return h(
      "div",
      null,
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "拉取镜像"),
        h(
          "div",
          { "data-cm-line": "" },
          h("input", {
            "data-cm-input": "",
            style: { flex: "1", minWidth: "220px" },
            placeholder: "docker.io/library/alpine:latest",
            value: reference,
            onChange: (event) => setReference(event.target.value),
            onKeyDown: (event) => {
              if (event.key === "Enter") pull();
            }
          }),
          h("button", { "data-cm-btn": "", "data-primary": "", disabled: busy || !reference.trim(), onClick: pull }, busy ? "处理中…" : "拉取"),
          h("button", { "data-cm-btn": "", disabled: searching || !reference.trim(), onClick: search }, searching ? "搜…" : "搜一下")
        ),
        h("div", { "data-cm-hintbox": "" }, "镜像名要带 registry 或本地能解析到；拉取会走网络，慢的话多等一会。「搜一下」是去 Docker Hub 按关键词找，不通也不挡你直接填名字。"),
        searchView ? h("div", { style: { marginTop: "8px" } }, searchView) : null
      ),
      h(
        "details",
        { "data-cm-card": "" },
        h("summary", null, "登录私有 registry"),
        h(
          "div",
          { "data-cm-formrow": "", style: { marginTop: "8px" } },
          h("input", { "data-cm-input": "", placeholder: "registry.example.com", value: registryHost, onChange: (event) => setRegistryHost(event.target.value) }),
          h("input", { "data-cm-input": "", placeholder: "用户名", value: registryUser, onChange: (event) => setRegistryUser(event.target.value) }),
          h("input", { "data-cm-input": "", type: "password", placeholder: "密码", value: registryPass, onChange: (event) => setRegistryPass(event.target.value) }),
          h("button", { "data-cm-btn": "", disabled: busy || !registryHost.trim() || !registryUser.trim() || !registryPass, onClick: loginRegistry }, "登录")
        ),
        h("div", { "data-cm-dim": "" }, "密码直接交给 podman login --password-stdin，不写入插件配置、审计或会话。")
      ),
      h(
        "div",
        { "data-cm-card": "" },
        h(
          "div",
          { "data-cm-line": "", style: { marginBottom: "8px" } },
          h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "镜像（" + items.length + "）"),
          h("div", { "data-cm-grow": "" }),
          h("button", { "data-cm-btn": "", disabled: busy, onClick: load }, "刷新"),
          h("button", { "data-cm-btn": "", disabled: checking, onClick: checkUpdates }, checking ? "问仓库…" : "查更新")
        ),
        updates && updates.summary && updates.summary.items ? h(
          "div",
          { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)", marginBottom: "6px" } },
          "查了 " + updates.summary.checked + " 个镜像，" + updates.summary.stale + " 个有新版" + (updates.summary.skipped > 0 ? "，还有 " + updates.summary.skipped + " 个这轮没查（一次最多 12 个）" : "") + (updates.summary.unknown > 0 ? "，" + updates.summary.unknown + " 个比不了" : "") + "。" + (updates.summary.hasSkopeo ? "" : " 本机没装 skopeo，远端 digest 问不到 —— 装上才能真的比。")
        ) : null,
        error ? h("div", { "data-cm-warn": "" }, error) : null,
        loading ? h("div", { "data-cm-empty": "" }, "读取中…") : items.length === 0 ? h("div", { "data-cm-empty": "" }, "还没有镜像。") : h(
          "table",
          { "data-cm-table": "" },
          h("thead", null, h(
            "tr",
            null,
            h("th", null, "镜像"),
            h("th", null, "标签"),
            h("th", null, "大小"),
            h("th", null, "创建"),
            h("th", null, "更新"),
            h("th", null, "")
          )),
          h("tbody", null, ...items.map((item) => h(
            "tr",
            { key: item.reference },
            h("td", null, item.repository),
            h("td", { "data-cm-dim": "" }, item.tag),
            h("td", null, item.size != null ? formatBytesShort(item.size) : "—"),
            h("td", { "data-cm-dim": "" }, item.created ? String(item.created).replace("T", " ").slice(0, 19) : "—"),
            h("td", null, updateOf(item) ? h(
              "span",
              { "data-cm-facts": "", title: updateOf(item).reason || "" },
              h(Dot, { tone: UPDATE_TONE[updateOf(item).state] || "off" }),
              UPDATE_LABEL[updateOf(item).state] || updateOf(item).state
            ) : h("span", { "data-cm-dim": "" }, "—")),
            h("td", null, h("button", {
              "data-cm-btn": "",
              "data-danger": "",
              disabled: busy,
              onClick: () => setConfirmTarget(item.reference)
            }, "删除"))
          )))
        ),
        confirmTarget ? h(
          "div",
          { "data-cm-warn": "", style: { marginTop: "8px", display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } },
          h("span", null, "删除镜像 " + confirmTarget + "？还有容器在用它时会失败。确认后还要在下面「待确认」点一次。"),
          h("button", { "data-cm-btn": "", "data-danger": "", disabled: busy, onClick: () => remove(confirmTarget) }, "确认删除"),
          h("button", { "data-cm-btn": "", disabled: busy, onClick: () => setConfirmTarget(null) }, "算了")
        ) : null
      )
    );
  }
  function VolumesPane({ nodeId, onToast, onPending }) {
    const [items, setItems] = react_default.useState([]);
    const [loading, setLoading] = react_default.useState(true);
    const [error, setError] = react_default.useState(null);
    const [busy, setBusy] = react_default.useState(false);
    const [confirmTarget, setConfirmTarget] = react_default.useState(null);
    const load = react_default.useCallback(async () => {
      if (!nodeId) {
        setLoading(false);
        return;
      }
      try {
        const value = await jget("/volumes?node=" + encodeURIComponent(nodeId));
        setItems(Array.isArray(value) ? value : []);
        setError(null);
      } catch (e) {
        setError(e && e.message ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    }, [nodeId]);
    react_default.useEffect(() => {
      load();
    }, [load]);
    async function backup(name) {
      const dir = window.prompt("备份目录（绝对路径）", "");
      if (!dir) return;
      setBusy(true);
      try {
        const result = await jpost("/volumes/backup", { node: nodeId, name, dir });
        onToast && onToast(result && result.message ? result.message : "卷备份已入队");
      } catch (e) {
        onToast && onToast({ bad: true, text: "备份失败：" + (e && e.message ? e.message : String(e)) });
      } finally {
        setBusy(false);
      }
    }
    async function restore(name) {
      const file = window.prompt("要恢复的归档绝对路径");
      if (!file) return;
      setBusy(true);
      try {
        const result = await jpost("/volumes/restore", { node: nodeId, name, file });
        if (result && result.status === "pending") {
          onToast && onToast("恢复已挂起，去待确认里点确认");
          if (onPending) onPending();
        } else {
          onToast && onToast(result && result.message ? result.message : "卷恢复已入队");
        }
      } catch (e) {
        onToast && onToast({ bad: true, text: "恢复失败：" + (e && e.message ? e.message : String(e)) });
      } finally {
        setBusy(false);
      }
    }
    async function remove(name) {
      setBusy(true);
      try {
        const result = await jpost("/volumes/delete", { node: nodeId, name });
        if (result && result.status === "pending") {
          onToast && onToast("已挂起，在下面「待确认」里点确认：" + (result.summary || ""));
          if (onPending) onPending();
        } else {
          onToast && onToast("已删除卷 " + name);
        }
        setConfirmTarget(null);
        await load();
      } catch (e) {
        onToast && onToast({ bad: true, text: "删除失败：" + (e && e.message ? e.message : String(e)) });
      } finally {
        setBusy(false);
      }
    }
    if (!nodeId) return h("div", { "data-cm-empty": "" }, "没有可用的 Podman 节点。");
    return h(
      "div",
      { "data-cm-card": "" },
      h(
        "div",
        { "data-cm-line": "", style: { marginBottom: "8px" } },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "卷（" + items.length + "）"),
        h("div", { "data-cm-grow": "" }),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: load }, "刷新")
      ),
      h(
        "div",
        { "data-cm-hintbox": "", style: { marginBottom: "8px" } },
        "compose 项目里的「命名卷」会出现在这里；bind mount 用的是宿主目录，不在这。"
      ),
      error ? h("div", { "data-cm-warn": "" }, error) : null,
      loading ? h("div", { "data-cm-empty": "" }, "读取中…") : items.length === 0 ? h("div", { "data-cm-empty": "" }, "还没有卷。") : h(
        "table",
        { "data-cm-table": "" },
        h("thead", null, h(
          "tr",
          null,
          h("th", null, "名字"),
          h("th", null, "驱动"),
          h("th", null, "挂载点"),
          h("th", null, "")
        )),
        h("tbody", null, ...items.map((item) => h(
          "tr",
          { key: item.name },
          h(
            "td",
            null,
            item.name,
            item.anonymous ? h("span", { "data-cm-tag": "", "data-warn": "", style: { marginLeft: "6px" } }, "匿名") : null
          ),
          h("td", { "data-cm-dim": "" }, item.driver || "—"),
          h("td", { "data-cm-dim": "", style: { wordBreak: "break-all" } }, item.mountpoint || "—"),
          h("td", null, h(
            "span",
            { "data-cm-facts": "" },
            h("button", { "data-cm-btn": "", "data-cm-compact": "", disabled: busy, onClick: () => backup(item.name) }, "备份"),
            h("button", { "data-cm-btn": "", "data-cm-compact": "", disabled: busy, onClick: () => restore(item.name) }, "恢复"),
            h("button", {
              "data-cm-btn": "",
              "data-cm-compact": "",
              "data-danger": "",
              disabled: busy,
              onClick: () => setConfirmTarget(item.name)
            }, "删除")
          ))
        )))
      ),
      confirmTarget ? h(
        "div",
        { "data-cm-warn": "", style: { marginTop: "8px", display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } },
        h("span", null, "删除卷 " + confirmTarget + "？里面的数据会一起没，找不回来。"),
        h("button", { "data-cm-btn": "", "data-danger": "", disabled: busy, onClick: () => remove(confirmTarget) }, "确认删除"),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: () => setConfirmTarget(null) }, "算了")
      ) : null
    );
  }

  // src/client/lxc.js
  function SnapshotsPane({ container, onToast }) {
    const [items, setItems] = react_default.useState([]);
    const [note, setNote] = react_default.useState("");
    const [loading, setLoading] = react_default.useState(true);
    const [error, setError] = react_default.useState(null);
    const [busy, setBusy] = react_default.useState(false);
    const [comment, setComment] = react_default.useState("");
    const [confirmTarget, setConfirmTarget] = react_default.useState(null);
    const load = react_default.useCallback(async () => {
      try {
        const value = await jget("/containers/" + encodeURIComponent(container.nodeId) + "/" + encodeURIComponent(container.name) + "/snapshots");
        setItems(Array.isArray(value.snapshots) ? value.snapshots : []);
        setNote(value.note || "");
        setError(value.supported === false && value.detail ? value.detail : null);
      } catch (e) {
        setError(e && e.message ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    }, [container.nodeId, container.name]);
    react_default.useEffect(() => {
      load();
    }, [load]);
    async function act(op, snapshot, text) {
      setBusy(true);
      try {
        const result = await jpost("/containers/" + encodeURIComponent(container.nodeId) + "/" + encodeURIComponent(container.name) + "/snapshots", {
          op,
          snapshot,
          comment: comment.trim() || void 0
        });
        const queued = noteJobResult(result);
        if (queued) {
          onToast && onToast(queued);
        } else if (result && result.status === "pending") {
          onToast && onToast("已挂起，在下面「待确认」里点确认：" + (result.summary || ""));
        } else {
          onToast && onToast(text);
        }
        setConfirmTarget(null);
        await load();
      } catch (e) {
        onToast && onToast({ bad: true, text: e && e.message ? e.message : String(e) });
      } finally {
        setBusy(false);
      }
    }
    function snapshotsTable() {
      const rowsList = items.map((item) => {
        return h(
          "tr",
          { key: item.name },
          h("td", null, item.name),
          h("td", { "data-cm-dim": "", style: { wordBreak: "break-all" } }, item.detail || "—"),
          h(
            "td",
            null,
            h(
              "div",
              { "data-cm-line": "" },
              h("button", { "data-cm-btn": "", disabled: busy, onClick: () => setConfirmTarget({ op: "restore", name: item.name }) }, "回滚"),
              h("button", { "data-cm-btn": "", "data-danger": "", disabled: busy, onClick: () => setConfirmTarget({ op: "delete", name: item.name }) }, "删除")
            )
          )
        );
      });
      return h(
        "table",
        { "data-cm-table": "" },
        h("thead", null, h(
          "tr",
          null,
          h("th", null, "名字"),
          h("th", null, "信息"),
          h("th", null, "")
        )),
        h("tbody", null, ...rowsList)
      );
    }
    return h(
      "div",
      { "data-cm-card": "" },
      h(
        "div",
        { "data-cm-line": "", style: { marginBottom: "8px" } },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "快照（" + items.length + "）"),
        h("div", { "data-cm-grow": "" }),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: load }, "刷新")
      ),
      note ? h("div", { "data-cm-hintbox": "", style: { marginBottom: "8px" } }, note) : null,
      h(
        "div",
        { "data-cm-line": "", style: { marginBottom: "8px" } },
        h("input", {
          "data-cm-input": "",
          style: { flex: "1", minWidth: "180px" },
          placeholder: "快照备注（可选）",
          value: comment,
          onChange: (event) => setComment(event.target.value)
        }),
        h("button", {
          "data-cm-btn": "",
          "data-primary": "",
          disabled: busy,
          onClick: () => act("create", null, "已开始建快照")
        }, "建快照")
      ),
      error ? h("div", { "data-cm-warn": "", style: { marginBottom: "8px" } }, error) : null,
      loading ? h("div", { "data-cm-empty": "" }, "读取中…") : items.length === 0 ? h("div", { "data-cm-empty": "" }, "还没有快照。") : snapshotsTable(),
      confirmTarget ? h(
        "div",
        { "data-cm-warn": "", style: { marginTop: "8px", display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } },
        h("span", null, confirmTarget.op === "restore" ? "回滚到 " + confirmTarget.name + "？当前 rootfs 会被覆盖，容器会被停掉。" : "删除快照 " + confirmTarget.name + "？"),
        h("button", {
          "data-cm-btn": "",
          "data-danger": "",
          disabled: busy,
          onClick: () => act(confirmTarget.op, confirmTarget.name, confirmTarget.op === "restore" ? "已回滚" : "已删除")
        }, "确认"),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: () => setConfirmTarget(null) }, "算了")
      ) : null
    );
  }
  function LxcCloneCard({ container, onToast }) {
    const [name, setName] = react_default.useState("");
    const [busy, setBusy] = react_default.useState(false);
    const [error, setError] = react_default.useState(null);
    const suggestion = container.name + "-copy";
    async function run() {
      const target = name.trim() || suggestion;
      setBusy(true);
      setError(null);
      try {
        const result = await jpost("/containers/" + encodeURIComponent(container.nodeId) + "/" + encodeURIComponent(container.name) + "/clone", { newName: target });
        const queued = noteJobResult(result);
        onToast && onToast(queued || "已克隆成 " + (result && result.name ? result.name : target));
        setName("");
      } catch (e) {
        setError(e && e.message ? e.message : String(e));
      } finally {
        setBusy(false);
      }
    }
    return h(
      "div",
      { "data-cm-card": "" },
      h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "克隆"),
      h(
        "div",
        { "data-cm-dim": "", style: { marginBottom: "8px" } },
        "整份复制 rootfs 成一个新容器（停止状态）。源容器得先停掉；ext4 上很占磁盘。"
      ),
      error ? h("div", { "data-cm-warn": "", style: { marginBottom: "8px" } }, error) : null,
      h(
        "div",
        { "data-cm-line": "" },
        h("input", {
          "data-cm-input": "",
          style: { flex: "1", minWidth: "160px" },
          placeholder: suggestion,
          value: name,
          onChange: (event) => setName(event.target.value)
        }),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: run }, busy ? "克隆中…" : "克隆")
      )
    );
  }
  function MountsPane({ container, onToast }) {
    const [text, setText] = react_default.useState("");
    const [original, setOriginal] = react_default.useState("");
    const [loading, setLoading] = react_default.useState(true);
    const [error, setError] = react_default.useState(null);
    const [busy, setBusy] = react_default.useState(false);
    react_default.useEffect(() => {
      let alive = true;
      jget("/containers/" + encodeURIComponent(container.nodeId) + "/" + encodeURIComponent(container.name) + "/mounts").then((value) => {
        if (!alive) return;
        const lines = (value.mounts || []).map((item) => item.host + "  " + item.target);
        setText(lines.join("\n"));
        setOriginal(lines.join("\n"));
      }).catch((e) => {
        if (alive) setError(e && e.message ? e.message : String(e));
      }).finally(() => {
        if (alive) setLoading(false);
      });
      return () => {
        alive = false;
      };
    }, [container.nodeId, container.name]);
    async function save() {
      setBusy(true);
      setError(null);
      try {
        const mounts = text.split("\n").map((line) => line.trim()).filter(Boolean).map((line) => {
          const parts = line.split(/\s+/);
          return { host: parts[0], target: parts[1] || parts[0] };
        });
        const result = await jpost("/containers/" + encodeURIComponent(container.nodeId) + "/" + encodeURIComponent(container.name) + "/mounts", { mounts });
        if (result && result.status === "pending") {
          onToast && onToast("已挂起，在下面「待确认」里点确认：" + (result.summary || ""));
        } else {
          onToast && onToast("挂载点已写入 config");
          setOriginal(text);
        }
      } catch (e) {
        setError(e && e.message ? e.message : String(e));
      } finally {
        setBusy(false);
      }
    }
    if (loading) return h("div", { "data-cm-empty": "" }, "读取中…");
    const dirty = text !== original;
    return h(
      "div",
      { "data-cm-card": "" },
      h(
        "div",
        { "data-cm-line": "", style: { marginBottom: "8px" } },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "挂载点"),
        h("div", { "data-cm-grow": "" }),
        h("span", { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } }, dirty ? "有未保存的改动" : "没有改动")
      ),
      h(
        "div",
        { "data-cm-hintbox": "", style: { marginBottom: "8px" } },
        "一行一个：宿主路径 容器路径。写进 lxc.mount.entry，容器下次启动时生效。"
      ),
      error ? h("div", { "data-cm-warn": "", style: { marginBottom: "8px" } }, error) : null,
      h("textarea", {
        "data-cm-editor": "",
        style: { minHeight: "140px" },
        spellCheck: false,
        value: text,
        placeholder: "/srv/data  /data",
        onChange: (event) => setText(event.target.value)
      }),
      h(
        "div",
        { "data-cm-line": "", style: { marginTop: "8px" } },
        h("button", { "data-cm-btn": "", "data-primary": "", disabled: busy || !dirty, onClick: save }, busy ? "保存中…" : "保存"),
        h("button", { "data-cm-btn": "", disabled: busy || !dirty, onClick: () => setText(original) }, "还原")
      )
    );
  }
  function LxcImagesPane({ nodeId, onToast, onPending }) {
    const [data, setData] = react_default.useState(null);
    const [error, setError] = react_default.useState(null);
    const [loading, setLoading] = react_default.useState(true);
    const [busy, setBusy] = react_default.useState(false);
    const [confirmTarget, setConfirmTarget] = react_default.useState(null);
    const load = react_default.useCallback(async () => {
      if (!nodeId) {
        setLoading(false);
        return;
      }
      try {
        const value = await jget("/images?node=" + encodeURIComponent(nodeId));
        setData(value && typeof value === "object" && !Array.isArray(value) ? value : { images: [], count: 0, total: 0 });
        setError(null);
      } catch (e) {
        setError(e && e.message ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    }, [nodeId]);
    react_default.useEffect(() => {
      load();
    }, [load]);
    async function remove(name) {
      setBusy(true);
      try {
        const result = await jpost("/images/delete", { node: nodeId, reference: name });
        onToast && onToast(result && result.status === "pending" ? "已挂起，去下面「待确认」点确认才会真删。" : "已删除 " + name);
        setConfirmTarget(null);
        onPending && onPending();
        await load();
      } catch (e) {
        onToast && onToast({ bad: true, text: "删除失败：" + (e && e.message ? e.message : String(e)) });
      } finally {
        setBusy(false);
      }
    }
    if (loading) return h("div", { "data-cm-card": "" }, h("div", { "data-cm-dim": "" }, "读取中…"));
    if (error) return h("div", { "data-cm-card": "" }, h("div", { "data-cm-warn": "" }, error));
    if (!nodeId) return h("div", { "data-cm-card": "" }, h("div", { "data-cm-warn": "" }, "没有可用的 LXC 节点。"));
    const images = Array.isArray(data && data.images) ? data.images : [];
    const root = data && data.root || "";
    const totalText = humanBytes(data && data.total) || "0";
    return h(
      "div",
      null,
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "系统镜像缓存"),
        h(
          "div",
          { "data-cm-dim": "", style: { marginBottom: "8px" } },
          "dsh 建的 LXC 容器都从这里取系统镜像。第一次建某个发行版会下载一份存下来，之后就是秒级。"
        ),
        h(
          "div",
          { "data-cm-dim": "", "data-cm-mono": "", style: { fontSize: "var(--cm-f-xs)", marginBottom: "10px", wordBreak: "break-all" } },
          root + "　共 " + (data && data.count ? data.count : 0) + " 份 / " + totalText
        ),
        images.length === 0 ? h("div", { "data-cm-dim": "" }, "还没有缓存。建一个 LXC 容器就会在这里落一份。") : h("div", null, images.map((item) => h(
          "div",
          {
            key: item.name,
            style: { padding: "8px 0", borderTop: "1px solid var(--cm-line)" }
          },
          h(
            "div",
            { style: { display: "flex", gap: "8px", alignItems: "center" } },
            h("strong", null, item.name),
            item.expired ? h("span", { "data-cm-tag": "", "data-warn": "" }, "已过期") : null,
            h("div", { "data-cm-grow": "" }),
            h("span", { "data-cm-dim": "", "data-cm-mono": "" }, item.size || ""),
            confirmTarget === item.name ? h(
              "button",
              { "data-cm-btn": "", "data-danger": "", disabled: busy, onClick: () => remove(item.name) },
              busy ? "删除中…" : "确认删"
            ) : h("button", { "data-cm-btn": "", "data-danger": "", disabled: busy, onClick: () => setConfirmTarget(item.name) }, "删除")
          ),
          h(
            "div",
            { "data-cm-dim": "", "data-cm-mono": "", style: { fontSize: "var(--cm-f-xs)", marginTop: "2px" } },
            [
              item.distro + " " + item.release + " · " + item.arch,
              item.expiry ? item.expired ? "缓存已过期，下次建会重新下载" : "有效到 " + new Date(item.expiry * 1e3).toLocaleDateString() : "",
              item.mtime ? "下载于 " + new Date(item.mtime).toLocaleString() : ""
            ].filter(Boolean).join("　")
          )
        )))
      ),
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "说明"),
        h(
          "div",
          { "data-cm-kv": "" },
          h("b", null, "放哪"),
          h("span", { "data-cm-mono": "" }, root || "（未配置）"),
          h("b", null, "过期"),
          h("span", null, "LXC 模板给每份缓存标了过期时间，到期后建容器会重新下载。"),
          h("b", null, "删除"),
          h("span", null, "删了下次建这个发行版要重新下一遍，所以走「待确认」。")
        )
      )
    );
  }
  function LxcStoragePane({ nodeId, onToast }) {
    const [data, setData] = react_default.useState(null);
    const [error, setError] = react_default.useState(null);
    const [loading, setLoading] = react_default.useState(true);
    const [policy, setPolicy] = react_default.useState(null);
    const [busy, setBusy] = react_default.useState(false);
    react_default.useEffect(() => {
      let alive = true;
      if (!nodeId) {
        setLoading(false);
        return () => {
          alive = false;
        };
      }
      jget("/lxc/storage?node=" + encodeURIComponent(nodeId)).then((value) => {
        if (alive) {
          setData(value);
          setPolicy(value.policy || null);
          setError(null);
        }
      }).catch((e) => {
        if (alive) setError(e && e.message ? e.message : String(e));
      }).finally(() => {
        if (alive) setLoading(false);
      });
      return () => {
        alive = false;
      };
    }, [nodeId]);
    async function savePolicy() {
      if (!policy) return;
      setBusy(true);
      try {
        const saved = await jpost("/lxc/storage/policy", policy);
        setPolicy(saved);
        onToast && onToast("LXC 默认存储配置已保存");
      } catch (e) {
        onToast && onToast({ bad: true, text: "保存失败：" + (e && e.message ? e.message : String(e)) });
      } finally {
        setBusy(false);
      }
    }
    if (loading) return h("div", { "data-cm-card": "" }, h("div", { "data-cm-dim": "" }, "读取中…"));
    if (error) return h("div", { "data-cm-card": "" }, h("div", { "data-cm-warn": "" }, error));
    if (!nodeId) return h("div", { "data-cm-card": "" }, h("div", { "data-cm-warn": "" }, "没有可用的 LXC 节点。"));
    const disk = data && data.disk;
    const images = data && data.images || { count: 0, size: "—" };
    const containers = Array.isArray(data && data.containers) ? data.containers : [];
    const containersTotal = humanBytes(data && data.containersTotal) || "—";
    return h(
      "div",
      null,
      policy ? h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "默认存储配置"),
        h("div", { "data-cm-dim": "" }, "当前 helper 支持 loop 虚拟磁盘与 dir 目录后端；btrfs/zfs/lvm 要装对应工具后才会有秒级快照能力。"),
        h(
          "div",
          { "data-cm-formrow": "", style: { marginTop: "8px" } },
          h(
            "label",
            { "data-cm-dim": "" },
            "新容器后端 ",
            h("select", {
              "data-cm-select": "",
              value: policy.backend,
              onChange: (event) => setPolicy({ ...policy, backend: event.target.value })
            }, ...["loop", "dir"].map((value) => h("option", { key: value, value }, value)))
          ),
          h(
            "label",
            { "data-cm-dim": "" },
            "loop 大小 ",
            h("input", {
              "data-cm-input": "",
              style: { width: "90px" },
              value: policy.diskSize,
              disabled: policy.backend !== "loop",
              onChange: (event) => setPolicy({ ...policy, diskSize: event.target.value.toUpperCase() })
            })
          ),
          h("button", { "data-cm-btn": "", "data-primary": "", disabled: busy, onClick: savePolicy }, "保存默认值")
        ),
        policy.backend === "dir" ? h("div", { "data-cm-hintbox": "" }, "dir 后端直接使用宿主目录，磁盘大小设置不生效；空间由所在分区决定。") : null
      ) : null,
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "占位"),
        h(
          "div",
          { "data-cm-kv": "" },
          h("b", null, "镜像缓存"),
          h("span", null, images.count + " 份 / " + (images.size || "—")),
          h("b", null, "容器磁盘"),
          h("span", null, containers.length + " 个容器 / " + containersTotal),
          h("b", null, "分区"),
          h("span", null, disk ? `${humanBytes(disk.used)} / ${humanBytes(disk.total)}（已用 ${disk.percent}%，剩 ${humanBytes(disk.free)}）` : "读不到"),
          h("b", null, "根目录"),
          h("span", { "data-cm-mono": "" }, data && data.root || "")
        )
      ),
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "每个容器的虚拟磁盘"),
        containers.length === 0 ? h("div", { "data-cm-dim": "" }, "还没有容器。") : h("div", null, containers.map((item) => h(
          "div",
          {
            key: item.name,
            style: { padding: "8px 0", borderTop: "1px solid var(--cm-line)" }
          },
          h(
            "div",
            { style: { display: "flex", gap: "8px", alignItems: "center" } },
            h("strong", null, item.name),
            h("div", { "data-cm-grow": "" }),
            h("span", { "data-cm-mono": "", "data-cm-dim": "" }, item.size || humanBytes(item.bytes))
          ),
          h(
            "div",
            { "data-cm-dim": "", "data-cm-mono": "", style: { fontSize: "var(--cm-f-xs)", marginTop: "2px" } },
            (item.disks || []).map((entry) => entry.file + " " + entry.size).join("　")
          )
        )))
      )
    );
  }
  function LxcBackupPane({ nodeId, containers, onToast, onPending }) {
    const [items, setItems] = react_default.useState([]);
    const [dir, setDir] = react_default.useState("");
    const [error, setError] = react_default.useState(null);
    const [loading, setLoading] = react_default.useState(true);
    const [busy, setBusy] = react_default.useState(false);
    const [pick, setPick] = react_default.useState("");
    const [instanceOnly, setInstanceOnly] = react_default.useState(true);
    const [importFile, setImportFile] = react_default.useState("");
    const [importName, setImportName] = react_default.useState("");
    const [policy, setPolicy] = react_default.useState(null);
    const [policyError, setPolicyError] = react_default.useState("");
    const [due, setDue] = react_default.useState([]);
    const [events, setEvents] = react_default.useState([]);
    const [snapPolicy, setSnapPolicy] = react_default.useState(null);
    const [snapError, setSnapError] = react_default.useState("");
    const [snapEvents, setSnapEvents] = react_default.useState([]);
    const loadPolicy = react_default.useCallback(async () => {
      try {
        const value = await jget("/backup");
        setPolicy(value.policy);
        setDue(Array.isArray(value.due) ? value.due : []);
        setEvents(Array.isArray(value.events) ? value.events : []);
        setPolicyError(value.warn || "");
      } catch (err) {
        setPolicyError(err && err.message ? err.message : String(err));
      }
    }, []);
    const loadSnapPolicy = react_default.useCallback(async () => {
      try {
        const value = await jget("/snapshots/policy");
        setSnapPolicy(value.policy);
        setSnapEvents(Array.isArray(value.events) ? value.events : []);
        setSnapError("");
      } catch (err) {
        setSnapError(err && err.message ? err.message : String(err));
      }
    }, []);
    react_default.useEffect(() => {
      loadPolicy();
      loadSnapPolicy();
    }, [loadPolicy, loadSnapPolicy]);
    async function savePolicy(patch) {
      try {
        const saved = await jpost("/backup/policy", patch);
        setPolicy(saved);
        setPolicyError("");
        await loadPolicy();
        onToast && onToast("备份策略已保存");
      } catch (err) {
        setPolicyError("存不了：" + (err && err.message ? err.message : String(err)));
      }
    }
    async function runBackupNow() {
      setBusy(true);
      try {
        const result = await jpost("/backup/run", {});
        const bits = [];
        if (result.skipped) bits.push("跳过了：" + result.skipped);
        if (Array.isArray(result.started) && result.started.length) bits.push("导出了 " + result.started.join("、"));
        if (Array.isArray(result.removed) && result.removed.length) bits.push("删了 " + result.removed.length + " 份旧归档");
        onToast && onToast(bits.join("；") || "这轮没有到期的东西");
        await loadPolicy();
        await load();
      } catch (err) {
        onToast && onToast({ bad: true, text: "跑不了：" + (err && err.message ? err.message : String(err)) });
      } finally {
        setBusy(false);
      }
    }
    async function saveSnapPolicy(patch) {
      try {
        const saved = await jpost("/snapshots/policy", patch);
        setSnapPolicy(saved);
        setSnapError("");
        onToast && onToast("定时快照策略已保存");
      } catch (err) {
        setSnapError("存不了：" + (err && err.message ? err.message : String(err)));
      }
    }
    async function runSnapshotsNow() {
      setBusy(true);
      try {
        const result = await jpost("/snapshots/run", {});
        onToast && onToast(result.skipped ? "跳过了：" + result.skipped : "定时快照完成 " + result.started.length + " 个容器");
        await loadSnapPolicy();
      } catch (err) {
        onToast && onToast({ bad: true, text: "跑不了：" + (err && err.message ? err.message : String(err)) });
      } finally {
        setBusy(false);
      }
    }
    function toggleSnapTarget(name) {
      if (!snapPolicy) return;
      const current = Array.isArray(snapPolicy.targets) ? snapPolicy.targets : [];
      const next = current.includes(name) ? current.filter((item) => item !== name) : [...current, name];
      saveSnapPolicy({ targets: next });
    }
    function toggleTarget(name) {
      if (!policy) return;
      const current = Array.isArray(policy.targets) ? policy.targets : [];
      const next = current.includes(name) ? current.filter((item) => item !== name) : [...current, name];
      savePolicy({ targets: next });
    }
    const load = react_default.useCallback(async () => {
      if (!nodeId) {
        setLoading(false);
        return;
      }
      try {
        const value = await jget("/lxc/exports?node=" + encodeURIComponent(nodeId) + (dir.trim() ? "&dir=" + encodeURIComponent(dir.trim()) : ""));
        setItems(Array.isArray(value.files) ? value.files : []);
        setError(null);
      } catch (e) {
        setError(e && e.message ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    }, [nodeId, dir]);
    react_default.useEffect(() => {
      load();
    }, [load]);
    async function doExport() {
      if (!nodeId) return;
      if (!pick) {
        onToast && onToast({ bad: true, text: "先选一个容器。" });
        return;
      }
      setBusy(true);
      try {
        const result = await jpost("/lxc/export", {
          node: nodeId,
          name: pick,
          dir: dir.trim() || void 0,
          instanceOnly
        });
        const queued = noteJobResult(result);
        onToast && onToast(queued || "已导出");
        await load();
      } catch (e) {
        onToast && onToast({ bad: true, text: e && e.message ? e.message : String(e) });
      } finally {
        setBusy(false);
      }
    }
    async function doImport() {
      if (!nodeId) return;
      const file = importFile.trim();
      const name = importName.trim();
      if (!file || !name) {
        onToast && onToast({ bad: true, text: "归档路径与新容器名都要给。" });
        return;
      }
      setBusy(true);
      try {
        const result = await jpost("/lxc/import", { node: nodeId, file, name });
        const queued = noteJobResult(result);
        onToast && onToast(queued || "已导入");
        setImportFile("");
        setImportName("");
      } catch (e) {
        onToast && onToast({ bad: true, text: e && e.message ? e.message : String(e) });
      } finally {
        setBusy(false);
      }
    }
    async function removeArchive(name) {
      if (!nodeId) return;
      setBusy(true);
      try {
        const result = await jpost("/lxc/exports/delete", { node: nodeId, name, dir: dir.trim() || void 0 });
        if (result && result.status === "pending") {
          onPending && onPending();
          onToast && onToast("删除已挂起 —— 去页面底部「待确认」点一下。");
        } else {
          onToast && onToast("已删除归档");
          await load();
        }
      } catch (e) {
        onToast && onToast({ bad: true, text: e && e.message ? e.message : String(e) });
      } finally {
        setBusy(false);
      }
    }
    if (!nodeId) return h("div", { "data-cm-card": "" }, h("div", { "data-cm-warn": "" }, "没有可用的 LXC 节点（要装 root helper）。"));
    function archiveTable() {
      const rows = items.map((entry) => h(
        "tr",
        { key: entry.name },
        h("td", { style: { wordBreak: "break-all" } }, entry.name),
        h("td", { "data-cm-mono": "" }, humanBytes(entry.bytes) || "—"),
        h("td", { "data-cm-dim": "" }, clockText(entry.at)),
        h("td", null, h(
          "div",
          { "data-cm-line": "" },
          h("button", {
            "data-cm-btn": "",
            disabled: busy,
            onClick: () => {
              setImportFile(entry.path);
              setImportName(String(entry.name).replace(/\.tar.*$/, ""));
            }
          }, "导入这个"),
          h("button", {
            "data-cm-btn": "",
            "data-danger": "",
            disabled: busy,
            onClick: () => removeArchive(entry.name)
          }, "删除")
        ))
      ));
      return h(
        "table",
        { "data-cm-table": "" },
        h("thead", null, h(
          "tr",
          null,
          h("th", null, "归档"),
          h("th", null, "大小"),
          h("th", null, "时间"),
          h("th", null, "")
        )),
        h("tbody", null, ...rows)
      );
    }
    const snapshotCard = !snapPolicy ? null : h(
      "div",
      { "data-cm-card": "" },
      h(
        "div",
        { "data-cm-line": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0, margin: 0 } }, "定时快照"),
        h(
          "div",
          { "data-cm-grow": "" },
          h("button", {
            "data-cm-btn": "",
            disabled: busy,
            ...snapPolicy.enabled ? { "data-primary": "" } : {},
            onClick: () => saveSnapPolicy({ enabled: !snapPolicy.enabled })
          }, snapPolicy.enabled ? "已开启，点一下关掉" : "关着的，点一下开启")
        ),
        h(
          "div",
          { "data-cm-dim": "", style: { marginTop: "4px" } },
          "ext4 上每个快照都是整份 rootfs 复制，占盘也慢；只清理本策略创建的快照，不动手工快照。"
        ),
        h(
          "div",
          { "data-cm-facts": "", style: { marginTop: "8px", flexWrap: "wrap" } },
          h("span", { "data-cm-dim": "" }, "要快照的容器："),
          containers.length === 0 ? h("span", { "data-cm-dim": "" }, "（没有 LXC 容器）") : containers.map((container) => h("button", {
            key: container.name,
            "data-cm-chip": "",
            ...(snapPolicy.targets || []).includes(container.name) ? { "data-on": "" } : {},
            onClick: () => toggleSnapTarget(container.name)
          }, container.name))
        ),
        h(
          "div",
          { "data-cm-formrow": "", style: { marginTop: "8px" } },
          h(
            "label",
            { "data-cm-dim": "" },
            "每 ",
            h("input", {
              "data-cm-input": "",
              style: { width: "70px" },
              type: "number",
              min: 1,
              max: 720,
              value: snapPolicy.everyHours,
              onChange: (event) => setSnapPolicy({ ...snapPolicy, everyHours: Number(event.target.value) || 1 }),
              onBlur: () => saveSnapPolicy({ everyHours: snapPolicy.everyHours })
            }),
            " 小时一次"
          ),
          h(
            "label",
            { "data-cm-dim": "" },
            "留 ",
            h("input", {
              "data-cm-input": "",
              style: { width: "70px" },
              type: "number",
              min: 1,
              max: 64,
              value: snapPolicy.keepCount,
              onChange: (event) => setSnapPolicy({ ...snapPolicy, keepCount: Number(event.target.value) || 1 }),
              onBlur: () => saveSnapPolicy({ keepCount: snapPolicy.keepCount })
            }),
            " 份"
          ),
          h("button", { "data-cm-btn": "", disabled: busy, onClick: runSnapshotsNow }, busy ? "跑…" : "现在跑一轮")
        ),
        snapPolicy.enabled && (snapPolicy.targets || []).length === 0 ? h("div", { "data-cm-warn": "", style: { marginTop: "6px" } }, "开着但一个容器都没选，等于没开。") : null,
        snapError ? h("div", { "data-cm-warn": "", style: { marginTop: "6px" } }, snapError) : null,
        snapEvents.length > 0 ? h(
          "div",
          { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)", marginTop: "6px" } },
          "最近：" + snapEvents.slice(-3).map((event) => event.text).join(" / ")
        ) : null
      )
    );
    const backupCard = !policy ? null : h(
      "div",
      { "data-cm-card": "" },
      h(
        "div",
        { "data-cm-line": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0, margin: 0 } }, "自动备份"),
        h("div", { "data-cm-grow": "" }),
        h("button", {
          "data-cm-btn": "",
          disabled: busy,
          ...policy.enabled ? { "data-primary": "" } : {},
          onClick: () => savePolicy({ enabled: !policy.enabled })
        }, policy.enabled ? "已开启，点一下关掉" : "关着的，点一下开启")
      ),
      h(
        "div",
        { "data-cm-dim": "", style: { marginTop: "4px" } },
        "到点自动导出选中的容器，并按「留几份 / 留几天」删旧归档。只做 LXC —— Podman 的备份正解是 compose 文件加卷，不假装打包 rootfs。"
      ),
      h(
        "div",
        { "data-cm-facts": "", style: { marginTop: "8px", flexWrap: "wrap" } },
        h("span", { "data-cm-dim": "" }, "要备份的容器："),
        containers.length === 0 ? h("span", { "data-cm-dim": "" }, "（没有 LXC 容器）") : containers.map((container) => h("button", {
          key: container.name,
          "data-cm-chip": "",
          ...(policy.targets || []).includes(container.name) ? { "data-on": "" } : {},
          onClick: () => toggleTarget(container.name)
        }, container.name))
      ),
      h(
        "div",
        { "data-cm-formrow": "", style: { marginTop: "8px" } },
        h(
          "label",
          { "data-cm-dim": "" },
          "每 ",
          h("input", {
            "data-cm-input": "",
            style: { width: "70px" },
            type: "number",
            min: 1,
            max: 720,
            value: policy.everyHours,
            onChange: (event) => setPolicy({ ...policy, everyHours: Number(event.target.value) || 1 }),
            onBlur: () => savePolicy({ everyHours: policy.everyHours })
          }),
          " 小时一次"
        ),
        h(
          "label",
          { "data-cm-dim": "" },
          "留 ",
          h("input", {
            "data-cm-input": "",
            style: { width: "70px" },
            type: "number",
            min: 1,
            max: 64,
            value: policy.keepCount,
            onChange: (event) => setPolicy({ ...policy, keepCount: Number(event.target.value) || 1 }),
            onBlur: () => savePolicy({ keepCount: policy.keepCount })
          }),
          " 份"
        ),
        h(
          "label",
          { "data-cm-dim": "" },
          "且不超过 ",
          h("input", {
            "data-cm-input": "",
            style: { width: "70px" },
            type: "number",
            min: 1,
            max: 3650,
            value: policy.keepDays,
            onChange: (event) => setPolicy({ ...policy, keepDays: Number(event.target.value) || 1 }),
            onBlur: () => savePolicy({ keepDays: policy.keepDays })
          }),
          " 天"
        ),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: runBackupNow }, busy ? "跑…" : "现在跑一轮")
      ),
      policy.enabled && (policy.targets || []).length === 0 ? h("div", { "data-cm-warn": "", style: { marginTop: "6px" } }, "开着但一个容器都没选，等于没开。上面点容器名加进来。") : null,
      due.length > 0 ? h(
        "div",
        { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)", marginTop: "6px" } },
        "现在到期的：" + due.map((item) => item.name + (item.lastAt ? "（上次 " + clockText(item.lastAt) + "）" : "（还没导过）")).join("、")
      ) : h("div", { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)", marginTop: "6px" } }, "现在没有到期的。"),
      policyError ? h("div", { "data-cm-warn": "", style: { marginTop: "6px" } }, policyError) : null,
      events.length > 0 ? h(
        "div",
        { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)", marginTop: "6px" } },
        "最近：" + events.slice(-3).map((event) => event.text).join(" / ")
      ) : null
    );
    return h(
      "div",
      null,
      snapshotCard,
      backupCard,
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "导出容器"),
        h(
          "div",
          { "data-cm-hintbox": "", style: { marginBottom: "8px" } },
          "导出的是整份 rootfs：ext4 + loop 上一个 8G 容器就是 8G 归档，慢也占盘。",
          "归档落在宿主的备份目录里，容器本身不动。"
        ),
        error ? h("div", { "data-cm-warn": "", style: { marginBottom: "8px" } }, error) : null,
        h(
          "div",
          { "data-cm-formrow": "" },
          h(
            "select",
            {
              "data-cm-select": "",
              value: pick,
              disabled: busy,
              onChange: (event) => setPick(event.target.value)
            },
            h("option", { value: "" }, "选一个容器…"),
            ...containers.map((container) => h(
              "option",
              { key: container.name, value: container.name },
              container.name + (container.state === "running" ? "（运行中）" : "")
            ))
          ),
          h("input", {
            "data-cm-input": "",
            style: { flex: "1", minWidth: "200px" },
            placeholder: "归档目录（留空 = 默认 /var/lib/dsh-container-manager/exports）",
            value: dir,
            onChange: (event) => setDir(event.target.value)
          }),
          h(
            "button",
            { "data-cm-btn": "", "data-primary": "", disabled: busy || !pick, onClick: doExport },
            busy ? "处理中…" : "导出"
          ),
          h("button", { "data-cm-btn": "", disabled: busy, onClick: () => load() }, "刷新")
        ),
        h(
          "label",
          { "data-cm-checkline": "" },
          h("input", {
            type: "checkbox",
            checked: instanceOnly,
            onChange: (event) => setInstanceOnly(event.target.checked)
          }),
          "只导实例，不带快照（推荐）"
        )
      ),
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "从归档导入"),
        h(
          "div",
          { "data-cm-hintbox": "", style: { marginBottom: "8px" } },
          "归档必须是 lxc export 产出的 .tar / .tar.gz / .tar.xz；导入后的容器是停止状态，名字不能和现有的重。"
        ),
        h(
          "div",
          { "data-cm-formrow": "" },
          h("input", {
            "data-cm-input": "",
            style: { flex: "2", minWidth: "240px" },
            placeholder: "归档绝对路径，例如 /var/lib/dsh-container-manager/exports/xxx.tar.gz",
            value: importFile,
            onChange: (event) => setImportFile(event.target.value)
          }),
          h("input", {
            "data-cm-input": "",
            placeholder: "新容器名",
            value: importName,
            onChange: (event) => setImportName(event.target.value)
          }),
          h(
            "button",
            { "data-cm-btn": "", "data-primary": "", disabled: busy, onClick: doImport },
            busy ? "处理中…" : "导入"
          )
        )
      ),
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "归档（" + items.length + "）"),
        loading ? h("div", { "data-cm-dim": "" }, "读取中…") : items.length === 0 ? h("div", { "data-cm-dim": "" }, "这个目录里还没有归档。") : archiveTable()
      )
    );
  }

  // src/client/container-config.js
  function LimitsCard({ container, node, busy }) {
    const limits = container.limits || {};
    const [memory, setMemory] = react_default.useState(limits.memory ? formatBytesShort(limits.memory) : "");
    const [cpus, setCpus] = react_default.useState(limits.cpus ? String(limits.cpus) : "");
    const [working, setWorking] = react_default.useState(false);
    const [error, setError] = react_default.useState(null);
    const [done, setDone] = react_default.useState(null);
    async function save() {
      setWorking(true);
      setError(null);
      setDone(null);
      try {
        await jpost("/containers/" + encodeURIComponent(node.id) + "/" + encodeURIComponent(container.name) + "/limits", {
          memory: memory.trim() || 0,
          cpus: cpus.trim() || 0
        });
        setDone("已生效");
      } catch (e) {
        setError(e && e.message ? e.message : String(e));
      } finally {
        setWorking(false);
      }
    }
    return h(
      "div",
      { "data-cm-card": "" },
      h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "资源限制"),
      h(
        "div",
        { "data-cm-form": "" },
        field("内存", h("input", { "data-cm-input": "", value: memory, placeholder: "256m / 1g，留空 = 不限", onChange: (e) => setMemory(e.target.value) })),
        field("CPU", h("input", { "data-cm-input": "", value: cpus, placeholder: "1.5，留空 = 不限", onChange: (e) => setCpus(e.target.value) }))
      ),
      h(
        "div",
        { "data-cm-actions": "" },
        h("div", { "data-cm-grow": "" }),
        h("button", { "data-cm-btn": "", "data-primary": "", disabled: working || busy, onClick: save }, working ? "保存中…" : "保存")
      ),
      error ? h("div", { "data-cm-warn": "", style: { marginTop: "6px" } }, error) : null,
      done ? h("div", { "data-cm-dim": "", style: { marginTop: "6px" } }, done) : null,
      h(
        "div",
        { "data-cm-dim": "", style: { marginTop: "6px" } },
        "走 podman update，保存后会读回来核对是否真的生效 —— rootless podman 4.3.1 常常只写配置、不写 cgroup，那种情况会直接报错而不是假装成功。重启策略 / 端口 / 挂载改不了，要换就「以此配置新建」再删旧的。"
      )
    );
  }
  function ContainerMore({ container, node }) {
    const [open, setOpen] = react_default.useState(false);
    const isLxc = node && node.kind === "lxc";
    return h(
      "div",
      { "data-cm-card": "" },
      h(
        "div",
        { style: { display: "flex", gap: "8px", alignItems: "center" } },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "更多"),
        h("div", { "data-cm-grow": "" }),
        h("button", { "data-cm-btn": "", onClick: () => setOpen(!open) }, open ? "收起" : "展开原始数据")
      ),
      open ? h(ContainerRaw, { container, isLxc }) : null
    );
  }
  function ContainerRaw({ container, isLxc }) {
    const [raw, setRaw] = react_default.useState(null);
    const [error, setError] = react_default.useState(null);
    react_default.useEffect(() => {
      let alive = true;
      jget(`/containers/${encodeURIComponent(container.nodeId)}/${encodeURIComponent(container.name)}`).then((data) => {
        if (alive) setRaw(data);
      }).catch((e) => {
        if (alive) setError(e.message);
      });
      return () => {
        alive = false;
      };
    }, [container.nodeId, container.name]);
    if (error) return h("div", { "data-cm-warn": "" }, error);
    if (!raw) return h("div", { "data-cm-dim": "" }, "读取中…");
    return h("pre", { "data-cm-pre": "" }, JSON.stringify(raw, null, 2));
  }
  function LogsPane({ container }) {
    const [text, setText] = react_default.useState("");
    const [error, setError] = react_default.useState(null);
    const [tail, setTail] = react_default.useState(100);
    const [loading, setLoading] = react_default.useState(false);
    const [follow, setFollow] = react_default.useState(false);
    const lastSince = react_default.useRef(null);
    const boxRef = react_default.useRef(null);
    const load = react_default.useCallback(async (followMode = false) => {
      setLoading(true);
      try {
        const since = followMode && lastSince.current ? "&since=" + encodeURIComponent(lastSince.current) : "";
        const data = await jget(`/containers/${encodeURIComponent(container.nodeId)}/${encodeURIComponent(container.name)}/logs?tail=${tail}${since}`);
        const next = data.text || "";
        setText((previous) => {
          if (!followMode || !previous) return next || "（没有输出）";
          const merged = previous + (previous.endsWith("\n") ? "" : "\n") + next;
          return merged.split("\n").slice(-5e3).join("\n");
        });
        lastSince.current = new Date(Date.now() - 1e3).toISOString();
        setError(null);
        if (followMode && boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }, [container.nodeId, container.name, tail]);
    react_default.useEffect(() => {
      lastSince.current = null;
      load(false);
    }, [load]);
    react_default.useEffect(() => {
      if (!follow) return void 0;
      const timer = setInterval(() => {
        if (!document.hidden) load(true);
      }, 2e3);
      return () => clearInterval(timer);
    }, [follow, load]);
    return h(
      "div",
      null,
      h(
        "div",
        { "data-cm-card": "" },
        h(
          "div",
          { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" } },
          h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, `${container.name} 的日志`),
          h("div", { "data-cm-grow": "" }),
          h("select", {
            "data-cm-select": "",
            value: String(tail),
            onChange: (event) => setTail(Number(event.target.value) || 100)
          }, ...[100, 300, 1e3, 2e3].map((value) => h("option", { key: value, value: String(value) }, `最近 ${value} 行`))),
          h("button", { "data-cm-btn": "", ...follow ? { "data-primary": "" } : {}, onClick: () => setFollow((value) => !value) }, follow ? "暂停跟随" : "跟随"),
          h("button", { "data-cm-btn": "", onClick: () => downloadText(container.name + "-log.txt", text) }, "下载"),
          h("button", { "data-cm-btn": "", disabled: loading, onClick: () => load(false) }, loading ? "读取中…" : "刷新")
        ),
        error ? h("div", { "data-cm-warn": "", style: { marginTop: "8px" } }, error) : null,
        h("pre", { ref: boxRef, "data-cm-pre": "", style: { marginTop: "8px", maxHeight: "60vh", overflow: "auto" } }, text)
      ),
      h("div", { "data-cm-dim": "" }, follow ? "每 2 秒拉取增量日志；切到后台时暂停。" : "当前是快照模式；点「跟随」查看增量日志。")
    );
  }
  function PodmanConfigPane({ container }) {
    const base = "/containers/" + encodeURIComponent(container.nodeId) + "/" + encodeURIComponent(container.name);
    const [detail, setDetail] = react_default.useState(null);
    const [loading, setLoading] = react_default.useState(true);
    const [loadError, setLoadError] = react_default.useState(null);
    const [tick, setTick] = react_default.useState(0);
    const [hot, setHot] = react_default.useState({
      cpus: "",
      cpuShares: "",
      cpusetCpus: "",
      memory: "",
      memoryReservation: "",
      memorySwap: "",
      blkioWeight: ""
    });
    const [hotBusy, setHotBusy] = react_default.useState(false);
    const [hotToast, setHotToast] = react_default.useState(null);
    const [draft, setDraft] = react_default.useState(null);
    const [baseline, setBaseline] = react_default.useState(null);
    const [revealedEnv, setRevealedEnv] = react_default.useState({});
    const [coldBusy, setColdBusy] = react_default.useState(false);
    const [coldToast, setColdToast] = react_default.useState(null);
    const [error, setError] = react_default.useState(null);
    react_default.useEffect(() => {
      let alive = true;
      setLoading(true);
      setLoadError(null);
      jget(base).then((data) => {
        if (!alive) return;
        setDetail(data);
        const lim = data.limits || {};
        setHot({
          cpus: lim.cpus !== null && lim.cpus !== void 0 ? String(lim.cpus) : "",
          cpuShares: lim.cpuShares ? String(lim.cpuShares) : "",
          cpusetCpus: lim.cpusetCpus || "",
          memory: lim.memory ? formatBytesShort(lim.memory) || String(lim.memory) : "",
          memoryReservation: lim.memoryReservation ? formatBytesShort(lim.memoryReservation) || String(lim.memoryReservation) : "",
          memorySwap: lim.memorySwap && lim.memorySwap > 0 ? formatBytesShort(lim.memorySwap) || String(lim.memorySwap) : "",
          blkioWeight: lim.blkioWeight ? String(lim.blkioWeight) : ""
        });
        const imm = data.immutable || {};
        const policy = data.restartPolicy && data.restartPolicy.Name || "no";
        const initialDraft = {
          ports: (data.ports || []).map((p) => ({
            hostIp: p.hostIp || "",
            hostPort: p.hostPort === null || p.hostPort === void 0 ? "" : String(p.hostPort),
            containerPort: String(p.containerPort || ""),
            protocol: p.protocol || "tcp"
          })),
          volumes: (data.mounts || []).map((m) => ({
            source: m.source || "",
            destination: m.destination || "",
            ro: m.rw === false
          })),
          env: Object.keys(data.env || {}).sort().map((key) => ({ key, value: String((data.env || {})[key] ?? "") })),
          restart: policy,
          command: (data.command || []).join(" "),
          entrypoint: Array.isArray(data.entrypoint) ? data.entrypoint.join(" ") : data.entrypoint ? String(data.entrypoint) : "",
          network: data.networkMode || "",
          hostname: imm.hostname || "",
          user: imm.user || "",
          workdir: imm.workdir || "",
          privileged: Boolean(imm.privileged),
          autoRemove: Boolean(imm.autoRemove),
          pidsLimit: lim.pidsLimit ? String(lim.pidsLimit) : "",
          capAdd: (imm.capAdd || []).join(" "),
          capDrop: (imm.capDrop || []).join(" "),
          securityOpt: (imm.securityOpt || []).join(" ")
        };
        setDraft(initialDraft);
        setBaseline(initialDraft);
        setLoading(false);
      }).catch((err) => {
        if (!alive) return;
        setLoadError(err.message || String(err));
        setLoading(false);
      });
      return () => {
        alive = false;
      };
    }, [base, tick]);
    function setHotField(name, value) {
      setHot((prev) => ({ ...prev, [name]: value }));
    }
    function setField(name, value) {
      setDraft((prev) => prev ? { ...prev, [name]: value } : prev);
    }
    async function saveHot() {
      if (!draft) return;
      setHotBusy(true);
      setHotToast(null);
      setError(null);
      try {
        const payload = {};
        if (hot.cpus.trim() !== "") payload.cpus = Number(hot.cpus);
        if (hot.cpuShares.trim() !== "") payload.cpuShares = Number(hot.cpuShares);
        if (hot.cpusetCpus.trim() !== "") payload.cpusetCpus = hot.cpusetCpus.trim();
        if (hot.memory.trim() !== "") payload.memory = hot.memory.trim();
        if (hot.memoryReservation.trim() !== "") payload.memoryReservation = hot.memoryReservation.trim();
        if (hot.memorySwap.trim() !== "") payload.memorySwap = hot.memorySwap.trim();
        if (hot.blkioWeight.trim() !== "") payload.blkioWeight = Number(hot.blkioWeight);
        if (Object.keys(payload).length === 0) throw new Error("没有填任何限制项。");
        await jpost(base + "/limits", payload);
        setHotToast("已写入 cgroup，立即生效，不用重启容器");
        setTick((n) => n + 1);
      } catch (err) {
        setError(err.message || String(err));
      } finally {
        setHotBusy(false);
      }
    }
    async function saveCold() {
      if (!draft) return;
      if (diffDraft(baseline, draft).length === 0) {
        setError("没有改任何参数，不需要重建。");
        return;
      }
      setColdBusy(true);
      setColdToast(null);
      setError(null);
      try {
        const env = {};
        for (const row of draft.env) {
          const key = String(row.key || "").trim();
          if (!key) continue;
          env[key] = String(row.value === void 0 || row.value === null ? "" : row.value);
        }
        const ports = [];
        for (const one of draft.ports) {
          if (String(one.containerPort).trim() === "") continue;
          ports.push({
            hostIp: String(one.hostIp || "").trim(),
            hostPort: String(one.hostPort).trim() === "" ? null : Number(one.hostPort),
            containerPort: Number(one.containerPort),
            protocol: one.protocol === "udp" ? "udp" : "tcp"
          });
        }
        const volumes = [];
        for (const one of draft.volumes) {
          if (!String(one.source).trim() || !String(one.destination).trim()) continue;
          volumes.push({ source: String(one.source).trim(), destination: String(one.destination).trim(), ro: Boolean(one.ro) });
        }
        const splitList = (text) => String(text || "").trim() === "" ? [] : String(text).trim().split(/\s+/);
        const payload = {
          ports,
          volumes,
          env,
          restart: draft.restart || "no",
          command: splitList(draft.command),
          entrypoint: splitList(draft.entrypoint),
          network: String(draft.network || "").trim(),
          hostname: String(draft.hostname || "").trim(),
          user: String(draft.user || "").trim(),
          workdir: String(draft.workdir || "").trim(),
          privileged: Boolean(draft.privileged),
          autoRemove: Boolean(draft.autoRemove),
          pidsLimit: String(draft.pidsLimit || "").trim() === "" ? null : Number(draft.pidsLimit),
          capAdd: splitList(draft.capAdd),
          capDrop: splitList(draft.capDrop),
          securityOpt: splitList(draft.securityOpt)
        };
        const result = await jpost(base + "/recreate", payload);
        if (result && result.status === "pending") {
          setColdToast("已挂起 —— 去底部「待确认」点一下才会真正重建");
        } else {
          setColdToast("已按新参数重建，容器 ID 变了");
        }
        setTick((n) => n + 1);
      } catch (err) {
        setError(err.message || String(err));
      } finally {
        setColdBusy(false);
      }
    }
    if (loading) return h("div", { "data-cm-card": "" }, h("div", { "data-cm-dim": "" }, "读取容器配置…"));
    if (loadError) {
      return h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "读不到配置"),
        h("div", { "data-cm-warn": "" }, loadError),
        h("button", { "data-cm-btn": "", onClick: () => setTick((n) => n + 1) }, "重试")
      );
    }
    if (!draft) return null;
    const limitsLive = detail && detail.limits ? detail.limits : {};
    const changes = diffDraft(baseline, draft);
    const restartOptions = [
      ["no", "no —— 不自动重启"],
      ["on-failure", "on-failure —— 非零退出才重启"],
      ["always", "always —— 总是重启"],
      ["unless-stopped", "unless-stopped —— 除非手动停掉"]
    ];
    return h(
      "div",
      null,
      h(
        "div",
        { "data-cm-card": "" },
        h(
          "div",
          { "data-cm-ghead": "", style: { paddingLeft: 0 } },
          "运行时限制",
          h("span", { "data-cm-dim": "", style: { marginLeft: "8px", fontWeight: "400" } }, "podman update · 立即生效")
        ),
        h(
          "div",
          { "data-cm-formrow": "" },
          field("CPU 核数", h("input", { "data-cm-input": "", value: hot.cpus, placeholder: "例如 1.5，留空不改", onChange: (event) => setHotField("cpus", event.target.value) })),
          field("CPU 权重", h("input", { "data-cm-input": "", value: hot.cpuShares, placeholder: "10–1000", onChange: (event) => setHotField("cpuShares", event.target.value) })),
          field("绑核", h("input", { "data-cm-input": "", value: hot.cpusetCpus, placeholder: "例如 0-1 或 0,2", onChange: (event) => setHotField("cpusetCpus", event.target.value) }))
        ),
        h(
          "div",
          { "data-cm-formrow": "" },
          field("内存上限", h("input", { "data-cm-input": "", value: hot.memory, placeholder: "例如 512m / 1g", onChange: (event) => setHotField("memory", event.target.value) })),
          field("内存软限", h("input", { "data-cm-input": "", value: hot.memoryReservation, placeholder: "超过先回收", onChange: (event) => setHotField("memoryReservation", event.target.value) })),
          field("内存 + swap", h("input", { "data-cm-input": "", value: hot.memorySwap, placeholder: "总上限，-1 = 不限", onChange: (event) => setHotField("memorySwap", event.target.value) }))
        ),
        h(
          "div",
          { "data-cm-formrow": "" },
          field("块设备权重", h("input", { "data-cm-input": "", value: hot.blkioWeight, placeholder: "10–1000", onChange: (event) => setHotField("blkioWeight", event.target.value) })),
          h("div", { "data-cm-grow": "" }),
          h("button", { "data-cm-btn": "", "data-primary": "", disabled: hotBusy, onClick: saveHot }, hotBusy ? "写入中…" : "应用限制")
        ),
        hotToast ? h("div", { "data-cm-hintbox": "" }, hotToast) : null,
        h(
          "div",
          { "data-cm-dim": "", style: { marginTop: "var(--cm-s3)" } },
          "写进去就生效，容器不用重启。注意 podman inspect 里的 HostConfig 不会跟着变，",
          h("span", null, "那是 podman 4.3.1 的老毛病——要看真实上限得读容器内的 cgroup，别拿 inspect 当没生效的证据。")
        ),
        h("div", { "data-cm-line": "" }),
        h(
          "div",
          { "data-cm-kv": "" },
          h("span", { "data-cm-dim": "" }, "建容器时的限制"),
          h(
            "span",
            { "data-cm-mono": "" },
            "mem=" + (limitsLive.memory ? formatBytesShort(limitsLive.memory) : "不限") + " · pids=" + (limitsLive.pidsLimit ? limitsLive.pidsLimit : "不限")
          )
        )
      ),
      h(
        "div",
        { "data-cm-card": "", style: { marginTop: "var(--cm-s4)" } },
        h(
          "div",
          { "data-cm-ghead": "", style: { paddingLeft: 0 } },
          "容器参数",
          h("span", { "data-cm-dim": "", style: { marginLeft: "8px", fontWeight: "400" } }, "podman run · 需重建生效")
        ),
        h(
          "div",
          { "data-cm-warn": "", style: { marginBottom: "var(--cm-s3)" } },
          "这些参数在 podman run 那一刻就定死了，改只能重建容器：会换一个新的容器 ID，",
          "容器里没挂在卷上的数据会丢。面板的做法是「先建新的、起来之后换名字、再删旧的」，",
          "任一步失败都会把旧容器放回去，不会先删后建。"
        ),
        h("div", { "data-cm-sec": "" }, "端口映射"),
        ...draft.ports.map((one, index) => h(
          "div",
          { key: "port" + index, "data-cm-formrow": "" },
          field("宿主端口", h("input", { "data-cm-input": "", value: one.hostPort, placeholder: "留空 = 随机", onChange: (event) => {
            const next = draft.ports.slice();
            next[index] = { ...next[index], hostPort: event.target.value };
            setField("ports", next);
          } })),
          field("容器端口", h("input", { "data-cm-input": "", value: one.containerPort, onChange: (event) => {
            const next = draft.ports.slice();
            next[index] = { ...next[index], containerPort: event.target.value };
            setField("ports", next);
          } })),
          field("协议", h("select", { "data-cm-input": "", value: one.protocol, onChange: (event) => {
            const next = draft.ports.slice();
            next[index] = { ...next[index], protocol: event.target.value };
            setField("ports", next);
          } }, h("option", { value: "tcp" }, "tcp"), h("option", { value: "udp" }, "udp"))),
          h("button", { "data-cm-btn": "", onClick: () => setField("ports", draft.ports.filter((_, i) => i !== index)) }, "删除")
        )),
        h("button", { "data-cm-btn": "", onClick: () => setField("ports", draft.ports.concat([{ hostIp: "", hostPort: "", containerPort: "", protocol: "tcp" }])) }, "＋ 加一条端口"),
        h("div", { "data-cm-sec": "" }, "挂载"),
        ...draft.volumes.map((one, index) => h(
          "div",
          { key: "vol" + index, "data-cm-formrow": "" },
          field("宿主路径", h("input", { "data-cm-input": "", value: one.source, onChange: (event) => {
            const next = draft.volumes.slice();
            next[index] = { ...next[index], source: event.target.value };
            setField("volumes", next);
          } })),
          field("容器路径", h("input", { "data-cm-input": "", value: one.destination, onChange: (event) => {
            const next = draft.volumes.slice();
            next[index] = { ...next[index], destination: event.target.value };
            setField("volumes", next);
          } })),
          h(
            "label",
            { "data-cm-check": "" },
            h("input", { type: "checkbox", checked: Boolean(one.ro), onChange: (event) => {
              const next = draft.volumes.slice();
              next[index] = { ...next[index], ro: event.target.checked };
              setField("volumes", next);
            } }),
            "只读"
          ),
          h("button", { "data-cm-btn": "", onClick: () => setField("volumes", draft.volumes.filter((_, i) => i !== index)) }, "删除")
        )),
        h("button", { "data-cm-btn": "", onClick: () => setField("volumes", draft.volumes.concat([{ source: "", destination: "", ro: false }])) }, "＋ 加一条挂载"),
        // 只给「全部隐藏」这一个方向：一键把已经点开的又盖回去是安全的，
        // 反过来的「全部显示」不给 —— 一次点击把整屏密钥摊在投影上，代价太大。
        h(
          "div",
          { "data-cm-sec": "", style: { display: "flex", alignItems: "center", gap: "var(--cm-s3)" } },
          "环境变量",
          Object.keys(revealedEnv).some((k) => revealedEnv[k]) ? h("button", { "data-cm-btn": "", onClick: () => setRevealedEnv({}) }, "全部隐藏") : null
        ),
        h(
          "div",
          { "data-cm-dim": "", style: { marginBottom: "var(--cm-s2)" } },
          "键名里带 SECRET / KEY / PASS / TOKEN / PWD / AUTH / CREDENTIAL 的默认打码；",
          "TOKEN_EXPIRY / AUTH_MODE 这类明显不是口令的键不打码。要看哪条单独点「显示」。"
        ),
        ...draft.env.map((one, index) => {
          const secret = isSecretKey(one.key);
          const plain = !secret || Boolean(revealedEnv[index]);
          return h(
            "div",
            { key: "env" + index, "data-cm-formrow": "" },
            field("键", h("input", { "data-cm-input": "", value: one.key, onChange: (event) => {
              const next = draft.env.slice();
              next[index] = { ...next[index], key: event.target.value };
              setField("env", next);
            } })),
            field("值", h("input", {
              "data-cm-input": "",
              type: plain ? "text" : "password",
              value: one.value,
              onChange: (event) => {
                const next = draft.env.slice();
                next[index] = { ...next[index], value: event.target.value };
                setField("env", next);
              }
            })),
            secret ? h(
              "button",
              { "data-cm-btn": "", onClick: () => setRevealedEnv((prev) => ({ ...prev, [index]: !prev[index] })) },
              revealedEnv[index] ? "隐藏" : "显示"
            ) : null,
            h("button", { "data-cm-btn": "", title: "复制这个值", onClick: () => copyText(one.value) }, "复制"),
            h("button", { "data-cm-btn": "", onClick: () => {
              setRevealedEnv({});
              setField("env", draft.env.filter((_, i) => i !== index));
            } }, "删除")
          );
        }),
        h("button", { "data-cm-btn": "", onClick: () => setField("env", draft.env.concat([{ key: "", value: "" }])) }, "＋ 加一条环境变量"),
        h("div", { "data-cm-sec": "" }, "启动与身份"),
        h(
          "div",
          { "data-cm-formrow": "" },
          field("重启策略", h(
            "select",
            { "data-cm-input": "", value: draft.restart, onChange: (event) => setField("restart", event.target.value) },
            ...restartOptions.map((pair) => h("option", { key: pair[0], value: pair[0] }, pair[1]))
          )),
          field("网络模式", h("input", { "data-cm-input": "", value: draft.network, placeholder: "例如 host / bridge / 网络名", onChange: (event) => setField("network", event.target.value) })),
          field("主机名", h("input", { "data-cm-input": "", value: draft.hostname, onChange: (event) => setField("hostname", event.target.value) }))
        ),
        h(
          "div",
          { "data-cm-formrow": "" },
          field("运行用户", h("input", { "data-cm-input": "", value: draft.user, placeholder: "例如 1000:1000", onChange: (event) => setField("user", event.target.value) })),
          field("工作目录", h("input", { "data-cm-input": "", value: draft.workdir, placeholder: "例如 /app", onChange: (event) => setField("workdir", event.target.value) })),
          field("PID 上限", h("input", { "data-cm-input": "", value: draft.pidsLimit, placeholder: "只能建时设", onChange: (event) => setField("pidsLimit", event.target.value) }))
        ),
        field("启动命令（空格分隔，留空 = 用镜像的）", h("input", { "data-cm-input": "", value: draft.command, onChange: (event) => setField("command", event.target.value) })),
        field("entrypoint（空格分隔，留空 = 用镜像的）", h("input", { "data-cm-input": "", value: draft.entrypoint, onChange: (event) => setField("entrypoint", event.target.value) })),
        h("div", { "data-cm-sec": "" }, "权限"),
        h(
          "div",
          { "data-cm-formrow": "" },
          field("新增 capabilities（空格分隔）", h("input", { "data-cm-input": "", value: draft.capAdd, placeholder: "例如 NET_ADMIN", onChange: (event) => setField("capAdd", event.target.value) })),
          field("丢弃 capabilities（空格分隔）", h("input", { "data-cm-input": "", value: draft.capDrop, placeholder: "例如 SYS_ADMIN", onChange: (event) => setField("capDrop", event.target.value) }))
        ),
        field("安全选项（空格分隔）", h("input", { "data-cm-input": "", value: draft.securityOpt, placeholder: "例如 no-new-privileges", onChange: (event) => setField("securityOpt", event.target.value) })),
        h(
          "label",
          { "data-cm-check": "" },
          h("input", { type: "checkbox", checked: Boolean(draft.privileged), onChange: (event) => setField("privileged", event.target.checked) }),
          "特权模式（--privileged，容器内等于宿主 root）"
        ),
        h(
          "label",
          { "data-cm-check": "" },
          h("input", { type: "checkbox", checked: Boolean(draft.autoRemove), onChange: (event) => setField("autoRemove", event.target.checked) }),
          "退出后自动删除容器（--rm）"
        ),
        // 差量表：重建是不可逆的（换新 ID），点之前必须看清改了哪几项。
        changes.length > 0 ? h(
          "div",
          { "data-cm-diff": "" },
          h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "即将变更 " + changes.length + " 项"),
          ...changes.map((item) => h(
            "div",
            { key: item.key, "data-cm-portrow": "" },
            h("span", { "data-cm-portpill": "", "data-muted": "" }, item.label),
            h("span", { "data-cm-portarrow": "" }, "原 " + item.before),
            h("span", { "data-cm-portarrow": "" }, "→"),
            h("span", { "data-cm-portpill": "" }, item.after)
          ))
        ) : h(
          "div",
          { "data-cm-dim": "", style: { marginTop: "var(--cm-s3)" } },
          "当前没有改动。动哪一项，下面的按钮才会亮。"
        ),
        h(
          "div",
          { "data-cm-actions": "" },
          h("button", {
            "data-cm-btn": "",
            "data-primary": "",
            disabled: coldBusy || changes.length === 0,
            onClick: saveCold
          }, coldBusy ? "提交中…" : changes.length === 0 ? "无参数变更" : "审查变更并重建（" + changes.length + " 项）")
        ),
        coldToast ? h("div", { "data-cm-hintbox": "" }, coldToast) : null,
        error ? h("div", { "data-cm-warn": "" }, error) : null
      ),
      h(
        "div",
        { "data-cm-card": "", style: { marginTop: "var(--cm-s4)" } },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "只读信息"),
        h(
          "div",
          { "data-cm-kv": "" },
          h("span", { "data-cm-dim": "" }, "镜像"),
          h("span", { "data-cm-mono": "" }, detail && detail.image ? detail.image : "—"),
          h("span", { "data-cm-dim": "" }, "容器 ID"),
          h("span", { "data-cm-mono": "" }, detail && detail.shortId ? detail.shortId : "—"),
          h("span", { "data-cm-dim": "" }, "状态"),
          h("span", { "data-cm-mono": "" }, detail && detail.state ? detail.state : "—"),
          h("span", { "data-cm-dim": "" }, "PID"),
          h("span", { "data-cm-mono": "" }, detail && detail.pid ? String(detail.pid) : "—")
        )
      )
    );
  }
  function LxcConfigShell({ container, bridges, onToast }) {
    const [seg, setSeg] = react_default.useState("nic");
    const ref = { nodeId: container.nodeId, name: container.name };
    const segs = [
      ["nic", "网卡与资源"],
      ["mount", "挂载点"],
      ["snap", "快照"]
    ];
    return h(
      "div",
      null,
      h(
        "div",
        { "data-cm-seg": "" },
        ...segs.map(([id, label]) => h("button", {
          key: id,
          "data-cm-segitem": "",
          "data-active": seg === id ? "" : void 0,
          onClick: () => setSeg(id)
        }, label))
      ),
      seg === "nic" ? h(ConfigPane, { container, bridges }) : seg === "mount" ? h(MountsPane, { container: ref, onToast }) : h(SnapshotsPane, { container: ref, onToast })
    );
  }
  function ConfigPane({ container, bridges }) {
    const [nicText, setNicText] = react_default.useState("");
    const [nicLink, setNicLink] = react_default.useState("lxcbr0");
    const [nicIpMode, setNicIpMode] = react_default.useState("dhcp");
    const [nicIp, setNicIp] = react_default.useState("");
    const [nicGw, setNicGw] = react_default.useState("");
    const [nic6Mode, setNic6Mode] = react_default.useState("off");
    const [nic6Ip, setNic6Ip] = react_default.useState("");
    const [nic6Gw, setNic6Gw] = react_default.useState("");
    const [nicRawMode, setNicRawMode] = react_default.useState(false);
    const [nicMac, setNicMac] = react_default.useState("");
    const [nicMacAuto, setNicMacAuto] = react_default.useState(false);
    const [nicHadMac, setNicHadMac] = react_default.useState(false);
    const [error, setError] = react_default.useState(null);
    const [busy, setBusy] = react_default.useState(false);
    const [toast, setToast] = react_default.useState(null);
    const bridgeList = Array.isArray(bridges) ? bridges : [];
    const [autostartOn, setAutostartOn] = react_default.useState(false);
    const [memoryText, setMemoryText] = react_default.useState("");
    const [settingsBusy, setSettingsBusy] = react_default.useState(false);
    const [settingsToast, setSettingsToast] = react_default.useState(null);
    const [coresText, setCoresText] = react_default.useState("");
    const [swapText, setSwapText] = react_default.useState("");
    const [liveInfo, setLiveInfo] = react_default.useState(null);
    const [resourceBusy, setResourceBusy] = react_default.useState(false);
    const [resourceToast, setResourceToast] = react_default.useState(null);
    const [hostnameText, setHostnameText] = react_default.useState("");
    const [startOrderText, setStartOrderText] = react_default.useState("");
    const [startDelayText, setStartDelayText] = react_default.useState("");
    const [initCmdText, setInitCmdText] = react_default.useState("");
    const [capDropText, setCapDropText] = react_default.useState("");
    const [cpuQuotaText, setCpuQuotaText] = react_default.useState("");
    const [cpuWeightText, setCpuWeightText] = react_default.useState("");
    const [memoryHighText, setMemoryHighText] = react_default.useState("");
    const [oomGroupOn, setOomGroupOn] = react_default.useState(false);
    const [pidsText, setPidsText] = react_default.useState("");
    const [ioWeightText, setIoWeightText] = react_default.useState("");
    const isLxc = container.runtime === "lxc";
    const base = `/containers/${encodeURIComponent(container.nodeId)}/${encodeURIComponent(container.name)}`;
    function applyResourceState(data) {
      if (!data) return;
      const live = data.resources || {};
      const settings = data.settings || {};
      setAutostartOn(settings.autostart === true || data.autostart === true);
      const memLimit = live.memoryMax && live.memoryMax !== "max" ? live.memoryMax : settings.memoryMax || "";
      setMemoryText(memLimit ? formatBytesShort(memLimit) || String(memLimit) : "");
      const swapLimit = live.swapMax && live.swapMax !== "max" ? live.swapMax : settings.swapMax || "";
      setSwapText(swapLimit ? formatBytesShort(swapLimit) || String(swapLimit) : "");
      setCoresText(cpusetCount(live.cpusetCpus || settings.cores || ""));
      setHostnameText(settings.hostname || "");
      setStartOrderText(settings.startOrder || "");
      setStartDelayText(settings.startDelay || "");
      setInitCmdText(settings.initCmd || "");
      setCapDropText(settings.capDrop || "");
      setCpuQuotaText(cpuQuotaFromMax(live.cpuMax || settings.cpuMax || ""));
      const weight = live.cpuWeight || settings.cpuWeight || "";
      setCpuWeightText(weight && weight !== "100" ? weight : "");
      const high = live.memoryHigh && live.memoryHigh !== "max" ? live.memoryHigh : settings.memoryHigh || "";
      setMemoryHighText(high ? formatBytesShort(high) || String(high) : "");
      setOomGroupOn((live.oomGroup || settings.oomGroup || "") === "1" || settings.oomGroup === true);
      const pids = live.pidsMax && live.pidsMax !== "max" ? live.pidsMax : settings.pidsMax || "";
      setPidsText(pids || "");
      setIoWeightText(ioWeightValue(live.ioWeight || settings.ioWeight || ""));
      setLiveInfo({
        cpuset: live.cpusetCpus || "",
        effective: live.cpusetEffective || "",
        cpuMax: live.cpuMax || "",
        cpuWeight: live.cpuWeight || "",
        memoryMax: live.memoryMax || "",
        memoryCurrent: live.memoryCurrent || "",
        memoryHigh: live.memoryHigh || "",
        memoryPeak: live.memoryPeak || "",
        oomGroup: live.oomGroup || "",
        swapMax: live.swapMax || "",
        swapCurrent: live.swapCurrent || "",
        pidsMax: live.pidsMax || "",
        pidsCurrent: live.pidsCurrent || "",
        ioWeight: live.ioWeight || ""
      });
    }
    react_default.useEffect(() => {
      if (!isLxc) return;
      let alive = true;
      jget(base + "/network").then((data) => {
        if (!alive) return;
        const nics = Array.isArray(data.nics) ? data.nics : [];
        setNicText(JSON.stringify(nics, null, 2));
        const nic = nics[0];
        if (nic) {
          applyNicToForm(nic);
        }
        const exotic = nics.length > 1 || nics.some((item) => item && (item.type === "macvlan" || item.mtu != null));
        if (exotic) setNicRawMode(true);
      }).catch((e) => {
        if (alive) setError(e.message);
      });
      jget(base).then((data) => {
        if (!alive || !data) return;
        applyResourceState(data);
      }).catch(() => {
      });
      return () => {
        alive = false;
      };
    }, [container.nodeId, container.name, isLxc]);
    if (!isLxc) {
      return h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "Podman 容器配置"),
        h("div", { "data-cm-dim": "" }, "Podman 的容器配置用「概览 → 展开原始数据」看。要改端口/网络归属，目前只能重建容器（第一版不提供一键重建）。")
      );
    }
    function applyNicToForm(nic) {
      if (!nic) return;
      setNicLink(nic.link || "lxcbr0");
      setNicMac(nic.hwaddr || "");
      setNicMacAuto(false);
      setNicHadMac(Boolean(nic.hwaddr));
      if (nic.ipv4 && nic.ipv4.address) {
        setNicIpMode("static");
        setNicIp(nic.ipv4.address);
        setNicGw(nic.ipv4.gateway || "");
      } else {
        setNicIpMode("dhcp");
        setNicIp("");
        setNicGw("");
      }
      if (nic.ipv6 && nic.ipv6.address) {
        setNic6Mode("static");
        setNic6Ip(nic.ipv6.address);
        setNic6Gw(nic.ipv6.gateway || "");
      } else {
        setNic6Mode("off");
        setNic6Ip("");
        setNic6Gw("");
      }
    }
    function nicsFromForm() {
      const nic = { type: "veth", link: nicLink };
      if (nicMac.trim()) {
        nic.hwaddr = nicMac.trim();
        if (nicMacAuto) nic.hwaddrAuto = true;
      }
      if (nicIpMode === "static") {
        nic.ipv4 = { address: nicIp.trim() };
        if (nicGw.trim()) nic.ipv4.gateway = nicGw.trim();
      }
      if (nic6Mode === "static") {
        nic.ipv6 = { address: nic6Ip.trim() };
        if (nic6Gw.trim()) nic.ipv6.gateway = nic6Gw.trim();
      }
      return [nic];
    }
    async function save() {
      let nics;
      if (nicRawMode) {
        try {
          nics = JSON.parse(nicText);
        } catch {
          setToast({ bad: true, text: "JSON 解析失败。" });
          return;
        }
      } else {
        if (nicIpMode === "static" && !nicIp.trim()) {
          setToast({ bad: true, text: "静态 IPv4 要给地址（带前缀，例如 10.0.3.230/24）。" });
          return;
        }
        if (nic6Mode === "static" && !nic6Ip.trim()) {
          setToast({ bad: true, text: "静态 IPv6 要给地址（带前缀，例如 2408:8207::5/64）。" });
          return;
        }
        if (nicMac.trim() && !MAC_RE.test(nicMac.trim())) {
          setToast({ bad: true, text: "MAC 格式不对：要 6 组两位十六进制，例如 00:16:3e:8a:1c:44。" });
          return;
        }
        nics = nicsFromForm();
      }
      if (!Array.isArray(nics) || nics.length === 0) {
        setToast({ bad: true, text: "至少要有一块网卡。" });
        return;
      }
      setBusy(true);
      try {
        const result = await jpost(`/containers/${encodeURIComponent(container.nodeId)}/${encodeURIComponent(container.name)}/network`, { nics, restart: true });
        setToast(result && result.status === "pending" ? "已挂起，去下面「待确认」点确认；确认后会重启容器。" : "已保存。" + macSwapText(result && result.swaps));
      } catch (e) {
        setToast({ bad: true, text: e.message });
      } finally {
        setBusy(false);
      }
    }
    function describeSave(result, liveText) {
      const parts = [liveText];
      if (result && result.hostnameLive === false) {
        parts.push("运行中的主机名没改成功（容器里可能没有 hostname 命令），重启后按 config 生效");
      }
      const need = Array.isArray(result && result.restartRequired) ? result.restartRequired : [];
      if (need.length > 0) parts.push(need.join(" / ") + " 要重启容器才生效");
      return parts.join("；");
    }
    async function saveBasics() {
      setSettingsBusy(true);
      setSettingsToast(null);
      try {
        const result = await jpost(base + "/resources", {
          hostname: hostnameText.trim(),
          autostart: autostartOn,
          startOrder: startOrderText.trim(),
          startDelay: startDelayText.trim(),
          initCmd: initCmdText.trim(),
          capDrop: capDropText.trim()
        });
        setSettingsToast({ text: describeSave(result, result && result.live ? "已保存并生效" : "已写进 config") });
        const fresh = await jget(base).catch(() => null);
        if (fresh) applyResourceState(fresh);
      } catch (e) {
        setSettingsToast({ bad: true, text: e && e.message ? e.message : String(e) });
      } finally {
        setSettingsBusy(false);
      }
    }
    async function saveResources() {
      setResourceBusy(true);
      setResourceToast(null);
      try {
        const result = await jpost(base + "/resources", {
          cores: coresText.trim(),
          cpuQuota: cpuQuotaText.trim(),
          cpuWeight: cpuWeightText.trim(),
          memory: memoryText.trim(),
          memoryHigh: memoryHighText.trim(),
          swap: swapText.trim(),
          oomGroup: oomGroupOn,
          pids: pidsText.trim(),
          ioWeight: ioWeightText.trim()
        });
        setResourceToast({
          text: describeSave(result, result && result.live ? "已立即生效：cgroup 改了，config 也写好了（下次开机还是这个值）" : "已写进 config。容器没在运行，下次启动生效")
        });
        const fresh = await jget(base).catch(() => null);
        if (fresh) applyResourceState(fresh);
      } catch (e) {
        setResourceToast({ bad: true, text: e && e.message ? e.message : String(e) });
      } finally {
        setResourceBusy(false);
      }
    }
    const linkChoices = bridgeList.length > 0 ? bridgeList : [{ name: "lxcbr0" }];
    function toggleRawMode() {
      if (!nicRawMode) {
        setNicText(JSON.stringify(nicsFromForm(), null, 2));
        setNicRawMode(true);
        return;
      }
      let parsed;
      try {
        parsed = JSON.parse(nicText);
      } catch (e) {
        setToast({ bad: true, text: "JSON 解析失败，先改好再收起来：" + (e && e.message ? e.message : e) });
        return;
      }
      const first = Array.isArray(parsed) ? parsed[0] : null;
      if (!first || typeof first !== "object") {
        setToast({ bad: true, text: "JSON 得是一个非空数组，第一项是网卡对象。" });
        return;
      }
      const mac = String(first.hwaddr || "").trim();
      if (mac && !MAC_RE.test(mac)) {
        setToast({ bad: true, text: "JSON 里的 hwaddr 格式不对：" + mac });
        return;
      }
      applyNicToForm(first);
      setNicRawMode(false);
    }
    const nicForm = h(
      "fieldset",
      {
        "data-cm-form": "",
        disabled: nicRawMode,
        style: { border: "none", margin: 0, padding: 0, minWidth: 0, opacity: nicRawMode ? 0.45 : 1 }
      },
      sec("网络"),
      field("网桥", h(
        "select",
        { "data-cm-select": "", value: nicLink, onChange: (e) => setNicLink(e.target.value) },
        ...linkChoices.map((item) => h("option", { key: item.name, value: item.name }, item.name + (item.address ? "（" + item.address + "）" : "")))
      )),
      field("MAC 地址", h(
        "div",
        { style: { display: "flex", gap: "6px", alignItems: "center" } },
        h("input", {
          "data-cm-input": "",
          value: nicMac,
          placeholder: "00:16:3e:8a:1c:44",
          spellCheck: false,
          style: { flex: "1", minWidth: "0", fontFamily: "var(--cm-mono)", ...nicMac.trim() && !MAC_RE.test(nicMac.trim()) ? { borderColor: "var(--cm-danger)" } : {} },
          onChange: (e) => {
            setNicMac(e.target.value);
            setNicMacAuto(false);
          }
        }),
        h("button", {
          "data-cm-btn": "",
          type: "button",
          onClick: () => {
            setNicMac(randomMac());
            setNicMacAuto(true);
          }
        }, "随机")
      )),
      !nicHadMac && !nicMac.trim() ? fieldWide("", h(
        "div",
        { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } },
        "这台建的时候没写 hwaddr，MAC 由内核随机生成 —— 容器每重启一次就可能变。填上并保存就固定了。"
      )) : null,
      field("IPv4", h(
        "select",
        { "data-cm-select": "", value: nicIpMode, onChange: (e) => setNicIpMode(e.target.value) },
        h("option", { value: "dhcp" }, "DHCP"),
        h("option", { value: "static" }, "静态")
      )),
      nicIpMode === "static" ? field("IPv4 地址", h("input", { "data-cm-input": "", value: nicIp, placeholder: "10.0.3.230/24", onChange: (e) => setNicIp(e.target.value) })) : null,
      nicIpMode === "static" ? field("IPv4 网关", h("input", { "data-cm-input": "", value: nicGw, placeholder: "10.0.3.1，可留空", onChange: (e) => setNicGw(e.target.value) })) : null,
      field("IPv6", h(
        "select",
        { "data-cm-select": "", value: nic6Mode, onChange: (e) => setNic6Mode(e.target.value) },
        h("option", { value: "off" }, "关闭"),
        h("option", { value: "dhcp" }, "DHCPv6"),
        h("option", { value: "static" }, "静态")
      )),
      nic6Mode === "dhcp" ? fieldWide("", h(
        "div",
        { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } },
        "DHCPv6 靠容器里的客户端与宿主的 RA / DHCPv6 服务拿地址，插件不写死配置。"
      )) : null,
      nic6Mode === "static" ? field("IPv6 地址", h("input", { "data-cm-input": "", value: nic6Ip, placeholder: "2408:8207::5/64", onChange: (e) => setNic6Ip(e.target.value) })) : null,
      nic6Mode === "static" ? field("IPv6 网关", h("input", { "data-cm-input": "", value: nic6Gw, placeholder: "fe80::1，可留空", onChange: (e) => setNic6Gw(e.target.value) })) : null,
      sec("高级"),
      fieldWide("", h(
        "div",
        { style: { display: "flex", gap: "8px", alignItems: "center" } },
        h(
          "button",
          { "data-cm-btn": "", type: "button", onClick: toggleRawMode },
          nicRawMode ? "收起原始 JSON" : "直接编辑原始 JSON"
        ),
        h(
          "span",
          { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } },
          nicRawMode ? "当前以原始 JSON 为准，上面的字段不参与保存。" : "多网卡、macvlan、mtu 这些只能在这里改；切换时会把表单里的值带过去。"
        )
      )),
      nicRawMode ? fieldWide("网卡数组（JSON）", h("textarea", {
        "data-cm-input": "",
        style: { width: "100%", minHeight: "180px", fontFamily: "var(--cm-mono)", fontSize: "var(--cm-f-sm)", whiteSpace: "pre" },
        value: nicText,
        onChange: (event) => setNicText(event.target.value)
      })) : null
    );
    return h(
      "div",
      null,
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "网络与地址"),
        h(
          "div",
          { "data-cm-dim": "", style: { marginBottom: "8px" } },
          "保存后先挂起，确认时写进 /var/lib/lxc/<名字>/config（自动备份）并重启容器生效。"
        ),
        error ? h("div", { "data-cm-warn": "" }, error) : null,
        nicForm,
        h(
          "div",
          { "data-cm-actions": "" },
          h("button", { "data-cm-btn": "", "data-primary": "", disabled: busy, onClick: save }, busy ? "保存中…" : "保存（会挂起）")
        ),
        toast ? h("div", { "data-cm-toast": "", ...toast.bad ? { "data-bad": "" } : {} }, toast.text) : null
      ),
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "基本与安全"),
        h(
          "div",
          { "data-cm-dim": "", style: { marginBottom: "8px" } },
          "写进 /var/lib/lxc/<名字>/config（写前自动备份）。主机名会顺手在运行中的容器里也改掉；",
          "capabilities、init 命令、启动顺序是启动那一刻才读的，改完要重启容器。"
        ),
        h(
          "div",
          { "data-cm-form": "" },
          field("主机名", h("input", {
            "data-cm-input": "",
            value: hostnameText,
            placeholder: "留空 = 用容器名",
            onChange: (e) => setHostnameText(e.target.value)
          })),
          field("开机自启", h(
            "select",
            { "data-cm-select": "", value: autostartOn ? "1" : "0", onChange: (e) => setAutostartOn(e.target.value === "1") },
            h("option", { value: "0" }, "不开"),
            h("option", { value: "1" }, "开")
          )),
          field("启动顺序", h("input", {
            "data-cm-input": "",
            type: "number",
            min: "0",
            value: startOrderText,
            placeholder: "越大越后启动，留空 = 默认",
            onChange: (e) => setStartOrderText(e.target.value)
          })),
          field("启动延迟（秒）", h("input", {
            "data-cm-input": "",
            type: "number",
            min: "0",
            value: startDelayText,
            placeholder: "等几秒再起，留空 = 0",
            onChange: (e) => setStartDelayText(e.target.value)
          }))
        ),
        h(
          "div",
          { "data-cm-form": "", style: { marginTop: "8px" } },
          fieldWide("init 命令", h("input", {
            "data-cm-input": "",
            value: initCmdText,
            placeholder: "留空 = 发行版默认 init（例如 /sbin/init；填 /bin/sh 就是直接进 shell）",
            onChange: (e) => setInitCmdText(e.target.value)
          })),
          fieldWide("丢弃的 capabilities", h("input", {
            "data-cm-input": "",
            value: capDropText,
            placeholder: "空格分隔，例如 sys_module mac_admin mac_override；留空 = 不丢弃",
            onChange: (e) => setCapDropText(e.target.value)
          }))
        ),
        h(
          "div",
          { "data-cm-actions": "" },
          h("div", { "data-cm-grow": "" }),
          h("button", { "data-cm-btn": "", "data-primary": "", disabled: settingsBusy, onClick: saveBasics }, settingsBusy ? "提交中…" : "保存")
        ),
        settingsToast ? h("div", { ...settingsToast.bad ? { "data-cm-warn": "" } : { "data-cm-dim": "" }, style: { marginTop: "6px" } }, settingsToast.text) : null
      ),
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "资源（CPU / 内存 / 进程 / IO）"),
        h(
          "div",
          { "data-cm-dim": "", style: { marginBottom: "8px" } },
          "点「立即生效」就写进 cgroup，容器在跑也不用重启；同一份值会写回 config，下次开机照旧。留空 = 不限（权重留空 = 内核默认 100）。"
        ),
        h(
          "div",
          { "data-cm-form": "" },
          field("CPU 绑核", h("input", {
            "data-cm-input": "",
            type: "number",
            min: "1",
            value: coresText,
            placeholder: "核心数，例如 4，留空 = 不绑核",
            onChange: (e) => setCoresText(e.target.value)
          })),
          field("CPU 配额（核）", h("input", {
            "data-cm-input": "",
            type: "number",
            min: "0",
            step: "0.1",
            value: cpuQuotaText,
            placeholder: "1.5 = 一个半核，留空 = 不限",
            onChange: (e) => setCpuQuotaText(e.target.value)
          })),
          field("CPU 权重", h("input", {
            "data-cm-input": "",
            type: "number",
            min: "1",
            max: "10000",
            value: cpuWeightText,
            placeholder: "1..10000，默认 100",
            onChange: (e) => setCpuWeightText(e.target.value)
          })),
          field("内存上限", h("input", { "data-cm-input": "", value: memoryText, placeholder: "512m，留空 = 不限", onChange: (e) => setMemoryText(e.target.value) })),
          field("内存软限", h("input", { "data-cm-input": "", value: memoryHighText, placeholder: "超过先回收、不直接 OOM，留空 = 不限", onChange: (e) => setMemoryHighText(e.target.value) })),
          field("swap 上限", h("input", { "data-cm-input": "", value: swapText, placeholder: "512m，留空 = 不限", onChange: (e) => setSwapText(e.target.value) })),
          field("PID 上限", h("input", { "data-cm-input": "", value: pidsText, placeholder: "例如 512，留空 = 不限", onChange: (e) => setPidsText(e.target.value) })),
          field("IO 权重", h("input", {
            "data-cm-input": "",
            type: "number",
            min: "1",
            max: "10000",
            value: ioWeightText,
            placeholder: "1..10000，默认 100",
            onChange: (e) => setIoWeightText(e.target.value)
          }))
        ),
        h(
          "div",
          { "data-cm-form": "", style: { marginTop: "8px" } },
          field("内存耗尽时", h(
            "select",
            { "data-cm-select": "", value: oomGroupOn ? "1" : "0", onChange: (e) => setOomGroupOn(e.target.value === "1") },
            h("option", { value: "0" }, "只杀一个进程"),
            h("option", { value: "1" }, "整组一起终止（oom.group）")
          ))
        ),
        h(
          "div",
          { "data-cm-actions": "" },
          h("div", { "data-cm-grow": "" }),
          h("button", { "data-cm-btn": "", "data-primary": "", disabled: resourceBusy, onClick: saveResources }, resourceBusy ? "应用中…" : "立即生效")
        ),
        liveInfo ? h(
          "div",
          { "data-cm-dim": "", "data-cm-mono": "", style: { marginTop: "6px", fontSize: "var(--cm-f-xs)", lineHeight: "1.7" } },
          "cgroup 实时值：cpuset=" + (liveInfo.cpuset || "不限") + "，cpu.max=" + (cpuQuotaFromMax(liveInfo.cpuMax) ? cpuQuotaFromMax(liveInfo.cpuMax) + " 核" : "不限") + "，cpu.weight=" + (liveInfo.cpuWeight || "—") + "，memory.max=" + (liveInfo.memoryMax === "max" ? "不限" : humanBytes(liveInfo.memoryMax) || "—") + (liveInfo.memoryCurrent ? "（已用 " + humanBytes(liveInfo.memoryCurrent) + "）" : "") + "，swap.max=" + (liveInfo.swapMax === "max" ? "不限" : humanBytes(liveInfo.swapMax) || "—") + "，pids=" + (liveInfo.pidsCurrent || "—") + "/" + (liveInfo.pidsMax === "max" ? "不限" : liveInfo.pidsMax || "—") + "，io.weight=" + (ioWeightValue(liveInfo.ioWeight) || "—")
        ) : null,
        resourceToast ? h("div", { ...resourceToast.bad ? { "data-cm-warn": "" } : { "data-cm-dim": "" }, style: { marginTop: "6px" } }, resourceToast.text) : null
      )
    );
  }
  function ContainerDiagnosePane({ nodeId, name, running }) {
    const [state, setState] = react_default.useState(null);
    const [error, setError] = react_default.useState("");
    const [busy, setBusy] = react_default.useState(false);
    const [host, setHost] = react_default.useState("223.5.5.5");
    const [port, setPort] = react_default.useState("443");
    const run = react_default.useCallback(async () => {
      setBusy(true);
      setError("");
      try {
        const query = "/diagnose?node=" + encodeURIComponent(nodeId) + "&ref=" + encodeURIComponent(name) + "&host=" + encodeURIComponent(host) + "&port=" + encodeURIComponent(port);
        setState(await jget(query));
      } catch (err) {
        setState(null);
        setError(err && err.message ? err.message : String(err));
      } finally {
        setBusy(false);
      }
    }, [nodeId, name, host, port]);
    react_default.useEffect(() => {
      if (running) run();
    }, [running, nodeId, name]);
    if (!running) {
      return h(
        "div",
        { "data-cm-card": "" },
        h(
          "div",
          { "data-cm-hintbox": "" },
          "容器没在运行。诊断要进容器里跑 ip / getent / nc，起它一下再来。"
        )
      );
    }
    const notes = state && Array.isArray(state.notes) ? state.notes : [];
    const sections = state && Array.isArray(state.sections) ? state.sections : [];
    return h(
      "div",
      { "data-cm-diag": "" },
      h(
        "div",
        { "data-cm-fhead": "" },
        h("span", { "data-cm-dim": "" }, "目标"),
        h("input", {
          "data-cm-input": "",
          "data-cm-diaghost": "",
          value: host,
          onChange: (event) => setHost(event.target.value),
          placeholder: "223.5.5.5"
        }),
        h("input", {
          "data-cm-input": "",
          "data-cm-diagport": "",
          value: port,
          onChange: (event) => setPort(event.target.value),
          placeholder: "443"
        }),
        h("button", { "data-cm-btn": "", "data-primary": "", disabled: busy, onClick: run }, busy ? "跑…" : "跑一遍")
      ),
      error ? h("div", { "data-cm-warn": "" }, error) : null,
      notes.length ? h(
        "div",
        { "data-cm-dnotes": "" },
        notes.map((note, index) => h("div", {
          key: "note-" + index,
          "data-cm-dnote": "",
          "data-level": note.level
        }, note.text))
      ) : null,
      sections.length ? h(
        "div",
        { "data-cm-dsecs": "" },
        sections.map((section) => h(
          "details",
          {
            key: section.id,
            "data-cm-dsec": "",
            open: section.id === "routes" || void 0
          },
          h("summary", {}, section.label),
          h("pre", { "data-cm-dout": "" }, section.text || "（没有输出）")
        ))
      ) : busy ? h("div", { "data-cm-dim": "" }, "进容器跑诊断…") : h("div", { "data-cm-dim": "" }, "还没有结果。")
    );
  }
  function ContainerFilesPane({ nodeId, name, nodeKind, running, onToast }) {
    const lxc = nodeKind === "lxc";
    const [path, setPath] = react_default.useState("/");
    const [dir, setDir] = react_default.useState(null);
    const [error, setError] = react_default.useState("");
    const [busy, setBusy] = react_default.useState(false);
    const [open, setOpen] = react_default.useState(null);
    const [draft, setDraft] = react_default.useState("");
    const [saving, setSaving] = react_default.useState(false);
    const [newDir, setNewDir] = react_default.useState("");
    const [removing, setRemoving] = react_default.useState("");
    const [uploading, setUploading] = react_default.useState(false);
    const query = "?node=" + encodeURIComponent(nodeId) + "&ref=" + encodeURIComponent(name);
    const load = react_default.useCallback(async (target) => {
      setBusy(true);
      setError("");
      try {
        setDir(await jget("/files" + query + "&path=" + encodeURIComponent(target)));
      } catch (err) {
        setDir(null);
        setError(err && err.message ? err.message : String(err));
      } finally {
        setBusy(false);
      }
    }, [query]);
    react_default.useEffect(() => {
      load("/");
    }, [load]);
    function goTo(target) {
      setOpen(null);
      setDraft("");
      setPath(target);
      load(target);
    }
    function join(dirPath, name2) {
      return (dirPath === "/" ? "" : dirPath) + "/" + name2;
    }
    async function openEntry(entry) {
      const target = join(path, entry.name);
      if (entry.type === "dir") {
        goTo(target);
        return;
      }
      if (entry.size > FILE_VIEW_LIMIT) {
        setError("这个文件 " + sizeText(entry.size) + "，超过 8MB，不在面板里打开。用「终端」看它。");
        return;
      }
      setBusy(true);
      setError("");
      try {
        const read = await jget("/files/read" + query + "&path=" + encodeURIComponent(target));
        setOpen({ ...read, original: read.text == null ? "" : read.text });
        setDraft(read.text == null ? "" : read.text);
      } catch (err) {
        setError(err && err.message ? err.message : String(err));
      } finally {
        setBusy(false);
      }
    }
    async function save() {
      if (!open || open.binary) return;
      setSaving(true);
      setError("");
      try {
        await jpost("/files/write", { node: nodeId, ref: name, path: open.path, text: draft });
        setOpen({ ...open, original: draft, size: draft.length });
        if (onToast) onToast("已写入 " + open.path);
        load(path);
      } catch (err) {
        setError("写不进去：" + (err && err.message ? err.message : String(err)));
      } finally {
        setSaving(false);
      }
    }
    async function makeDir() {
      const dirName = newDir.trim();
      if (!dirName) return;
      setError("");
      try {
        await jpost("/files/mkdir", { node: nodeId, ref: name, path: join(path, dirName) });
        setNewDir("");
        if (onToast) onToast("建好了 " + join(path, dirName));
        load(path);
      } catch (err) {
        setError("建不了：" + (err && err.message ? err.message : String(err)));
      }
    }
    async function removeEntry(entryName) {
      setError("");
      try {
        await jpost("/files/remove", { node: nodeId, ref: name, path: join(path, entryName) });
        setRemoving("");
        if (onToast) onToast("删掉了 " + join(path, entryName));
        load(path);
      } catch (err) {
        setError("删不掉：" + (err && err.message ? err.message : String(err)));
      }
    }
    function onUpload(event) {
      const file = event.target.files && event.target.files[0];
      event.target.value = "";
      if (!file) return;
      if (file.size > FILE_VIEW_LIMIT) {
        setError("这个文件 " + sizeText(file.size) + "，超过 8MB，传不上去。用「终端」里的工具传大文件。");
        return;
      }
      setUploading(true);
      setError("");
      const reader = new FileReader();
      reader.onerror = () => {
        setUploading(false);
        setError("读本地文件失败。");
      };
      reader.onload = async () => {
        try {
          const text = String(reader.result || "");
          const base64 = text.slice(text.indexOf(",") + 1);
          await jpost("/files/write", { node: nodeId, ref: name, path: join(path, file.name), base64 });
          if (onToast) onToast("传上去了 " + file.name);
          load(path);
        } catch (err) {
          setError("传不上去：" + (err && err.message ? err.message : String(err)));
        } finally {
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    }
    function crumbs() {
      const parts = String(path).split("/").filter(Boolean);
      const nodes = [h("button", {
        key: "root",
        "data-cm-crumb": "",
        onClick: () => goTo("/")
      }, "/")];
      let built = "";
      for (const part of parts) {
        built += "/" + part;
        nodes.push(h("span", { key: "sep-" + built, "data-cm-crumbsep": "" }, "›"));
        nodes.push(h("button", {
          key: built,
          "data-cm-crumb": "",
          onClick: () => goTo(built)
        }, part));
      }
      return nodes;
    }
    const dirty = Boolean(open) && !open.binary && draft !== open.original;
    const entries = dir && Array.isArray(dir.entries) ? dir.entries : [];
    const head = h(
      "div",
      { "data-cm-fhead": "" },
      h("div", { "data-cm-crumbs": "" }, crumbs()),
      h(
        "div",
        { "data-cm-facts": "" },
        h("button", {
          "data-cm-btn": "",
          "data-cm-compact": "",
          disabled: busy,
          onClick: () => load(path)
        }, busy ? "读…" : "刷新"),
        // 上传用 <label> 包一个隐藏 input：浏览器自己会打开文件选择框，
        // 不需要 useRef + .click()（那样还得担心 ref 被当成字符串传下去）。
        h(
          "label",
          {
            "data-cm-btn": "",
            "data-cm-compact": "",
            "data-upload": uploading ? "busy" : "idle",
            title: "上传文件到当前目录",
            style: { cursor: uploading ? "progress" : "pointer" }
          },
          uploading ? "传…" : "上传",
          h("input", { type: "file", style: { display: "none" }, onChange: onUpload })
        ),
        h("input", {
          "data-cm-input": "",
          "data-cm-fnew": "",
          placeholder: "新目录名",
          value: newDir,
          onChange: (event) => setNewDir(event.target.value),
          onKeyDown: (event) => {
            if (event.key === "Enter") makeDir();
          }
        }),
        h("button", { "data-cm-btn": "", "data-cm-compact": "", onClick: makeDir, disabled: !newDir.trim() }, "建目录")
      )
    );
    let paneBody = null;
    if (!lxc && !running) {
      paneBody = h(
        "div",
        { "data-cm-hintbox": "" },
        "容器没在运行。Podman 列目录要进容器里跑命令，所以现在列不出来；已经知道路径的单个文件仍可读写。"
      );
    } else if (error && !dir) {
      paneBody = h("div", { "data-cm-warn": "" }, error);
    } else if (busy && !dir) {
      paneBody = h("div", { "data-cm-dim": "" }, "读目录…");
    } else {
      const rows = entries.map((entry) => {
        const active = Boolean(open) && open.path === join(path, entry.name);
        const confirmHere = removing === entry.name;
        return h(
          "div",
          {
            key: entry.name,
            "data-cm-frow": "",
            ...active ? { "data-on": "" } : {}
          },
          h(
            "button",
            {
              "data-cm-fopen": "",
              "data-kind": entry.type,
              title: entry.type === "dir" ? "进这个目录" : "打开这个文件",
              onClick: () => openEntry(entry)
            },
            h("span", { "data-cm-ficon": "", "data-kind": entry.type }, entry.type === "dir" ? "▸" : entry.type === "symlink" ? "↗" : "·"),
            h("span", { "data-cm-fname": "" }, entry.name)
          ),
          h("span", { "data-cm-fsize": "" }, entry.type === "dir" ? "目录" : sizeText(entry.size)),
          confirmHere ? h(
            "span",
            { "data-cm-facts": "" },
            h("button", { "data-cm-btn": "", "data-cm-compact": "", "data-danger": "", onClick: () => removeEntry(entry.name) }, "真删"),
            h("button", { "data-cm-btn": "", "data-cm-compact": "", onClick: () => setRemoving("") }, "算了")
          ) : h("button", {
            "data-cm-btn": "",
            "data-cm-compact": "",
            title: "删掉 " + entry.name,
            onClick: () => setRemoving(entry.name)
          }, "删")
        );
      });
      paneBody = h(
        "div",
        { "data-cm-flist": "" },
        path === "/" ? null : h(
          "div",
          { "data-cm-frow": "", key: ".." },
          h(
            "button",
            { "data-cm-fopen": "", "data-kind": "dir", onClick: () => goTo(fileParentOf(path)) },
            h("span", { "data-cm-ficon": "", "data-kind": "dir" }, "←"),
            h("span", { "data-cm-fname": "" }, "..")
          )
        ),
        rows.length ? rows : h("div", { "data-cm-dim": "" }, "这个目录是空的。"),
        dir && dir.truncated ? h("div", { "data-cm-dim": "" }, "项太多，只列了前 2000 个。") : null
      );
    }
    const editorBody = open ? h(
      "div",
      { "data-cm-feditor": "" },
      h(
        "div",
        { "data-cm-feh": "" },
        h("div", { "data-cm-fename": "", title: open.path }, open.path),
        h(
          "div",
          { "data-cm-facts": "" },
          h("span", { "data-cm-dim": "" }, sizeText(open.size) + (open.binary ? " · 二进制" : " ·utf8")),
          open.binary ? h("button", { "data-cm-btn": "", "data-cm-compact": "", onClick: () => downloadBytes(open.name, open.base64) }, "下载") : h("button", {
            "data-cm-btn": "",
            "data-cm-compact": "",
            onClick: () => downloadText(open.name, draft)
          }, "下载"),
          h("button", { "data-cm-btn": "", "data-cm-compact": "", onClick: () => {
            setOpen(null);
            setDraft("");
          } }, "关闭")
        )
      ),
      open.binary ? h("div", { "data-cm-hintbox": "" }, "这是二进制文件，面板里只给下载，不在文本框里改。") : h("textarea", {
        "data-cm-ftext": "",
        spellCheck: false,
        value: draft,
        onChange: (event) => setDraft(event.target.value)
      }),
      h(
        "div",
        { "data-cm-facts": "" },
        !open.binary && dirty ? h("button", { "data-cm-btn": "", "data-primary": "", "data-cm-compact": "", disabled: saving, onClick: save }, saving ? "写…" : "保存") : null,
        !open.binary && dirty ? h("span", { "data-cm-dim": "" }, "改过，没保存") : null,
        !open.binary && !dirty ? h("span", { "data-cm-dim": "" }, "没有改动") : null
      )
    ) : null;
    return h(
      "div",
      { "data-cm-files": "" },
      head,
      error && dir ? h("div", { "data-cm-warn": "" }, error) : null,
      h(
        "div",
        { "data-cm-fgrid": "" },
        h("div", { "data-cm-fcol": "" }, paneBody),
        editorBody
      )
    );
  }

  // src/client/forms.js
  function CreateContainerForm({ nodes, networks, bridges, defaultNodeId, draft, busy, onCreated }) {
    const d = draft || {};
    const [nodeId, setNodeId] = react_default.useState(d.nodeId || defaultNodeId || (nodes[0] ? nodes[0].id : ""));
    const node = nodes.find((item) => item.id === nodeId) || nodes[0] || null;
    const isLxc = Boolean(node && node.kind === "lxc");
    const [name, setName] = react_default.useState(d.name || "");
    const [image, setImage] = react_default.useState(d.image || "docker.io/library/alpine:latest");
    const [network, setNetwork] = react_default.useState(d.network || "");
    const [portsText, setPortsText] = react_default.useState(d.portsText || "");
    const [envText, setEnvText] = react_default.useState(d.envText || "");
    const [volumesText, setVolumesText] = react_default.useState(d.volumesText || "");
    const [commandText, setCommandText] = react_default.useState(d.commandText || "");
    const [restart, setRestart] = react_default.useState(d.restart || "no");
    const [memory, setMemory] = react_default.useState(d.memory || "");
    const [cpus, setCpus] = react_default.useState(d.cpus || "");
    const [lxcCores, setLxcCores] = react_default.useState(d.cores || "");
    const [lxcSwap, setLxcSwap] = react_default.useState(d.swap || "");
    const [distro, setDistro] = react_default.useState(d.distro || "alpine");
    const [release, setRelease] = react_default.useState(d.release || "3.22");
    const [arch, setArch] = react_default.useState(d.arch || "arm64");
    const [manualDistro, setManualDistro] = react_default.useState(false);
    const [manualRelease, setManualRelease] = react_default.useState(false);
    const bridgeList = Array.isArray(bridges) ? bridges : [];
    const hasNatBridge = bridgeList.some((item) => item.name === "lxcbr0");
    const defaultBridge = "lxcbr0";
    const [lxcNet, setLxcNet] = react_default.useState(d.lxcNet || defaultBridge);
    const [ipMode, setIpMode] = react_default.useState(d.ipMode || "dhcp");
    const [diskSize, setDiskSize] = react_default.useState(d.diskSize || "8G");
    const [backend, setBackend] = react_default.useState(d.backend || "loop");
    const [dataDisks, setDataDisks] = react_default.useState(Array.isArray(d.dataDisks) ? d.dataDisks : []);
    const [ipAddress, setIpAddress] = react_default.useState(d.ipAddress || "");
    const [ipGateway, setIpGateway] = react_default.useState(d.ipGateway || "");
    const [ip6Mode, setIp6Mode] = react_default.useState(d.ip6Mode || "off");
    const [ip6Address, setIp6Address] = react_default.useState(d.ip6Address || "");
    const [ip6Gateway, setIp6Gateway] = react_default.useState(d.ip6Gateway || "");
    const [lxcMac, setLxcMac] = react_default.useState(d.lxcMac || randomMac());
    const [lxcMacAuto, setLxcMacAuto] = react_default.useState(!d.lxcMac);
    const [start, setStart] = react_default.useState(d.start !== false);
    const [autostart, setAutostart] = react_default.useState(d.autostart === true);
    const [images, setImages] = react_default.useState([]);
    const [suggestions, setSuggestions] = react_default.useState([]);
    const [error, setError] = react_default.useState(null);
    const [working, setWorking] = react_default.useState(false);
    const [stage, setStage] = react_default.useState("");
    const nodeKey = node ? node.id : "";
    react_default.useEffect(() => {
      if (!nodeKey) return;
      jget("/images?node=" + encodeURIComponent(nodeKey)).then((data) => setImages(Array.isArray(data) ? data : data && Array.isArray(data.images) ? data.images : [])).catch(() => setImages([]));
      jget("/lxc/templates").then((data) => setSuggestions(data && Array.isArray(data.suggestions) ? data.suggestions : [])).catch(() => setSuggestions([]));
    }, [nodeKey]);
    const releasesFor = (current) => {
      const found = suggestions.find((item) => item.distro === current);
      return found && Array.isArray(found.releases) ? found.releases : [];
    };
    const optionsWith = (current, list) => {
      const all = Array.isArray(list) ? list.slice() : [];
      if (current && !all.includes(current)) all.unshift(current);
      return all;
    };
    const patchDisk = (index, patch) => setDataDisks((list) => list.map((item, at) => at === index ? { ...item, ...patch } : item));
    function pickDistro(next) {
      setDistro(next);
      const releases = releasesFor(next);
      if (releases.length > 0) setRelease(releases[0]);
    }
    async function submit() {
      if (!node) {
        setError("没有可用节点。");
        return;
      }
      setWorking(true);
      setError(null);
      setStage(isLxc ? "下载 rootfs 并创建…（可能要几分钟）" : "拉镜像并创建…");
      try {
        let body;
        if (isLxc) {
          body = {
            node: node.id,
            name: name.trim(),
            distro: distro.trim(),
            release: release.trim(),
            arch,
            start,
            autostart,
            backend,
            ...backend === "loop" ? { diskSize: diskSize.trim() || "8G" } : {},
            ...dataDisks.filter((item) => String(item.mount || "").trim()).length > 0 ? {
              dataDisks: dataDisks.filter((item) => String(item.mount || "").trim()).map((item) => ({
                size: String(item.size || "").trim() || "8G",
                mount: String(item.mount || "").trim()
              }))
            } : {},
            ...memory.trim() ? { memoryMax: memory.trim() } : {},
            ...lxcSwap.trim() ? { swapMax: lxcSwap.trim() } : {},
            ...lxcCores.trim() ? { cores: lxcCores.trim() } : {},
            ...lxcNet === "none" ? { network: "none" } : {
              network: {
                type: "veth",
                link: lxcNet,
                hwaddr: lxcMac.trim() || void 0,
                hwaddrAuto: lxcMacAuto,
                ipv4: ipMode === "static" ? { mode: "static", address: ipAddress.trim(), gateway: ipGateway.trim() } : { mode: "dhcp" },
                ipv6: ip6Mode === "static" ? { mode: "static", address: ip6Address.trim(), gateway: ip6Gateway.trim() } : { mode: ip6Mode }
              }
            }
          };
        } else {
          body = {
            node: node.id,
            image: image.trim(),
            ...name.trim() ? { name: name.trim() } : {},
            ...network ? { network } : {},
            ...portsText.trim() ? { ports: parsePortLines(portsText) } : {},
            ...envText.trim() ? { env: parseEnvLines(envText) } : {},
            ...volumesText.trim() ? { volumes: parseVolumeLines(volumesText) } : {},
            ...commandText.trim() ? { command: commandText.trim().split(/\s+/) } : {},
            ...restart !== "no" ? { restart } : {},
            ...memory.trim() ? { memory: memory.trim() } : {},
            ...cpus.trim() ? { cpus: cpus.trim() } : {}
          };
        }
        const data = await jpost("/containers", body);
        onCreated(data);
      } catch (e) {
        setError(e && e.message ? e.message : String(e));
      } finally {
        setWorking(false);
        setStage("");
      }
    }
    const nodeOptions = nodes.map((item) => h("option", { key: item.id, value: item.id }, item.label + "（" + item.kind + "）"));
    const nodeSelect = h(
      "div",
      { "data-cm-form": "" },
      field("节点", h("select", { "data-cm-select": "", value: nodeId, onChange: (e) => setNodeId(e.target.value) }, ...nodeOptions))
    );
    const podmanFields = h(
      "div",
      { "data-cm-form": "" },
      h("datalist", { id: "cm-image-list" }, ...images.map((item) => h("option", { key: item.reference, value: item.reference }))),
      sec("基本信息"),
      field("镜像", h("input", { "data-cm-input": "", value: image, list: "cm-image-list", spellCheck: false, onChange: (e) => setImage(e.target.value) })),
      field("名字（可选）", h("input", { "data-cm-input": "", value: name, placeholder: "留空用随机名", onChange: (e) => setName(e.target.value) })),
      field("网络", h(
        "select",
        { "data-cm-select": "", value: network, onChange: (e) => setNetwork(e.target.value) },
        h("option", { value: "" }, "podman（默认）"),
        ...networks.filter((item) => !node || item.nodeId === node.id).map((item) => h("option", { key: item.nodeId + "/" + item.name, value: item.name }, item.name + (item.subnet ? " · " + item.subnet : "")))
      )),
      field("重启策略", h(
        "select",
        { "data-cm-select": "", value: restart, onChange: (e) => setRestart(e.target.value) },
        ...["no", "on-failure", "always", "unless-stopped"].map((value) => h("option", { key: value, value }, value))
      )),
      sec("资源"),
      field("内存上限", h("input", { "data-cm-input": "", value: memory, placeholder: "256m / 1g，留空不限", onChange: (e) => setMemory(e.target.value) })),
      field("CPU 上限", h("input", { "data-cm-input": "", value: cpus, placeholder: "1.5，留空不限", onChange: (e) => setCpus(e.target.value) })),
      sec("端口与挂载"),
      fieldWide("端口（一行一条）", linesBox(portsText, setPortsText, "8080:80\n8443:443/udp")),
      fieldWide("环境变量（一行一条）", linesBox(envText, setEnvText, "TZ=Asia/Shanghai\nLANG=C.UTF-8")),
      fieldWide("挂载（一行一条）", linesBox(volumesText, setVolumesText, "/srv/data:/data\n/home/x:/x:ro")),
      fieldWide("启动命令（可选）", h("input", { "data-cm-input": "", value: commandText, placeholder: "留空用镜像自带的", spellCheck: false, onChange: (e) => setCommandText(e.target.value) }))
    );
    const CUSTOM = "__custom__";
    const distroChoices = optionsWith(distro, suggestions.map((item) => item.distro));
    const releaseChoices = optionsWith(release, releasesFor(distro));
    const manualRow = (value, onInput, back) => h(
      "div",
      { style: { display: "flex", gap: "6px", alignItems: "center" } },
      h("input", { "data-cm-input": "", value, style: { flex: "1", minWidth: "0" }, onChange: (e) => onInput(e.target.value.trim()) }),
      h("button", { "data-cm-btn": "", onClick: back }, "候选")
    );
    const lxcFields = h(
      "div",
      { "data-cm-form": "" },
      sec("基本信息"),
      field("名字", h("input", { "data-cm-input": "", value: name, placeholder: "例如 web-01", onChange: (e) => setName(e.target.value) })),
      field("发行版", manualDistro ? manualRow(distro, pickDistro, () => setManualDistro(false)) : h(
        "select",
        {
          "data-cm-select": "",
          value: distro,
          onChange: (e) => {
            const next = e.target.value;
            if (next === CUSTOM) {
              setManualDistro(true);
              return;
            }
            pickDistro(next);
          }
        },
        ...distroChoices.map((value) => h("option", { key: value, value }, value)),
        h("option", { key: CUSTOM, value: CUSTOM }, "其他（手填）")
      )),
      field("版本", manualRelease ? manualRow(release, setRelease, () => setManualRelease(false)) : h(
        "select",
        {
          "data-cm-select": "",
          value: release,
          onChange: (e) => {
            const next = e.target.value;
            if (next === CUSTOM) {
              setManualRelease(true);
              return;
            }
            setRelease(next);
          }
        },
        ...releaseChoices.map((value) => h("option", { key: value, value }, value)),
        h("option", { key: CUSTOM, value: CUSTOM }, "其他（手填）")
      )),
      field("架构", h(
        "select",
        { "data-cm-select": "", value: arch, onChange: (e) => setArch(e.target.value) },
        ...["arm64", "amd64"].map((value) => h("option", { key: value, value }, value))
      )),
      sec("网络"),
      field("网桥", h(
        "select",
        { "data-cm-select": "", value: lxcNet, onChange: (e) => setLxcNet(e.target.value) },
        ...hasNatBridge ? bridgeList.filter((item) => item.name === "lxcbr0").map((item) => h(
          "option",
          { key: item.name, value: item.name },
          item.name + (item.address ? "（" + item.address + "）" : "")
        )) : [h("option", { key: "lxcbr0", value: "lxcbr0" }, "lxcbr0")],
        ...bridgeList.filter((item) => item.name !== "lxcbr0").map((item) => h(
          "option",
          { key: item.name, value: item.name },
          item.name + (item.address ? "（" + item.address + "）" : "")
        )),
        h("option", { key: "none", value: "none" }, "不接网络")
      )),
      bridgeList.length > 0 && lxcNet !== "lxcbr0" && lxcNet !== "none" ? fieldWide("", h(
        "div",
        { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } },
        "挂 " + lxcNet + " 意味着容器直接进这个网段，和宿主同级；要 DHCP 才拿得到地址。"
      )) : null,
      lxcNet === "none" ? null : fieldWide("MAC 地址", h(
        "div",
        { style: { display: "flex", gap: "8px", alignItems: "center" } },
        h("input", {
          "data-cm-input": "",
          value: lxcMac,
          spellCheck: false,
          style: { flex: "0 0 200px", fontFamily: "var(--cm-mono)", ...MAC_RE.test(lxcMac.trim()) ? {} : { borderColor: "var(--cm-danger)" } },
          onChange: (e) => {
            setLxcMac(e.target.value);
            setLxcMacAuto(false);
          }
        }),
        h("button", {
          "data-cm-btn": "",
          type: "button",
          onClick: () => {
            setLxcMac(randomMac());
            setLxcMacAuto(true);
          }
        }, "随机换一个"),
        h(
          "span",
          { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } },
          MAC_RE.test(lxcMac.trim()) ? lxcMacAuto ? "写死进 lxc.net.0.hwaddr —— 容器里 ip link 看到的永远是这一个。撞了会自动换一个。" : "写死进 lxc.net.0.hwaddr —— 你指定的值，撞了会被拦下来，不会偷偷换掉。" : "格式不对：要 6 组两位十六进制，例如 00:16:3e:8a:1c:44。"
        )
      )),
      // 不接网络就没有网卡，地址几栏一起藏掉（用 null，别留空 div 占位）。
      lxcNet === "none" ? null : field("IPv4", h(
        "select",
        { "data-cm-select": "", value: ipMode, onChange: (e) => setIpMode(e.target.value) },
        h("option", { value: "dhcp" }, "DHCP"),
        h("option", { value: "static" }, "静态")
      )),
      lxcNet !== "none" && ipMode === "static" ? field("IPv4 地址", h("input", { "data-cm-input": "", value: ipAddress, placeholder: "10.0.3.200/24", onChange: (e) => setIpAddress(e.target.value) })) : null,
      lxcNet !== "none" && ipMode === "static" ? field("IPv4 网关", h("input", { "data-cm-input": "", value: ipGateway, placeholder: "10.0.3.1，可留空", onChange: (e) => setIpGateway(e.target.value) })) : null,
      lxcNet === "none" ? null : field("IPv6", h(
        "select",
        { "data-cm-select": "", value: ip6Mode, onChange: (e) => setIp6Mode(e.target.value) },
        h("option", { value: "off" }, "关闭"),
        h("option", { value: "dhcp" }, "DHCPv6"),
        h("option", { value: "static" }, "静态")
      )),
      lxcNet !== "none" && ip6Mode === "dhcp" ? fieldWide("", h(
        "div",
        { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)" } },
        "DHCPv6 不在 LXC 配置里写死地址，靠容器内的客户端去拿 —— 宿主那边得有 RA 或 DHCPv6 服务，否则拿不到。"
      )) : null,
      lxcNet !== "none" && ip6Mode === "static" ? field("IPv6 地址", h("input", { "data-cm-input": "", value: ip6Address, placeholder: "2408:8207::5/64", onChange: (e) => setIp6Address(e.target.value) })) : null,
      lxcNet !== "none" && ip6Mode === "static" ? field("IPv6 网关", h("input", { "data-cm-input": "", value: ip6Gateway, placeholder: "fe80::1，可留空", onChange: (e) => setIp6Gateway(e.target.value) })) : null,
      sec("资源"),
      field("内存上限", h("input", { "data-cm-input": "", value: memory, placeholder: "256m，留空不限", onChange: (e) => setMemory(e.target.value) })),
      field("swap 上限", h("input", { "data-cm-input": "", value: lxcSwap, placeholder: "512m，留空不限", onChange: (e) => setLxcSwap(e.target.value) })),
      field("CPU 核心数", h("input", { "data-cm-input": "", type: "number", min: "1", value: lxcCores, placeholder: "例如 4，留空不绑核", onChange: (e) => setLxcCores(e.target.value) })),
      field("rootfs 后端", h(
        "select",
        {
          "data-cm-select": "",
          value: backend,
          onChange: (e) => setBackend(e.target.value)
        },
        h("option", { value: "loop" }, "loop（一块虚拟磁盘，可限大小）"),
        h("option", { value: "dir" }, "dir（宿主上的目录，不占 loop 设备）")
      )),
      backend === "loop" ? field("磁盘大小", h("input", { "data-cm-input": "", value: diskSize, placeholder: "8G", onChange: (e) => setDiskSize(e.target.value) })) : field("磁盘大小", h("span", { "data-cm-dim": "" }, "dir 后端没有磁盘大小，rootfs 直接长在宿主文件系统上")),
      sec("磁盘"),
      fieldWide("额外数据盘", h(
        "div",
        null,
        ...dataDisks.map((disk, index) => h(
          "div",
          { key: "cm-disk-" + index, style: { display: "flex", gap: "6px", marginBottom: "4px" } },
          h("input", { "data-cm-input": "", value: disk.size || "", placeholder: "20G", style: { width: "96px" }, onChange: (e) => patchDisk(index, { size: e.target.value }) }),
          h("input", { "data-cm-input": "", value: disk.mount || "", placeholder: "容器内挂载点，例如 data", style: { flex: "1" }, onChange: (e) => patchDisk(index, { mount: e.target.value }) }),
          h("button", { "data-cm-btn": "", type: "button", disabled: busy, onClick: () => setDataDisks((list) => list.filter((_, at) => at !== index)) }, "×")
        )),
        h("button", { "data-cm-btn": "", type: "button", disabled: busy, onClick: () => setDataDisks((list) => [...list, { size: "20G", mount: "data" + (list.length || "") }]) }, "＋ 加一块数据盘"),
        h(
          "div",
          { "data-cm-dim": "", style: { fontSize: "var(--cm-f-xs)", marginTop: "4px" } },
          backend === "loop" ? "rootfs 是 " + (name.trim() || "<名字>") + "-0.img，数据盘按 -1、-2 往下排；都落在 /opt/dsh-container/lxc/" + (name.trim() || "<名字>") + "/。" : "rootfs 是宿主上的目录 /var/lib/lxc/" + (name.trim() || "<名字>") + "/rootfs；数据盘仍然是 loop 镜像，落在 /opt/dsh-container/lxc/" + (name.trim() || "<名字>") + "/。"
        )
      ))
    );
    return h(
      "div",
      null,
      h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, isLxc ? "新建 LXC 容器" : "新建 Podman 容器"),
        nodeSelect,
        isLxc ? lxcFields : podmanFields,
        isLxc ? h(
          "div",
          { "data-cm-actions": "" },
          h(
            "label",
            { style: { display: "flex", gap: "6px", alignItems: "center", fontSize: "var(--cm-f-sm)" } },
            h("input", { type: "checkbox", checked: start, onChange: (e) => setStart(e.target.checked) }),
            "创建后启动"
          ),
          h(
            "label",
            { style: { display: "flex", gap: "6px", alignItems: "center", fontSize: "var(--cm-f-sm)" } },
            h("input", { type: "checkbox", checked: autostart, onChange: (e) => setAutostart(e.target.checked) }),
            "开机自启"
          ),
          h("div", { "data-cm-grow": "" }),
          h("button", { "data-cm-btn": "", "data-primary": "", disabled: working || busy, onClick: submit }, working ? stage || "创建中…" : "创建")
        ) : h(
          "div",
          { "data-cm-actions": "" },
          h("div", { "data-cm-grow": "" }),
          h("button", { "data-cm-btn": "", "data-primary": "", disabled: working || busy, onClick: submit }, working ? stage || "创建中…" : "创建")
        )
      ),
      error ? h("div", { "data-cm-warn": "", style: { marginTop: "8px" } }, error) : null,
      h(
        "div",
        { "data-cm-dim": "", style: { marginTop: "6px" } },
        isLxc ? "LXC 要联网从 images.linuxcontainers.org 拉 rootfs，慢的话几分钟；rootless/权限问题会原样报错，不会假装成功。" : "rootless Podman 绑不了 1024 以下的宿主端口；镜像名写全一点（docker.io/library/...）拉取更稳。"
      )
    );
  }
  function NetworkCreateForm({ node, busy, onDone }) {
    const [name, setName] = react_default.useState("cm-net");
    const [driver, setDriver] = react_default.useState("bridge");
    const [subnet, setSubnet] = react_default.useState("10.99.0.0/24");
    const [gateway, setGateway] = react_default.useState("");
    const [internal, setInternal] = react_default.useState(false);
    const [error, setError] = react_default.useState(null);
    const [working, setWorking] = react_default.useState(false);
    async function submit() {
      setWorking(true);
      try {
        const result = await jpost("/networks", {
          node: node.id,
          op: "create",
          name,
          driver,
          ...subnet ? { subnet } : {},
          ...gateway ? { gateway } : {},
          ...internal ? { internal: true } : {}
        });
        setError(null);
        onDone();
        void result;
      } catch (e) {
        setError(e.message);
      } finally {
        setWorking(false);
      }
    }
    return h(
      "div",
      { "data-cm-card": "" },
      h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "新建网络"),
      h(
        "div",
        { "data-cm-form": "" },
        field("名字", h("input", { "data-cm-input": "", value: name, onChange: (e) => setName(e.target.value) })),
        field("驱动", h(
          "select",
          { "data-cm-select": "", value: driver, onChange: (e) => setDriver(e.target.value) },
          ...["bridge", "macvlan", "ipvlan"].map((value) => h("option", { key: value, value }, value))
        )),
        field("子网", h("input", { "data-cm-input": "", value: subnet, onChange: (e) => setSubnet(e.target.value) })),
        field("网关（可选）", h("input", { "data-cm-input": "", value: gateway, onChange: (e) => setGateway(e.target.value) }))
      ),
      h(
        "div",
        { "data-cm-actions": "" },
        h(
          "label",
          { style: { display: "flex", gap: "6px", alignItems: "center", fontSize: "var(--cm-f-sm)" } },
          h("input", { type: "checkbox", checked: internal, onChange: (e) => setInternal(e.target.checked) }),
          "internal（无出站）"
        ),
        h("div", { "data-cm-grow": "" }),
        h("button", { "data-cm-btn": "", "data-primary": "", disabled: working || busy, onClick: submit }, working ? "提交中…" : "创建（会挂起）")
      ),
      error ? h("div", { "data-cm-warn": "", style: { marginTop: "8px" } }, error) : null,
      h(
        "div",
        { "data-cm-dim": "", style: { marginTop: "6px" } },
        "rootless Podman 建 macvlan/ipvlan 网络需要 CAP_NET_ADMIN（宿主上要有 root 通道）；驱动一般已在内核里。失败时错误会原样显示。"
      )
    );
  }

  // src/client/panel.js
  function Panel() {
    const [snap, setSnap] = react_default.useState(null);
    const [error, setError] = react_default.useState(null);
    const [loading, setLoading] = react_default.useState(true);
    const [view, setView] = react_default.useState("podman");
    const [podmanTab, setPodmanTab] = react_default.useState("containers");
    const [lxcTab, setLxcTab] = react_default.useState("containers");
    const [hostTab, setHostTab] = react_default.useState("interfaces");
    const [selected, setSelected] = react_default.useState(null);
    const [tab, setTab] = react_default.useState("overview");
    const [filter, setFilter] = react_default.useState("");
    const [nodeFilter, setNodeFilter] = react_default.useState(null);
    const [toast, setToast] = react_default.useState(null);
    const [busy, setBusy] = react_default.useState(false);
    const [createDraft, setCreateDraft] = react_default.useState(null);
    const [confirmDelete, setConfirmDelete] = react_default.useState(null);
    const [picked, setPicked] = react_default.useState([]);
    const [renameDraft, setRenameDraft] = react_default.useState(null);
    const [commitDraft, setCommitDraft] = react_default.useState(null);
    const alive = react_default.useRef(true);
    const [jobsOpen, setJobsOpen] = react_default.useState(false);
    const [jobState, setJobState] = react_default.useState({ jobs: [], summary: null });
    const [jobError, setJobError] = react_default.useState(null);
    const [jobTailId, setJobTailId] = react_default.useState("");
    const liveNode = snap && Array.isArray(snap.nodes) ? snap.nodes.find((item) => item.kind === "podman") || null : null;
    const liveNodeId = liveNode ? liveNode.id : "";
    const liveNodeIds = react_default.useMemo(() => {
      if (!snap || !Array.isArray(snap.nodes)) return [];
      return snap.nodes.filter((item) => item.available).map((item) => item.id);
    }, [snap]);
    const liveByNode = useStats(liveNodeIds);
    const [hostMinutes, setHostMinutes] = react_default.useState(60);
    const historyNodeId = liveNodeId || (liveNodeIds[0] || "");
    const hostHistory = useHostHistory(historyNodeId, hostMinutes);
    const [netEditing, setNetEditing] = react_default.useState("");
    const hostNet = useHostNet();
    const lxcBridges = react_default.useMemo(() => {
      const list2 = hostNet.data && hostNet.data.interfaces || [];
      return list2.filter((item) => item.type === "bridge" && item.name !== "docker0").map((item) => {
        const v4 = (item.addresses || []).filter((entry) => entry.family === "inet")[0];
        return {
          name: item.name,
          address: v4 ? v4.address + "/" + v4.prefix : "",
          state: item.state
        };
      }).sort((left, right) => {
        const rank = (name) => name === "lxcbr0" ? 0 : name === "br0" ? 1 : 2;
        const diff = rank(left.name) - rank(right.name);
        return diff !== 0 ? diff : left.name.localeCompare(right.name);
      });
    }, [hostNet.data]);
    const load = react_default.useCallback(async (force) => {
      try {
        const data = await jget("/state" + (force ? "?refresh=1" : ""));
        if (!alive.current) return;
        setSnap(data);
        setError(null);
      } catch (e) {
        if (alive.current) setError(e instanceof Error ? e : new Error(String(e)));
      } finally {
        if (alive.current) setLoading(false);
      }
    }, []);
    react_default.useEffect(() => {
      alive.current = true;
      load(false);
      let timer = null;
      const tick = () => {
        timer = setTimeout(() => {
          if (document.hidden) {
            tick();
            return;
          }
          load(false).then(tick, tick);
        }, REFRESH_MS);
      };
      tick();
      const onVisible = () => {
        if (!document.hidden) load(false);
      };
      document.addEventListener("visibilitychange", onVisible);
      return () => {
        alive.current = false;
        if (timer) clearTimeout(timer);
        document.removeEventListener("visibilitychange", onVisible);
      };
    }, [load]);
    react_default.useEffect(() => {
      if (!toast) return void 0;
      const timer = setTimeout(() => setToast(null), 5200);
      return () => clearTimeout(timer);
    }, [toast]);
    react_default.useEffect(() => {
      JOB_SINK.open = () => setJobsOpen(true);
      return () => {
        JOB_SINK.open = () => {
        };
      };
    }, []);
    react_default.useEffect(() => {
      let stopped = false;
      let timer = null;
      let hasWork = false;
      const tick = async () => {
        if (!stopped && !document.hidden) {
          try {
            const data = await jget("/jobs");
            if (!stopped && data) {
              const summary = data.summary || null;
              hasWork = Boolean(summary && summary.running + summary.queued > 0);
              setJobState({ jobs: Array.isArray(data.jobs) ? data.jobs : [], summary });
              setJobError(null);
            }
          } catch (e) {
            setJobError(e && e.message ? e.message : String(e));
          }
        }
        if (stopped) return;
        timer = setTimeout(tick, hasWork || jobsOpen ? 1500 : 8e3);
      };
      tick();
      return () => {
        stopped = true;
        if (timer) clearTimeout(timer);
      };
    }, [jobsOpen]);
    async function cancelJob(id) {
      try {
        await jpost("/jobs/" + encodeURIComponent(id) + "/cancel", {});
        setToast("已请求取消，正在收尾");
      } catch (e) {
        setToast({ bad: true, text: e && e.message ? e.message : String(e) });
      }
    }
    async function retryJob(id) {
      try {
        await jpost("/jobs/" + encodeURIComponent(id) + "/retry", {});
        setToast("已重新入队");
      } catch (e) {
        setToast({ bad: true, text: e && e.message ? e.message : String(e) });
      }
    }
    const nodes = snap ? snap.nodes : [];
    const containers = snap ? snap.containers : [];
    const networks = snap ? snap.networks : [];
    const pending = snap && snap.pending ? snap.pending : [];
    const jobSummary = jobState.summary || snap && snap.jobs || null;
    const jobsList = jobState.jobs;
    const activeJobCount = jobSummary ? jobSummary.running + jobSummary.queued : 0;
    const shown = containers.filter((container) => {
      if (nodeFilter && container.nodeId !== nodeFilter) return false;
      if (!filter.trim()) return true;
      const needle = filter.trim().toLowerCase();
      return String(container.name).toLowerCase().includes(needle) || String(container.image ?? "").toLowerCase().includes(needle) || String(container.state ?? "").toLowerCase().includes(needle);
    });
    const selectedContainer = selected ? containers.find((container) => container.nodeId === selected.node && (container.name === selected.ref || container.id === selected.ref)) ?? null : null;
    async function run(promise, successText) {
      setBusy(true);
      try {
        const result = await promise;
        if (result && result.status === "pending") {
          setToast("已挂起，等待你在下面「待确认」里点确认：" + (result.message || result.summary || ""));
        } else if (successText) {
          setToast(successText);
        }
        await load(true);
        return result;
      } catch (e) {
        setToast({ bad: true, text: e && e.message ? e.message : String(e) });
        return null;
      } finally {
        setBusy(false);
      }
    }
    async function startFromContainer(container) {
      try {
        const detail2 = await jget("/containers/" + encodeURIComponent(container.nodeId) + "/" + encodeURIComponent(container.name));
        setCreateDraft(draftFrom(container, detail2));
        setTab("create");
        setToast("已把配置填进「新建」，环境变量的值不会回填（面板只读得到键名）。");
      } catch (e) {
        setToast("读详情失败：" + (e && e.message ? e.message : String(e)));
      }
    }
    function act(container, action) {
      if (action === "delete" && !window.confirm(`删除 ${container.name}？

这会先挂起，确认后不可撤销。`)) return;
      run(jpost("/actions", { node: container.nodeId, ref: container.name, action }), `${container.name}：${action} 已发出`);
    }
    async function doRename(container, value) {
      const next = String(value ?? "").trim();
      if (!next) {
        setToast({ bad: true, text: "新名字不能空。" });
        return;
      }
      if (next === container.name) {
        setToast({ bad: true, text: "新旧名字一样，不用改。" });
        return;
      }
      setBusy(true);
      try {
        await jpost("/containers/" + encodeURIComponent(container.nodeId) + "/" + encodeURIComponent(container.name) + "/rename", { name: next });
        setRenameDraft(null);
        setSelected({ node: container.nodeId, ref: next });
        setToast({ text: "改名了：" + container.name + " → " + next });
        load(false);
      } catch (e) {
        setToast({ bad: true, text: e && e.message ? e.message : String(e) });
      } finally {
        setBusy(false);
      }
    }
    async function doCommit(container, value) {
      const image = String(value ?? "").trim();
      if (!image) {
        setToast({ bad: true, text: "要给个镜像名，比如 local/名字:日期。" });
        return;
      }
      setBusy(true);
      try {
        const result = await jpost("/containers/" + encodeURIComponent(container.nodeId) + "/" + encodeURIComponent(container.name) + "/commit", { image });
        setCommitDraft(null);
        const queued = noteJobResult(result);
        if (queued) {
          setToast({ text: queued });
        } else if (result && result.status === "pending") {
          setToast("提交已在「待确认」里挂起 —— 去页面底部点一下才真的做。");
        } else {
          setToast({ text: "已提交成镜像 " + image });
        }
        load(false);
      } catch (e) {
        setToast({ bad: true, text: e && e.message ? e.message : String(e) });
      } finally {
        setBusy(false);
      }
    }
    async function runBatch(action) {
      if (picked.length === 0) {
        setToast({ bad: true, text: "先勾几个容器。" });
        return;
      }
      setBusy(true);
      let done = 0;
      const failed = [];
      for (const key of picked) {
        const slash = key.indexOf("/");
        const node = key.slice(0, slash);
        const ref = key.slice(slash + 1);
        try {
          await jpost("/actions", { node, ref, action });
          done += 1;
        } catch (e) {
          failed.push(ref + "：" + (e && e.message ? e.message : String(e)));
        }
      }
      setBusy(false);
      setPicked([]);
      setToast({
        bad: failed.length > 0,
        text: "批量" + action + "：成了 " + done + " 个" + (failed.length ? "，失败 " + failed.length + " 个 — " + failed.slice(0, 2).join("；") : "")
      });
      load(false);
    }
    async function confirmPending(token) {
      setBusy(true);
      try {
        const result = await jpost("/actions/confirm", { token });
        const queued = noteJobResult(result && result.result);
        setToast(queued ? "已入队：" + queued : "已执行。");
        load(false);
      } catch (e) {
        setToast({ bad: true, text: e && e.message ? e.message : String(e) });
      } finally {
        setBusy(false);
      }
    }
    function cancelPending(token) {
      run(jpost("/actions/cancel", { token }), "已取消。");
    }
    function startCreate() {
      setCreateDraft(null);
      setSelected(null);
      setTab("create");
      if (view === "lxc") {
        setLxcTab("containers");
        return;
      }
      setView("podman");
      setPodmanTab("containers");
    }
    function openNodeNetworks(node) {
      setSelected(null);
      setNodeFilter(node.id);
      if (node.kind === "lxc") {
        setView("lxc");
        setLxcTab("networks");
        return;
      }
      setView("podman");
      setPodmanTab("networks");
    }
    const top = h(
      "div",
      { key: "top", "data-cm-top": "" },
      h(
        "div",
        { key: "title" },
        h("div", { "data-cm-title": "" }, "容器台"),
        h(
          "div",
          { "data-cm-sub": "" },
          loading ? "读取中…" : [
            containers.length + " 个容器 · " + networks.length + " 个网络",
            h("span", {
              key: "pending",
              "data-cm-pendingbadge": "",
              ...pending.length > 0 ? { "data-on": "" } : {}
            }, pending.length > 0 ? pending.length + " 条待确认" : " · " + pending.length + " 条待确认"),
            h("button", {
              key: "jobs",
              "data-cm-jobbadge": "",
              ...activeJobCount > 0 || jobsOpen ? { "data-on": "" } : {},
              title: "长操作（克隆 / 快照 / 导出 / 提交）在队列里跑，关掉页面也继续",
              onClick: () => setJobsOpen((open) => !open)
            }, activeJobCount > 0 ? " · " + (jobSummary.running > 0 ? jobSummary.running + " 个任务在跑" : jobSummary.queued + " 个任务排队") : " · 任务")
          ]
        )
      ),
      h(
        "div",
        { key: "nav", "data-cm-nav": "" },
        ...VIEWS.map((entry) => h("button", {
          key: entry[0],
          ...view === entry[0] ? { "data-on": "" } : {},
          onClick: () => setView(entry[0])
        }, entry[1]))
      ),
      h("div", { key: "grow", "data-cm-grow": "" }),
      h(
        "div",
        { key: "chips", "data-cm-chips": "" },
        ...nodes.filter((node) => node.kind === (view === "lxc" ? "lxc" : "podman")).map((node) => h("button", {
          key: node.id,
          "data-cm-chip": "",
          ...nodeFilter === node.id ? { "data-on": "" } : {},
          title: node.available ? `${node.kind} / ${node.transport}` : node.reason || "不可用",
          onClick: () => setNodeFilter(nodeFilter === node.id ? null : node.id)
        }, (node.available ? "● " : "○ ") + node.label))
      ),
      h("button", {
        key: "new",
        "data-cm-btn": "",
        "data-primary": "",
        onClick: startCreate
      }, "+ 新建"),
      h("button", {
        key: "refresh",
        "data-cm-btn": "",
        disabled: busy,
        onClick: () => run(load(true), "已刷新")
      }, h("span", { "data-cm-pulsedot": "" }), "刷新")
    );
    const listChildren = [];
    listChildren.push(h(
      "div",
      { key: "search", "data-cm-search": "" },
      h(
        "div",
        { "data-cm-searchwrap": "" },
        h("span", { "data-cm-sicon": "" }, h(Glyph, { name: "search", size: 14 })),
        h("input", {
          placeholder: "筛选容器 / 镜像 / 状态",
          value: filter,
          onChange: (event) => setFilter(event.target.value)
        })
      )
    ));
    const activeKind = view === "lxc" ? "lxc" : "podman";
    const kindNodes = nodes.filter((node) => node.kind === activeKind);
    const groups = [];
    for (const node of kindNodes) {
      if (nodeFilter && node.id !== nodeFilter) continue;
      const nodeContainers = shown.filter((container) => container.nodeId === node.id);
      groups.push(h(
        "div",
        { key: "g-" + node.id, "data-cm-group": "" },
        h(
          "div",
          { "data-cm-ghead": "" },
          h(Dot, { tone: node.available ? "on" : "off" }),
          h("span", null, node.label),
          h("span", { "data-cm-dim": "" }, ` ${node.kind}`),
          h("div", { "data-cm-grow": "" }),
          h("button", {
            "data-cm-btn": "",
            style: { padding: "1px 7px", fontSize: "var(--cm-f-xs)" },
            onClick: () => openNodeNetworks(node)
          }, "网络")
        ),
        node.available ? nodeContainers.length === 0 ? h("div", { "data-cm-nodehint": "" }, "（这个节点上没有容器）") : nodeContainers.map((container) => containerRow(container, node, liveByNode.get(node.id) || null)) : h(
          "div",
          { "data-cm-nodehint": "" },
          "不可用：" + (node.reason || "未知原因"),
          node.hintText ? h("div", { "data-cm-mono": "", style: { marginTop: "3px" } }, node.hintText) : null
        )
      ));
    }
    if (groups.length === 0) {
      if (loading) {
        groups.push(h(
          "div",
          { key: "skel", "data-cm-skeleton": "" },
          h("div", { key: "sk1" }),
          h("div", { key: "sk2" }),
          h("div", { key: "sk3" })
        ));
      } else {
        groups.push(h(
          "div",
          { key: "empty", "data-cm-empty": "" },
          "没有可用节点。",
          h(
            "div",
            { style: { marginTop: "10px" } },
            h("button", { "data-cm-btn": "", onClick: () => load(true) }, "重新读取")
          )
        ));
      }
    }
    if (picked.length > 0) {
      listChildren.push(h(
        "div",
        { key: "bulk", "data-cm-bulk": "" },
        h("span", { "data-cm-dim": "" }, "选了 " + picked.length + " 个"),
        h("div", { "data-cm-grow": "" }),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: () => runBatch("start") }, "启动"),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: () => runBatch("stop") }, "停止"),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: () => runBatch("restart") }, "重启"),
        h("button", { "data-cm-btn": "", onClick: () => setPicked([]) }, "清空")
      ));
    }
    listChildren.push(h("div", { key: "scroll", "data-cm-scroll": "" }, ...groups));
    const list = h("div", { key: "list", "data-cm-list": "" }, listChildren);
    const selectedNode = selected ? nodes.find((item) => item.id === selected.node) : null;
    const isLxc = Boolean(selectedNode && selectedNode.kind === "lxc");
    const containerTabs = ["overview", "logs", "files", "diagnose", "config", "terminal"];
    const nodeTabs = ["overview", "create"];
    const tabs = selectedContainer ? containerTabs : nodeTabs;
    const activeTab = tabs.includes(tab) ? tab : tabs[0];
    const tabLabels = {
      overview: "概览",
      create: "新建",
      networks: "网络",
      logs: "日志",
      config: "配置",
      snapshots: "快照",
      mounts: "挂载",
      terminal: "终端",
      files: "文件",
      diagnose: "诊断"
    };
    const detail = h(
      "div",
      { key: "detail", "data-cm-detail": "" },
      h(
        "div",
        { "data-cm-tabs": "" },
        selectedContainer ? h("button", {
          key: "back",
          "data-cm-tab": "",
          "data-cm-back": "",
          title: "回到节点视图",
          onClick: () => {
            setSelected(null);
            setTab("overview");
          }
        }, "← 全部容器") : null,
        ...tabs.map((name) => h("button", {
          key: name,
          "data-cm-tab": "",
          role: "tab",
          "aria-selected": activeTab === name ? "true" : "false",
          ...activeTab === name ? { "data-on": "" } : {},
          onClick: () => setTab(name)
        }, tabLabels[name]))
      ),
      h(
        "div",
        { "data-cm-dbody": "" },
        error && snap ? h("div", { "data-cm-warn": "", role: "status" }, "数据已过期：" + String(error)) : null,
        h(PaneBoundary, { key: activeTab, label: tabLabels[activeTab] || activeTab }, h(TabContent, { render: body }))
      )
    );
    function containerRow(container, node, live) {
      const ips = containerIps(container);
      const usage = live && live.byName ? live.byName.get(container.name) : null;
      const active = selected && selected.node === node.id && selected.ref === container.name;
      return h(
        "div",
        {
          key: node.id + "/" + container.name,
          "data-cm-row": "",
          role: "button",
          tabIndex: 0,
          "aria-pressed": active ? "true" : "false",
          ...active ? { "data-active": "" } : {},
          onClick: () => {
            setSelected({ node: node.id, ref: container.name });
            setTab("overview");
          },
          onKeyDown: (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              setSelected({ node: node.id, ref: container.name });
              setTab("overview");
            }
          }
        },
        h("input", {
          "data-cm-check": "",
          type: "checkbox",
          checked: picked.includes(node.id + "/" + container.name),
          onClick: (event) => event.stopPropagation(),
          onChange: () => {
            const key = node.id + "/" + container.name;
            setPicked((list2) => list2.includes(key) ? list2.filter((item) => item !== key) : [...list2, key]);
          }
        }),
        h(Dot, { tone: stateTone(container.state) }),
        h(
          "div",
          { "data-cm-rmain": "" },
          h("div", { "data-cm-rname": "" }, container.name),
          h(
            "div",
            { "data-cm-rmeta": "" },
            [container.state, container.image, ips.join(", ")].filter(Boolean).join(" · "),
            // 有健康检查的容器：健康时不打扰，只在「失败 / 检查中」挂一个字。
            container.health && container.health !== "healthy" ? h("span", {
              "data-cm-health": "",
              "data-tone": container.health
            }, container.health === "unhealthy" ? " 健康检查失败" : " 健康检查中") : null
          ),
          usage ? h(
            "div",
            { "data-cm-rmeta": "", "data-cm-live": "" },
            "CPU " + usage.cpuPercent.toFixed(2) + "% · 内存 " + sizeText(usage.memUsed)
          ) : null,
          h(RowBars, { usage })
        ),
        container.state === "running" ? h("button", {
          "data-cm-btn": "",
          style: { padding: "1px 7px", fontSize: "var(--cm-f-xs)" },
          disabled: busy,
          onClick: (event) => {
            event.stopPropagation();
            act(container, "stop");
          }
        }, "停") : h("button", {
          "data-cm-btn": "",
          style: { padding: "1px 7px", fontSize: "var(--cm-f-xs)" },
          disabled: busy,
          onClick: (event) => {
            event.stopPropagation();
            act(container, "start");
          }
        }, "启")
      );
    }
    function body() {
      if (error && !snap) {
        return h(
          "div",
          { "data-cm-card": "" },
          h("div", { "data-cm-warn": "" }, "读不到容器台数据：" + error),
          error && error.hint ? h("div", { "data-cm-dim": "", style: { marginTop: "6px" } }, error.hint) : null,
          h("div", { "data-cm-dim": "", style: { marginTop: "6px" } }, "刷新一次；还不行就看 DSH 日志里的 [container-manager]。")
        );
      }
      if (activeTab === "create") return createView();
      if (activeTab === "logs") return logsView();
      if (activeTab === "files") {
        if (!selectedContainer) return null;
        return h(ContainerFilesPane, {
          key: selected.node + ":" + selectedContainer.name,
          nodeId: selected.node,
          name: selectedContainer.name,
          nodeKind: selectedNode ? selectedNode.kind : "podman",
          running: selectedContainer.state === "running",
          onToast: setToast
        });
      }
      if (activeTab === "diagnose") {
        if (!selectedContainer) return null;
        return h(ContainerDiagnosePane, {
          key: selected.node + ":" + selectedContainer.name,
          nodeId: selected.node,
          name: selectedContainer.name,
          running: selectedContainer.state === "running"
        });
      }
      if (activeTab === "config") return configView();
      if (activeTab === "terminal") return terminalView();
      return overviewView();
    }
    function createView() {
      const pageKind = view === "lxc" ? "lxc" : "podman";
      const usable = nodes.filter((item) => item.available && item.kind === pageKind);
      if (usable.length === 0) {
        return h(
          "div",
          { "data-cm-card": "" },
          h("div", { "data-cm-warn": "" }, "没有可用的节点，建不了容器。"),
          h(
            "div",
            { "data-cm-dim": "", style: { marginTop: "6px" } },
            "先看「概览」里节点不可用的原因；LXC 需要先装 helper（sudo bash helper/install-helper.sh）。"
          )
        );
      }
      const preferred = selected ? usable.find((item) => item.id === selected.node) : null;
      return h(CreateContainerForm, {
        key: createDraft && createDraft.at ? "draft-" + createDraft.at : "blank",
        nodes: usable,
        networks,
        bridges: lxcBridges,
        defaultNodeId: (preferred || usable[0]).id,
        draft: createDraft,
        busy,
        onCreated: (data) => {
          const created = data && data.created ? data.created : data;
          setCreateDraft(null);
          if (created && created.name) {
            setSelected({ node: created.nodeId, ref: created.name });
            setTab("overview");
            setToast("已创建 " + created.name + (created.state ? "（" + created.state + "）" : "") + macSwapText(created.swaps));
          } else {
            setToast("已创建");
          }
          void load(true);
        }
      });
    }
    function hostCard() {
      const anyLive = [...liveByNode.values()].find((item) => item && item.value) || null;
      const host = anyLive && anyLive.value ? anyLive.value.host : null;
      if (!host || !host.ok) {
        const problem = anyLive && anyLive.problem ? anyLive.problem : "";
        return h(
          "div",
          { "data-cm-card": "" },
          h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "这台机"),
          h(
            "div",
            { "data-cm-dim": "" },
            problem ? "读不到实时占用：" + problem : "读取中…"
          )
        );
      }
      const memory = host.memory || {};
      const disks = host.disks || [];
      const load2 = host.load || {};
      const tower = disks[0] || null;
      const two = (value) => Number(value || 0).toFixed(2);
      const historyPoints = (hostHistory && Array.isArray(hostHistory.series) ? hostHistory.series : []).map((point) => Number(point.load)).filter((value) => Number.isFinite(value));
      const sparkSeries = historyPoints.length >= 2 ? historyPoints : LOAD_HISTORY.slice();
      const sparkLabel = historyPoints.length >= 2 ? (hostMinutes >= 1440 ? "24 小时" : hostMinutes >= 360 ? "6 小时" : "1 小时") + "内 " + historyPoints.length + " 点" : "这里还没攒够历史";
      return h(
        "div",
        { "data-cm-card": "" },
        h(
          "div",
          { "data-cm-ghead": "", style: { paddingLeft: 0 } },
          "这台机",
          h("div", { "data-cm-grow": "" }),
          h("span", { "data-cm-hint": "" }, sparkLabel),
          h("button", {
            "data-cm-mon-link": "",
            onClick: () => setView("monitor")
          }, "完整监控 →")
        ),
        h(
          "div",
          { "data-cm-bento": "" },
          h(
            "div",
            { key: "load", "data-cm-tile": "" },
            h(
              "div",
              { "data-cm-tilehead": "" },
              h("span", { "data-cm-tileicon": "" }, h(Glyph, { name: "activity", size: 13 })),
              "负载",
              h("div", { "data-cm-grow": "" }),
              h(
                "div",
                { "data-cm-range": "" },
                ...[["60", "1h"], ["360", "6h"], ["1440", "24h"]].map((entry) => h("button", {
                  key: entry[0],
                  "data-cm-rangeitem": "",
                  ...String(hostMinutes) === entry[0] ? { "data-on": "" } : {},
                  onClick: () => setHostMinutes(Number(entry[0]))
                }, entry[1]))
              )
            ),
            h("div", { "data-cm-big": "", key: String(load2.one) }, two(load2.one)),
            h("div", { "data-cm-tilesub": "" }, "5 分 " + two(load2.five) + " · 15 分 " + two(load2.fifteen)),
            h(HostSpark, { series: sparkSeries })
          ),
          h(
            "div",
            { key: "mem", "data-cm-tile": "" },
            h(
              "div",
              { "data-cm-tilehead": "" },
              h("span", { "data-cm-tileicon": "" }, h(Glyph, { name: "cpu", size: 13 })),
              "内存"
            ),
            h(
              "div",
              { "data-cm-big": "", key: String(memory.percent || 0) },
              String(memory.percent || 0),
              h("span", { "data-cm-bigunit": "" }, "%")
            ),
            h("div", { "data-cm-tilesub": "" }, sizeText(memory.used) + " / " + sizeText(memory.total)),
            h(Meter, { percent: memory.percent, tall: true })
          ),
          h(
            "div",
            { key: "disk", "data-cm-tile": "" },
            h(
              "div",
              { "data-cm-tilehead": "" },
              h("span", { "data-cm-tileicon": "" }, h(Glyph, { name: "disk", size: 13 })),
              "磁盘" + (tower ? " " + tower.mount : "")
            ),
            tower ? h(
              "div",
              { "data-cm-big": "", key: String(tower.percent || 0) },
              String(tower.percent || 0),
              h("span", { "data-cm-bigunit": "" }, "%")
            ) : h("div", { "data-cm-big": "" }, "—"),
            h(
              "div",
              { "data-cm-tilesub": "" },
              tower ? sizeText(tower.used) + " / " + sizeText(tower.total) : "读不到磁盘"
            ),
            tower ? h(Meter, { percent: tower.percent, tall: true }) : null
          )
        )
      );
    }
    function techBadges(node) {
      const detail2 = node.detail || {};
      if (node.kind === "podman") {
        return [
          "podman " + (detail2.version ?? "?"),
          detail2.rootless ? "rootless" : "rootful",
          detail2.networkBackend ? "net " + detail2.networkBackend : "",
          detail2.kernel ? "kernel " + detail2.kernel : "",
          detail2.cgroupVersion ? "cgroup v" + detail2.cgroupVersion : ""
        ].filter(Boolean);
      }
      return [
        "lxc " + (detail2.version ?? "?"),
        detail2.macvlan ? "macvlan 已加载" : "macvlan 未加载",
        detail2.lxcbr0 ? "lxcbr0 在" : "lxcbr0 没起"
      ].filter(Boolean);
    }
    function overviewView() {
      if (selectedContainer) return containerOverview(selectedContainer);
      return h(
        "div",
        null,
        hostCard(),
        h(
          "div",
          { "data-cm-card": "" },
          h(
            "div",
            { "data-cm-matrix": "" },
            h(InfoCell, {
              icon: "refresh",
              title: "面板",
              hint: "左侧「容器」——数据每 4 秒刷新一次。"
            }),
            h(InfoCell, {
              icon: "shield",
              title: "危险操作",
              hint: "删除容器、改网络会先挂起，在本页底部「待确认」里点确认才执行。"
            }),
            h(InfoCell, {
              icon: "wrench",
              title: "AI",
              hint: "AI 有 20 个工具，能读、能建、能改名、能提交镜像，但确认按钮只在人手里。"
            })
          )
        ),
        h(
          "div",
          { "data-cm-card": "" },
          h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "节点"),
          h(
            "div",
            { "data-cm-nodes": "" },
            nodes.map((node) => h(
              "div",
              { key: node.id, "data-cm-nodecard": "" },
              h(
                "div",
                { "data-cm-nodehead": "" },
                h(Dot, { tone: node.available ? "on" : "off" }),
                h("strong", null, node.label),
                h("span", { "data-cm-dim": "" }, node.kind + " / " + node.transport)
              ),
              node.available ? h(
                "div",
                { "data-cm-tech": "" },
                techBadges(node).map((badge, index) => h("span", { key: index, "data-cm-tip": "" }, badge))
              ) : h(
                "div",
                { "data-cm-nodehint": "" },
                node.reason || "不可用",
                node.hintText ? h("div", { "data-cm-mono": "" }, node.hintText) : null
              )
            ))
          )
        )
      );
    }
    function containerOverview(container) {
      const node = nodes.find((item) => item.id === container.nodeId);
      const liveOne = liveByNode.get(container.nodeId) || null;
      const usage = liveOne && liveOne.byName ? liveOne.byName.get(container.name) : null;
      const tone = containerTone(container);
      const exitHint = exitCodeHint(container.exitCode);
      const exitShort = exitCodeShort(container.exitCode);
      const trend = trendOf(CPU_HISTORY.get(container.nodeId + "/" + container.name));
      const isPodman = container.runtime === "podman";
      let uptime = "";
      if (container.state === "running" && container.startedAt) {
        const began = new Date(container.startedAt).getTime();
        if (Number.isFinite(began) && began > 0) {
          const seconds = Math.max(0, Math.floor((Date.now() - began) / 1e3));
          uptime = formatUptime(seconds);
        }
      }
      const heroLine = [
        usage ? usage.cpuPercent.toFixed(1) + "% CPU" : "",
        usage ? sizeText(usage.memUsed) + " / " + sizeText(usage.memLimit) : "",
        uptime ? "已运行 " + uptime : ""
      ].filter(Boolean).join("  ·  ");
      const hero = h(
        "div",
        { "data-cm-card": "", "data-cm-hero": "" },
        h(
          "div",
          { "data-cm-heroline": "" },
          h(Dot, { tone }),
          h("span", { "data-cm-statelabel": "", "data-tone": tone }, stateLabel(container.state)),
          // 退出码非 0 就直接摆在状态旁边：137 是 OOM，139 是段错误，
          // 这个数字比「异常退出」四个字有用得多。
          tone === "bad" && container.exitCode !== null && container.exitCode !== void 0 && Number(container.exitCode) !== 0 ? h(
            "span",
            { "data-cm-exitbad": "", title: exitHint || "退出码 " + container.exitCode },
            "code " + container.exitCode,
            exitShort ? h("i", { "data-cm-exitshort": "" }, exitShort) : null
          ) : null,
          h("strong", { "data-cm-heroname": "" }, container.name),
          h("div", { "data-cm-grow": "" }),
          node ? h("span", { "data-cm-dim": "" }, node.label) : null
        ),
        heroLine ? h("div", { "data-cm-herosub": "" }, heroLine) : null
      );
      const memLimited = usage && Number(usage.memLimit) > 0;
      const numbers = usage ? h(
        "div",
        { "data-cm-numbers": "" },
        h(DataTile, {
          icon: "activity",
          label: "CPU",
          value: usage.cpuPercent.toFixed(1),
          unit: "%",
          trail: trend ? h("span", { "data-cm-trend": "", "data-dir": trend.dir, title: trend.title }, trend.text) : null,
          sub: usage.cpuTime ? "累计 " + usage.cpuTime : "—"
        }),
        h(DataTile, {
          icon: "cpu",
          label: "内存",
          value: sizeText(usage.memUsed),
          sub: memLimited ? "上限 " + sizeText(usage.memLimit) + " · " + usage.memPercent.toFixed(1) + "%" : "未设上限",
          extra: memLimited ? h(Meter, { percent: usage.memPercent, tall: true }) : null
        }),
        h(DataTile, {
          icon: "boxes",
          label: "进程",
          value: String(usage.pids || 0),
          sub: usage.netIo ? "IO " + usage.netIo : "—"
        })
      ) : null;
      const health = container.health || null;
      const healthCard = !health ? null : h(
        "div",
        { "data-cm-card": "" },
        h(
          "div",
          { "data-cm-ghead": "", style: { paddingLeft: 0 } },
          "健康检查",
          h(
            "span",
            { "data-cm-health": "", "data-tone": health.status || "unknown" },
            health.status === "healthy" ? "正常" : health.status === "unhealthy" ? "失败" : health.status === "starting" ? "检查中" : "未知"
          ),
          health.failingStreak > 0 ? h("span", {
            "data-cm-dim": "",
            style: { marginLeft: "var(--cm-s2)", fontWeight: "400" }
          }, "连续失败 " + health.failingStreak + " 次") : null
        ),
        (health.log || []).length === 0 ? h("div", { "data-cm-dim": "" }, "还没有检查记录（容器刚起来时正常）。") : h(
          "div",
          { "data-cm-healthlog": "" },
          ...(health.log || []).slice(-6).reverse().map((entry, index) => h(
            "div",
            {
              key: index,
              "data-cm-healthrow": "",
              "data-tone": Number(entry.exitCode) === 0 ? "ok" : "bad"
            },
            h("span", { "data-cm-mono": "" }, entry.exitCode == null ? "—" : "exit " + entry.exitCode),
            h("span", {
              "data-cm-healthout": "",
              title: entry.output || ""
            }, entry.output || "（没有输出）")
          ))
        )
      );
      const nodeLabel = node ? node.label : container.nodeId;
      const identity = h(
        "details",
        { "data-cm-details": "" },
        h("summary", null, "身份信息"),
        kv([
          ["节点", nodeLabel + "（" + container.runtime + "）"],
          ["ID", container.id],
          ["镜像", container.image],
          ["状态", container.status],
          ["创建", container.createdText || container.created || "—"],
          ["PID", container.pid == null ? "—" : String(container.pid)],
          ["启动于", container.startedAt || "—"],
          ["退出码", container.exitCode == null ? "—" : String(container.exitCode)]
        ])
      );
      const WEB_PORTS = /* @__PURE__ */ new Set([
        80,
        443,
        3e3,
        3001,
        4e3,
        5e3,
        5001,
        5601,
        7860,
        8e3,
        8008,
        8080,
        8081,
        8088,
        8443,
        8888,
        9e3,
        9090,
        9091,
        9443
      ]);
      const networkRows = (Array.isArray(container.networks) ? container.networks : []).map((network) => typeof network === "string" ? { name: network } : network).filter((network) => network && network.name);
      const ownIp = networkRows.map((network) => network.ip).filter(Boolean)[0] || "";
      const hereHost = typeof window !== "undefined" && window.location ? window.location.hostname : "";
      const webHost = container.runtime === "lxc" ? ownIp || hereHost : hereHost || ownIp;
      const portChips = (container.ports || []).map((port, index) => {
        const hostIp = port.hostIp && port.hostIp !== "0.0.0.0" ? port.hostIp : "";
        const hostText = port.hostPort == null ? "随机" : String(port.hostPort);
        const portNo = Number(port.hostPort);
        const linkable = Boolean(webHost) && Number.isFinite(portNo) && WEB_PORTS.has(portNo);
        const scheme = portNo === 443 || portNo === 8443 || portNo === 9443 ? "https" : "http";
        const href = linkable ? scheme + "://" + webHost + ":" + portNo : "";
        return h(
          "div",
          { key: "p" + index, "data-cm-portrow": "" },
          hostIp ? h("span", { "data-cm-portpill": "", "data-muted": "" }, hostIp) : null,
          linkable ? h("a", {
            "data-cm-portpill": "",
            "data-cm-portlink": "",
            href,
            target: "_blank",
            rel: "noreferrer",
            title: "在新标签打开 " + href
          }, hostText, h("span", { "data-cm-portext": "" }, "↗")) : h("span", { "data-cm-portpill": "" }, hostText),
          h("span", { "data-cm-portarrow": "" }, "→"),
          h("span", { "data-cm-portpill": "", "data-muted": "" }, String(port.containerPort)),
          h("span", { "data-cm-portpill": "", "data-muted": "" }, String(port.protocol || "tcp"))
        );
      });
      const portsTable = (container.ports || []).length === 0 ? null : h(
        "div",
        { style: { marginTop: "var(--cm-s3)" } },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "端口"),
        h("div", { "data-cm-ports": "" }, ...portChips)
      );
      const netCard = h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "网络"),
        networkRows.length > 0 ? h("div", { "data-cm-kv": "" }, ...networkRows.flatMap((network, index) => [
          h("b", { key: "n" + index }, network.name),
          h("span", { key: "v" + index, "data-cm-mono": "" }, [network.ip, network.mac, network.gateway].filter(Boolean).join("  ") || "—")
        ])) : h("div", { "data-cm-dim": "" }, "没有网络信息。"),
        container.nics && container.nics.length > 0 ? h(
          "div",
          { style: { marginTop: "var(--cm-s3)" } },
          h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "LXC 网卡"),
          h("div", { "data-cm-mono": "" }, container.nics.map((nic) => {
            const parts = [
              nic.type + " link=" + (nic.link || "—"),
              "mac=" + (nic.hwaddr || "（未固定，每次启动可能变）"),
              "ipv4=" + (nic.ipv4 && nic.ipv4.address || "dhcp")
            ];
            if (nic.ipv6 && nic.ipv6.address) parts.push("ipv6=" + nic.ipv6.address);
            return parts.join(" ");
          }).join("\n"))
        ) : null,
        portsTable
      );
      const dailyActions = h(
        "div",
        null,
        container.state === "running" ? h("button", { "data-cm-btn": "", disabled: busy, onClick: () => act(container, "restart") }, "重启") : null,
        container.state === "paused" ? h("button", { "data-cm-btn": "", disabled: busy, onClick: () => act(container, "unpause") }, "恢复") : container.state === "running" ? h("button", { "data-cm-btn": "", disabled: busy, onClick: () => act(container, "pause") }, "暂停") : null
      );
      const minorActions = h(
        "div",
        null,
        h("button", { "data-cm-btn": "", disabled: busy, onClick: () => setRenameDraft({ name: container.name, value: container.name }) }, "改名"),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: () => setCommitDraft({ name: container.name, value: stampName(container.name) }) }, "存成镜像")
      );
      const dangerActions = h(
        "div",
        null,
        h("button", { "data-cm-btn": "", "data-danger": "", disabled: busy, onClick: () => setConfirmDelete(container.name) }, "删除")
      );
      const actionsCard = h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "操作"),
        h(
          "div",
          { "data-cm-actions": "" },
          h("span", { "data-cm-dim": "", style: { minWidth: "2.6em" } }, "日常"),
          dailyActions
        ),
        h(
          "div",
          { "data-cm-actions": "" },
          h("span", { "data-cm-dim": "", style: { minWidth: "2.6em" } }, "次要"),
          minorActions
        ),
        h(
          "div",
          { "data-cm-dangerzone": "" },
          h("span", { "data-cm-dim": "", style: { minWidth: "2.6em" } }, "危险"),
          dangerActions,
          h("span", { "data-cm-dim": "" }, "删除不可撤销，数据卷不会自动清")
        ),
        confirmDelete === container.name ? h(
          "div",
          { "data-cm-warn": "", style: { display: "flex", gap: "var(--cm-s2)", alignItems: "center", flexWrap: "wrap" } },
          h("span", null, "删除 " + container.name + " 不可撤销，数据卷不会自动清。"),
          h("button", {
            "data-cm-btn": "",
            "data-danger": "",
            disabled: busy,
            onClick: () => {
              setConfirmDelete(null);
              act(container, "delete");
            }
          }, "确认挂起删除"),
          h("button", { "data-cm-btn": "", disabled: busy, onClick: () => setConfirmDelete(null) }, "算了")
        ) : null,
        renameDraft && renameDraft.name === container.name ? h(
          "div",
          { "data-cm-formrow": "" },
          h("input", {
            "data-cm-input": "",
            value: renameDraft.value,
            placeholder: "新名字",
            onChange: (event) => setRenameDraft({ name: container.name, value: event.target.value }),
            onKeyDown: (event) => {
              if (event.key === "Enter") doRename(container, renameDraft.value);
            }
          }),
          h("button", { "data-cm-btn": "", "data-primary": "", disabled: busy, onClick: () => doRename(container, renameDraft.value) }, "改名"),
          h("button", { "data-cm-btn": "", onClick: () => setRenameDraft(null) }, "算了")
        ) : null,
        commitDraft && commitDraft.name === container.name ? h(
          "div",
          { "data-cm-formrow": "" },
          h("input", {
            "data-cm-input": "",
            value: commitDraft.value,
            placeholder: "镜像名，比如 local/名字:日期",
            onChange: (event) => setCommitDraft({ name: container.name, value: event.target.value }),
            onKeyDown: (event) => {
              if (event.key === "Enter") doCommit(container, commitDraft.value);
            }
          }),
          h("button", { "data-cm-btn": "", "data-primary": "", disabled: busy, onClick: () => doCommit(container, commitDraft.value) }, "提交（会先挂起）"),
          h("button", { "data-cm-btn": "", onClick: () => setCommitDraft(null) }, "算了")
        ) : null
      );
      return h(
        "div",
        null,
        hero,
        numbers,
        healthCard,
        identity,
        netCard,
        actionsCard,
        isPodman ? h(LimitsCard, { container, node, busy }) : null,
        node && node.kind === "lxc" ? h(LxcCloneCard, { container: { nodeId: node.id, name: container.name }, onToast: setToast }) : null,
        h(ContainerMore, { container, node })
      );
    }
    function containerNetworksView(kind) {
      const pool = nodes.filter((item) => item.kind === kind);
      const inPool = (id) => Boolean(id) && pool.some((item) => item.id === id);
      const nodeId = inPool(selected && selected.node) ? selected.node : inPool(nodeFilter) ? nodeFilter : pool[0] ? pool[0].id : null;
      const node = nodes.find((item) => item.id === nodeId) ?? null;
      const list2 = networks.filter((network) => !nodeId || network.nodeId === nodeId);
      const isLxc2 = kind === "lxc";
      return h(
        "div",
        null,
        h(
          "div",
          { "data-cm-card": "" },
          h(
            "div",
            { "data-cm-ghead": "", style: { paddingLeft: 0 } },
            node ? `${node.label} 的网络` : "网络"
          ),
          list2.length === 0 ? h("div", { "data-cm-dim": "" }, isLxc2 ? "还没有 lxcbr0（在下面点一次「启用 lxcbr0」）。" : "还没有网络。") : list2.map((network) => h(
            "div",
            { key: network.nodeId + "/" + network.name, style: { padding: "8px 0", borderTop: "1px solid var(--cm-line)" } },
            h(
              "div",
              { style: { display: "flex", gap: "8px", alignItems: "center" } },
              h("strong", null, network.name),
              h("span", { "data-cm-dim": "" }, network.driver),
              h("div", { "data-cm-grow": "" }),
              network.driver !== "bridge" || node?.kind === "podman" ? h("button", {
                "data-cm-btn": "",
                "data-danger": "",
                disabled: busy,
                onClick: () => run(jpost("/networks", { node: network.nodeId, op: "remove", name: network.name }), "删除已挂起")
              }, "删除") : null
            ),
            h(
              "div",
              { "data-cm-dim": "", "data-cm-mono": "" },
              [network.subnet, network.gateway ? "gw " + network.gateway : "", `${(network.containers ?? []).length} 个容器`].filter(Boolean).join("  ")
            ),
            (network.containers ?? []).length > 0 ? h(
              "div",
              { "data-cm-dim": "", "data-cm-mono": "", style: { marginTop: "2px", fontSize: "var(--cm-f-xs)" } },
              (network.containers ?? []).map((item) => item.name + (item.ips && item.ips.length ? " " + item.ips[0] : "")).join(" · ")
            ) : null
          ))
        ),
        !isLxc2 && node ? h(NetworkCreateForm, { node, busy, onDone: () => run(load(true), "网络操作已挂起") }) : null,
        isLxc2 && node ? (() => {
          const nat = lxcBridges.find((item) => item.name === "lxcbr0") || null;
          return h(
            "div",
            { "data-cm-card": "" },
            h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "LXC 的默认网络"),
            h(
              "div",
              { "data-cm-dim": "", style: { marginBottom: "8px" } },
              "LXC 默认走 NAT（lxcbr0，10.0.3.0/24）：容器拿内网地址，出网由宿主转发，跟宿主网段隔离。"
            ),
            h(
              "div",
              { "data-cm-kv": "" },
              h("b", null, "lxcbr0"),
              h("span", { "data-cm-mono": "" }, nat ? (nat.address || "10.0.3.1/24") + (nat.state === "up" ? " · 已启用" : " · 未启用") : "还没启用")
            ),
            h(
              "div",
              { "data-cm-dim": "", style: { marginTop: "12px", lineHeight: "1.7" } },
              h("b", null, "要桥接得自己建桥。"),
              " 上面这套 NAT 归插件管，能替你建、替你修。想跟宿主同网段，得你先在「宿主网络 → 网卡 → ＋ 新建连接」",
              "里建一块 ",
              h("code", null, "bridge"),
              " 类型的连接 —— 插件不会替你在宿主上建桥，",
              "也不会把物理网卡插进去（那会断你自己的网）。桥建好之后，新建容器时的网桥下拉里就能选到它。"
            ),
            h(
              "div",
              { "data-cm-actions": "", style: { marginTop: "10px" } },
              h("button", {
                "data-cm-btn": "",
                disabled: busy,
                onClick: () => run(jpost("/networks", { node: node.id, op: "create", name: "lxcbr0", subnet: "10.0.3.0/24", gateway: "10.0.3.1" }), "已写入 lxc-net 配置并重启（若失败看提示）")
              }, nat ? "重建 lxcbr0" : "启用 lxcbr0")
            )
          );
        })() : null
      );
    }
    function logsView() {
      if (!selectedContainer) return h("div", { "data-cm-empty": "" }, "先在左边选一个容器。");
      return h(LogsPane, { container: selectedContainer });
    }
    function terminalView() {
      if (!selectedContainer) return h("div", { "data-cm-empty": "" }, "先在左边选一个容器。");
      if (selectedContainer.state !== "running") {
        return h(
          "div",
          { "data-cm-card": "" },
          h("div", { "data-cm-warn": "" }, "容器没在跑，进不去终端。"),
          h("div", { "data-cm-hintbox": "" }, "先在「概览」里启动它，再回来开终端。")
        );
      }
      if (selectedNode && selectedNode.transport === "ssh") {
        return h(
          "div",
          { "data-cm-card": "" },
          h("div", { "data-cm-warn": "" }, "远端 SSH 节点的终端暂未开放。"),
          h("div", { "data-cm-hintbox": "" }, "当前终端通道只支持本机 Podman 与 LXC，避免误连本机同名容器。")
        );
      }
      return h(TerminalPane, {
        key: selectedContainer.nodeId + "/" + selectedContainer.name,
        nodeId: selectedContainer.nodeId,
        name: selectedContainer.name
      });
    }
    function configView() {
      if (selectedContainer) {
        if (selectedContainer.runtime === "podman") {
          return h(PodmanConfigPane, { container: selectedContainer });
        }
        return h(LxcConfigShell, { container: selectedContainer, bridges: lxcBridges, onToast: setToast });
      }
      return h(
        "div",
        { "data-cm-card": "" },
        h("div", { "data-cm-ghead": "", style: { paddingLeft: 0 } }, "容器台配置"),
        h("pre", { "data-cm-pre": "" }, JSON.stringify(snap ? snap.config : {}, null, 2)),
        h(
          "div",
          { "data-cm-dim": "", style: { marginTop: "6px" } },
          "配置文件在 ~/.dsh-next/container-manager/config.json。确认策略、TTL、日志开关都在那里。"
        )
      );
    }
    const pendingDrawer = pending.length === 0 ? null : h(
      "div",
      { "data-cm-pending": "" },
      h("div", { "data-cm-phead": "" }, `待确认（${pending.length}）`, h("span", { "data-cm-dim": "", style: { fontWeight: "400" } }, "危险操作在执行前卡在这里")),
      ...pending.map((item) => h(
        "div",
        { key: item.token, "data-cm-prow": "" },
        h(
          "div",
          { "data-cm-psummary": "" },
          h("div", null, item.summary),
          h("div", { "data-cm-pexpiry": "" }, `${item.kind} · ${item.node}${item.target ? " · " + item.target : ""} · ${expiryText(item.expiresAt)}`),
          planBlock(item.plan)
        ),
        h("button", { "data-cm-btn": "", "data-primary": "", disabled: busy, onClick: () => confirmPending(item.token) }, "确认"),
        h("button", { "data-cm-btn": "", disabled: busy, onClick: () => cancelPending(item.token) }, "取消")
      ))
    );
    const jobRow = (job) => h(
      "div",
      { key: job.id, "data-cm-jrow": "" },
      h(
        "div",
        { "data-cm-jmain": "" },
        h("div", { "data-cm-jlabel": "", title: job.label }, job.label),
        h("div", { "data-cm-jmeta": "" }, [
          job.kind,
          job.node,
          job.startedAt ? "开始 " + jobClock(job.startedAt) : "排队中",
          job.status === "failed" && job.error ? job.error : "",
          job.status === "running" && job.progress && job.progress.note ? job.progress.note : "",
          job.status !== "failed" && job.tail && job.tail.length > 0 && job.status !== "running" ? job.tail[job.tail.length - 1] : ""
        ].filter(Boolean).join(" · "))
      ),
      h("span", { "data-cm-jstate": "", "data-tone": job.status }, JOB_STATE_TEXT[job.status] || job.status),
      job.status === "running" || job.status === "queued" ? h("button", { "data-cm-btn": "", disabled: busy, onClick: () => cancelJob(job.id) }, "取消") : job.status === "failed" || job.status === "interrupted" ? h("button", { "data-cm-btn": "", disabled: busy, onClick: () => retryJob(job.id) }, "重试") : null,
      h("button", {
        "data-cm-btn": "",
        onClick: () => setJobTailId(jobTailId === job.id ? "" : job.id)
      }, jobTailId === job.id ? "收起输出" : "输出")
    );
    const jobDrawer = !jobsOpen ? null : h(
      "div",
      { "data-cm-jobs": "" },
      h(
        "div",
        { "data-cm-jhead": "" },
        "任务（" + jobsList.length + "）",
        jobError ? h("span", { "data-cm-warn": "" }, "读取失败：" + jobError) : null,
        h(
          "span",
          { "data-cm-dim": "", style: { fontWeight: "400" } },
          activeJobCount > 0 ? "长操作在地板上排队，刷新页面不会打断它" : "现在没有在跑的任务"
        ),
        h("div", { "data-cm-grow": "" }),
        h("button", { "data-cm-btn": "", onClick: () => setJobsOpen(false) }, "收起")
      ),
      jobsList.length === 0 ? h("div", { "data-cm-empty": "" }, "还没有任务。克隆、快照、导出、提交镜像这类会跑几分钟的操作都会落到这里。") : null,
      ...jobsList.slice(0, 12).map(jobRow),
      jobTailId && jobsList.some((job) => job.id === jobTailId) ? h(
        "pre",
        { key: "tail", "data-cm-pre": "", "data-cm-jtail": "" },
        (jobsList.find((job) => job.id === jobTailId).tail || []).join("\n") || "（还没有输出）"
      ) : null
    );
    const toastView = toast ? h("div", { "data-cm-toast": "", role: toast && toast.bad ? "alert" : "status", "aria-live": "polite", ...toast && toast.bad ? { "data-bad": "" } : {} }, toast && toast.text ? t(toast.text) : t(String(toast))) : null;
    const podmanNode = nodes.find((item) => item.kind === "podman") || null;
    const podmanNodeId = podmanNode ? podmanNode.id : liveNodeId;
    const lxcNode = nodes.find((item) => item.kind === "lxc") || null;
    const lxcNodeId = lxcNode ? lxcNode.id : null;
    const projectsView = h(ProjectsPane, {
      key: "projects",
      onPending: () => {
        load(false);
      },
      onOpenContainer: (nodeId, ref) => {
        setView("podman");
        setPodmanTab("containers");
        setSelected({ node: nodeId, ref });
        setTab("overview");
      }
    });
    const pageTabs = view === "capability" || view === "monitor" ? [] : view === "lxc" ? LXC_TABS : view === "host" ? HOST_TABS : PODMAN_TABS;
    const pageTab = view === "capability" ? "report" : view === "monitor" ? "overview" : view === "lxc" ? lxcTab : view === "host" ? hostTab : podmanTab;
    const setPageTab = view === "lxc" ? setLxcTab : view === "host" ? setHostTab : setPodmanTab;
    function subTabBar() {
      if (view === "activity" || view === "capability" || view === "monitor") return null;
      return h(
        "div",
        { "data-cm-tabs": "", "data-cm-subtabs": "" },
        ...pageTabs.map((entry) => h("button", {
          key: entry[0],
          "data-cm-tab": "",
          ...pageTab === entry[0] ? { "data-on": "" } : {},
          onClick: () => setPageTab(entry[0])
        }, entry[1]))
      );
    }
    const listPage = (view === "podman" || view === "lxc") && pageTab === "containers";
    let bodyPane = null;
    if (view === "podman") {
      if (pageTab === "projects") bodyPane = projectsView;
      else if (pageTab === "images") bodyPane = h(ImagesPane, { nodeId: podmanNodeId, onToast: setToast, onPending: () => {
        load(false);
      } });
      else if (pageTab === "volumes") bodyPane = h(VolumesPane, { nodeId: podmanNodeId, onToast: setToast, onPending: () => {
        load(false);
      } });
      else if (pageTab === "networks") bodyPane = containerNetworksView("podman");
      else if (pageTab === "pods") bodyPane = h(PodsPane, { nodeId: podmanNodeId, onToast: setToast, onPending: () => {
        load(false);
      } });
      else if (pageTab === "secrets") bodyPane = h(SecretsPane, { nodeId: podmanNodeId, onToast: setToast });
      else if (pageTab === "quadlet") bodyPane = h(QuadletPane, { nodeId: podmanNodeId, onToast: setToast });
    } else if (view === "lxc") {
      if (pageTab === "images") bodyPane = h(LxcImagesPane, { nodeId: lxcNodeId, onToast: setToast, onPending: () => {
        load(false);
      } });
      else if (pageTab === "networks") bodyPane = containerNetworksView("lxc");
      else if (pageTab === "storage") bodyPane = h(LxcStoragePane, { nodeId: lxcNodeId, onToast: setToast });
      else if (pageTab === "backup") {
        bodyPane = h(LxcBackupPane, {
          nodeId: lxcNodeId,
          containers: containers.filter((container) => container.nodeId === lxcNodeId),
          onToast: setToast,
          onPending: () => {
            load(false);
          }
        });
      }
    } else if (view === "monitor") {
      bodyPane = h(SystemMonitorPane, {
        nodes,
        workloads: containers,
        liveByNode,
        hostHistory,
        hostMinutes,
        onChangeMinutes: setHostMinutes,
        onOpenWorkload: (nodeId, ref, kind) => {
          setView(kind === "lxc" ? "lxc" : "podman");
          if (kind === "lxc") setLxcTab("containers");
          else setPodmanTab("containers");
          setSelected({ node: nodeId, ref });
          setTab("overview");
        },
        onOpenHostNet: (subTab) => {
          setView("host");
          setHostTab(subTab || "interfaces");
        },
        onToast: setToast
      });
    } else if (view === "capability") {
      bodyPane = h(CapabilityPane, { nodes, onToast: setToast });
    } else if (view === "host") {
      bodyPane = pageTab === "interfaces" ? h(HostInterfacesView, { hostNet, busy, run, editing: netEditing, onEdit: setNetEditing }) : pageTab === "routes" ? h(HostRoutesView, { hostNet }) : pageTab === "dns" ? h(HostDnsView, { hostNet, busy, run }) : pageTab === "firewall" ? h(FirewallPane, { onToast: setToast }) : h(DiagnosePane, {});
    } else {
      bodyPane = h(ActivityPane, {});
    }
    let content = null;
    if (listPage) {
      content = h(
        "div",
        { key: "list-" + view, "data-cm-stack": "" },
        h("div", { "data-cm-subbar": "" }, subTabBar()),
        h("div", { "data-cm-body": "" }, list, detail)
      );
    } else {
      content = h(
        "div",
        { key: view + "-" + pageTab, "data-cm-stack": "" },
        h("div", { "data-cm-subbar": "" }, subTabBar()),
        h(
          "div",
          { "data-cm-detail": "" },
          h("div", { "data-cm-dbody": "" }, h(PaneBoundary, { key: pageTab, label: pageTab }, bodyPane))
        )
      );
    }
    return h(
      PaneBoundary,
      { label: "容器台" },
      h(
        "div",
        { "data-cm-page": "" },
        top,
        content,
        toastView,
        jobDrawer,
        pendingDrawer
      )
    );
  }

  // src/client/index.js
  var index_default = {
    inject: ["slots"],
    apply(ctx) {
      const style = document.createElement("style");
      style.setAttribute("data-plugin-css", "dsh-container-manager");
      style.textContent = client_default;
      document.head.appendChild(style);
      ctx.effect(() => () => style.remove(), "dsh-container-manager: 面板样式");
      const slots = (typeof ctx.get === "function" ? ctx.get("slots") : void 0) || ctx.slots;
      if (!slots) return;
      slots.inject("main", () => slots.register({
        name: "main",
        key: PANEL_ID
      }, Panel));
      slots.inject("sidebar.panellist", () => slots.register({
        name: "sidebar.panellist",
        id: PANEL_ID,
        order: 12,
        label: () => "容器"
      }, ContainerIcon));
    }
  };
  return __toCommonJS(index_exports);
})();
    return __cmPlugin.default || __cmPlugin;
  },
});
