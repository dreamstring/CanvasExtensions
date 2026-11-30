# GIF 画布预览

[返回项目](../../README.md) · [模块清单](module.json)

## 概览

版本 **0.2.13** · 模块 ID `gif` · 权限 `read-design`。与其他预装和外置扩展使用相同加载机制。

## 使用

启用、应用扩展并重新打开 Figma Design 文档。选中图片或容器，在 GIF preview 点击 Preview 累加播放；Stop 只停止所选对象及子层。切换选区保留其他播放，切换页面清理播放。

## 参数与行为

打开文件、切换页面、单选和多选都只更新面板。点击 Preview（或调用 previewSelection 命令）才会读取所选图片并检查 GIF 签名。选中容器时，此时才会扫描子层。普通图片会跳过。

## 数据与权限

浏览器图片覆盖层跟随画布和对象几何，不修改设计节点。Stop 释放所选预览资源；页面切换与销毁清理资源。管理器无需常驻。

## 限制

当前支持无子层的 Rectangle、Frame、Component、Instance，Fill/Fit 映射。填充旋转、蒙版及部分混合模式不支持；复杂裁剪、层级和透明底图有限制。单张大图读取仍可能有短暂开销，播放有解码和布局开销。

需要宿主 SDK 2.1（主程序 0.7.0 起）。模块采用公共任务、图片与生命周期能力；旧主程序无法加载这些新增调用，升级时先更新主程序并重新应用。

## 开发

- `engine.js`：签名、缓存、资源、播放和几何同步。
- `sidebar.js`：侧栏、选区状态、状态与命令。
- `main.js`：模块注册。
- 命令：`previewSelection`、`stop`；参阅 [SDK](../../SDK.md)。

## 验证

运行 `npm test`。侧栏回归用例连续切换 20 次选区，检查识别与扫描调用均为零，再点击 Preview 验证扫描启动。引擎用例覆盖累加播放、所选停止与资源清理。

## English

Read-only GIF preview 0.2.13 uses browser overlays without changing design nodes. Preview adds animations; Stop affects the selection. Opening a document and changing selections only update the panel. Only Preview reads images and scans selected containers. Complex compositing is limited. Source files and validation scope are listed above.
