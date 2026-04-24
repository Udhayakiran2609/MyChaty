require('angular')
const $ = require('jquery')
const fs = require('fs')
const { clipboard, Notification } = require('electron')
const { find, retry, timeout } = require("async")
const { ipcMain, ipcRenderer } = require("electron")
const path = require('path')
const os = require('os')
// const env = require('../../.env')
const { initializeApp } = require("firebase/app");
// const  storage  = require("firebase/storage");
const { getAnalytics } = require("firebase/analytics");
const { getDatabase, ref, set, onValue,child, push, update  } = require("firebase/database");
const firebasestorage  = require('firebase/storage');

const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithCustomToken } = require("firebase/auth");

const { isUndefined } = require('angular')


var app = angular.module("mainapp", [require('angular-route')])

app.config(function ($routeProvider) {
    $routeProvider
        .when('/', {
            templateUrl: './component/mainpage/mainpage.html',
        })
        .when('/login', {
            templateUrl: './component/loginpage/login.html',
        })
        .when('/register', {
            templateUrl: './component/registerpage/register.html',
        })
        .when('/iscpage', {
            templateUrl: './component/iscpage/iscpage.html',
        })
        .when('/mainpage', {
            templateUrl: './component/mainpage/mainpage.html',
        })

})

app.controller("mainController", ["$scope", "$location", "$timeout","$filter","$interval" ,function ($scope, $location, $timeout,$filter,$interval) {
    const firebaseConfig = {
        apiKey: process.env.API_KEY,
        authDomain: process.env.AUTH_DOMAIN,
        databaseURL: process.env.DATABASE_URL,
        projectId: process.env.PROJECT_ID,
        storageBucket: process.env.STORAGE_BUCKET,
        messagingSenderId: process.env.MESSAGING_SENDER_ID,
        appId: process.env.APP_ID,
        measurementId: process.env.MEASUREMENT_ID
    }
    const app = initializeApp(firebaseConfig);
    const analytics = getAnalytics(app);
    // const storage1 = storage.getStorage();

    
    const storage = firebasestorage.getStorage();
    const storageRef = firebasestorage.ref(storage);
    function geturl(fileInfo){
        const fileRef = firebasestorage.ref(storageRef, `images/${fileInfo.name}`);
        firebasestorage.getDownloadURL(fileRef)
          .then((url) => {
            $scope.url = url
            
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
          return $scope.url
    }



    // const storage = getStorage();
    // const ref = storage1.storage().ref()
    const db = getDatabase();
    ipcRenderer.send("automatic-login")
    $scope.notificationmsg=0
    // Get data in firebase db





    function pushunreadmsgtosender(id, uid, message){
        const db = getDatabase();
        const updates = {};
        updates['/users/' + id + '/' + 'friends/' + uid + '/unseenmessage'] = message;
        return update(ref(db), updates);
      }

    function getUserData(){
        const starCountRef = ref(db, 'users/');
        onValue(starCountRef, (snapshot) => {
            $scope.data = snapshot.val();
            delete $scope.data.$$hashKey
            
            var current = localStorage.getItem("zoomCurrentUser")
            var currentUser = JSON.parse(current)
            if(current == undefined){
                var current = localStorage.getItem("zoomCurrentUser1")
                var currentUser = JSON.parse(current)
              }
               $scope.findCurrentUser = $scope.data.findIndex((e)=>{
                   return e.id == currentUser.id
               })
                var findCurrentUser = $scope.data.findIndex((e)=>{
                    return e.id == currentUser.id
                })
                $scope.currentUser = $scope.data[findCurrentUser]
                $scope.acceptedfriend = $scope.currentUser.friends
                $scope.starredfriend = $scope.currentUser.starredchat
            
               
                    $scope.whendatacame = false
                $scope.whenalldatacame = true
                if($scope.whenchatclicked == true){
      
                    $scope.findfriendincurrent = $scope.currentUser.friends.findIndex(e=>{
                        return e.email == $scope.friend.email
                    })
                    $scope.currentfriendname = $scope.currentUser.friends[$scope.findfriendincurrent]
                    $scope.currentfriend = $scope.currentUser.friends[$scope.findfriendincurrent].chat
                    $scope.$apply()
                }
               
                if($scope.currentUser.unreadmsg !== undefined){
                    $scope.unreadmessages = $scope.currentUser.unreadmsg
                }
                if($scope.currentUser.allmsg !== undefined){
                    $scope.allmessages = $scope.currentUser.allmsg
                }
//                 var currentactive1 = localStorage.getItem("currentactive")
// var currentactive =  JSON.parse(currentactive1)
// if(currentactive !== undefined || currentactive !== null){
//     $scope.friends(currentactive)
//     localStorage.removeItem("currentactive")
//     scrolldown()
// }

                if($scope.currentUser.windownotification !== undefined){

                    $scope.notificationmsg = $scope.currentUser.windownotification
                // callnotification($scope.notificationmsg[0].name, $scope.notificationmsg[0].content)
                   
                   
                    ipcRenderer.send("opennotification", $scope.notificationmsg[0].name, $scope.notificationmsg[0].content)
                    removewindownotification($scope.currentUser.id, [])
                }
              
                   
                      
                      
                 
                 
                

        });
         
    }
   
    getUserData()
$scope.whendatacame = true
$scope.whenalldatacame = false

ipcRenderer.on("clicked", (e)=>{
    $scope.friends($scope.notificationmsg[0])
})
ipcRenderer.on("contact-request", (e)=>{
    $scope.contactRequest()
    if($scope.notificationmsg[0].title == "Accepted"){
        $scope.acceptedrequest()
    }
    if($scope.notificationmsg[0].title == "Received"){
        $scope.receiverequest()
    }   
})
// function callnotification(name, content){
//     const Appname = "Mychaty"
//     var notifi = new Notification(
//         { 
//           title: `${Appname} - ${name}`,
//            body: content,
//            icon: "./assests/zoom.png",
//           })
      
//           notifi.on("click", ()=>{
//             if(win.isMinimized()){
//               win.show()
//               $scope.friends($scope.notificationmsg)
//             }else{
//                 $scope.friends($scope.notificationmsg )
//             }
           
//           })
//           notifi.show()
// }

// $scope.openwindow = true

    var current = localStorage.getItem("zoomCurrentUser")
    var currentUser = JSON.parse(current)
    if(current == undefined){
        var current = localStorage.getItem("zoomCurrentUser1")
        var currentUser = JSON.parse(current)
    }
    $scope.currentUsercurrent = currentUser


    // Write data in  fireabase db
    function writeUserData(id, firstname, lastname, email, password, invitedrequest) {
        const db = getDatabase();
        set(ref(db, 'users/' + id), {
            id: id,
            firstname: firstname,
            lastname:lastname,
            email: email,
            password: password,
            invitedrequest: invitedrequest
        });
    }

    $interval(function(){
   
    }, 2000)

    function scrolldown(){
        setTimeout(() => {
            var element = document.getElementById('scrollBottom')
            element.scrollTop = element.scrollHeight + 50
        }, 0);
       

    }
    function scrolldown1(){
        setTimeout(() => {
            var element1 = document.getElementById('scrollsent')
            element1.scrollTop = element1.scrollHeight + 50
        }, 0);
        
    }
    function scrolldown2(){
        setTimeout(() => {
            var element2 = document.getElementById('scrollreceived')
            element2.scrollTop = element2.scrollHeight + 50
        }, 0);
     
    }
    function scrolldown3(){
        setTimeout(() => {
            var element3 = document.getElementById('scrollaccepted')
            element3.scrollTop = element3.scrollHeight + 50
        }, 0);
     
    }
//     setInterval(function() 
//     {
//         if($scope.whenfriendsisclicked == true){
//             $scope.friends()
//         }
        

// }, 0);
 

    function selfchat(id, message, uid, date, month, year, time, day ,hour, mycolor, myfirstname){
        
        const db = getDatabase();
        const chat = [
            {
                you :message,
                date: date,
                month: month,
                year: year,
                time:time,
                day:day,
                hour:hour,
                color:mycolor,
                name:myfirstname


            }
          
        ]
        const updates = {};
        updates['/users/' + id + '/' + 'friends/' + uid + '/chat'] = chat;
        return update(ref(db), updates);
    }
    function selfchatfiles(id, message, uid, date, month, year, time, day ,hour, mycolor, myfirstname, size, filesize, filetype, filename){
        
        const db = getDatabase();
        const chat = [
            {
                you :message,
                date: date,
                month: month,
                year: year,
                time:time,
                day:day,
                hour:hour,
                color:mycolor,
                name:myfirstname,
                filesimage:true,
                size,
                filesize,
                filetype,
                filename,
            


            }
          
        ]
        const updates = {};
        updates['/users/' + id + '/' + 'friends/' + uid + '/chat'] = chat;
        return update(ref(db), updates);
    }
    function selfchatvideo(id, message, uid, date, month, year, time, day ,hour, mycolor, myfirstname, size, filename, filesize, filetype){
        
        const db = getDatabase();
        const chat = [
            {
                you :message,
                date: date,
                month: month,
                year: year,
                time:time,
                day:day,
                hour:hour,
                color:mycolor,
                name:myfirstname,
                filesvideo:true,
                size,
                filename, 
                filesize, 
                filetype,
        


            }
          
        ]
        const updates = {};
        updates['/users/' + id + '/' + 'friends/' + uid + '/chat'] = chat;
        return update(ref(db), updates);
    }
    function selfchatfilesfriend(id, message, uid, date, month, year, time, day ,hour, mycolor, myfirstname, size, filename, filesize, filetype){
        
        const db = getDatabase();
        const chat = [
            {
                friendchat :message,
                date: date,
                month: month,
                year: year,
                time:time,
                day:day,
                hour:hour,
                color:mycolor,
                name:myfirstname,
                filesimage:true,
                size,
                filename, 
                filesize,
                filetype, 
          
        


            }
          
        ]
        const updates = {};
        updates['/users/' + id + '/' + 'friends/' + uid + '/chat'] = chat;
        return update(ref(db), updates);
    }
    function selfchatfilesvideofriend(id, message, uid, date, month, year, time, day ,hour, mycolor, myfirstname, size, filename, filesize, filetype){
        
        const db = getDatabase();
        const chat = [
            {
                friendchat :message,
                date: date,
                month: month,
                year: year,
                time:time,
                day:day,
                hour:hour,
                color:mycolor,
                name:myfirstname,
                filesvideo:true,
                size,
                filename,
                filesize,
                filetype,
          


            }
          
        ]
        const updates = {};
        updates['/users/' + id + '/' + 'friends/' + uid + '/chat'] = chat;
        return update(ref(db), updates);
    }

    function currentfriendupdatemessage(id, message, uid, idfriend, friendmessage,uidfriend, date, month, year, time, day ,hour, mycolor, myfirstname) {
        
        const db = getDatabase();
        const chat = [
            {
                you :message,
                date: date,
                month: month,
                year: year,
                time:time,
                day:day,
                hour:hour,
                color:mycolor,
                name:myfirstname

            }
          
        ]
        var chatmessage = [
            {
                friendchat: friendmessage,
                date: date,
                month: month,
                year: year,
                time:time,
                day:day,
                hour:hour,
                color:mycolor,
                name:myfirstname
            } 
        ]
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {};
        
        updates['/users/' + id + '/' + 'friends/' + uid + '/chat'] = chat;
        updates['/users/' + idfriend + '/' + 'friends/' + uidfriend + '/chat'] = chatmessage;
        return update(ref(db), updates);
      }

    

      function pushchats(id, message, uid, idfriend, uidfriend, friendmessage) {

        for(var i =0 ; i<message.length; i++){
            delete message[i].$$hashKey
        }
        for(var i =0 ; i<friendmessage.length; i++){
            delete friendmessage[i].$$hashKey
        }

        
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {};
        
        updates['/users/' + id + '/' + 'friends/' + uid + '/chat'] = message;
        updates['/users/' + idfriend + '/' + 'friends/' + uidfriend + '/chat'] = friendmessage;

        return update(ref(db), updates);
      }
      function pushcurrentuserchat(id, message, uid) {

        for(var i =0 ; i<message.length; i++){
            delete message[i].$$hashKey
        }

        
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {};
        
        updates['/users/' + id + '/' + 'friends/' + uid + '/chat'] = message;
        return update(ref(db), updates);
      }


      function pushfriendchat(id, uid, message) {

        
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {};
        
        updates['/users/' + id + '/' + 'friends/' + uid + '/chat'] = message;
        return update(ref(db), updates);
      }

      function pushselfchat(id, message, uid) {
        
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {};
        
        updates['/users/' + id + '/' + 'friends/' + uid + '/chat'] = message;

        return update(ref(db), updates);
      }

    //   Accept friend request

      function acceptfriend(id, friend) {
        
        var friends = [
            friend
        ]
        delete friends.$$hashKey
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {};
        updates['/users/' + id + '/' + 'friends'] = friends;
        return update(ref(db), updates);
      }

      function pushedfrienddata(id, pusheddata) {
        
        const db = getDatabase();
        for(var i=0; i<pusheddata.length; i++){
            delete pusheddata[i].$$hashKey
        }   
        
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/' + 'friends'] = pusheddata;
        return update(ref(db), updates);
      }

      function updateacceptdata(id, pusheddata) {
        
        const db = getDatabase();
        for(var i=0; i<pusheddata.length; i++){
            delete pusheddata[i].$$hashKey
        }   
        
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/' + 'acceptedfriend'] = pusheddata;
        return update(ref(db), updates);
      }
      function newnotification(id, unread) {
        
        var unreadmsg = [
            unread
        ]

        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {};
        updates['/users/' + id + "/unreadmsg"] = unreadmsg;
        return update(ref(db), updates);
      }
      function allmsg1(id, allmsg) {
        
        var allmsgs = [
            allmsg
        ]
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {};
        updates['/users/' + id + "/allmsg"] = allmsgs;
        return update(ref(db), updates);
      }
      function pushnewnotification(id, unread) {
        
        for(var i=0; i<unread.length; i++){
            delete unread[i].$$hashKey
        }
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {};
        updates['/users/' + id + "/unreadmsg"] = unread;
        return update(ref(db), updates);
      }
      function pushallmsg(id, allmsg) {
        
        for(var i=0; i<allmsg.length; i++){
            delete allmsg[i].$$hashKey
        }
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {};
        updates['/users/' + id + "/allmsg"] = allmsg;
        return update(ref(db), updates);
      }


      function updatedeletedata(id, pusheddata) {
        
        for(var i=0; i<pusheddata.length; i++){
            delete pusheddata[i].$$hashKey
        }
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/' + 'friends'] = pusheddata;
        return update(ref(db), updates);
      }
      function updatedeletedatainfriend(id, uid, removeresult) {
        
       
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/' + 'friends/' + uid + '/removed'] = removeresult;
        return update(ref(db), updates);
      }
      function updateactiveinchat(id, uid, activeinchat) {
        
       
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/' + 'friends/' + uid + '/active'] = activeinchat;
        return update(ref(db), updates);
      }

      function updateblockdata(id,uid, blockstatus) {
        
        // for(var i=0; i<pusheddata.length; i++){
        //     delete pusheddata[i].$$hashKey
        // }
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/' + 'friends/' + uid + '/blocked'] = blockstatus;
        return update(ref(db), updates);
      }
      function changeseen(id,uid, seen) {
        
        // for(var i=0; i<pusheddata.length; i++){
        //     delete pusheddata[i].$$hashKey
        // }
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/' + 'allmsg/' + uid + '/seen'] = seen;
        return update(ref(db), updates);
      }
   

      function updatereceiverequest(id, updatedreceivedrequest) {
        
        for(var i=0; i<updatedreceivedrequest.length; i++){
            delete updatedreceivedrequest[i].$$hashKey
        }
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/' + 'receiverequest'] = updatedreceivedrequest;
        return update(ref(db), updates);
      }
      function setnotificationwindow(id, message) {
        
        var notification = [
            message
        ]
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id +"/windownotification"] = notification;
        return update(ref(db), updates);
      }
      function removewindownotification(id, message) {
        
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id +"/windownotification"] = message;
        return update(ref(db), updates);
      }

      function updateStatus(id, status){
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/' + 'status'] = status;
        return update(ref(db), updates);
      }
      function updateCurrentUserStatusInFriends(id,friendid, status){
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/friends/' + friendid + '/status'] = status;
        return update(ref(db), updates);
      }
      function updatestaredinfriends(id,friendid, starredstatus){
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/friends/' + friendid + '/starred'] = starredstatus;
        return update(ref(db), updates);
      }
      function pushunseenmessage(id, friendid, unseenmessage){
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/friends/' + friendid + '/unseenmessage'] = unseenmessage;
        return update(ref(db), updates);
      }
      function pushnewmessage(id, friendid, newmessage){
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/friends/' + friendid + '/newmessage'] = newmessage;
        return update(ref(db), updates);
      }

    //   Sent request accepted

    function updatesentrequestaccepted(id, uid, message) {

        
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {};
        
        updates['/users/' + id + '/' + 'sendrequest/' + uid + '/accepted'] = message;
        return update(ref(db), updates);
      }
    function unseenaccepted(id, message) {

        
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {};
        
        updates['/users/' + id + '/' + 'unseenaccepted'] = message;
        return update(ref(db), updates);
      }

   


// Team chat and contacts
$scope.chaticonclicked = true
$scope.contacticonclicked = false
$scope.teamchat = ()=>{
    $(".teamchats").addClass("active-team")
    $(".contacticon").removeClass("active-team")
    $scope.chaticonclicked = true
    $scope.contacticonclicked = false
}
$scope.contacts = ()=>{
    $(".teamchats").removeClass("active-team")
    $(".contacticon").addClass("active-team")
 
    $scope.chaticonclicked = false
    $scope.contacticonclicked = true
    $scope.externallength = 0
    $scope.starredlength = 0
    for(var i =0; i<$scope.currentUser.friends.length; i++){
        if($scope.currentUser.friends[i].starred == true){
            $scope.starredlength++
        }
        if($scope.currentUser.friends[i]){
           $scope.externallength++
        }
    }
}
      
// logtout

$scope.signout = () =>{
    ipcRenderer.send("signout")
  localStorage.removeItem("zoomCurrentUser")
//   localStorage.removeItem("currentactive")
  if($scope.whenfriendsisclicked == true){
    if($scope.friendincurrent !== -1){
        updateactiveinchat($scope.friend.id, $scope.friendincurrent , 'inactive')
    }
 
}
}
// Add account
$scope.addaccount = () =>{
    ipcRenderer.send("addaccount")
}


$scope.dropdownprofile = false
$scope.joinchattrue = false
$scope.joinchatcontacttrue = false

    $scope.profileDetails = ()=>{
        $scope.dropdownprofile= !$scope.dropdownprofile
        $scope.aboutclicked = false
    }
    $scope.friendjoin = ()=>{
        $scope.joinchattrue= !$scope.joinchattrue
    }
    $scope.friendcontactjoin = ()=>{
        
        $scope.joinchatcontacttrue= !$scope.joinchatcontacttrue
    }
    $scope.closedropdown = ()=>{
        $scope.dropdownprofile = false
      
      
    }
    $scope.closedropdown1 = ()=>{
        $scope.joinchattrue = false
        
    }
    $scope.allchatbox = ()=>{
        $scope.aboutclicked = false
        
    }
    // Status

    function changestatusinfriends(status){
        if($scope.currentUser.friends !==undefined){
            for(var i=0; i<$scope.currentUser.friends.length; i++){
                var findIndex =  $scope.data.findIndex(e=>{
                    return e.email ==  $scope.currentUser.friends[i].email
                })
                var friendsincurrentindex = $scope.data[findIndex].friends.findIndex(e=>{
                    return e.email ==$scope.currentUser.email
                })
                updateCurrentUserStatusInFriends($scope.data[findIndex].id, friendsincurrentindex, status)
    
            }
        }
       
    }


    $scope.availablestatus = ()=>{
        $scope.status =  $(".available-text").text()
    
        $scope.dropdownprofile = false

        updateStatus($scope.currentUser.id , "Available")
        changestatusinfriends("Available")
    }
    $scope.busystatus = ()=>{
        $scope.status =  $(".busy-text").text()
        $scope.dropdownprofile = false
        updateStatus($scope.currentUser.id , "Busy")
        changestatusinfriends("Busy")
    }
    $scope.disturbstatus = ()=>{
        $scope.status =  $(".disturb-text").text()
     
        $scope.dropdownprofile = false
        updateStatus($scope.currentUser.id , "Do not disturb")
        changestatusinfriends("Do not disturb")
    }
    $scope.outofofficestatus = ()=>{
        $scope.status =  $(".out-of-office-text").text()
       
        $scope.dropdownprofile = false
        updateStatus($scope.currentUser.id , "Out of office")
        changestatusinfriends("Out of office")
    }
    $scope.awaystatus = ()=>{
        $scope.status =  $(".away-text").text()
       
        $scope.dropdownprofile = false
        updateStatus($scope.currentUser.id , "Away")
        changestatusinfriends("Away")
    }

// Child window for invite friend
$scope.invitefriend = ()=>{
    $scope.joinchattrue = false
    $scope.joinchatcontacttrue = false
    localStorage.removeItem("addtocontact")
    ipcRenderer.send("childwindow")
}

// Contact request
$scope.contactrequesttrue = false
$scope.sentrequestclicked = true
$scope.receiverequestclicked = false
$scope.acceptedrequestclicked = false
$scope.contactRequest = ()=>{
    $scope.friendstrue = false
    $(".contact-icon").addClass("active-icon")
    $(".contact-req").addClass("contact-active")
    $scope.contactrequesttrue = true
    $scope.joinchattrue = false
    $scope.homepagetrue = false
    $scope.whenfilesclicked = false
    $scope.whenfriendsisclicked = false
    if($scope.whenfriendsisclicked == true){
        if($scope.friendincurrent !== -1){
            updateactiveinchat($scope.friend.id, $scope.friendincurrent , 'inactive')
        }
     
    }
    scrolldown1()
    // $(".allchats").removeClass("contact-active")
    // $(".chat-name").removeClass("active-icon")
    $scope.activeitem = null
}
$scope.sentrequest = ()=>{
    $('.sentRequest').addClass("addsentRequest")
    $('.receivedRequest').removeClass("addsentRequest")
    $('.acceptedrequest').removeClass("addsentRequest")
    $scope.sentrequestclicked = true
    $scope.receiverequestclicked = false
    $scope.acceptedrequestclicked = false
    scrolldown1()
}
$scope.receiverequest = ()=>{
    $('.sentRequest').removeClass("addsentRequest")
    $('.receivedRequest').addClass("addsentRequest")
    $('.acceptedrequest').removeClass("addsentRequest")
    $scope.sentrequestclicked = false
    $scope.receiverequestclicked = true
    $scope.acceptedrequestclicked = false
    scrolldown2()
}
$scope.acceptedrequest = ()=>{
    $('.sentRequest').removeClass("addsentRequest")
    $('.receivedRequest').removeClass("addsentRequest")
    $('.acceptedrequest').addClass("addsentRequest")
    $scope.sentrequestclicked = false
    $scope.receiverequestclicked = false
    $scope.acceptedrequestclicked = true
    unseenaccepted($scope.currentUser.id, 0)
    scrolldown3()
}

// Chats
$scope.chatistrue= true
$scope.friendstrue = false
$scope.starredtrue = true
$scope.showchat = ()=>{
    $scope.chatistrue= !$scope.chatistrue
    $("#caretright").toggleClass("fa-caret-down")
    $("#caretright").toggleClass("fa-caret-right")
    // $scope.friendstrue = false
}
$scope.started = ()=>{
    $scope.starredtrue= !$scope.starredtrue
    $("#starright").toggleClass("fa-caret-down")
    $("#starright").toggleClass("fa-caret-right")
    // $scope.friendstrue = false
}
$scope.homepagetrue = true
$scope.whenfriendsisclicked = false
$scope.whenchatclicked = false
$scope.friends = (currentfriend)=>{
    $scope.joinchattrue = false
    // localStorage.setItem("currentactive", JSON.stringify(currentfriend))
    if($scope.whenfriendsisclicked == true){
        if($scope.friendincurrent !== -1 && $scope.friendincurrent !== undefined){
            updateactiveinchat($scope.friend.id, $scope.friendincurrent , 'inactive')
        }
     
    }
    if($scope.currentUser.unreadmsg !== undefined){
        $scope.filteredmsg = $scope.currentUser.unreadmsg.filter(e=>{
            return e.email !== currentfriend.email
        })
        pushnewnotification($scope.currentUser.id, $scope.filteredmsg)
        $scope.unreadmessages = $scope.currentUser.unreadmsg
    }

   if($scope.currentUser.allmsg !== undefined){
    for(var j=0; j<$scope.currentUser.allmsg.length; j++){
        if($scope.currentUser.allmsg[j].email == currentfriend.email){
            changeseen($scope.currentUser.id, j, true)
        }
    }
   }
    $scope.whenbelliconclicked = false
    $("#bell").removeClass("bluebell")
    $scope.whenfriendsisclicked = true
    $scope.whenchatclicked = true
    $scope.whenfilesclicked = false
    $scope.currentactive = currentfriend.email
    
   
        delete currentfriend.$$hashKey
    if(currentfriend.chat !== undefined){
        for(var i=0; i<currentfriend.chat.length; i++){
            delete currentfriend.chat[i].$$hashKey
        }
    }
   
    $scope.whenaboutpageclicked = false
    $scope.aboutclicked=false
    $scope.whenaboutchat = true
    $("#forabout").removeClass('forabout')
    $scope.whenhovertrue = false
    $scope.contactrequesttrue = false
    $scope.homepagetrue = false
    $scope.filteredItems = ''
   
    $scope.whensearchtrue = false
    $(".teamchats").addClass("active-team")
    $(".contacticon").removeClass("active-team")
    $scope.chaticonclicked = true
    $scope.contacticonclicked = false
    $(".contact-icon").removeClass("active-icon")
    $(".contact-req").removeClass("contact-active")
    // $(".allchats").siblings().removeClass("contact-active")
    // $(".chat-name").siblings().removeClass("active-icon")
    if(currentfriend.name){
        $scope.activeitem = currentfriend.name
    }
   else{
    $scope.activeitem = currentfriend.firstname+currentfriend.lastname
   }
    $scope.friendstrue = true
   
    // $(".allchats").addClass("contact-active")
    // $(".chat-name").addClass("active-icon")
    // const starCountRef = ref(db, 'users/');
    // onValue(starCountRef, (snapshot) => {
    //     $scope.data = snapshot.val();
    // });
    $scope.findinvitedfriend = $scope.data.findIndex((e)=>{
 return e.email == currentfriend.email
 
})


// $scope.friends1 = $scope.data[$scope.findinvitedfriend]
$scope.friend = $scope.data[$scope.findinvitedfriend]
$scope.friendincurrent = $scope.friend.friends.findIndex(e=>{
    return e.email == $scope.currentUser.email
})
$scope.friendcolor = {
    backgroundColor: $scope.friend.color
}
        $scope.findfriendChat = $scope.currentUser.friends.findIndex((e)=>{
            return e.email == $scope.friend.email
            })
            $scope.currentfriendname =  $scope.currentUser.friends[$scope.findfriendChat]
            $scope.currentfriend = $scope.currentUser.friends[$scope.findfriendChat].chat
           
            pushunseenmessage($scope.currentUser.id, $scope.findfriendChat, [])
            pushnewmessage($scope.currentUser.id, $scope.findfriendChat, [])
            if($scope.friendincurrent !== -1){
                updateactiveinchat($scope.friend.id, $scope.friendincurrent , 'active')
            }
           
            scrolldown()
            // var height = window.innerHeight
            // if(height > 820){
            //     $(".allchats-box").attr("style", "height: 80vh")
            // }else{
            //     $(".allchats-box").attr("style", "height: 77vh")
            // }
           
          
}






$scope.friends1 = (currentfriend)=>{
    $scope.whenfilesclicked = false
    
    $scope.chaticonclicked = false
    $scope.contacticonclicked = true
    $scope.findinvitedfriend = $scope.data.findIndex((e)=>{
 return e.email == currentfriend.email
})
// if(currentfriend.name){
//     $scope.activeitem = currentfriend.name
// }
// else{
// $scope.activeitem = currentfriend.firstname+currentfriend.lastname
// }
// $scope.friends1 = $scope.data[$scope.findinvitedfriend]
$scope.friend = $scope.data[$scope.findinvitedfriend]
        $scope.findfriendChat = $scope.currentUser.friends.findIndex((e)=>{
            return e.email == $scope.friend.email
            })
            $scope.currentfriendname =  $scope.currentUser.friends[$scope.findfriendChat]
            $scope.currentfriend = $scope.currentUser.friends[$scope.findfriendChat].chat
            $scope.clickedfriend = $scope.currentUser.friends[$scope.findfriendChat]
          

}
$scope.friends2 = (currentfriend)=>{
    
    $scope.chaticonclicked = true
    $scope.contacticonclicked = false
    $scope.findinvitedfriend = $scope.data.findIndex((e)=>{
 return e.email == currentfriend.email
})
if(currentfriend.name){
    $scope.activeitem = currentfriend.name
}
else{
$scope.activeitem = currentfriend.firstname+currentfriend.lastname
}

$scope.friend = $scope.data[$scope.findinvitedfriend]
$scope.friendcolor = {
    backgroundColor: $scope.friend.color
}
$scope.friend = $scope.data[$scope.findinvitedfriend]
        $scope.findfriendChat = $scope.currentUser.friends.findIndex((e)=>{
            return e.email == $scope.friend.email
            })
            $scope.currentfriendname =  $scope.currentUser.friends[$scope.findfriendChat]
            $scope.currentfriend = $scope.currentUser.friends[$scope.findfriendChat].chat
            $scope.clickedfriend = $scope.currentUser.friends[$scope.findfriendChat]

}

//     $scope.contactrequesttrue = false
//     $(".contact-icon").removeClass("active-icon")
//     $(".contact-req").removeClass("contact-active")
//     $scope.activeitem = currentfriend.name
//     $scope.friendstrue = false
//     $scope.starredfriend = true
//     // $(".allchats").addClass("contact-active")
//     // $(".chat-name").addClass("active-icon")
//     const starCountRef = ref(db, 'users/');
//     onValue(starCountRef, (snapshot) => {
//         $scope.data = snapshot.val();
//            $scope.findinvitedfriend = $scope.data.findIndex((e)=>{
//         return e.email == currentfriend.email
//     })
//     // $scope.friends1 = $scope.data[$scope.findinvitedfriend]
//    $scope.friend = $scope.data[$scope.findinvitedfriend]
// // for starred friend
// 
// $scope.findstarredfriend = $scope.currentUser.starredchat.findIndex(e=>{
//     return e.email == $scope.friend.emailget
// })
// $scope.starredname =  $scope.currentUser.starredchat[$scope.findfriendChat]
//     $scope.starredchat = $scope.currentUser.starredchat[$scope.findfriendChat].chat
//    });
// }

// Accept friends
// $scope.whenaccepted = true
$scope.acceptfriend = (accept)=>{
    
    // $scope.whenaccepted = false
    var current = localStorage.getItem("zoomCurrentUser")
  
    var currentUser = JSON.parse(current)
    if(current== undefined){
        var current = localStorage.getItem("zoomCurrentUser1")
        var currentUser = JSON.parse(current)
    }

            var date = new Date()
                var hour =  date.getHours()
                var minutes = date.getMinutes()
                 $scope.todaydate = date.getDate()
                 $scope.time = `${hour}:${minutes}`
                 $scope.hour = hour
                var days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thrusday", "Friday", "Saturday"]
                $scope.day = days[date.getDay()]
                const months = ["Jan","Feb","Mar","Apr","May","June","July","Aug","Sep","Oct","Nov","Dec"];
               $scope.month = months[date.getMonth()]
               $scope.year = date.getFullYear()




       $scope.findCurrentUser = $scope.data.findIndex((e)=>{
           return e.id == currentUser.id
       })
       $scope.friendIndex = $scope.data.findIndex((e)=>{
        return e.email == accept.request
    })
       $scope.currentUser = $scope.data[$scope.findCurrentUser ]
    $scope.friendIndexInSentRequest =  $scope.data[$scope.friendIndex].sendrequest.findIndex(e=>{
        return e.sended == $scope.currentUser.email
    })
    updatesentrequestaccepted($scope.friendIndex, $scope.friendIndexInSentRequest, 'accepted')

    unseenaccepted($scope.findCurrentUser, $scope.currentUser.unseenaccepted+1)
    unseenaccepted($scope.friendIndex, $scope.data[$scope.friendIndex].unseenaccepted+1)


       if($scope.currentUser.acceptedfriend !== undefined){
        $scope.acceptedfriend = $scope.currentUser.acceptedfriend
        var pushacceptfriend = {
            email: accept.request,
            name: accept.name,
            status:accept.status,
            color:accept.color,
            starred:false,
            accepted: 'currentuser',
            img:'../../assests/udhayakiran.jpg',
            date:  $scope.todaydate,
            time:  $scope.time,
            month: $scope.month,
            day: $scope.day,
            year: $scope.year,
            hour: $scope.hour,
        }
        $scope.acceptedfriend.push(pushacceptfriend)
        updateacceptdata($scope.findCurrentUser, $scope.acceptedfriend)
       }else{
        $scope.acceptedfriend = [
            {
                email: accept.request,
                name: accept.name,
                status:accept.status,
                color: accept.color,
                starred:false,
                accepted: 'currentuser',
                img:'../../assests/udhayakiran.jpg',
                date:  $scope.todaydate,
                time:  $scope.time,
                month: $scope.month,
                day: $scope.day,
                year: $scope.year,
                hour: $scope.hour,
            }
         
        ]
        updateacceptdata($scope.findCurrentUser, $scope.acceptedfriend)
       }

    

    if($scope.currentUser.friends !== undefined){
        $scope.acceptedfriend = $scope.currentUser.friends
        $scope.findIndex = $scope.acceptedfriend.findIndex(e=>{
            return e.email == accept.request
        })
        if($scope.findIndex == -1){
        var pushacceptfriend = {
            email: accept.request,
            name: accept.name,
            status:accept.status,
            color:accept.color,
            starred:false,
            img:'../../assests/udhayakiran.jpg',
            date:  $scope.todaydate,
            time:  $scope.time,
            month: $scope.month,
            day: $scope.day,
            year: $scope.year,
            hour: $scope.hour,
        
        }
        $scope.acceptedfriend.push(pushacceptfriend)
        pushedfrienddata($scope.findCurrentUser, $scope.acceptedfriend)
    }
    else{
        updatedeletedatainfriend($scope.currentUser.id, $scope.findIndex, [])
    }
    }
    else{
        $scope.acceptedfriend = {
            email: accept.request,
            name: accept.name,
            status:accept.status,
            color: accept.color,
            starred:false,
            img:'../../assests/udhayakiran.jpg',
            date:  $scope.todaydate,
            time:  $scope.time,
            month: $scope.month,
            day: $scope.day,
            year: $scope.year,
            hour: $scope.hour,
        }
        acceptfriend($scope.findCurrentUser, $scope.acceptedfriend)
    }
    
    $scope.friendIndex = $scope.data.findIndex((e)=>{
        return e.email == accept.request
    })
    $scope.friendUser = $scope.data[$scope.friendIndex]

    if($scope.friendUser.acceptedfriend !== undefined){
        $scope.acceptedfriend1 = $scope.friendUser.acceptedfriend
        var pushcurrentfriend = {
            email: $scope.currentUser.email,
            name: $scope.currentUser.firstname+$scope.currentUser.lastname,
            status: $scope.currentUser.status,
            color:$scope.currentUser.color,
            starred:false,
            accepted: 'friend',
            img:'../../assests/udhayakiran.jpg',
            date:  $scope.todaydate,
            time:  $scope.time,
            month: $scope.month,
            day: $scope.day,
            year: $scope.year,
            hour: $scope.hour,

        }
        $scope.acceptedfriend1.push(pushcurrentfriend)
        updateacceptdata($scope.friendIndex, $scope.acceptedfriend1)
       }else{
        $scope.acceptedfriend1 = [
        {
            email: $scope.currentUser.email,
            name: $scope.currentUser.firstname + $scope.currentUser.lastname,
            status: $scope.currentUser.status,
            color:$scope.currentUser.color,
            starred:false,
            accepted: 'friend',
            img:'../../assests/udhayakiran.jpg',
            date:  $scope.todaydate,
            time:  $scope.time,
            month: $scope.month,
            day: $scope.day,
            year: $scope.year,
            hour: $scope.hour,
        }
    ]
        updateacceptdata($scope.friendIndex, $scope.acceptedfriend1)
       }





    if($scope.friendUser.friends !== undefined){
        $scope.acceptedfriend1 = $scope.friendUser.friends
        $scope.findIndex = $scope.acceptedfriend1.findIndex(e=>{
            return e.email == $scope.currentUser.email
        })
        if($scope.findIndex == -1){
            var pushcurrentfriend = {
                email: $scope.currentUser.email,
                name: $scope.currentUser.firstname + $scope.currentUser.lastname,
                status: $scope.currentUser.status,
                color:$scope.currentUser.color,
                starred:false,
                img:'../../assests/udhayakiran.jpg' 
            }
            $scope.acceptedfriend1.push(pushcurrentfriend)
            pushedfrienddata($scope.friendIndex, $scope.acceptedfriend1)
        }else{
            updatedeletedatainfriend($scope.friendIndex, $scope.findIndex, [])
        }
        
    }else{
        $scope.acceptedfriend1 = {
            email: $scope.currentUser.email,
            name: $scope.currentUser.firstname  + $scope.currentUser.lastname,
            status: $scope.currentUser.status,
            color:$scope.currentUser.color,
            starred:false,
            img:'../../assests/udhayakiran.jpg'
        }
        acceptfriend($scope.friendIndex, $scope.acceptedfriend1)
    }
    $scope.findreceiverequestIndex = $scope.currentUser.receiverequest.findIndex(e=>{
        return e.request == accept.request
    })
   $scope.splicedreceivedrequest =  $scope.currentUser.receiverequest.splice($scope.findreceiverequestIndex, 1)
   updatereceiverequest($scope.currentUser.id, $scope.currentUser.receiverequest)
   $scope.notificationwindow = {
    name: "Contact Request",
    content: `${$scope.currentUser.firstname+$scope.currentUser.lastname} accepted your contact request`,
    email: $scope.currentUser.email,
    title:"Accepted"
}
setnotificationwindow($scope.friendIndex, $scope.notificationwindow)
}

// Decline friends

$scope.declinefriend = (decline) =>{
    
    $scope.findreceiverequestIndex = $scope.currentUser.receiverequest.findIndex(e=>{
        return e.request == decline.request
    })
   $scope.splicedreceivedrequest =  $scope.currentUser.receiverequest.splice($scope.findreceiverequestIndex, 1)
   updatereceiverequest($scope.currentUser.id, $scope.currentUser.receiverequest)
}

// Stared friend
$scope.stargreytrue = true
$scope.starorangetrue = false
$scope.starclicked1 = (friend)=>{
    $scope.stargreytrue = false
$scope.starorangetrue = true
   
    $scope.findfriendincurrent = $scope.currentUser.friends.findIndex(e=>{
        return e.email == friend.email
    })
    $scope.starredclickedfriend = $scope.currentUser.friends[$scope.findfriendincurrent]

    updatestaredinfriends($scope.currentUser.id,   $scope.findfriendincurrent, true)
    $scope.friends1(friend)
    $scope.contacts()
}
$scope.starremove1= (friend)=>{
    $scope.stargreytrue = true
    $scope.starorangetrue = false
   
    $scope.findfriendincurrent = $scope.currentUser.friends.findIndex(e=>{
        return e.email == friend.email
    })

    updatestaredinfriends($scope.currentUser.id,   $scope.findfriendincurrent, false)
    $scope.friends1(friend)
    $scope.contacts()
}
$scope.starclicked = (friend)=>{
    $scope.stargreytrue = false
$scope.starorangetrue = true
   
    $scope.findfriendincurrent = $scope.currentUser.friends.findIndex(e=>{
        return e.email == friend.email
    })
    $scope.starredclickedfriend = $scope.currentUser.friends[$scope.findfriendincurrent]

    updatestaredinfriends($scope.currentUser.id,   $scope.findfriendincurrent, true)
    $scope.friends(friend)
}
$scope.starremove = (friend)=>{
    $scope.stargreytrue = true
    $scope.starorangetrue = false
   
    $scope.findfriendincurrent = $scope.currentUser.friends.findIndex(e=>{
        return e.email == friend.email
    })

    updatestaredinfriends($scope.currentUser.id,   $scope.findfriendincurrent, false)
    $scope.friends(friend)
}

$scope.whenvideotrue = false
$scope.whenimagetrue = false
$scope.fileschanged = (event)=>{
        
    $("#whenchange").attr('style', "padding-left: 38px;")
   
        const fileInput = event.target;
        const file = fileInput.files[0];
     if(file.type[0] == 'i'){
        $("#setimage").attr('src', file.path)
        
     }else{
        $("#setimage").attr('src', '../../assests/video.gif')
     }
     $('.chat-box').addClass('chat-box-1')
        $("#setimage").addClass('setimage')
        $scope.whenchangetrue = true
    // image.src = file.path
        $("#whenchange").val(file.name)
      var whenchange = document.getElementById("whenchange")
      whenchange.click()
      $scope.messages = file.name

  $scope.fileInfo = {
    name: file.name,
    type: file.type,
    size: file.size,
  };
  const reader = new FileReader();
  reader.onload = (event) => {
    $scope.fileContent = event.target.result;
    
  };
  reader.readAsArrayBuffer(file);
//   ipcRenderer.send('get-file', fileInfo)
//   ipcRenderer.on('show-url', (e, url)=>{
//     $scope.url = url
// })


}
$scope.downloadimage = (user) =>{
   var fileInfo = {
        name: user.filename,
        type:user.filetype,
        size: user.filesize,
      };
      ipcRenderer.send('download-file', fileInfo);
}

ipcRenderer.on("url-download", (e, url, name)=>{
  var a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
})

$scope.whenchangetrue = false
$scope.unseenmessage = 0
$scope.sendingmessage = (message)=>{
    scrolldown()
    
    if(message == undefined){
       var message =  $("#whenchange").val()
    }
    if(message){
        $scope.messages = null
        $scope.whenhovertrue = false
        $scope.whenhovertrue2 = false
        $scope.whenhovertrue1 = false
        $(".messageinput").val('')
    
    $("#whenchange").removeAttr('style', "padding-left: 38px;")
    $("#setimage").removeClass('setimage')
    $("#setimage").removeAttr('src')
    $('.chat-box').removeClass('chat-box-1')
   if($scope.whenchangetrue == true){
    var fileInfo = $scope.fileInfo
    // if(fileInfo.type == )
    var size = fileInfo.size.toString()
    var fileContent = $scope.fileContent
    ipcRenderer.send('uploadimage', { fileInfo, fileContent });
    // ipcRenderer.send('get-file', fileInfo)
    $scope.url = geturl(fileInfo)

    // ipcRenderer.on('show-url', (e, url)=>{
    //     $scope.url = url
    // })
   }
   $("#whenchange").val('')
   $scope.messages = null
    var date = new Date()
   var hour =  date.getHours()
   var minutes = date.getMinutes()
    $scope.todaydate = date.getDate()
    $scope.time = `${hour}:${minutes}`
    $scope.hour = hour
   var days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thrusday", "Friday", "Saturday"]
   $scope.day = days[date.getDay()]
   const months = ["Jan","Feb","Mar","Apr","May","June","July","Aug","Sep","Oct","Nov","Dec"];
  $scope.month = months[date.getMonth()]
  $scope.year = date.getFullYear()

    var current = localStorage.getItem("zoomCurrentUser")
    var currentUser = JSON.parse(current)
    if(current == undefined){
        var current = localStorage.getItem("zoomCurrentUser1")
        var currentUser = JSON.parse(current)
      }
       $scope.findCurrentUser = $scope.data.findIndex((e)=>{
           return e.id == currentUser.id
       })
       $scope.currentUser = $scope.data[$scope.findCurrentUser ]
       $scope.currentUserfriendIndex = $scope.currentUser.friends.findIndex((e)=>{
           return e.email == $scope.friend.email
       })
       $scope.currentUserfriend = $scope.currentUser.friends.find((e)=>{
           return e.email == $scope.friend.email
       })
       $scope.findfriendIndex = $scope.data.findIndex(e=>{
        return e.email == $scope.friend.email
       })
       $scope.friendArrayIndex = $scope.data[$scope.findfriendIndex].friends.findIndex((e)=>{
           return e.email == $scope.currentUser.email
       })
       $scope.friendlistincurrent =$scope.data[$scope.findfriendIndex].friends[$scope.friendArrayIndex]

       

      if($scope.currentUser.friends[0].email == $scope.friend.email){
        $scope.whenhovertrue = false
                    if($scope.currentUser.friends[0].chat !== undefined){
                        $scope.currentfriend = $scope.currentUser.friends[0].chat
                        if($scope.whenchangetrue == false){
            
                            var currentmessage = {
                                you :  message,
                                date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour: $scope.hour,
                                    color:$scope.currentUser.color,
                                    name:$scope.currentUser.firstname +$scope.currentUser.lastname
                            }
                            $scope.currentfriend.push(currentmessage)
                            scrolldown()
                            for(var i=0; i<$scope.currentfriend.length; i++){
                                delete $scope.currentfriend[i].$$hashKey
                            }
                            pushselfchat($scope.findCurrentUser , $scope.currentfriend , $scope.currentUserfriendIndex)
                        }else{
                            if(fileInfo.type[0]== 'i'){
                                var currentmessage = {
                                    you :  fileInfo.name,
                                    date:  $scope.todaydate,
                                        time:  $scope.time,
                                        month: $scope.month,
                                        day: $scope.day,
                                        year: $scope.year,
                                        hour: $scope.hour,
                                        color:$scope.currentUser.color,
                                        name:$scope.currentUser.firstname+$scope.currentUser.lastname,
                                        filesimage: true,
                                        size,
                                        filesize: fileInfo.size,
                                        filetype: fileInfo.type,
                                        filename: fileInfo.name,
                                  
                                }
                                $scope.currentfriend.push(currentmessage)
        
                                for(var i=0; i<$scope.currentfriend.length; i++){
                                    delete $scope.currentfriend[i].$$hashKey
                                }
                                pushselfchat($scope.findCurrentUser , $scope.currentfriend , $scope.currentUserfriendIndex)
                            }else{
                                var currentmessage = {
                                    you :  fileInfo.name,
                                    date:  $scope.todaydate,
                                        time:  $scope.time,
                                        month: $scope.month,
                                        day: $scope.day,
                                        year: $scope.year,
                                        hour: $scope.hour,
                                        color:$scope.currentUser.color,
                                        name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                        filesvideo: true,
                                        size,
                                        filesize: fileInfo.size,
                                        filetype: fileInfo.type,
                                        filename: fileInfo.name,
                                
                                }
                                $scope.currentfriend.push(currentmessage)
                                scrolldown()
                                for(var i=0; i<$scope.currentfriend.length; i++){
                                    delete $scope.currentfriend[i].$$hashKey
                                }
                                pushselfchat($scope.findCurrentUser , $scope.currentfriend , $scope.currentUserfriendIndex)
                            }
                          
                        }
                        
                    }else{
                        var currentfriend  = message
                   
                        if($scope.whenchangetrue == false){
                            $scope.currentfriend = [
                                {
                                    you:message,
                                    date:$scope.todaydate,
                                    month:$scope.month,
                                    year:$scope.year,
                                    time: $scope.time,
                                    day:$scope.day,
                                    hour:$scope.hour,
                                
                                    
                                }
                            ]
                            scrolldown()
                            selfchat($scope.findCurrentUser , currentfriend , $scope.currentUserfriendIndex, $scope.todaydate, $scope.month, $scope.year, $scope.time, $scope.day,$scope.hour, $scope.currentUser.color, $scope.currentUser.firstname +$scope.currentUser.lastname)
                        }else{
            
                            if(fileInfo.type[0]== 'i'){
                                $scope.currentfriend = [
                                    {
                                        you:fileInfo.name,
                                        date:$scope.todaydate,
                                        month:$scope.month,
                                        year:$scope.year,
                                        time: $scope.time,
                                        day:$scope.day,
                                        hour:$scope.hour,
                                        filesimage:true,
                                        size,
                                        filename: fileInfo.name,
                                        filesize: fileInfo.size,
                                        filetype: fileInfo.type,
                                  
                                     
                                        
                                    }
                                ]
                                scrolldown()
                                selfchatfiles($scope.findCurrentUser , fileInfo.name , $scope.currentUserfriendIndex, $scope.todaydate, $scope.month, $scope.year, $scope.time, $scope.day,$scope.hour, $scope.currentUser.color, $scope.currentUser.firstname +$scope.currentUser.lastname, size, fileInfo.size, fileInfo.type, fileInfo.name)
                            }
                           else{
                            $scope.currentfriend = [
                                {
                                    you:fileInfo.name,
                                    date:$scope.todaydate,
                                    month:$scope.month,
                                    year:$scope.year,
                                    time: $scope.time,
                                    day:$scope.day,
                                    hour:$scope.hour,
                                    filesvideo:true,
                                    size,
                                    filename: fileInfo.name,
                                    filesize: fileInfo.size,
                                    filetype: fileInfo.type,
                                

                                    
                                }
                            ]
                            scrolldown()
                            selfchatvideo($scope.findCurrentUser , fileInfo.name , $scope.currentUserfriendIndex, $scope.todaydate, $scope.month, $scope.year, $scope.time, $scope.day,$scope.hour, $scope.currentUser.color, $scope.currentUser.firstname +$scope.currentUser.lastname, size, fileInfo.name, fileInfo.size, fileInfo.name)
                           }
                        }
                       
                    }
             
                }

            else{
                if($scope.currentUserfriend.chat && $scope.friendlistincurrent.chat){
                    
                    if($scope.currentUserfriend.chat[$scope.currentUserfriend.chat.length-1].you !== undefined  & $scope.friendlistincurrent.chat[$scope.friendlistincurrent.chat.length-1].friendchat !==undefined){
           
                        if($scope.whenchangetrue == true){
                            if(fileInfo.type[0] == 'i'){
                                $scope.currentfriend = $scope.currentUserfriend.chat
                                var currentmessage = {
                                        you :  fileInfo.name,
                                        date:  $scope.todaydate,
                                        time:  $scope.time,
                                        month: $scope.month,
                                        day: $scope.day,
                                        year: $scope.year,
                                        hour: $scope.hour,
                                        color:$scope.currentUser.color,
                                        name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                        filesimage: true,
                                        size,
                                        filesize: fileInfo.size,
                                        filetype: fileInfo.type,
                                        filename: fileInfo.name,

                                }
                                $scope.currentfriend.push(currentmessage)
                                scrolldown()
                                $scope.friendcurrent = $scope.friendlistincurrent.chat
                                var friendcurrentmessage = {
                                    friendchat :  fileInfo.name,
                                    date:  $scope.todaydate,
                                        time:  $scope.time,
                                        month: $scope.month,
                                        day: $scope.day,
                                        year: $scope.year,
                                        hour: $scope.hour,
                                        color:$scope.currentUser.color,
                                        name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                        filesimage: true,
                                        size,
                                        filesize: fileInfo.size,
                                        filetype: fileInfo.type,
                                        filename: fileInfo.name,
                                        
                                }
                                $scope.friendcurrent.push(friendcurrentmessage)
                                pushchats($scope.findCurrentUser , $scope.currentfriend , $scope.currentUserfriendIndex,$scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendcurrent)
                            }else{
                                $scope.currentfriend = $scope.currentUserfriend.chat
                                var currentmessage = {
                                        you :  fileInfo.name,
                                        date:  $scope.todaydate,
                                        time:  $scope.time,
                                        month: $scope.month,
                                        day: $scope.day,
                                        year: $scope.year,
                                        hour: $scope.hour,
                                        color:$scope.currentUser.color,
                                        name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                        filesvideo: true,
                                        size,
                                        filesize: fileInfo.size,
                                        filetype: fileInfo.type,
                                        filename: fileInfo.name,
                                        
                                }
                                $scope.currentfriend.push(currentmessage)
                                scrolldown()
                                $scope.friendcurrent = $scope.friendlistincurrent.chat
                                var friendcurrentmessage = {
                                    friendchat :  fileInfo.name,
                                    date:  $scope.todaydate,
                                        time:  $scope.time,
                                        month: $scope.month,
                                        day: $scope.day,
                                        year: $scope.year,
                                        hour: $scope.hour,
                                        color:$scope.currentUser.color,
                                        name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                        filesvideo: true,
                                        size,
                                        filesize: fileInfo.size,
                                        filetype: fileInfo.type,
                                        filename: fileInfo.name,
                             
                                }
                                $scope.friendcurrent.push(friendcurrentmessage)
                                pushchats($scope.findCurrentUser , $scope.currentfriend , $scope.currentUserfriendIndex,$scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendcurrent)
                            }
                           
                        }else{
                            $scope.currentfriend = $scope.currentUserfriend.chat
                            var currentmessage = {
                                you :  message,
                                date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour: $scope.hour,
                                    color:$scope.currentUser.color,
                                    name:$scope.currentUser.firstname +$scope.currentUser.lastname
                            }
                            $scope.currentfriend.push(currentmessage)
                            scrolldown()
                            $scope.friendcurrent = $scope.friendlistincurrent.chat
                            var friendcurrentmessage = {
                                friendchat :  message,
                                date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour: $scope.hour,
                                    color:$scope.currentUser.color,
                                    name:$scope.currentUser.firstname +$scope.currentUser.lastname
                            }
                            $scope.friendcurrent.push(friendcurrentmessage)
                            pushchats($scope.findCurrentUser , $scope.currentfriend , $scope.currentUserfriendIndex,$scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendcurrent)
                        }
                   
                        if($scope.currentUser.friends[ $scope.currentUserfriendIndex].active == 'inactive' || $scope.currentUser.friends[ $scope.currentUserfriendIndex].active == undefined){
                            if( $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].unseenmessage !== undefined){
                                $scope.friendunseenmessage = $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].unseenmessage
                            pushunseenmessage($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendunseenmessage+1)
                          
                            }else{
                                pushunseenmessage($scope.findinvitedfriend, $scope.friendArrayIndex, 1)
                               
                            }
                        }
                        if($scope.currentUser.friends[ $scope.currentUserfriendIndex].active == 'active'){
                            if( $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].newmessage !== undefined){
                                $scope.friendunseenmessage = $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].newmessage
                            
                            pushnewmessage($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendunseenmessage+1)
                            }else{
                               
                                pushnewmessage($scope.findinvitedfriend, $scope.friendArrayIndex, 1)
                            }
                        }
                        pushnewmessage($scope.findCurrentUser, $scope.currentUserfriendIndex, [])
                       
                    }
                    else if($scope.currentUserfriend.chat[$scope.currentUserfriend.chat.length-1].friendchat !== undefined & $scope.friendlistincurrent.chat[$scope.friendlistincurrent.chat.length-1].you !== undefined){
                        if($scope.whenchangetrue == true){
                           
                            var currentfriend = $scope.currentUserfriend.chat
                            $scope.currentfriend = $scope.currentUserfriend.chat
                            if(fileInfo.type[0]=='i'){
                                var currentmessage = {
                                    you :  fileInfo.name,
                                    date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour: $scope.hour,
                                    color:$scope.currentUser.color,
                                    name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                    filesimage: true,
                                    size,
                                    filesize: fileInfo.size,
                                    filetype: fileInfo.type,
                                    filename: fileInfo.name,
                                  
                                }
                                $scope.currentfriend.push(currentmessage)
                                scrolldown()
                            }else{
                                var currentmessage = {
                                    you :  fileInfo.name,
                                    date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour: $scope.hour,
                                    color:$scope.currentUser.color,
                                    name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                    filesvideo: true,
                                    size,
                                    filesize: fileInfo.size,
                                    filetype: fileInfo.type,
                                    filename: fileInfo.name,
                                  
                                }
                                $scope.currentfriend.push(currentmessage)
                                scrolldown()
                            }
                           
                            $scope.friendcurrent = $scope.friendlistincurrent.chat
                            if(fileInfo.type[0] == 'i'){
                                var friendcurrentmessage = {
                                    friendchat :  fileInfo.name,
                                    date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour:$scope.hour,
                                    color:$scope.currentUser.color,
                                    name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                    filesimage: true,
                                    size,
                                    filesize: fileInfo.size,
                                    filetype: fileInfo.type,
                                    filename: fileInfo.name,
                       
    
                                }
                                $scope.friendcurrent.push(friendcurrentmessage)
                                scrolldown()
                            }else{
                                var friendcurrentmessage = {
                                    friendchat :  fileInfo.name,
                                    date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour:$scope.hour,
                                    color:$scope.currentUser.color,
                                    name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                    filesvideo: true,
                                    size,
                                    filesize: fileInfo.size,
                                    filetype: fileInfo.type,
                                    filename: fileInfo.name,
                                   
    
                                }
                                $scope.friendcurrent.push(friendcurrentmessage)
                                scrolldown()
                            }
                          
                         
                            pushchats($scope.findCurrentUser ,  $scope.currentfriend , $scope.currentUserfriendIndex,$scope.findinvitedfriend, $scope.friendArrayIndex,  $scope.friendcurrent)
                        }else{
                            var currentfriend = $scope.currentUserfriend.chat
                            $scope.currentfriend = $scope.currentUserfriend.chat
                            var currentmessage = {
                                you :  message,
                                date:  $scope.todaydate,
                                time:  $scope.time,
                                month: $scope.month,
                                day: $scope.day,
                                year: $scope.year,
                                hour: $scope.hour,
                                color:$scope.currentUser.color,
                                name:$scope.currentUser.firstname +$scope.currentUser.lastname
                            }
                            $scope.currentfriend.push(currentmessage)
                            $scope.friendcurrent = $scope.friendlistincurrent.chat
                            var friendcurrentmessage = {
                                friendchat :  message,
                                date:  $scope.todaydate,
                                time:  $scope.time,
                                month: $scope.month,
                                day: $scope.day,
                                year: $scope.year,
                                hour:$scope.hour,
                                color:$scope.currentUser.color,
                                name:$scope.currentUser.firstname +$scope.currentUser.lastname

                            }
                            $scope.friendcurrent.push(friendcurrentmessage)
                            scrolldown()
                         
                            pushchats($scope.findCurrentUser ,  $scope.currentfriend , $scope.currentUserfriendIndex,$scope.findinvitedfriend, $scope.friendArrayIndex,  $scope.friendcurrent)
                        }   
                        if($scope.currentUser.friends[ $scope.currentUserfriendIndex].active == 'inactive' || $scope.currentUser.friends[ $scope.currentUserfriendIndex].active == undefined){
                        
                            if( $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].unseenmessage !== undefined){
                                $scope.friendunseenmessage = $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].unseenmessage
                            pushunseenmessage($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendunseenmessage+1)
                           
                            }else{
                                pushunseenmessage($scope.findinvitedfriend, $scope.friendArrayIndex, 1)
                               
                            }
                        }
                        if($scope.currentUser.friends[ $scope.currentUserfriendIndex].active == 'active'){
                            if( $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].newmessage !== undefined){
                                $scope.friendunseenmessage = $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].newmessage
                            
                            pushnewmessage($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendunseenmessage+1)
                            }else{
                               
                                pushnewmessage($scope.findinvitedfriend, $scope.friendArrayIndex, 1)
                            }
                        }
                        pushnewmessage($scope.findCurrentUser,  $scope.currentUserfriendIndex, [])
                        }
            
                   }
                   else if($scope.currentUserfriend.chat && $scope.friendlistincurrent.chat == undefined){
                    if($scope.whenchangetrue == true){
                        if(fileInfo.type[0] == 'i'){
                            $scope.currentfriend = $scope.currentUserfriend.chat
                            var currentmessage = {
                                you :  fileInfo.name,
                                date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour: $scope.hour,
                                    color:$scope.currentUser.color,
                                    name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                    filesimage: true,
                                    size,
                                    filesize: fileInfo.size,
                                    filetype: fileInfo.type,
                                    filename: fileInfo.name,
                                  
                            }
                            $scope.currentfriend.push(currentmessage)
                            scrolldown()
                            $scope.friendcurrent = [
                                {
                                    friendchat :  fileInfo.name,
                                    date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour: $scope.hour,
                                    filesimage: true,
                                    size,
                                    filesize: fileInfo.size,
                                    filetype: fileInfo.type,
                                    filename: fileInfo.name,
                                 
                                }
                             ]
                            pushcurrentuserchat($scope.findCurrentUser , $scope.currentfriend , $scope.currentUserfriendIndex)
                            pushfriendchat($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendcurrent)
                        }else{
                            $scope.currentfriend = $scope.currentUserfriend.chat
                            var currentmessage = {
                                you :  fileInfo.name,
                                date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour: $scope.hour,
                                    color:$scope.currentUser.color,
                                    name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                    filesvideo: true,
                                    size,
                                    filesize: fileInfo.size,
                                    filetype: fileInfo.type,
                                    filename: fileInfo.name,
                                 
                            }
                            $scope.currentfriend.push(currentmessage)
                            scrolldown()
                            $scope.friendcurrent = [
                                {
                                    friendchat :  fileInfo.name,
                                    date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour: $scope.hour,
                                    filesvideo: true,
                                    size,
                                    filesize: fileInfo.size,
                                    filetype: fileInfo.type,
                                    filename: fileInfo.name,
                        
                                }
                             ]
                            pushcurrentuserchat($scope.findCurrentUser , $scope.currentfriend , $scope.currentUserfriendIndex)
                            pushfriendchat($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendcurrent)
                        }
                
                }else{
                    $scope.currentfriend = $scope.currentUserfriend.chat
                    var currentmessage = {
                        you :  message,
                        date:  $scope.todaydate,
                            time:  $scope.time,
                            month: $scope.month,
                            day: $scope.day,
                            year: $scope.year,
                            hour: $scope.hour,
                            color:$scope.currentUser.color,
                            name:$scope.currentUser.firstname +$scope.currentUser.lastname
                    }
                    $scope.currentfriend.push(currentmessage)
                    scrolldown()
                    $scope.friendcurrent = [
                        {
                            friendchat :  message,
                            date:  $scope.todaydate,
                            time:  $scope.time,
                            month: $scope.month,
                            day: $scope.day,
                            year: $scope.year,
                            hour: $scope.hour
                        }
                     ]
                    pushcurrentuserchat($scope.findCurrentUser , $scope.currentfriend , $scope.currentUserfriendIndex)
                    pushfriendchat($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendcurrent)
                }
                if($scope.currentUser.friends[ $scope.currentUserfriendIndex].active == 'inactive' || $scope.currentUser.friends[ $scope.currentUserfriendIndex].active == undefined){
                        if( $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].unseenmessage !== undefined){
                            $scope.friendunseenmessage = $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].unseenmessage
                        pushunseenmessage($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendunseenmessage+1)
                  
                        }else{
                            pushunseenmessage($scope.findinvitedfriend, $scope.friendArrayIndex, 1)
                           
                        }
                    }
                    if($scope.currentUser.friends[ $scope.currentUserfriendIndex].active == 'active'){
                        if( $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].newmessage !== undefined){
                            $scope.friendunseenmessage = $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].newmessage
                        
                        pushnewmessage($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendunseenmessage+1)
                        }else{
                           
                            pushnewmessage($scope.findinvitedfriend, $scope.friendArrayIndex, 1)
                        }
                    }
                    pushnewmessage($scope.findCurrentUser,  $scope.currentUserfriendIndex, [])
                        
                   }
                  else if($scope.currentUserfriend.chat == undefined && $scope.friendlistincurrent.chat){
                    if($scope.whenchangetrue == true){
                        if(fileInfo.type[0] == 'i'){
                            $scope.currentfriend = [
                                {
                                you :  fileInfo.name,
                                date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour: $scope.hour,
                                    color:$scope.currentUser.color,
                                    name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                    filesimage: true,
                                    size,
                                    filesize: fileInfo.size,
                                    filetype: fileInfo.type,
                                    filename: fileInfo.name,
                        
                            }
                        ]
                            $scope.friendcurrent = $scope.friendlistincurrent.chat
                            var friendcurrentmessage = {
                                friendchat :  fileInfo.name,
                                date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour: $scope.hour,
                                    color:$scope.currentUser.color,
                                    name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                    filesimage:true, 
                                    size,
                                    filesize: fileInfo.size,
                                    filetype: fileInfo.type,
                                    filename: fileInfo.name,
                         
                            }
                            $scope.friendcurrent.push(friendcurrentmessage)
                            pushcurrentuserchat($scope.findCurrentUser , $scope.currentfriend , $scope.currentUserfriendIndex)
                            pushfriendchat($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendcurrent)
                        }else{
                            $scope.currentfriend = [
                                {
                                you :  fileInfo.name,
                                date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour: $scope.hour,
                                    color:$scope.currentUser.color,
                                    name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                    filesvideo: true,
                                    size,
                                    filesize: fileInfo.size,
                                    filetype: fileInfo.type,
                                    filename: fileInfo.name,
                               
                            }
                        ]
                        scrolldown()
                            $scope.friendcurrent = $scope.friendlistincurrent.chat
                            var friendcurrentmessage = {
                                friendchat :  fileInfo.name,
                                date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour: $scope.hour,
                                    color:$scope.currentUser.color,
                                    name:$scope.currentUser.firstname +$scope.currentUser.lastname,
                                    filesvideo:true, 
                                    size,
                                    filesize: fileInfo.size,
                                    filetype: fileInfo.type,
                                    filename: fileInfo.name,
                                  
                            }
                            $scope.friendcurrent.push(friendcurrentmessage)
                            pushcurrentuserchat($scope.findCurrentUser , $scope.currentfriend , $scope.currentUserfriendIndex)
                            pushfriendchat($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendcurrent)
                        }
                
                    }
                    else{
                        $scope.currentfriend = [
                            {
                            you :  message,
                            date:  $scope.todaydate,
                                time:  $scope.time,
                                month: $scope.month,
                                day: $scope.day,
                                year: $scope.year,
                                hour: $scope.hour,
                                color:$scope.currentUser.color,
                                name:$scope.currentUser.firstname +$scope.currentUser.lastname
                        }
                    ]
                    scrolldown()
                        $scope.friendcurrent = $scope.friendlistincurrent.chat
                        var friendcurrentmessage = {
                            friendchat :  message,
                            date:  $scope.todaydate,
                                time:  $scope.time,
                                month: $scope.month,
                                day: $scope.day,
                                year: $scope.year,
                                hour: $scope.hour,
                                color:$scope.currentUser.color,
                                name:$scope.currentUser.firstname +$scope.currentUser.lastname
                        }
                        $scope.friendcurrent.push(friendcurrentmessage)
                        pushcurrentuserchat($scope.findCurrentUser , $scope.currentfriend , $scope.currentUserfriendIndex)
                        pushfriendchat($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendcurrent)
                    }

                   
                    if($scope.currentUser.friends[ $scope.currentUserfriendIndex].active == 'inactive' || $scope.currentUser.friends[ $scope.currentUserfriendIndex].active == undefined){

                        if( $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].unseenmessage !== undefined){
                            $scope.friendunseenmessage = $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].unseenmessage
                        pushunseenmessage($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendunseenmessage+1)
                        pushnewmessage($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendunseenmessage+1)
                        }else{
                            pushunseenmessage($scope.findinvitedfriend, $scope.friendArrayIndex, 1)
                            pushnewmessage($scope.findinvitedfriend, $scope.friendArrayIndex, 1)
                        }

                    }
                    if($scope.currentUser.friends[ $scope.currentUserfriendIndex].active == 'active'){
                        if( $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].newmessage !== undefined){
                            $scope.friendunseenmessage = $scope.data[$scope.findinvitedfriend].friends[$scope.friendArrayIndex].newmessage
                        
                        pushnewmessage($scope.findinvitedfriend, $scope.friendArrayIndex, $scope.friendunseenmessage+1)
                        }else{
                           
                            pushnewmessage($scope.findinvitedfriend, $scope.friendArrayIndex, 1)
                        }
                    }
                        pushnewmessage($scope.findCurrentUser,  $scope.currentUserfriendIndex, [])
                    



                  }   
                   else{
              
                          var currentfriend  = message
                       
                        $scope.friendcurrent  = message
                        pushnewmessage($scope.findinvitedfriend, $scope.friendArrayIndex, true)
                        $scope.name = $scope.currentUser.firstname +$scope.currentUser.lastname
                        if($scope.whenchangetrue == true){
                            if(fileInfo.type[0] =='i'){
                                $scope.currentfriend = [
                                    {
                                        you :  fileInfo.name,
                                        date:  $scope.todaydate,
                                        time:  $scope.time,
                                        month: $scope.month,
                                        day: $scope.day,
                                        year: $scope.year,
                                        hour: $scope.hour,
                                        size,
                                        filesimage: true,
                                        filesize: fileInfo.size,
                                        filetype: fileInfo.type,
                                        filename: fileInfo.name,
                                       
                                    }
                                 ]
                                 scrolldown()
                                selfchatfiles($scope.findCurrentUser , fileInfo.name , $scope.currentUserfriendIndex, $scope.todaydate, $scope.month, $scope.year, $scope.time, $scope.day,$scope.hour, $scope.currentUser.color, $scope.currentUser.firstname +$scope.currentUser.lastname, size, fileInfo.name, fileInfo.size, fileInfo.type)
                                selfchatfilesfriend($scope.currentUserfriendIndex ,  fileInfo.name , $scope.findinvitedfriend, $scope.todaydate, $scope.month, $scope.year, $scope.time, $scope.day,$scope.hour, $scope.currentUser.color, $scope.currentUser.firstname +$scope.currentUser.lastname, size, fileInfo.name, fileInfo.size, fileInfo.type)
                            }else{
                                $scope.currentfriend = [
                                    {
                                        you :  fileInfo.name,
                                        date:  $scope.todaydate,
                                        time:  $scope.time,
                                        month: $scope.month,
                                        day: $scope.day,
                                        year: $scope.year,
                                        hour: $scope.hour,
                                        size,
                                        filesvideo: true,
                                        filesize: fileInfo.size,
                                        filetype: fileInfo.type,
                                        filename: fileInfo.name,
                   
                                    }
                                 ]
                                selfchatfiles($scope.findCurrentUser , fileInfo.name , $scope.currentUserfriendIndex, $scope.todaydate, $scope.month, $scope.year, $scope.time, $scope.day,$scope.hour, $scope.currentUser.color, $scope.currentUser.firstname +$scope.currentUser.lastname, size, fileInfo.name, fileInfo.size, fileInfo.type)
                                selfchatfilesvideofriend($scope.currentUserfriendIndex ,  fileInfo.name , $scope.findinvitedfriend, $scope.todaydate, $scope.month, $scope.year, $scope.time, $scope.day,$scope.hour, $scope.currentUser.color, $scope.currentUser.firstname +$scope.currentUser.lastname, size, fileInfo.name, fileInfo.size, fileInfo.type)
                            }
                           
                        }else{
                            $scope.currentfriend = [
                                {
                                    you :  message,
                                    date:  $scope.todaydate,
                                    time:  $scope.time,
                                    month: $scope.month,
                                    day: $scope.day,
                                    year: $scope.year,
                                    hour: $scope.hour
                                }
                             ]
                             scrolldown()
                            currentfriendupdatemessage($scope.findCurrentUser , currentfriend , $scope.currentUserfriendIndex,$scope.findinvitedfriend, $scope.friendcurrent,  $scope.friendArrayIndex, $scope.todaydate, $scope.month, $scope.year, $scope.time, $scope.day,$scope.hour, $scope.currentUser.color, $scope.name)
                        }
                        if($scope.currentUser.friends[ $scope.currentUserfriendIndex].active == 'inactive' || $scope.currentUser.friends[ $scope.currentUserfriendIndex].active == undefined){
                        pushunseenmessage($scope.findinvitedfriend, $scope.friendArrayIndex, 1)
                       
                        }
                        if($scope.currentUser.friends[ $scope.currentUserfriendIndex].active == 'active' ){
                            pushnewmessage($scope.findinvitedfriend, $scope.friendArrayIndex, 1)
                       
                        }
                        pushnewmessage($scope.findCurrentUser,  $scope.currentUserfriendIndex, [])
                       
                   }
            }
            $scope.messages = ""
            $("#whenchange").val('')
            $scope.filteredfiles = $scope.currentUser.friends[$scope.currentUserfriendIndex].chat.filter(e=>{
                return e.filename
            })
            // $scope.findfriendIndex 
            // $scope.findCurrentUser
            // $scope.friendArrayIndex 
            // $scope.currentUserfriendIndex
            
            $scope.currentUserpush = $scope.data[$scope.findCurrentUser].friends
            $scope.friendUserpush = $scope.data[$scope.findfriendIndex].friends
           $scope.splicedarray =  $scope.currentUserpush.splice($scope.currentUserfriendIndex, 1)
           $scope.currentUserpush.splice(1, 0, ...$scope.splicedarray)
           $scope.splicedarrayfriend =  $scope.friendUserpush.splice($scope.friendArrayIndex, 1)
           $scope.friendUserpush.splice(1, 0, ...$scope.splicedarrayfriend)
           pushedfrienddata($scope.findCurrentUser, $scope.currentUserpush)
           pushedfrienddata($scope.findfriendIndex, $scope.friendUserpush)


           if($scope.currentUser.friends[$scope.currentUserfriendIndex].active == 'inactive' || $scope.currentUser.friends[ $scope.currentUserfriendIndex].active == undefined){
                      
            if($scope.whenchangetrue == true){
                if(fileInfo.type[0] =='i'){
                    $scope.notificationwindow = {
                        name: $scope.currentUser.firstname +$scope.currentUser.lastname,
                        content: "Image",
                        email: $scope.currentUser.email,
                        title: "Message"
                    }
                }else{
                    $scope.notificationwindow = {
                        name: $scope.currentUser.firstname+$scope.currentUser.lastname,
                        content: "Video",
                        email: $scope.currentUser.email,
                        title: "Message"
                    }
                }
            }else{
                $scope.notificationwindow = {
                    name: $scope.currentUser.firstname+ $scope.currentUser.lastname,
                    content: message,
                    email: $scope.currentUser.email,
                    title:"Message"
                }
            }
            setnotificationwindow($scope.findinvitedfriend, $scope.notificationwindow)
        }



           if($scope.whenchangetrue == false){
            var allmsg = {
                chat: message,
                name: $scope.currentUser.firstname  + $scope.currentUser.lastname,
                time:  $scope.time,
                 month: $scope.month,
                day: $scope.day,
                year: $scope.year,
                hour: $scope.hour,
                color: $scope.currentUser.color,
                email: $scope.currentUser.email,
                seen: false
             }
              
           }
           if($scope.whenchangetrue == true){
            if(fileInfo.type[0] =='i'){
                var allmsg = {
                    chat: "Image",
                    name: $scope.currentUser.firstname  + $scope.currentUser.lastname,
                    time:  $scope.time,
                     month: $scope.month,
                    day: $scope.day,
                    year: $scope.year,
                    hour: $scope.hour,
                    color: $scope.currentUser.color,
                    email: $scope.currentUser.email,
                    seen: false
                 }
            }else{
                var allmsg = {
                    chat: "Video",
                    name: $scope.currentUser.firstname  + $scope.currentUser.lastname,
                    time:  $scope.time,
                     month: $scope.month,
                    day: $scope.day,
                    year: $scope.year,
                    hour: $scope.hour,
                    color: $scope.currentUser.color,
                    email: $scope.currentUser.email,
                    seen: false
                 }
            }
           }
           if($scope.data[$scope.findfriendIndex].allmsg == undefined){
            allmsg1($scope.findfriendIndex, allmsg)
           }else{
            $scope.getallmsg = $scope.data[$scope.findfriendIndex].allmsg
            $scope.getallmsg.unshift(allmsg)
            pushallmsg($scope.findfriendIndex,  $scope.getallmsg)
           }


            if($scope.currentUser.friends[$scope.currentUserfriendIndex].active == 'inactive' || $scope.currentUser.friends[$scope.currentUserfriend].active == undefined){
                if($scope.whenchangetrue == false){
                    var unreadmessage = {
                        chat: message,
                        name: $scope.currentUser.firstname  + $scope.currentUser.lastname,
                        time:  $scope.time,
                         month: $scope.month,
                        day: $scope.day,
                        year: $scope.year,
                        hour: $scope.hour,
                        color: $scope.currentUser.color,
                        email: $scope.currentUser.email
                     }
                      
                   }
                   if($scope.whenchangetrue == true){
                    if(fileInfo.type[0] =='i'){
                        var unreadmessage = {
                            chat: "Image",
                            name: $scope.currentUser.firstname  + $scope.currentUser.lastname,
                            time:  $scope.time,
                             month: $scope.month,
                            day: $scope.day,
                            year: $scope.year,
                            hour: $scope.hour,
                            color: $scope.currentUser.color,
                            email: $scope.currentUser.email
                         }
                    }else{
                        var unreadmessage = {
                            chat: "Video",
                            name: $scope.currentUser.firstname  + $scope.currentUser.lastname,
                            color: $scope.currentUser.color,
                            time:  $scope.time,
                             month: $scope.month,
                            day: $scope.day,
                            year: $scope.year,
                            hour: $scope.hour,
                            email: $scope.currentUser.email
                         }
                    }
                   }
                   if($scope.data[$scope.findfriendIndex].unreadmsg == undefined){
                    newnotification($scope.findfriendIndex, unreadmessage)
                   }else{
                    $scope.getunreadmsg = $scope.data[$scope.findfriendIndex].unreadmsg
                    $scope.getunreadmsg.unshift(unreadmessage)
                    pushnewnotification($scope.findfriendIndex,  $scope.getunreadmsg)
                   }
            }

        
          
    }
    $scope.whenchangetrue = false
    scrolldown()
}

$scope.scroll = ()=>{
    scrolldown()
    pushnewmessage($scope.currentUser.id,  $scope.findfriendChat, [])
}

$scope.sendmessagepressed = (event, messages)=>{
    
    if(event.key == "Enter"){
        $scope.sendingmessage(messages)
    }
}

ipcRenderer.on("removeactive", (e)=>{
    
    $scope.inactivealluser = $scope.data.friends.filter(e=>{
        return e.email == $scope.currentUser.email
    })
    $scope.removeactive = $scope.inactivealluser.active 
    
})

// Profile details while mouse enter
$scope.whenhovertrue = false
$scope.whenhome = true
$scope.whencontact = false
$scope.mouseentered = (currentprofile, event)=>{
    $scope.tooltipStyle = null
    $scope.whencontact = false
    $scope.joinchattrue = false
    $scope.aboutclicked = false
    $scope.whenhome = true
        $scope.whenhovertrue = true
    $scope.whenhovertrue2 = false
    $scope.whenhovertrue1 = false
  
        const rect = event.target.getBoundingClientRect();
        $scope.tooltipStyle = {
            top: rect.top + window.scrollY-205 + 'px',
            left: 65 + 'px'
          };
         

    if(currentprofile.firstname){
        $scope.name = currentprofile.firstname +currentprofile.lastname
    }else{
        $scope.name = currentprofile.name
    }
    // $scope.tooltipStyle = {
    //     top: event.clientY-160 + 'px',
    //     left: event.clientX+15 + 'px'
    //   };
  
    $scope.currentprofile = currentprofile
    var date = new Date()
    var hours = date.getDate()
    if(hours>=12){
        var ap = 'PM'
    }else{
        var ap = 'AM'
    }
    $scope.time = `${date.getHours()}:${date.getMinutes()} ${ap}`
}

$scope.mouseentered2 = (currentprofile, event)=>{
    $scope.tooltipStyle = null
    $scope.whencontact = false
    $scope.whenhome = true
    $scope.whenhovertrue2 = true
    $scope.whenhovertrue= false
    $scope.whenhovertrue1= false
    $scope.aboutclicked = false
  
        const rect = event.target.getBoundingClientRect();
        $scope.tooltipStyle = {
            top: rect.top + window.scrollY-210 + 'px',
            left: 300 + 'px'
          };
         

    if(currentprofile.firstname){
        $scope.name = currentprofile.firstname +currentprofile.lastname
    }else{
        $scope.name = currentprofile.name
    }
    // $scope.tooltipStyle = {
    //     top: event.clientY-160 + 'px',
    //     left: event.clientX+15 + 'px'
    //   };
  
    $scope.currentprofile = currentprofile
    var friendList = document.getElementsByClassName("friend-list")
    var date = new Date()
    var hours = date.getDate()
    if(hours>=12){
        var ap = 'PM'
    }else{
        var ap = 'AM'
    }
    $scope.time = `${date.getHours()}:${date.getMinutes()} ${ap}`
}


$scope.mouseentered1 = (currentprofile, event)=>{
    var parent = $(this).parent()
    $scope.whencontact = false
    $scope.whenhome = true
    $scope.aboutclicked = false
    $scope.whenhovertrue1 = true
    $scope.whenhovertrue = false
    $scope.whenhovertrue2 = false
    if(currentprofile.firstname){
        $scope.name = currentprofile.firstname +currentprofile.lastname
    }else{
        $scope.name = currentprofile.name
    }
   
    const rect = event.target.getBoundingClientRect();
    $scope.tooltipStyle = {
        top: rect.top + window.scrollY-210 + 'px',
     left: rect.left + window.scrollX-351 + 'px',
      };
  
    $scope.currentprofile = currentprofile
    var friendList = document.getElementsByClassName("friend-list")
    var date = new Date()
    var hours = date.getDate()
    if(hours>=12){
        var ap = 'PM'
    }else{
        var ap = 'AM'
    }
    $scope.time = `${date.getHours()}:${date.getMinutes()} ${ap}`
}
$scope.mouseleaved = ()=>{

    setTimeout(() => {
        $scope.whenhovertrue = false
        $scope.whenhovertrue1 = false
        $scope.whenhovertrue2 = false
        $scope.tooltipStyle = null
    }, 1000000);
    
}
// $scope.enteredindiv = ()=>{
//     scrolldown()
// }
$scope.mouseenteredindiv = ()=>{
    $scope.whenhovertrue = true
   
}
$scope.mouseenteredindiv1 = ()=>{
 
    $scope.whenhovertrue1 = true
   
}
$scope.mouseenteredindiv2 = ()=>{
  
   
    $scope.whenhovertrue2 = true
}
$scope.mouseleavedindiv = ()=>{
    $scope.whenhovertrue = false
    $scope.whenhovertrue1 = false
    $scope.whenhovertrue2 = false
    $scope.tooltipStyle = null
}
$scope.mouseenteredinwholediv = ()=>{
    $scope.whenhovertrue = false
    $scope.whenhovertrue1 = false
    $scope.whenhovertrue2 = false
    $scope.tooltipStyle = null
}
$scope.homeBtn = ()=>{
    
    $(".contact-btn").removeClass("home-btn")
    $("#homebtn").addClass("home-btn")
    $scope.whenhome = true
$scope.whencontact = false
}
$scope.contactBtn = ()=>{
    
    $(".contact-btn").addClass("home-btn")
    $("#homebtn").removeClass("home-btn")
    $scope.whenhome = false
$scope.whencontact = true
}

// About
$scope.aboutclicked = false
$scope.aboutpopup = ()=>{
    
    $scope.aboutclicked = true
    $scope.whenhovertrue = false
    $scope.whenhovertrue1 = false
    $scope.whenhovertrue2 = false

    
}
// Show about
$scope.whenaboutpageclicked = false
$scope.showabout =()=>{
    $scope.whenaboutpageclicked = true
    $scope.aboutclicked=false
    $scope.whenaboutchat = false
    $scope.whenhovertrue = false
    $scope.whenhovertrue2 = false
    $scope.whenhovertrue1 = false
    $("#forabout").addClass('forabout')
}
$scope.whenprofileinfotrue = false
$scope.moreinfotrue = false
$scope.profileinfo= ()=>{
    $("#profileinfo").toggleClass("fa-caret-down")
    $("#profileinfo").toggleClass("fa-caret-right")
    $scope.whenprofileinfotrue = !$scope.whenprofileinfotrue
}
$scope.whenfilesclicked = false
$scope.filesinfo= (friend)=>{
    $("#filesinfo").toggleClass("fa-caret-down")
    $("#filesinfo").toggleClass("fa-caret-right")
    $scope.findfriendincurrent = $scope.currentUser.friends.find(e=>{
        return e.email == friend.email
    })
    $scope.filteredfiles = $scope.findfriendincurrent.chat.filter(e=>{
        return e.filename
    })
    $scope.whenfilesclicked = !$scope.whenfilesclicked
}
$scope.moreinfo= ()=>{
    $("#moreinfo").toggleClass("fa-caret-down")
    $("#moreinfo").toggleClass("fa-caret-right")
    $scope.moreinfotrue = !$scope.moreinfotrue

}
$scope.removeaboutpage = ()=>{
    $scope.whenaboutpageclicked = false
    $scope.whenfilesclicked = false
    $scope.aboutclicked=false
    $scope.whenaboutchat = true
    $("#forabout").removeClass('forabout')
}

// clearchat
$scope.whenclearchatclicked = false

$scope.showclearchat = ()=>{
    $scope.aboutclicked=false
    $scope.whenclearchatclicked = true
}
$scope.clearchat = (user)=>{
    $scope.filteredfiles =''

    $scope.findfriendincurrentfriends = $scope.currentUser.friends.findIndex(e=>{
        return e.email == user.email
    })
    $scope.currentfriend = []
    pushselfchat($scope.currentUser.id, [], $scope.findfriendincurrentfriends)
    $scope.whenclearchatclicked = false
}

$scope.cancelclearchat = ()=>{
    $scope.whenclearchatclicked = false
    $scope.whendeleteclicked = false
    $scope.whenblockclicked = false
}

// DeleteChat

$scope.deletechat = (user)=>{
    
    $scope.aboutclicked=false
    $scope.whendeleteclicked = true
    $scope.findfriendincurrentfriends = $scope.currentUser.friends.findIndex(e=>{
        return e.email == user.email
    })
    $scope.goingtodeletefriend = $scope.currentUser.friends[$scope.findfriendincurrentfriends]
}
$scope.deletechat1 = (user)=>{
    

    $scope.aboutclicked=false
    $scope.whendeleteclicked = false
    $scope.findfriendincurrentfriends = $scope.currentUser.friends.findIndex(e=>{
        return e.email == user.email
    })
    $scope.acceptedfriend = $scope.currentUser.friends
    delete $scope.acceptedfriend.$$hashKey
    $scope.acceptedfriend.splice($scope.findfriendincurrentfriends, 1)
    updatedeletedata($scope.currentUser.id,  $scope.acceptedfriend)
    $scope.findfriendarray = $scope.data.findIndex(e=>{
        return e.email == user.email
    })
    $scope.findcurrentuseremailinfriend = $scope.data[$scope.findfriendarray].friends.findIndex(e=>{
        return e.email == $scope.currentUser.email
    })
    updatedeletedatainfriend($scope.findfriendarray, $scope.findcurrentuseremailinfriend, true)
    $scope.friendstrue = false
    $scope.friends($scope.currentUser.friends[0])
}

// Block contact
$scope.whenblockclicked = false
$scope.blockcontact = (user)=>{
    $scope.aboutclicked=false
    $scope.whenblockclicked = true
    $scope.findfriendincurrentfriends = $scope.currentUser.friends.findIndex(e=>{
        return e.email == user.email
    })
    $scope.goingtodeletefriend = $scope.currentUser.friends[$scope.findfriendincurrentfriends]
}

$scope.blockcontact1 = (user)=>{
    $scope.aboutclicked=false
    $scope.whenblockclicked = false
    $scope.findfriendincurrentfriends = $scope.currentUser.friends.findIndex(e=>{
        return e.email == user.email
    })
    updateblockdata($scope.currentUser.id, $scope.findfriendincurrentfriends, true)
    $scope.findfriendarray = $scope.data.findIndex(e=>{
        return e.email == user.email
    })
    $scope.findcurrentuseremailinfriend = $scope.data[$scope.findfriendarray].friends.findIndex(e=>{
        return e.email == $scope.currentUser.email
    })
    updateblockdata($scope.findfriendarray, $scope.findcurrentuseremailinfriend, "you are blocked")
    $scope.currentfriendname = $scope.currentUser.friends[$scope.findfriendincurrentfriends]
    // $scope.friendstrue = false
    // $scope.friends($scope.currentUser.friends[0])
}

$scope.unblockuser = (user)=>{
    $scope.findfriendincurrentfriends = $scope.currentUser.friends.findIndex(e=>{
        return e.email == user.email
    })
    $scope.findfriendarray = $scope.data.findIndex(e=>{
        return e.email == user.email
    })
    $scope.findcurrentuseremailinfriend = $scope.data[$scope.findfriendarray].friends.findIndex(e=>{
        return e.email == $scope.currentUser.email
    })
    updateblockdata($scope.currentUser.id, $scope.findfriendincurrentfriends, [])
    updateblockdata($scope.findfriendarray, $scope.findcurrentuseremailinfriend, [])
    $scope.currentfriendname = $scope.currentUser.friends[$scope.findfriendincurrentfriends]
}

$scope.addtocontact = (user)=>{
    ipcRenderer.send("addtocontact", user)
    var tostringity = JSON.stringify(user)
    localStorage.setItem("addtocontact", tostringity)
}
// Search

$scope.contactsearch = ()=>{
    $('.sentRequest').addClass("addsentRequest")
    $('.receivedRequest').removeClass("addsentRequest")
}
$scope.messagesearch = ()=>{
    $('.sentRequest').removeClass("addsentRequest")
    $('.receivedRequest').addClass("addsentRequest")
}
$scope.searchbox = (searchTerm)=>{
    
 
        if(searchTerm.length){
     
            $scope.filteredItems =$filter('filter')($scope.currentUser.friends, {name: searchTerm})
            $scope.filterContact = undefined
            $scope.filterContact1 = undefined
            for(var i=0; i<$scope.currentUser.friends.length; i++){
                    $scope.filterContact = $filter('filter')($scope.currentUser.friends[i].chat, {you: searchTerm})
                    $scope.filterContact1 = $filter('filter')($scope.currentUser.friends[i].chat, {friendchat: searchTerm})
          
                if($scope.filterContact !== undefined){
                    if($scope.filteredcontactitems == undefined){
                        $scope.filteredcontactitems = $scope.filterContact
                    }else{
                        for(var c=0; c<$scope.filterContact.length; c++){
                            $scope.filteredcontactitems.push($scope.filterContact[c])
                        }
                    }
                      
                        for(var j=0; j<$scope.filteredcontactitems.length; j++){
                        delete $scope.filteredcontactitems[j].$$hashKey
                        }
                }
                if($scope.filterContact1 !== undefined){
                   
                    if($scope.filteredcontactitems == undefined){
                        $scope.filteredcontactitems = $scope.filterContact1
                    }else{
                        for(var b=0; b<$scope.filterContact1.length; b++){
                            $scope.filteredcontactitems.push($scope.filterContact1[b])
                        }
                        
                    }
         
                    for(var v=0; v<$scope.filteredcontactitems.length; v++){
                        delete $scope.filteredcontactitems[v].$$hashKey
                    }
                }
            }
        }else{
            $scope.filteredItems = ""
            $scope.filteredcontactitems = []
        }
   
}


$scope.whensearchtrue = false
$scope.whencontactsclicked = true
$scope.whenchatclicked = false
$scope.searchclicked = ()=>{
    // $scope.searchitem = ""
    $scope.whensearchtrue = true
    $scope.whencontactsclicked = true
    $scope.messagefunctionclicked = false
    $scope.whenchatclicked = false
    $scope.joinchattrue = false
    $scope.whenhovertrue = false
    $scope.whenhovertrue1= false
    $scope.joinchatcontacttrue = false
    $scope.whenhovertrue2 = false
}
// $scope.searchclicked1 = ()=>{
//     $scope.whensearchtrue = true
//     $scope.messagefunctionclicked = true
//     $('.sentRequest').removeClass("addsentRequest")
// $('.receivedRequest').addClass("addsentRequest")
// }
$scope.closesearch = ()=>{
    $scope.whensearchtrue = false
    $scope.whencontactsclicked = true
//     $scope.whencontactsclicked = false
// $scope.whenchatclicked = false
}
$scope.contactsearch = ()=>{
    $scope.whencontactsclicked = true
    $scope.whenchatclicked = false
    $('.sentRequest').addClass("addsentRequest")
    $('.receivedRequest').removeClass("addsentRequest")
}
$scope.messagesearch = ()=>{
    
    $scope.whencontactsclicked = false
$scope.whenchatclicked = true
$('.sentRequest').removeClass("addsentRequest")
$('.receivedRequest').addClass("addsentRequest")

}


$scope.contactpageclicked = ()=>{
    $scope.joinchatcontacttrue= false
    $scope.dropdownprofile= false

}

$scope.openingcontactpage = true
$scope.starredviewclicked = false
$scope.starreditems = ()=>{
    $scope.starredviewclicked = !$scope.starredviewclicked
    $scope.contactviewclicked = false
    $scope.joinchatcontacttrue = false
    $scope.activecontact = 'starred'
    $("#starreddown").toggleClass("fa-caret-down")
    $("#starreddown").toggleClass("fa-caret-right")
    $("#contactdown").removeClass("fa-caret-down")
    $("#contactdown").addClass("fa-caret-right")
}
$scope.contactviewclicked = false
$scope.contactitems = ()=>{
    
    $scope.activecontact = 'contact'
    $scope.starredviewclicked = false
    $scope.joinchatcontacttrue = false
    $scope.contactviewclicked = !$scope.contactviewclicked
    $("#contactdown").toggleClass("fa-caret-down")
    $("#contactdown").toggleClass("fa-caret-right")
    $("#starreddown").removeClass("fa-caret-down")
    $("#starreddown").addClass("fa-caret-right")
}
$scope.whenfriendscontactclicked = false
$scope.contactitemsview = (user)=>{
    $scope.whenfriendscontactclicked = true
    $scope.openingcontactpage = false
    $scope.joinchatcontacttrue = false
    $scope.activecontact = user.name
    $scope.clickedfriend = user
    $scope.clickedcolor = {
        backgroundColor: user.color
    }
    var date = new Date()
    var hours = date.getDate()
    if(hours>=12){
        var ap = 'PM'
    }else{
        var ap = 'AM'
    }
    $scope.time = `${date.getHours()}:${date.getMinutes()} ${ap}`
    $scope.contacts()
    // for(var i =0; i<$scope.currentUser.friends.length; i++){
    //     if($scope.currentUser.friends[i]){
    //         $scope.externallength++
    //     }
        
    //     if($scope.currentUser.friends[i].starred  ==  true){
    //         $scope.starredlength++
    //     }
    // }
}
$scope.whenbelliconclicked = false
$scope.bellnotification = ()=>{
    
    $("#bell").addClass("bluebell")
    $scope.unreadmessages = $scope.currentUser.unreadmsg
    $scope.allmessages = $scope.currentUser.allmsg
    $scope.whenbelliconclicked = !$scope.whenbelliconclicked 
    $scope.whenallmessageclicked = false
$scope.whenunreadmsgclicked = true
$scope.aboutclicked = false
$scope.dropdownprofile = false
$scope.whenhovertrue = false
$scope.whenhovertrue2 = false
$scope.whenhovertrue1 = false
}

$scope.unreadmsg = ()=>{
    
    $("#unreadmsg").addClass('for-active')
    $("#allmsg").removeClass("for-active")
    $scope.whenallmessageclicked = false
$scope.whenunreadmsgclicked = true
}
$scope.allmsg = ()=>{
    
    $("#unreadmsg").removeClass('for-active')
    $("#allmsg").addClass("for-active")
    $scope.whenallmessageclicked = true
$scope.whenunreadmsgclicked = false

}
$scope.closenotification = ()=>{
    $scope.whenbelliconclicked = false
    $("#bell").removeClass("bluebell")
    $scope.whenmarkasreadclicked = false
}
$scope.whenmarkasreadclicked = false
$scope.openmarkasread = ()=>{
    $scope.whenmarkasreadclicked = !$scope.whenmarkasreadclicked
}
$scope.noti = ()=>{
    $scope.whenmarkasreadclicked = false
}

$scope.markasread = ()=>{
    $scope.whenmarkasreadclicked = false
    if($scope.whenunreadmsgclicked == true){
        newnotification($scope.currentUser.id, [])
        $scope.unreadmessages = []
    }
    if($scope.whenallmessageclicked == true){
        for(var i=0; i<$scope.currentUser.allmsg.length; i++){
            changeseen($scope.currentUser.id, i, true)
        }
        $scope.allmessages = $scope.currentUser.allmsg
        newnotification($scope.currentUser.id, [])
        $scope.unreadmessages = []
    }
}
// $scope.closewinnotification = ()=>{
//     removewindownotification($scope.currentUser.id, [])
//     ipcRenderer.send("closenotification")
// }
// $scope.openinchat = (message)=>{
//     ipcRenderer.send("closenotification")
//     removewindownotification($scope.currentUser.id, [])
//     $scope.friends(message)
// }
}])



