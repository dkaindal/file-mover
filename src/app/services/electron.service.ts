import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ElectronService {
  private ipc: any;

  constructor() {
    if ((window as any).require) {
      this.ipc = (window as any).require('electron').ipcRenderer;
    }
  }

  moveFiles() {
    this.ipc.send('move-files');
  }

  onStatus(callback: (msg: string) => void) {
    this.ipc.on('move-status', (event: any, arg: string) => callback(arg));
  }
}