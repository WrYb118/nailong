/* ==========================================================================
   全站内容配置
   --------------------------------------------------------------------------
   日常只需要改这一个文件：上面改个人信息，下面往 ASSIGNMENTS 里加作业。
   文件保存后刷新页面即可，无需任何构建命令。
   ========================================================================== */

/* ---------------- 1. 个人信息 ---------------- */

const SITE = {
  // 显示的名字（中文名或昵称都行），现在先用 GitHub 用户名占位，改成本名即可
  name: "王睿毅",

  // GitHub 用户名：头像、主页链接都靠它
  // 头像会自动从 https://github.com/WrYb118.png 拉取
  handle: "WrYb118",

  // 一句话身份
  tagline: "人工智能 · 2662404046",

  // 自我介绍，两三句即可
  bio: "这里记录我用 AI agent 做东西的过程",

  // 自定义头像地址，留空则自动使用 GitHub 头像；再失败就显示姓名首字
  avatar: "",

  // 顶部导航右侧的链接，可自行增删
  links: [
    { label: "GitHub", url: "https://github.com/WrYb118" },
  ],
};

/* ---------------- 2. 方向清单 ---------------- */
/* key 用短英文，name 是页面上显示的名字，color 是这类记录在时间线上的圆点颜色。
   叫 course 只是历史原因，页面上统一显示为「方向」，不一定真是课程。 */

const COURSES = {
  web: { name: "前端实验", color: "#2C4A7C" },
  ai: { name: "AI 工具", color: "#7A4E2D" },
  deploy: { name: "部署运维", color: "#2F6B57" },
};

/* ---------------- 3. 记录列表 ---------------- */
/*
   每条记录的字段（除 id / course / title / date 外都可省略）：

   id       唯一标识，随意但别重复
   course   对应上面 COURSES 的 key
   title    这条记录的标题
   date     日期 YYYY-MM-DD，时间线按它倒序排列
   summary  一句话说明：想做什么、结果如何
   tags     标签数组
   grade    评分或自评（可选，显示为角标）
   repo     源码仓库链接（可选）
   files    附件数组，每项 { label, url }
            url 指向 files/ 目录下的文件，例如 "files/log-002.pdf"
            url 也可以填外链，比如网盘或在线文档
*/

const ASSIGNMENTS = [
  {
    id: "log-005",
    course: "ai",
    title: "汉化工坊 · AI 字幕自动化",
    date: "2026-12-29",
    summary: "外文视频变中文字幕：OCR / Whisper 识别 → LLM 翻译审校 → 按说话节奏对轴 → 导出 SRT / VTT / ASS。",
    tags: ["FastAPI", "Whisper", "OCR", "AI 翻译"],
    repo: "https://github.com/WrYb118/roast-studio",
    files: [
      { label: "在线体验", url: "https://wryb118.github.io/roast-studio/" },
      { label: "下载 Windows 版", url: "https://github.com/WrYb118/roast-studio/releases/latest" },
    ],
  },
  {
    id: "log-004",
    course: "web",
    title: "KOKO-1",
    summary: "基于minimind训练的小语言模型",
    date: "2026-12-5",
    tags: ["MiniMind", "64M", "LoRA", "本地推理"],
    // 卡片右下角的聊天入口（icon 写 chat 就用聊天气泡图标）
    files: [{ label: "进入聊天", url: "chat.html", icon: "chat" }],
  },
  {
    id: "log-003",
    course: "web",
    title: "更新：为网站添加夜间模式",
    date: "2026-12-4",
    summary: "黑暗中似乎隐藏着什么",
    egg: { text: "shrinereport.xyz/[result]", url: "egg.html" },
    tags: ["WorkBuddy", "HTML", "CSS"],
  },

  {
    id: "log-002",
    course: "ai",
    title: "从零写一个 MLP，把参数学习的过程画出来",
    date: "2026-11-17",
    summary: "照着课件 15–16 节，实现实时可视化：决策边界、损失曲线、网络权重、参数矩阵。",
    tags: ["神经网络", "反向传播", "Canvas", "无框架"],
    files: [{ label: "打开实验台", url: "mlp.html" }],
  },
  {
    id: "log-001",
    course: "web",
    title: "搭建此网站",
    date: "2026-10-18",
    tags: ["WorkBuddy", "HTML", "CSS"],
  },
];

/* ---------------- 4. 页面小 tips ---------------- */
/*
   页面顶部那条提示语，每次刷新随机显示一条，且不会连续两次重复。
   想加就往后加，想改就直接改文字，只有一条时它会固定显示那一条。
*/

const TIPS = [
  "按 Ctrl + F5 以查看更多tips。",
  "我是奶龙，我才是奶龙！",
  "现在AI的发展速度令人惊叹，照这样发展下去，人类马上就要进入2027年了。",
  "Fixations Toward the Stars",
  "commit 只是本地存档，push 才真正把内容传到 GitHub。",
  "按 F12 打开开发者工具，Console 里的红色报错通常就是问题所在。",
  "奶龙为什么会笑？",
  "把浏览器窗口拖窄试试——这个站是按手机宽度适配过的。",
  "右上角那颗月亮是夜间模式——点一下，黑会从按钮那里慢慢铺满整页。",
  "点击查询好感度",
];
