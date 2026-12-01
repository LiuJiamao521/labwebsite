# Huang Lab · 厦门大学黄佳良实验室网站

重新设计的实验室网站。视觉方向以厦大蓝为核心，参考了校内容站点的信息组织方式（首页、研究方向、导师、成员、成果、工具、新闻、招聘），但重新设计了版式、配色与交互。

网站是纯静态站点：HTML + CSS + 原生 JavaScript，无前端框架、无外部 CDN 依赖。字体、图片、图标都存放在本地。

## 本地预览

```bash
cd /data/docker/Huanglab_sls
python3 -m http.server 8080
# 打开 http://localhost:8080
```

也可以直接双击 `index.html` 预览，但使用本地服务器体验更完整。

## 页面结构

| 文件 | 页面 | 导航 |
| --- | --- | --- |
| `index.html` | 首页 | Main Page |
| `research.html` | 研究方向 | Research |
| `about.html` | 课题组长介绍 | About PI |
| `team.html` | 团队成员 | Team |
| `publications.html` | 论文成果 | Publications |
| `tools.html` | 工具与资源 | Tools |
| `news.html` | 新闻动态 | News |
| `join.html` | 招聘 | Join US |

根目录的 HTML 是构建产物，**不要直接改根目录 HTML**。请修改 `src/` 下的源文件，然后重新构建。

```text
├── src/
│   ├── partials/       # 页头、页脚（全站共用）
│   │   ├── header.html
│   │   └── footer.html
│   └── pages/          # 各页面源文件
│       ├── index.html
│       ├── research.html
│       ├── about.html
│       ├── team.html
│       ├── publications.html
│       ├── tools.html
│       ├── news.html
│       └── join.html
├── assets/
│   ├── css/style.css   # 设计变量、组件、响应式样式
│   ├── js/main.js      # 移动端菜单、滚动动画、论文筛选
│   ├── fonts/          # 本地字体
│   └── images/         # 图片
├── build.mjs           # 零依赖构建脚本
├── package.json
└── *.html              # 构建产物
```

## 修改内容

### 改导航、页脚

编辑 `src/partials/header.html` / `src/partials/footer.html`，所有页面会同步更新。导航的当前页高亮由构建脚本根据 `<body data-page="...">` 自动处理。

### 改页面文字

编辑 `src/pages/` 里对应页面的 HTML。页面语言保持“英文内容用英文、中文内容用中文”的方式；中文段落使用了 `.zh` 类，方便后续统一调整字体。

### 改颜色和字体

所有设计变量集中在 `assets/css/style.css` 顶部：

```css
:root {
  --blue: #00539b;   /* 厦大蓝 */
  --navy: #061d38;   /* 深海军蓝 */
  --cyan: #17a6b5;   /* 辅助色 */
  --gold: #e5b15c;   /* 点缀色 */
  ...
}
```

页面主标题使用 `Newsreader`（衬线），正文使用 `Manrope`（无衬线）；中文自动回退到系统 CJK 字体。

### 添加论文/新闻/成员

直接复制对应页面里的 `article` / `a` 结构即可：

- 论文：复制 `pub-row`，修改 `data-year`、期刊、作者和 DOI。年份筛选按钮在 `.filter-tabs` 中。
- 新闻：复制 `archive-item`，修改日期、分类、标题和摘要。
- 成员：复制 `member-card`，修改姓名、角色、研究方向和学历信息。

### 替换图片

图片放在 `assets/images/`，建议保持以下规格：

- 团队大合照：1600px 宽，JPG
- PI 肖像：竖版，约 3:4
- 研究示意图：横版，约 1.6:1
- Logo：使用 `wordmark-dark.png`（浅色页头）和 `logo-light.png`（深色页脚）

## 构建

需要 Node.js 18+，没有第三方依赖：

```bash
node build.mjs
# 或
npm run build
```

构建脚本会把页头/页脚注入每个页面、标记当前导航，并写入根目录。

## 发布

将整个目录（或构建产物 + `assets/`）上传到任意静态托管即可：

- 学校/学院服务器（Nginx、Apache）
- GitHub Pages
- Vercel / Netlify / Cloudflare Pages

Nginx 最小配置示例：

```nginx
server {
    listen 80;
    server_name example.xmu.edu.cn;
    root /data/docker/Huanglab_sls;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

## 上传到 GitHub

根目录的 HTML 是构建产物，可以直接提交；这样 GitHub Pages 不需要再跑构建。

### 1. 初始化仓库并提交

```bash
cd /data/docker/Huanglab_sls
git init -b main

# 第一次使用时设置提交身份（建议使用仓库级配置）
git config user.name "Your Name"
git config user.email "you@example.com"

git add .
git commit -m "Redesign Huang Lab website"
```

### 2. 在 GitHub 创建空仓库

在 GitHub 上新建仓库（不要勾选 README / .gitignore / license），例如 `huanglab-website`。

如果只是内部预览、图片和联系方式还没准备好公开，建议先建 **Private** 仓库。
注意：GitHub Pages 从私有仓库发布需要 GitHub Pro/Team；如果要用免费 Pages，可以建 Public 仓库，或改用 Netlify / Cloudflare Pages 连接私有仓库。

### 3. 关联远程仓库并推送

使用 SSH：

```bash
git remote add origin git@github.com:<你的用户名>/huanglab-website.git
git push -u origin main
```

第一次用 SSH 需要先把公钥加到 GitHub：

```bash
ssh-keygen -t ed25519 -C "you@example.com"
cat ~/.ssh/id_ed25519.pub
# GitHub → Settings → SSH and GPG keys → New SSH key
ssh -T git@github.com
```

或者使用 HTTPS + Personal Access Token：

```bash
git remote add origin https://github.com/<你的用户名>/huanglab-website.git
git push -u origin main
# 用户名填 GitHub 用户名，密码填 PAT（需要 repo 权限）
```

### 4. 开启 GitHub Pages

仓库 → **Settings → Pages**：

- Source: **Deploy from a branch**
- Branch: **main**
- Folder: **/ (root)**
- 保存后等待 1–2 分钟

访问地址：

```text
https://<你的用户名>.github.io/huanglab-website/
```

站点内部全部使用相对路径，因此放在 `/<repo>/` 子路径下也能正常工作。`.nojekyll` 已添加，避免 Jekyll 处理静态文件。

## 内容说明

- 当前内容是**代表性示例**，取自原网站（huanglab.xmu.edu.cn）的公开信息：团队成员、论文、新闻、项目、工具介绍等。正式上线前请核对并替换为最新完整名单。
- 论文 DOI 和工具链接指向公开页面；上线前建议再检查一次外链有效性。
- 团队照片和 PI 肖像来自原实验室网站，仅用于本次改版。如果图片更新，直接替换 `assets/images/` 中同名文件即可。
- 页面已做基础可访问性处理：跳转链接、键盘菜单、`inert` 移动菜单、语义化标题、图片 alt、WCAG AA 对比度、`prefers-reduced-motion` 支持。

## 设计说明

- 配色：厦大蓝 `#00539b` + 深海军蓝 `#061d38`，以青蓝 `#17a6b5` 和暖金 `#e5b15c` 作研究内容的视觉提示。
- 字体：Newsreader（英文展示标题）+ Manrope（正文）+ 系统中文字体。
- 布局：12 列栅格思路、杂志式大标题、深色研究工具区、卡片化成果/成员/新闻，移动端单列自适应。
- 交互：滚动入场、论文按年份筛选、粘性导航、移动端全屏菜单、轻量悬停动效。
