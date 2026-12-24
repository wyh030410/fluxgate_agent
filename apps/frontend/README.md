# 界面源码

这里是 Fluxgate 桌面程序的全部界面。`src/` 是可以直接修改的 Vue 源码。

## 第一次使用

在仓库根目录运行：

```
npm install
npm run build
```

## 边改边看

```
npm run dev --workspace @fluxgate/frontend
```

浏览器打开 http://127.0.0.1:5173 。改 `src/` 里的文件并保存，页面会自动更新；如果更新后样子不对，先刷新一次。按 Ctrl+C 结束。

- 预览有自己的后端和数据（`apps/frontend/.dev-data/`），不会动到已安装程序的数据。
- 默认是未登录状态，不连接任何网站。需要登录时，先把 `FLUXGATE_SITE_ORIGIN` 设为站点地址。
- 浏览器里没有桌面专属功能（窗口按钮、文件夹选择、内置浏览器等），也不能真正对话（引擎要由桌面程序启动时校验，否则报 `ENGINE_INTEGRITY_FAILED`），这些要在桌面程序里看。

## 让桌面程序用上修改

```
npm run build --workspace @fluxgate/frontend
```

结果在 `dist/`。从源码启动桌面程序时，有 `dist/` 就用它，没有就用 `prebuilt/`。

打安装包时默认仍用 `prebuilt/`。要把自己改的界面打进去，先设置 `FLUXGATE_FRONTEND=source`，再运行 `npm run dist:win`（PowerShell：`$env:FLUXGATE_FRONTEND = "source"`）。其余打包要求不变。

## 想改什么，去哪里找

| 想改的内容 | 位置 |
| --- | --- |
| 界面文字 | `src/locales/`：`zh.json`、`parts/*.zh.json` 是中文，`en` 是英文，两边都要改 |
| 颜色、圆角、字号 | `src/styles/global.css` 里 `--wb-…`、`--sh-…` 这类变量；深色和浅色各有一份 |
| 某个组件自己的样式 | 该 `.vue` 文件底部的 `<style>` |
| 图标、字体、网页图标 | `public/` |
| 主界面（对话、输入框、消息、工具卡片） | `src/workbench/` |
| 输入框旁的像素宠物 | `src/workbench/composer-pet.png`（造型：每行一种形态，每行 4 帧）、`src/workbench/ComposerPet.vue`（动作快慢）、`src/workbench/lib/composerPet.js`（开关、状态） |
| 新会话页的标题和下雪 | `src/workbench/NewSessionComposer.vue`（`pickGreeting`）、`src/workbench/SnowFall.vue`（雪花大小、快慢、多少）、`src/workbench/lib/snowPile.js`（聊天框上的积雪和雪球：积多厚、雪球多大） |
| 「普通 / Code」模式 | `src/sidebar/ShellModeSwitch.vue`（按钮）、`src/sidebar/lib/appMode.js`（哪些会话属于哪个模式） |
| 左侧边栏 | `src/sidebar/`（会话后面的合并请求标识：`SessionPrBadge.vue`，颜色是 `global.css` 里的 `--wb-pr-…`，未读蓝点是 `--wb-unread`） |
| 右侧面板（终端、文件、预览、改动、浏览器） | `src/panels/` |
| 设置 | `src/shared/Settings*.vue`、`src/shared/WbSettings*.vue`、`src/settings/` |
| 按钮、对话框、菜单等通用零件 | `src/shared/Wb*.vue`、`src/ui/` |
| 登录相关 | `src/account/`、`src/pages/account/`、`src/shared/*Account*.vue`、`public/personal-key.js` |
| 页面地址表 | `src/shared/lib/routes.js` |
| 与后端通信 | `src/shared/lib/api.js`、`src/shared/lib/workbenchClient.js` |
| 启动入口 | `src/main.js` |

最快的找法：在界面上看到一句话，先在 `src/locales/` 搜它，得到它的键名（例如 `emptyPrompt`），再在 `src/` 里搜键名，就能找到使用它的组件。

## 需要知道的

- **名字不全是原来的。** 源码由编译后的文件还原。代码逻辑、模板、样式逐段比对过；但注释和大部分变量名在编译时已经丢失。组件和文件夹名多数可靠，`shared/lib/` 等处的文件名是按内容取的，仍有约 1500 个小函数叫 `fn_xx`、`const_xx`。用到时可以用编辑器的“重命名符号”改成好懂的名字。
- **`src/vendor/` 是第三方库**（Nuxt 运行时、Reka UI、three.js、xterm、CodeMirror、pdf.js、Vue Flow），一般不用改。请保留其中的许可声明，以及 `resources/licenses/`。
- **`package.json` 里的版本号与原版一致，不要随手升级。** 例如 vue-router 4.6.4 换成 4.6.5，页面地址的匹配规则就会不同。
- **不要重命名** `src/pages/drama-detail/` 里的 `AssetsStage`、`StoryboardStage`、`ProductionStage`、`ContinueStage`：`Detail.vue` 按这几个文件名缓存页面。
- **`prebuilt/` 是原来的编译版**，请不要手改或删除：后端的测试和 `tools/media-retire/` 都会检查它。注意这些检查看的是 `prebuilt/`，不是你改过的源码。
- `src/styles/unused.css` 是原版里没有组件使用的样式，未被引入，留作参考。
