// const { app, BrowserWindow, ipcMain } = require('electron');
// const fs = require('fs');
// const path = require('path');
// const axios = require('axios'); // For S3 chunk uploads

// const SOURCE_DIR = 'C:\\MobileFileDirectory';
// const WATCH_DIR = 'C:\\HorizonReimagine\\MFTUploads\\Horizon_UAT';
// const STATE_FILE = path.join(app.getPath('userData'), 'upload-state.json');

// let uploadQueue = [];
// let isUploading = false;

// // 1. PERSISTENCE: Load/Save state
// function loadState() {
//   if (fs.existsSync(STATE_FILE)) {
//     return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
//   }
//   return { queue: [], completed: [] };
// }

// function saveState(state) {
//   fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
// }

// // 2. WATCHER: Official fs.watch with safety check
// function startWatcher() {
//   // Ensure directory exists
//   if (!fs.existsSync(WATCH_DIR)) fs.mkdirSync(WATCH_DIR, { recursive: true });

//   fs.watch(WATCH_DIR, (eventType, filename) => {
//     if (eventType === 'rename' && filename?.endsWith('.zip')) {
//       const fullPath = path.join(WATCH_DIR, filename);
//       if (fs.existsSync(fullPath)) {
//         processNewFile(fullPath);
//       }
//     }
//   });

//   // Safety Net: Poll every 30s in case fs.watch misses an event (OS level issue)
//   setInterval(() => {
//     const files = fs.readdirSync(WATCH_DIR);
//     files.filter(f => f.endsWith('.zip')).forEach(f => processNewFile(path.join(WATCH_DIR, f)));
//   }, 30000);
// }

// // 3. LOGIC: Move and Queue
// async function processNewFile(filePath) {
//   const state = loadState();
//   if (state.queue.find(item => item.path === filePath) || state.completed.includes(filePath)) return;

//   state.queue.push({ path: filePath, status: 'pending', progress: 0 });
//   saveState(state);
//   processQueue();
// }

// // 4. MULTIPART UPLOAD ENGINE (Abstracted)
// async function processQueue() {
//   if (isUploading) return;
//   const state = loadState();
//   const nextFile = state.queue.find(f => f.status !== 'completed');

//   if (!nextFile) return;

//   isUploading = true;
//   try {
//     await performMultipartUpload(nextFile);
//     nextFile.status = 'completed';
//     state.completed.push(nextFile.path);
//     state.queue = state.queue.filter(f => f.path !== nextFile.path);
//   } catch (err) {
//     console.error("Upload failed, will retry on next cycle", err);
//   } finally {
//     isUploading = false;
//     saveState(state);
//     processQueue();
//   }
// }

// async function performMultipartUpload(fileData) {
//   const CHUNK_SIZE = 30 * 1024 * 1024; // 30MB
//   const stats = fs.statSync(fileData.path);
//   const totalParts = Math.ceil(stats.size / CHUNK_SIZE);

//   // Phase 5: Initiate with your Backend
//   // const { uploadId } = await axios.post('YOUR_API/initiate', { filename: path.basename(fileData.path) });

//   for (let part = 1; part <= totalParts; part++) {
//     const start = (part - 1) * CHUNK_SIZE;
//     const end = Math.min(start + CHUNK_SIZE, stats.size);
    
//     // Read specific byte range
//     const buffer = Buffer.alloc(end - start);
//     const fd = fs.openSync(fileData.path, 'r');
//     fs.readSync(fd, buffer, 0, end - start, start);
//     fs.closeSync(fd);

//     // Phase 6: Get Presigned URL and Upload
//     // const { url } = await axios.get(`YOUR_API/presign?part=${part}&id=${uploadId}`);
//     // await axios.put(url, buffer);

//     // Phase 7: Update UI
//     const progress = Math.round((part / totalParts) * 100);
//     BrowserWindow.getAllWindows()[0].webContents.send('upload-progress', { 
//       file: path.basename(fileData.path), 
//       progress 
//     });
//   }
//   // Phase 8: Complete
//   // await axios.post('YOUR_API/complete', { uploadId });
// }

// // UI Commands
// ipcMain.on('trigger-copy', () => {
//   const files = fs.readdirSync(SOURCE_DIR).filter(f => f.endsWith('.zip'));
//   files.forEach(file => {
//     const oldPath = path.join(SOURCE_DIR, file);
//     const newPath = path.join(WATCH_DIR, file);
//     fs.renameSync(oldPath, newPath); // Move triggers watcher logic
//   });
// });

// app.whenReady().then(() => {
//   startWatcher();
//   processQueue(); // Resume any failed uploads on startup
// });


// second
// const { app, BrowserWindow, ipcMain } = require('electron');
// const path = require('path');
// const fs = require('fs');

// const SOURCE_DIR = 'C:\\MobileFileDirectory';
// const WATCH_DIR = 'C:\\HorizonReimagine\\MFTUploads\\Horizon_UAT';
// const STATE_FILE = path.join(app.getPath('userData'), 'mft-state.json');

// let mainWindow;
// let isUploading = false;

// // Initialize state (Persistence)
// let state = fs.existsSync(STATE_FILE) ? JSON.parse(fs.readFileSync(STATE_FILE)) : { queue: [] };

// function saveState() {
//   fs.writeFileSync(STATE_FILE, JSON.stringify(state));
// }

// function createWindow() {
//   mainWindow = new BrowserWindow({
//     width: 900, height: 700,
//     webPreferences: { nodeIntegration: true, contextIsolation: false }
//   });
//   // OPEN DEVTOOLS HERE
//   mainWindow.webContents.openDevTools();
//   mainWindow.loadFile(path.join(__dirname, 'dist/file-mover-app/browser/index.html'));
  
//   // Start the engine
//   startFileWatcher();
//   processQueue(); 
// }

// // Phase 3: Watcher (Native fs.watch + Polling Safety Net)
// function startFileWatcher() {
//   if (!fs.existsSync(WATCH_DIR)) fs.mkdirSync(WATCH_DIR, { recursive: true });

//   fs.watch(WATCH_DIR, (event, filename) => {
//     if (filename && filename.endsWith('.zip')) addToQueue(path.join(WATCH_DIR, filename));
//   });

//   // Safety net poll every 60s
//   setInterval(() => {
//     fs.readdirSync(WATCH_DIR).forEach(f => {
//       if (f.endsWith('.zip')) addToQueue(path.join(WATCH_DIR, f));
//     });
//   }, 60000);
// }

// function addToQueue(filePath) {
//   if (!state.queue.find(i => i.path === filePath)) {
//     state.queue.push({ path: filePath, status: 'pending', progress: 0 });
//     saveState();
//     processQueue();
//   }
// }

// // Phase 5 & 6: Multipart Upload Logic
// async function processQueue() {
//   if (isUploading || state.queue.length === 0) return;
  
//   const fileTask = state.queue.find(f => f.status !== 'completed');
//   if (!fileTask) return;

//   isUploading = true;
//   try {
//     const stats = fs.statSync(fileTask.path);
//     const CHUNK_SIZE = 30 * 1024 * 1024; // 30MB
//     const totalParts = Math.ceil(stats.size / CHUNK_SIZE);

//     for (let part = 1; part <= totalParts; part++) {
//       // Simulate chunk upload (Replace with your S3 PUT Logic)
//       await new Promise(r => setTimeout(r, 1000)); 
      
//       fileTask.progress = Math.round((part / totalParts) * 100);
//       mainWindow.webContents.send('upload-progress', fileTask);
//       saveState();
//     }

//     fileTask.status = 'completed';
//     // Phase 8: Cleanup
//     // fs.unlinkSync(fileTask.path); // Optional: delete after upload
//     state.queue = state.queue.filter(f => f.path !== fileTask.path);
//     saveState();
//   } catch (err) {
//     console.error("Upload failed", err);
//   } finally {
//     isUploading = false;
//     processQueue();
//   }
// }

// // Phase 2: User Initiated Move
// ipcMain.on('move-files', () => {
//   if (!fs.existsSync(SOURCE_DIR)) return;
//   const files = fs.readdirSync(SOURCE_DIR).filter(f => f.endsWith('.zip'));
//   files.forEach(f => {
//     fs.renameSync(path.join(SOURCE_DIR, f), path.join(WATCH_DIR, f));
//   });
// });

// app.whenReady().then(createWindow);

//third
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const SOURCE_DIR = 'C:\\MobileFileDirectory';
const WATCH_DIR = 'C:\\HorizonReimagine\\MFTUploads\\Horizon_UAT';
const STATE_FILE = path.join(app.getPath('userData'), 'mft-state.json');

let mainWindow;
let isUploading = false;
let state = fs.existsSync(STATE_FILE) ? JSON.parse(fs.readFileSync(STATE_FILE)) : { queue: [] };

function saveState() {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000, height: 800,
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  });
  mainWindow.webContents.openDevTools();
  mainWindow.loadFile(path.join(__dirname, 'dist/file-mover-app/browser/index.html'));

  console.log('--- SYSTEM STARTUP ---');
  console.log('Monitoring Folder:', WATCH_DIR);
  startFileWatcher();
  processQueue();
}

// 1. WATCHER STEP
function startFileWatcher() {
  if (!fs.existsSync(WATCH_DIR)) fs.mkdirSync(WATCH_DIR, { recursive: true });

  fs.watch(WATCH_DIR, (event, filename) => {
    if (filename && filename.endsWith('.zip')) {
      const fullPath = path.join(WATCH_DIR, filename);
      // Wait a moment to ensure file write is finished
      setTimeout(() => {
        if (fs.existsSync(fullPath)) {
          console.log(`[WATCHER] New file detected in Horizon_UAT: ${filename}`);
          addToQueue(fullPath);
        }
      }, 500);
    }
  });
}

// 2. QUEUE STEP
function addToQueue(filePath) {
  if (!state.queue.find(i => i.path === filePath)) {
    console.log(`[QUEUE] Adding to upload queue: ${path.basename(filePath)}`);
    state.queue.push({ path: filePath, status: 'pending', progress: 0 });
    saveState();
    processQueue();
  }
}

// 3. MULTIPART CHUNK & DUMMY API STEP
async function processQueue() {
  if (isUploading || state.queue.length === 0) return;
  
  const fileTask = state.queue.find(f => f.status === 'pending');
  if (!fileTask) return;

  isUploading = true;
  const fileName = path.basename(fileTask.path);
  
  try {
    const stats = fs.statSync(fileTask.path);
    const CHUNK_SIZE = 30 * 1024 * 1024; // 30MB
    const totalParts = Math.ceil(stats.size / CHUNK_SIZE);

    console.log(`[UPLOAD START] ${fileName} | Size: ${(stats.size / 1024 / 1024).toFixed(2)}MB | Parts: ${totalParts}`);

    // DUMMY: Initiate Multipart Upload
    console.log(`[API] Calling POST /initiate-upload for ${fileName}...`);
    await new Promise(r => setTimeout(r, 1000)); // Simulate API delay

    for (let part = 1; part <= totalParts; part++) {
      const start = (part - 1) * CHUNK_SIZE;
      const end = Math.min(start + CHUNK_SIZE, stats.size);
      
      // READ CHUNK
      const buffer = Buffer.alloc(end - start);
      const fd = fs.openSync(fileTask.path, 'r');
      fs.readSync(fd, buffer, 0, end - start, start);
      fs.closeSync(fd);

      console.log(`[UPLOAD PART] Sending Part ${part}/${totalParts} | Range: ${start}-${end} bytes`);

      // DUMMY: Upload Part API
      await dummyUploadApi(buffer, part);
      
      fileTask.progress = Math.round((part / totalParts) * 100);
      mainWindow.webContents.send('upload-progress', fileTask);
      saveState();
    }

    // DUMMY: Complete Multipart Upload
    console.log(`[API] Calling POST /complete-upload for ${fileName}...`);
    await new Promise(r => setTimeout(r, 1000));

    console.log(`[SUCCESS] Completed transfer for: ${fileName}`);
    fileTask.status = 'completed';
    state.queue = state.queue.filter(f => f.path !== fileTask.path);
    saveState();
    
  } catch (err) {
    console.error(`[ERROR] Failed to process ${fileName}:`, err.message);
  } finally {
    isUploading = false;
    processQueue();
  }
}

// Dummy API simulator
async function dummyUploadApi(buffer, partNumber) {
  return new Promise((resolve) => {
    // In reality, this would be: axios.put(presignedUrl, buffer)
    setTimeout(() => {
      console.log(`[API RESPONSE] Part ${partNumber} received by S3.`);
      resolve({ status: 200 });
    }, 1500);
  });
}

// 4. USER TRIGGER STEP
ipcMain.on('move-files', () => {
  console.log('[USER ACTION] Scan & Move triggered.');
  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`[ERROR] Source directory ${SOURCE_DIR} not found.`);
    return;
  }
  
  const files = fs.readdirSync(SOURCE_DIR).filter(f => f.endsWith('.zip'));
  console.log(`[MOVE] Found ${files.length} .zip files.`);

  files.forEach(f => {
    const oldP = path.join(SOURCE_DIR, f);
    const newP = path.join(WATCH_DIR, f);
    try {
      fs.renameSync(oldP, newP);
      console.log(`[MOVE] Moved ${f} to Horizon_UAT`);
    } catch(e) {
      console.error(`[ERROR] Failed to move ${f}:`, e.message);
    }
  });
});

app.whenReady().then(createWindow);