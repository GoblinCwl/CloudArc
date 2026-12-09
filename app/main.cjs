const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

function https(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

const { version } = require('../package.json');
const args = process.argv.slice(2);
const usage = `CloudArc [--game=ID | --url=https://…] [--fullscreen | --windowed] [--mute]

无参数         打开游戏库
--game=ID      按游戏库 ID 启动
--url=URL      直接打开 HTTPS 地址
--fullscreen   全屏
--windowed     窗口模式
--mute         静音
`;
const direct = args.find(arg => arg.startsWith('--url='));
const byId = args.find(arg => /^--game(?:-id)?=/.test(arg));
const gameId = byId?.split('=')[1];
if (args.includes('--version')) {
  console.log('CloudArc ' + version);
  app.exit(0);
} else if (args.includes('--help')) {
  console.log(usage);
  app.exit(0);
} else if (args.some(arg => !/^(--(?:fullscreen|windowed|mute)$|--url=|--game(?:-id)?=)/.test(arg)) ||
    (args.includes('--fullscreen') && args.includes('--windowed')) ||
    (direct && byId) || (direct && !https(direct.slice(6))) ||
    (byId && !/^[a-zA-Z0-9_-]+$/.test(byId.slice(byId.indexOf('=') + 1)))) {
  console.error(usage);
  app.exit(2);
} else {
  app.setName('CloudArc');
  app.commandLine.appendSwitch('class', 'cloudarc');
  app.setPath('userData', path.join(app.getPath('appData'), 'cloud-game-shell-electron'));
  app.whenReady().then(() => {
    const fullscreen = !args.includes('--windowed') && (
      args.includes('--fullscreen') ||
      Boolean(process.env.GAMESCOPE_WAYLAND_DISPLAY) ||
      /^gamescope-/.test(process.env.WAYLAND_DISPLAY || '')
    );
    const window = new BrowserWindow({
      title: 'CloudArc',
      icon: path.join(__dirname, '../assets/cloudarc.png'),
      width: 1280,
      height: 800,
      fullscreen,
      autoHideMenuBar: true,
      backgroundColor: '#0d1018',
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
        preload: path.join(__dirname, 'library-preload.cjs'),
      },
    });
    window.removeMenu();
    const contents = window.webContents;
    if (args.includes('--mute')) {
      contents.setAudioMuted(true);
      contents.on('did-create-window', child => child.webContents.setAudioMuted(true));
    }
    const library = pathToFileURL(path.join(__dirname, 'library.html'));
    if (gameId) library.hash = new URLSearchParams({ game: gameId }).toString();
    if (gameId) {
      // Keep the selected library name even if the provider later changes its title.
      window.on('page-title-updated', event => event.preventDefault());
      ipcMain.handle('cloudarc:set-game-title', (event, title) => {
        if (event.sender !== contents || event.senderFrame !== contents.mainFrame ||
            event.senderFrame.url !== library.href || typeof title !== 'string') return;
        const name = title.trim();
        if (name) window.setTitle(name);
      });
    }

    // Keep Chromium's fullscreen UI out of the way of the game document.
    if (!args.includes('--windowed')) {
      contents.on('enter-html-full-screen', () => window.setFullScreen(true));
    }
    contents.on('will-navigate', (event, url) => {
      if (!https(url)) event.preventDefault();
    });
    contents.setWindowOpenHandler(({ url }) => https(url) ? { action: 'allow' } : { action: 'deny' });

    contents.session.setPermissionRequestHandler((requester, permission, respond, details) => {
      const page = https(contents.getURL());
      const source = https(details.requestingUrl || requester?.getURL());
      respond(permission === 'pointerLock' && requester === contents &&
              Boolean(page && source && page.origin === source.origin));
    });
    contents.loadURL(direct ? https(direct.slice(6)).href : library.href);
  });
  app.on('window-all-closed', () => app.quit());
}
