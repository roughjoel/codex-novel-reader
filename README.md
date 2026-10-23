# Codex 风格小说阅读器——上班摸鱼看小说

参照 Codex 聊天界面制作的单页阅读器，支持 Windows 独立桌面版。

## 功能

- PDF 原版连续翻页，EPUB 章节与插图解析，TXT / Markdown 文字阅读。
- 小说目录、书籍和分卷逐级折叠，目录搜索与章节跳转。
- 本地书架、阅读进度、书签和笔记。
- 工作对话样式、可滚动的项目分析正文；向下滚动可将蓝色阅读区完全移出视野。
- 字号、字体、行距、阅读背景及展开阅读区。
- 导入的书籍仅在本机处理，不上传文件。

## 运行网页版

需要 Node.js 22 或更新版本，以及系统 `tar` 命令。首次准备依赖时需要联网。

```sh
npm run setup
npm start
```

打开终端显示的 `http://127.0.0.1:4173`。也可以运行 `node server.mjs`，或者在 Windows 双击 `启动阅读器.cmd`。

请使用 HTTP 服务，直接双击 HTML 不支持 ES 模块和 PDF Worker。

## 构建 Windows 桌面版

在 Windows x64 上完成依赖准备后运行：

```sh
npm run build:desktop
```

脚本从 Electron 官方发行获取已锁定版本的运行时，并验证 SHA-256。输出位于项目同级的 `小说阅读器` 文件夹，双击 `小说阅读器.exe` 使用。请保留整个输出文件夹。

桌面版无需浏览器、登录或启动本地 HTTP 服务。页面和阅读组件随程序打包，书架及进度与网页版各自独立保存。

仅同步页面到已经构建的桌面版：

```sh
npm run update:desktop
```

重新打开桌面应用后生效。

## 使用

点击「打开书籍」、底部加号，或拖入 PDF、EPUB、TXT、Markdown 文件。目录图标收起整个侧栏，书名与分卷箭头逐级折叠。阅读区内部滚动阅读；在蓝色区域外滚动可以移动整个对话。

底部「帮我批准」保留添加书签的功能。输入框可以保存本地阅读笔记。模型样式按钮打开阅读设置。

快捷键：Ctrl+O 导入；Alt+左右箭头切换章节或 PDF 页面；Ctrl+Enter 保存笔记；Esc 退出展开阅读。

支持未受 DRM 保护的 EPUB；TXT 支持 UTF-8 与 GB18030。Markdown 以纯文字显示。单文件上限 150 MB。清除应用或浏览器数据会移除本地书架和进度。

## 源码结构

- `dist/`：单页 HTML、CSS 和阅读逻辑。
- `fetch-vendor.mjs`：准备固定版本的 PDF.js、fflate 及配套字体资源。
- `desktop/app/`：独立窗口、隔离渲染环境与原生窗口按钮。
- `desktop/build.mjs`：打包 Windows x64 应用。
- `desktop/update.mjs`：更新桌面版页面。
- `server.mjs`：本地预览服务。

阅读依赖和 Electron 运行时由准备脚本下载，不纳入源码仓库。对应第三方许可证在 `third_party/` 中保留；下载的运行时也保留其原始许可证。

语法检查：`npm run check`。
