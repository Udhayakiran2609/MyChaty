require('angular')
const $ = require('jquery')
const fs = require('fs')
const { clipboard } = require('electron')
const { find } = require("async")
const { ipcMain, ipcRenderer } = require("electron")
const path = require('path')
const os = require('os')
// const env = require('../../.env')
const { initializeApp } = require("firebase/app");
const { getAnalytics } = require("firebase/analytics");
// require('../../../helper/helper')

const { getDatabase, ref, set, onValue,child, push, update } = require("firebase/database");
const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithCustomToken } = require("firebase/auth");
// require("./style.css")
var app = angular.module("inviteApp", [require('angular-route')])

app.config(function ($routeProvider) {
    $routeProvider
        .when('/', {
            templateUrl: './component/friendrequestwindow/friendrequest.html',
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

app.controller("inviteController", ["$scope", "$location", "$timeout", function ($scope, $location, $timeout) {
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
    const db = getDatabase();
    ipcRenderer.send("automatic-login")

    // Get data in firebase db
    function getUserData() {
        const starCountRef = ref(db, 'users/');
        onValue(starCountRef, (snapshot) => {
            $scope.data = snapshot.val();
        });
        return $scope.data
    }
    getUserData()

    // Write data in  fireabase db
    function writeUserData(id, firstname, lastname, email, invitedrequest) {
        const db = getDatabase();
        set(ref(db, 'users/' + id), {
            id: id,
            firstname: firstname,
            lastname: lastname,
            email: email,
            sentrequest: invitedrequest,
        });
    }
    function writeUserDatarecive(id, firstname, lastname, email, reciverequest) {
        const db = getDatabase();
        set(ref(db, 'users/' + id), {
            id: id,
            firstname: firstname,
            lastname: lastname,
            email: email,
            reciverequest: reciverequest,
        });
    }


    // After login

    var current = localStorage.getItem("zoomCurrentUser")
    var currentUser = JSON.parse(current)
    if(current == undefined){
        var current = localStorage.getItem("zoomCurrentUser1")
        var currentUser = JSON.parse(current)
    }


    // Email validation when change
    $scope.emailadresstrue = false
    $scope.emailinputchange = (inviteemail) => {
        var emailvalidation = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        if (emailvalidation.test(inviteemail)) {
            $scope.emailadresstrue = false
        }
    }


    function sendrequest(id, request, name,  date, month, year, time, day ,hour, color) {
        
        const db = getDatabase();
        // A post entry.
        const sendrequest = [
            {
                sended :request,
                name:name,
                date: date,
                month: month,
                year: year,
                time:time,
                day:day,
                hour:hour, 
                color

            }
          
        ]
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {};
        updates['/users/' + id + '/' + 'sendrequest'] = sendrequest;
        return update(ref(db), updates);
      }

      function reciverequest(id, request, name,  date, month, year, time, day ,hour, status, color) {
        
        const db = getDatabase();
        const reciverequest = [
            {
                request :request,
                name:name,
                date: date,
                month: month,
                year: year,
                time:time,
                day:day,
                hour:hour,
                status,
                color,

            } 
        ]
    
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {};
        
        updates['/users/' + id + '/' + 'receiverequest'] = reciverequest;

        return update(ref(db), updates);
      }



      function pushsendrequest(id, sendrequest) {
        
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/' + 'sendrequest'] = sendrequest;
        return update(ref(db), updates);
      }

      function pushreceiverequest(id, reciverequest) {
        
        const db = getDatabase();
        const newPostKey = push(child(ref(db), 'users')).key;
        const updates = {}; 
        updates['/users/' + id + '/' + 'receiverequest'] = reciverequest;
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


      $scope.addtocontact = JSON.parse(localStorage.getItem('addtocontact'))
      if($scope.addtocontact){
        $scope.addtocontacttrue = true
        $scope.invitefriend = false
        $scope.invitationDone = false
      }else{
        $scope.invitefriend = true
        $scope.invitationDone = false
        $scope.addtocontacttrue = false
      }





    // Child window Invite friend
   
    $scope.inviteBtn = (sendedemail) => {
        
        if (sendedemail) {
            var emailvalidation = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
            if (emailvalidation.test(sendedemail)) {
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
                $scope.emailadresstrue = false
                $scope.invitefriend = false
          $scope.addtocontacttrue = false
                $scope.invitationDone = true

                $scope.invitesend = false
                $scope.whensendrequesttrue = false
                $scope.whenfriendstrue = false
                $scope.receiverequesttrue = false
                const starCountRef = ref(db, 'users/');
                onValue(starCountRef, (snapshot) => {
                    $scope.data = snapshot.val();
                });
                var findCurrentUser = $scope.data.findIndex((e) => {
                    return e.id == currentUser.id
                })
                $scope.currentUser = $scope.data[findCurrentUser]
                $scope.findinvitedfriend = $scope.data.findIndex((e) => {
                    return e.email == sendedemail
                })
                $scope.findfriends = $scope.data[findCurrentUser].friends.findIndex((e) => {
                    return e.email == sendedemail
                })
            if($scope.currentUser.receiverequest !== undefined){
                $scope.findreceivedrequest = $scope.data[findCurrentUser].receiverequest.findIndex((e) => {
                    return e.request == sendedemail
                })
              
            }
               
                if($scope.currentUser.sendrequest !== undefined){
                    $scope.findinvitedfriendinsentrequest = $scope.currentUser.sendrequest.findIndex((e) => {
                        return e.sended == sendedemail
                    })
                    $scope.currentUserrequest = $scope.currentUser.sendrequest.find(e =>{
                        return e.sended == sendedemail
                    })
                }
               
                $scope.friendUser = $scope.data[$scope.findinvitedfriend]
                const time = Math.floor(new Date())
                $scope.currentUserrequest1 = $scope.currentUser.friends[$scope.findfriends]
            
             
                if($scope.findinvitedfriend == -1){
                    function randomrgba() {
                        var o = Math.round, r = Math.random, s = 255;
                        return 'rgba(' + o(r()*s) + ' ,' + o(r()*s) + ' ,' + o(r()*s)+ ')';
                    }
                    $scope.invitedemail = $scope.currentUser.sendrequest
                    if($scope.invitedemail !== undefined){
                        var updaterequest = {
                            sended : sendedemail,
                            name: sendedemail,
                            date:  $scope.todaydate,
                            time:  $scope.time,
                            month: $scope.month,
                            day: $scope.day,
                            year: $scope.year,
                            hour: $scope.hour,
                            color:  randomrgba()
    
                        }
                        $scope.invitedemail.push(updaterequest)
                        $scope.friendemail = sendedemail
                        pushsendrequest(findCurrentUser,$scope.invitedemail)
                    }else{
                        $scope.color = randomrgba()
                        sendrequest(findCurrentUser,sendedemail,sendedemail, $scope.todaydate, $scope.month, $scope.year, $scope.time, $scope.day,$scope.hour, $scope.color)
                        $scope.friendemail = sendedemail
                    }
                  

                    $scope.invitesend = true
                $scope.whensendrequesttrue = false
                $scope.whenfriendstrue = false
                $scope.receiverequesttrue = false
                }
                else if($scope.findinvitedfriendinsentrequest !== -1 && $scope.findinvitedfriendinsentrequest !== undefined &&  $scope.currentUserrequest.accepted == undefined){
                    
                    
                        $scope.whensendrequesttrue = true
                        $scope.whenfriendstrue = false
                        $scope.invitesend = false

                $scope.receiverequesttrue= false
                        $scope.friendemail = sendedemail
                    
                
                }
                else if($scope.findfriends !== -1 && $scope.currentUserrequest1.removed == undefined){
                    
                  
                        $scope.whenfriendstrue = true
                        $scope.invitesend = false
                $scope.whensendrequesttrue = false
                $scope.receiverequesttrue = false
                        $scope.friendemail = sendedemail
                    
                }
                else if($scope.findreceivedrequest !== -1 && $scope.findreceivedrequest !== undefined){
                    $scope.receiverequesttrue = true
                    $scope.invitesend = false
                $scope.whensendrequesttrue = false
                $scope.whenfriendstrue = false

                    $scope.friendemail = sendedemail
                }

                else{
                    // ($scope.findinvitedfriendinsentrequest == -1 || $scope.findinvitedfriendinsentrequest == undefined && $scope.findreceivedrequest == -1 || $scope.findreceivedrequest == undefined && $scope.currentUser.friends[$scope.findfriends].removed == true ||$scope.findfriends !== -1 )
                    $scope.invitesend = true
                $scope.whensendrequesttrue = false
                $scope.whenfriendstrue = false
                $scope.receiverequesttrue = false
                    if ($scope.currentUser.sendrequest){
                        $scope.invitedemail = $scope.currentUser.sendrequest
                        var updaterequest = {
                            sended : sendedemail,
                            name: $scope.friendUser.firstname + $scope.friendUser.lastname,
                            date:  $scope.todaydate,
                            time:  $scope.time,
                            month: $scope.month,
                            day: $scope.day,
                            year: $scope.year,
                            hour: $scope.hour,
                            color:  $scope.friendUser.color
    
                        }
                        $scope.invitedemail.push(updaterequest)
                        $scope.friendemail = sendedemail
                        for(var i=0; i<$scope.currentUser.sendrequest.length; i++){
                            if($scope.currentUser.sendrequest[i].sended == $scope.friendemail){
                                $scope.friendemail = sendedemail
                            }else{
                                pushsendrequest(findCurrentUser,$scope.invitedemail)
                            }
                        }
                       
                        
                    } else {
                        
                        $scope.invitedemail = sendedemail
                        $scope.invitedname = $scope.friendUser.firstname + $scope.friendUser.lastname
                        $scope.color = $scope.friendUser.color
                        sendrequest(findCurrentUser,$scope.invitedemail,$scope.invitedname, $scope.todaydate, $scope.month, $scope.year, $scope.time, $scope.day,$scope.hour, $scope.color)
                        $scope.friendemail = sendedemail
                    }
                 if($scope.friendUser.receiverequest){
                        $scope.friendemailsending = $scope.friendUser.receiverequest
                        var updaterequest = {
                            request : $scope.currentUser.email,
                            name: $scope.currentUser.firstname + $scope.currentUser.lastname,
                            status:$scope.currentUser.status,
                            date:  $scope.todaydate,
                            time:  $scope.time,
                            month: $scope.month,
                            day: $scope.day,
                            year: $scope.year,
                            hour: $scope.hour,
                            color:  $scope.currentUser.color
    
                        }
                        $scope.friendemailsending.push(updaterequest)
                        pushreceiverequest($scope.findinvitedfriend ,$scope.friendemailsending)
                    }
                    else{
                        $scope.friendemailsending = $scope.currentUser.email
                        $scope.friendname = $scope.currentUser.firstname + $scope.currentUser.lastname
                        $scope.color = $scope.currentUser.color
                        reciverequest($scope.findinvitedfriend, $scope.friendemailsending, $scope.friendname, $scope.todaydate, $scope.month, $scope.year, $scope.time, $scope.day,$scope.hour,$scope.currentUser.status, $scope.color)
                    }
                    $scope.notificationwindow = {
                        name: "Contact Request",
                        content: `${$scope.currentUser.firstname+$scope.currentUser.lastname} would like to add you as a contact`,
                        email: $scope.currentUser.email,
                        title:"Received"
                    }
                    setnotificationwindow($scope.findinvitedfriend, $scope.notificationwindow)
                }
        


                //     var findCurrentUser = $scope.data.findIndex((e)=>{
                //         return e.id == currentUser.id
                //     })
                //     $scope.currentUser = $scope.data[findCurrentUser]
                //     if($scope.currentUser.sentrequest){
                //         $scope.invitedemail = $scope.currentUser.sentrequest
                //         var invitedrequest = $scope.invitedemail.push(inviteemail)   
                //         $scope.friendemail = inviteemail
                //     }else{
                //         $scope.invitedemail = [inviteemail]
                //         $scope.friendemail = inviteemail
                //     }

                //     $scope.findinvitedfriend = $scope.data.findIndex((e)=>{
                //         return e.email == inviteemail
                //     })
                //    if($scope.findinvitedfriend !== -1){
                //     $scope.friend = $scope.data[$scope.findinvitedfriend]
                //     if($scope.friend.reciverequest){
                //         $scope.requestfriend = $scope.friend.reciverequest
                //         var invitedrequest = $scope.requestfriend.push($scope.currentUser.email)   
                //        }else{
                //         $scope.requestfriend = [$scope.currentUser.email]
                //        }
                //    } 
                //     // writeUserData($scope.currentUser.id, $scope.currentUser.firstname, $scope.currentUser.lastname, $scope.currentUser.email, $scope.invitedemail)
                //     if($scope.findinvitedfriend !== -1){
                //         // writeUserDatarecive($scope.friend.id, $scope.friend.firstname, $scope.friend.lastname, $scope.friend.email,$scope.requestfriend)
                //     }


            } else {
                $scope.emailadresstrue = true

            }

        }
      
    }

    $scope.sentDone = () => {
        ipcRenderer.send("close-child-window")
        localStorage.removeItem("addtocontact")
    }
    $scope.cancelInvite = () => {
        ipcRenderer.send("close-child-window")
        localStorage.removeItem("addtocontact")
    }
    $scope.emaildone = (event, messages)=>{
  
        if(event.key == "Enter"){
            $scope.inviteBtn(messages)
        }
    }
    $scope.invitationenter = (event)=>{
  
        if(event.key == "Enter"){
            $scope.sentDone()
        }
    }

}])



