# CloudArc

![CloudArc Logo](assets/cloudarc.png)

面向 Steam Deck 和 Linux 的独立云游戏网页壳。带游戏库和原生全屏窗口，随发行包提供 Electron 运行时。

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

例如 `--game=lol --fullscreen --mute`。游戏库、站点登录与日常浏览器配置隔离。为兼容原 Electron 试用版，继续使用 `~/.config/cloud-game-shell-electron/`（或相应的 XDG 配置目录）。实际兼容性取决于云游戏平台，Steam 游戏模式下的串流和手柄需要按平台实测。

## 从源码运行与打包

使用 Node.js 和 npm 时运行 `npm install`，然后运行 `npm start -- --fullscreen`。复刻 Linux x64 发行包可运行 `./scripts/package-linux-x64.sh`，需要 Node.js、curl、unzip、tar 和 sha256sum。脚本会校验固定版本的 Electron 运行时。

## 许可证与致谢

CloudArc 使用 MIT 许可证。项目起步时参考了 [Endfield Cloud for Steam Deck with Firefox](https://github.com/HarunaTyan/endfield-cloud-firefox)，原许可与署名见 `UPSTREAM-LICENSE`。本版内置的 Electron 与 Chromium 许可随二进制包的 `runtime/` 提供。
