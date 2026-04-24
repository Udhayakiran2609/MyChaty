const { app, BrowserWindow, BrowserView, Menu, globalShortcut, ipcMain, Tray, shell, clipboard, desktopCapturer, webContents, ipcRenderer, Notification, nativeImage, screen} = require('electron')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { copySync } = require('fs-extra')
const { dialog } = require('electron')
const { remote } = require('electron')
const { initializeApp } = require("firebase/app");
const { getAnalytics } = require("firebase/analytics");
const { getStorage, ref, uploadBytes, downloadBytes, getDownloadURL } = require('firebase/storage');


const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged  } = require("firebase/auth");
Menu.setApplicationMenu(false)
let win, childwindow, notificationwin
let tray = null
const shouldQuit = app.requestSingleInstanceLock();
var width1 = 890
var height1 = 650
var childwidth = 500
var childheight = 350

// 890
// 650
var maximizable = false
var loginpath = './src/renderer/index.html'
if (!shouldQuit) {
  app.quit();
}
else {
  app.on('second-instance', () => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  }
  )
}
// process.env.NODE_ENV ='development'
// const isDev = process.env.NODE_ENV !== 'production' ? true : false
const createWindow = () => {
  win = new BrowserWindow({
    width: width1,
    height: height1,
    minHeight: height1,
    minWidth:width1,
    show: true,
    maximizable: maximizable,
    // frame:false,
    // titleBarStyle:'hidden',
    icon: "./assests/zoom.png",
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false

    }
  })


  // if(isDev){
  //   win.webContents.openDevTools()
  // }

  win.loadFile(loginpath)
  // win.webContents.openDevTools()
  // win.on('closed', () => {
  //   win = null
  // })

}


const createchildwindow = () => {
  childwindow = new BrowserWindow({
    width: childwidth,
    height: childheight,
    minHeight:childheight,
    minWidth:childwidth,
    maxHeight:childheight,
    maxWidth:childwidth,
    maximizable:false,
    minimizable:false,
    // frame:false,
    icon: "./assests/zoom.png",
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    modal: true,
    parent:win

  })
  childwindow.loadFile("./src/renderer/friendinvite.html")
// childwindow.webContents.openDevTools()

  childwindow.on('closed', () => {
    childwindow = null
  })
}


// const createnotificationwindow = () => {
//   const {width, height} = screen.getPrimaryDisplay().workAreaSize;
//   notificationwin = new BrowserWindow({

//     width: 350,
//     height: 100,
//     x: width - 380,
//     y: height - 130,
//     skipTaskbar: true,
//     resizable: true,
//     alwaysOnTop: true,
//    frame:false,
  
//     webPreferences: {
//       nodeIntegration: true,
//       contextIsolation: false
//     },
 

//   })
//   notificationwin.loadFile("./src/renderer/notification.html")


//   notificationwin.on('closed', () => {
//     notificationwin = null
//   })
// }


ipcMain.on("close-child-window", ()=>{
  childwindow.close()
})

ipcMain.on("childwindow", ()=>{
  childwidth= 500
  childheight = 350
  createchildwindow()
})
ipcMain.on("addtocontact", (e, user)=>{
  childwidth= 530
  childheight = 250
  createchildwindow()

})

// width = 1450,
// height = 1000,
ipcMain.on("mainwindow", () => {
  const {width, height} = screen.getPrimaryDisplay().workAreaSize;

  width1 = width - 400,
  height1 = height - 50,
  maximizable = true
  loginpath = './src/renderer/mainpageindex.html'
  win.close()
  createWindow()
})
ipcMain.on("signout", ()=>{
  width1 = 890,
  height1 = 650,
  maximizable = false
  loginpath = './src/renderer/index.html'
  win.close()
  createWindow()
})
const Appname = "Mychaty"
app.setName(Appname)
app.whenReady().then(() => {
  createWindow()
  
  // createnotificationwindow()
  // globalShortcut.register('CmdorCtrl+R', () => {
  //   win.reload()
  // })
  // globalShortcut.register('CmdorCtrl+Shift+I', () => {
  //   win.toggleDevTools()

  // })

  // tray
  let icon = nativeImage.createFromPath(path.join(__dirname, "../", "../", "assests", "fortray.png"))
  tray = new Tray(icon)
  tray.on("click", () => {
    if (win.isVisible() == true) {
      win.hide()
    } else {
      win.show()
    }
  })
  tray.setToolTip("Mychaty")
  const contextMenu = Menu.buildFromTemplate([
    {
      label: "Exit",
      click: () => {
        win.close()
      }
    }
  ])
  tray.setContextMenu(contextMenu)
})
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// automatic login
ipcMain.on('automatic-login', () => {
 
})

// signin and login

function initializing() {
  const firebaseConfig = {
    apiKey: process.env.API_KEY,
    authDomain: process.env.AUTH_DOMAIN,
    databaseURL: process.env.DATABASE_URL,
    projectId: process.env.PROJECT_ID,
    storageBucket: process.env.STORAGE_BUCKET,
    messagingSenderId: process.env.MESSAGING_SENDER_ID,
    appId: process.env.APP_ID,
    measurementId: process.env.MEASUREMENT_ID
  };
  const app = initializeApp(firebaseConfig);
  const auth = getAuth()
 
  return auth

}







  ipcMain.on('uploadimage', async (event, { fileInfo, fileContent }) => {
    // Reference to the storage root
    initializing()
    const storage = getStorage();
    const storageRef = ref(storage);
    const fileRef = ref(storageRef, `images/${fileInfo.name}`);
    const buffer = Buffer.from(fileContent)
    try {
      const snapshot = await uploadBytes(fileRef, buffer);
    } catch (error) {
    }
  });

  ipcMain.on('download-file', async (event, fileInfo) => {
    initializing()
    const storage = getStorage();
    const storageRef = ref(storage);
    const fileRef = ref(storageRef, `images/${fileInfo.name}`);
getDownloadURL(fileRef)
  .then((url) => {
    win.webContents.send('url-download', url, fileInfo.name)
    
  })
  .catch((error) => {
  
    switch (error.code) {
      case 'storage/object-not-found':
        break;
      case 'storage/unauthorized':
        break;
      case 'storage/canceled':
        break;
      case 'storage/unknown':
        break;
    }
  });


  });
  ipcMain.on('get-file', async (event, fileInfo) => {
    initializing()

    const storage = getStorage();
    const storageRef = ref(storage);
    const fileRef = ref(storageRef, `images/${fileInfo.name}`);
getDownloadURL(fileRef)
  .then((url) => {
    var linkurl = url
    win.webContents.send('show-url', linkurl, fileInfo.name)
    
  })
  .catch((error) => {
    switch (error.code) {
      case 'storage/object-not-found':
        break;
      case 'storage/unauthorized':
        break;
      case 'storage/canceled':
        break;


      case 'storage/unknown':
        break;
    }
  });
  

  });



ipcMain.on("register-auth", (e, email, password) => {
  const auth = initializing()
  createUserWithEmailAndPassword(auth, email, password)
    .then((credentials) => {
      // Signed up 
      const user = credentials.user;
      // ...
    })
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      // ..
    });
})

ipcMain.on("login-auth", (e, email, password) => {
  const auth = initializing()
  signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      const user = userCredential.user;
      win.webContents.send("successfull-login")
    })
    .catch((error) => {
      const errorCode = error.code;
      const errorMessage = error.message;
      win.webContents.send("error", errorMessage)
    });
})

// Sending files

ipcMain.on('copy-file', (event, sourcePath, targetPath) => {
  fs.copyFile(sourcePath, targetPath, (err) => {
    if (err) {
      event.reply('copy-file-error', err.message);
    } else {
      event.reply('copy-file-success', targetPath);
    }
  });
});

ipcMain.on("opennotification", (e, name, content)=>{
 var notifi = new Notification(
  { 
    title: `${Appname} - ${name}`,
     body: content,
     icon: path.join(__dirname, "../", "../", "assests", "icon256.png")
    })
  

    notifi.on("click", ()=>{
      if(win.isMinimized() && name !== 'Contact Request'){
        win.show()
        win.webContents.send("clicked")
      }
      if(!win.isMinimized() && name !== 'Contact Request'){
        win.webContents.send("clicked")
      }
      if(win.isMinimized() && name == 'Contact Request'){
        win.show()
        win.webContents.send("contact-request")
      }
      if(!win.isMinimized() && name == 'Contact Request'){
        win.webContents.send("contact-request")
      }

    })
    notifi.show()

})
// ipcMain.on("closenotification", (e)=>{
//   notificationwin.close()
// })




ipcMain.on("windowClose", () => {

  win.close()

})

ipcMain.on("miniClose", () => {
  win.minimize()
})


