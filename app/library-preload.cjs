const { contextBridge, ipcRenderer } = require('electron');

if (location.protocol === 'file:') {
  contextBridge.exposeInMainWorld('cloudArc', {
    setGameTitle: title => ipcRenderer.invoke('cloudarc:set-game-title', title),
  });
}
