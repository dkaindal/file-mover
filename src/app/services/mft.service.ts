import { Injectable, NgZone } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class MftService {
  private ipc: any;

  constructor(private zone: NgZone) {
    if ((window as any).require) {
      this.ipc = (window as any).require('electron').ipcRenderer;
    }
  }

  // Phase 2: Trigger the move
  triggerMove() {
    this.ipc.send('move-files');
  }

  // Phase 6: Listen for progress updates
  onProgress(callback: (data: any) => void) {
    this.ipc.on('upload-progress', (event: any, data: any) => {
      // NgZone.run ensures the UI updates immediately
      this.zone.run(() => callback(data));
    });
  }
}