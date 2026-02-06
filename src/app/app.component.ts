// // import { Component } from '@angular/core';
// // import { RouterOutlet } from '@angular/router';

// // @Component({
// //   selector: 'app-root',
// //   standalone: true,
// //   imports: [RouterOutlet],
// //   templateUrl: './app.component.html',
// //   styleUrl: './app.component.css'
// // })
// // export class AppComponent {
// //   title = 'file-mover-app';
// // }
// import { Component } from '@angular/core';
// import { ElectronService } from './services/electron.service';

// @Component({
//   selector: 'app-root',
//   templateUrl: './app.component.html'
// })
// export class AppComponent {
//   statusMessage = 'Ready';

//   constructor(private electronService: ElectronService) {
//     this.electronService.onStatus((msg) => {
//       this.statusMessage = msg;
//     });
//   }

//   startMove() {
//     this.statusMessage = 'Moving...';
//     this.electronService.moveFiles();
//   }
// }
import { Component, OnInit } from '@angular/core';
import { MftService } from './services/mft.service';

@Component({ selector: 'app-root', templateUrl: './app.component.html' })
export class AppComponent implements OnInit {
  currentUploads: any[] = [];

  constructor(private mftService: MftService) {}

  ngOnInit() {
    this.mftService.onProgress((data) => {
      const index = this.currentUploads.findIndex(u => u.path === data.path);
      if (index > -1) this.currentUploads[index] = data;
      else this.currentUploads.push(data);
    });
  }

  startCopy() {
    this.mftService.triggerMove();
  }
}