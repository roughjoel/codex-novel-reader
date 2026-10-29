# ReadGPT

参照 Codex 聊天界面制作的单页阅读器，支持 Windows 独立桌面版。

## 功能

- PDF 原版连续翻页，EPUB 章节与插图解析，TXT / Markdown 文字阅读。
- 小说目录、书籍和分卷逐级折叠，目录搜索与章节跳转。
- 本地书架、阅读进度、书签和笔记。
- 工作对话样式、可滚动的项目分析正文；向下滚动可将蓝色阅读区完全移出视野。
- 字号、字体、行距、阅读背景及展开阅读区。
- 浅色、深色和跟随系统三种外观，自动保存选择。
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

脚本从 Electron 官方发行获取已锁定版本的运行时，并验证 SHA-256。输出位于项目同级的 `ReadGPT` 文件夹，双击 `ReadGPT.exe` 使用。请保留整个输出文件夹。

桌面版无需浏览器、登录或启动本地 HTTP 服务。页面和阅读组件随程序打包，书架及进度与网页版各自独立保存。

仅同步页面到已经构建的桌面版：

```sh
npm run update:desktop
```

重新打开桌面应用后生效。

## 使用

点击「新聊天」、底部加号，或拖入 PDF、EPUB、TXT、Markdown 文件。左侧叠放图片图标折叠或展开侧栏，书本图标打开书架；书名与分卷箭头逐级折叠。点击「最近」可以折叠或展开阅读记录，刷新后保留状态。阅读区内部滚动阅读；在蓝色区域外滚动可以移动整个对话。

底部「帮我批准」保留添加书签的功能。输入框支持 Markdown，发送后替换回复正文并保存在本机，刷新或重启后恢复。编辑或清空草稿不影响已发送内容，回复更多菜单可恢复示例。回复状态固定显示“用时 22分钟 36秒”，底部支持复制、反馈与朗读；蓝色发送按钮保留语音音波图标。模型样式按钮打开阅读设置。默认采用系统字体，正文为 14px 常规字重，代码为 12px；阅读字号、字体和行距仍可自行调整。

快捷键：W/S 向上/向下滚动小说；PageUp/PageDown 小说翻一屏；Ctrl+W/S 或 Ctrl+PageUp/PageDown 滚动整个对话页（输入框与弹窗内不触发）；Ctrl+O 导入；Alt+左右箭头切换章节或 PDF 页面；Enter / Ctrl+Enter 发送回复，Shift+Enter 换行；Esc 退出展开阅读。

支持未受 DRM 保护的 EPUB；TXT 支持 UTF-8 与 GB18030。导入的 Markdown 书籍以纯文字显示；回复区支持 Markdown 标题、列表、引用、表格与代码块。单文件上限 150 MB。清除应用或浏览器数据会移除本地书架和进度。

## 源码结构

- `dist/`：单页 HTML、CSS 和阅读逻辑。
- `fetch-vendor.mjs`：准备固定版本的 PDF.js、fflate 及配套字体资源。
- `desktop/app/`：独立窗口、隔离渲染环境与原生窗口按钮。
- `desktop/build.mjs`：打包 Windows x64 应用。
- `desktop/update.mjs`：更新桌面版页面。
- `server.mjs`：本地预览服务。

PDF.js、fflate 和 Electron 运行时由准备脚本下载，不纳入源码仓库。Noto Sans SC 中文回退字体随程序提供，无需运行时联网下载；其来源说明与 SIL 开源字体许可证保存在 `dist/fonts/`，许可证也在 `third_party/` 中保留。其他第三方资源与运行时保留对应的原始许可证。

语法检查：`npm run check`。

## 更新记录

详细修改说明见 [更新记录](CHANGELOG.md)。
