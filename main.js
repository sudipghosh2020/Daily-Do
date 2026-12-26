const { app, BrowserWindow, Menu, nativeTheme, protocol } = require('electron');
const fs = require('fs');
const path = require('path');

const APP_NAME = 'Daily Do';
const APP_ID = 'com.dailydo.app';
const APP_SCHEME = 'app';
const APP_HOST = 'dailydo';
const APP_ORIGIN = `${APP_SCHEME}://${APP_HOST}`;
const OUT_DIR = path.join(__dirname, 'out');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8'
};

protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true
    }
  }
]);

app.setName(APP_NAME);
if (process.platform === 'win32') {
  app.setAppUserModelId(APP_ID);
}

let mainWindow = null;

function registerAppProtocol() {
  protocol.handle(APP_SCHEME, (request) => {
    try {
      const url = new URL(request.url);
      if (url.hostname !== APP_HOST) {
        return new Response('Forbidden', { status: 403 });
      }

      let relPath = decodeURIComponent(url.pathname);
      if (relPath === '/' || relPath === '') {
        relPath = '/index.html';
      }

      const resolved = path.normalize(path.join(OUT_DIR, relPath));
      if (!resolved.startsWith(OUT_DIR + path.sep) && resolved !== OUT_DIR) {
        return new Response('Forbidden', { status: 403 });
      }

      let filePath = resolved;
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        const htmlCandidate = `${filePath}.html`;
        if (fs.existsSync(htmlCandidate) && fs.statSync(htmlCandidate).isFile()) {
          filePath = htmlCandidate;
        } else {
          filePath = path.join(OUT_DIR, 'index.html');
        }
      }

      const ext = path.extname(filePath).toLowerCase();
      const data = fs.readFileSync(filePath);
      return new Response(data, {
        headers: {
          'content-type': MIME_TYPES[ext] || 'application/octet-stream'
        }
      });
    } catch {
      return new Response('Not found', { status: 404 });
    }
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  function createWindow() {
    const dark = nativeTheme.shouldUseDarkColors;

    mainWindow = new BrowserWindow({
      width: 980,
      height: 940,
      minWidth: 380,
      minHeight: 520,
      title: APP_NAME,
      backgroundColor: dark ? '#16130f' : '#f6efe2',
      icon: path.join(__dirname, 'assets', 'icon.ico'),
      show: false,
      autoHideMenuBar: true,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        spellcheck: true
      }
    });

    Menu.setApplicationMenu(null);

    const reveal = () => {
      if (!mainWindow || mainWindow.isDestroyed() || mainWindow.isVisible()) return;
      mainWindow.show();
    };
    mainWindow.once('ready-to-show', reveal);
    setTimeout(reveal, 1500);

    mainWindow.loadURL(`${APP_ORIGIN}/`);

    // This app is fully local: never navigate away or open external windows.
    mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    mainWindow.webContents.on('will-navigate', (event, url) => {
      if (!url.startsWith(APP_ORIGIN)) event.preventDefault();
    });

    mainWindow.webContents.on('context-menu', (_event, params) => {
      const template = [];
      if (params.isEditable) {
        template.push(
          { role: 'cut', enabled: params.editFlags.canCut },
          { role: 'copy', enabled: params.editFlags.canCopy },
          { role: 'paste', enabled: params.editFlags.canPaste },
          { type: 'separator' },
          { role: 'selectAll' }
        );
      } else if (params.selectionText && params.selectionText.trim()) {
        template.push({ role: 'copy' });
      }
      if (template.length) {
        Menu.buildFromTemplate(template).popup({ window: mainWindow });
      }
    });

    mainWindow.on('closed', () => {
      mainWindow = null;
    });
  }

  app.whenReady().then(() => {
    registerAppProtocol();
    createWindow();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}
