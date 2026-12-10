# CloudArc

![CloudArc Logo](assets/cloudarc.png)

CloudArc 是一款以 Steam Deck 上的 SteamOS 为主要使用场景的独立云游戏应用，提供游戏库和原生全屏窗口。发行包为 Linux x64，内置 Electron 运行时。

![exmaple](assets/example.png)

## 为什么做 CloudArc

SteamDeck游玩一些需要反作弊（藤子等）的游戏时除非安装Windows系统，否则无望，于是使用云游戏方案，但是在玩云游戏时，即使切到全屏，画面上还是会冒出画中画按钮、「按 Esc 显示光标」一类的提示。尤其是需要锁定鼠标的游戏，刚进入串流就可能看到浏览器提示盖在画面上。我想让云游戏在 Steam Deck 上也能像普通游戏一样，从 Steam 点开就进入独立窗口，尽量少被浏览器界面打断。

## 适合怎么用

- **在 SteamOS 的游戏模式启动常玩的云游戏。** 给每款游戏添加一个非 Steam 快捷方式，用 `--game=ID` 直达对应网页，窗口标题固定为游戏名称，也可以在 Steam 里为各个快捷方式分别配置 Steam Input。检测到 Gamescope 时，CloudArc 默认以全屏启动。
- **在桌面上集中管理多个云游戏平台。** 直接打开 CloudArc 进入本地游戏库，也可以用 `--url=...` 临时打开一个 HTTPS 链接。游戏库支持用标准映射手柄的十字键或左摇杆选择，A 键确认，B 键关闭弹窗。添加和编辑游戏时，可以用键盘或 Steam 屏幕键盘输入。
- **按场景选择窗口和声音。** CloudArc 隐藏应用菜单，提供原生全屏及窗口模式。网页请求全屏时，默认会让应用窗口进入原生全屏；想保留窗口模式可以传入 `--windowed`。传入 `--mute` 可以静音当前窗口及其直接打开的弹窗。
- **支持需要锁定鼠标的游戏。** 当前游戏窗口可以接受与正在访问的 HTTPS 页面同源的鼠标锁定请求，供需要用鼠标持续转动视角的游戏使用。

## 云游戏窗口是怎么做到的

在我的实际游玩场景里，换用 CloudArc 后，原来盖在画面上的画中画按钮和「按 Esc 显示光标」提示没有再出现。

CloudArc 用 Electron 的 `BrowserWindow` 承载云游戏网页，去掉应用菜单，并用应用窗口本身进入全屏。Steam 游戏模式下，检测到 Gamescope 就会直接以全屏打开。游戏平台主动请求网页全屏时，CloudArc 也会处理 HTML 全屏事件，让应用窗口进入全屏。

需要捕获鼠标时，CloudArc 通过 Electron 的权限处理器允许主游戏窗口发起的同源 `pointerLock` 请求，让游戏继续接收鼠标移动用于转动视角。

## 开始使用

解压 Linux x64 发行包，运行其中的 `CloudArc`。移动时保留整个文件夹。首次打开会进入游戏库，可以录入游戏名称、ID 和 HTTPS 地址。

在 Steam 桌面模式选择「添加非 Steam 游戏」，目标指向解压后的 `CloudArc`，起始位置填它所在的目录。如果快捷方式启用了 Proton，请取消。每款游戏可以创建独立快捷方式并分别配置 Steam Input。

| 启动选项 | 用途 |
|---|---|
| 无参数 | 打开游戏库 |
| `--game=lol` | 按已保存的游戏 ID 启动，并用游戏名称作为窗口标题 |
| `"--url=https://example.org/game"` | 直接打开 HTTPS 地址 |
| `--fullscreen` | 强制全屏，检测到 Gamescope 时默认全屏 |
| `--windowed` | 以窗口模式启动 |
| `--mute` | 静音当前窗口及其弹出的窗口 |
| `--help`、`--version` | 查看帮助和版本 |

例如 `--game=lol --fullscreen --mute`。游戏库、站点登录和缓存使用独立的用户配置目录，与日常浏览器分开。为兼容原 Electron 试用版，Linux 下继续使用 `~/.config/cloud-game-shell-electron/`。设置了 `XDG_CONFIG_HOME` 时，则使用 `$XDG_CONFIG_HOME/cloud-game-shell-electron/`，因此删除解压目录后仍会保留这些数据。

## 从源码运行与打包

使用 Node.js 和 npm 时运行 `npm install`，然后运行 `npm start -- --fullscreen`。复刻 Linux x64 发行包可运行 `./scripts/package-linux-x64.sh`，需要 Node.js、curl、unzip、tar 和 sha256sum。脚本会校验固定版本的 Electron 运行时。

## 许可证与致谢

CloudArc 使用 MIT 许可证。项目起步时参考了 [Endfield Cloud for Steam Deck with Firefox](https://github.com/HarunaTyan/endfield-cloud-firefox)，原许可与署名见 `UPSTREAM-LICENSE`。本版内置的 Electron 与 Chromium 许可随二进制包的 `runtime/` 提供。
