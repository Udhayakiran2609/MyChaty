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
const { getDatabase, ref, set, onValue } = require("firebase/database");
const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signInWithCustomToken } = require("firebase/auth");
require("./style.css")
require("./mainpage.js")
require("../helper/helper.js")
require('./component/friendrequestwindow/friendcontroller.js')
var app = angular.module("myApp", [require('angular-route')])

app.config(function ($routeProvider) {
    $routeProvider
        .when('/', {
            templateUrl: './component/landingpage/landingpage.html',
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

app.controller("myController", ["$scope", "$location", "$timeout", function ($scope, $location, $timeout) {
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
    function getUserData(){
        const starCountRef = ref(db, 'users/');
        onValue(starCountRef, (snapshot) => {
            const data = snapshot.val();
            if(data== null){
                $scope.id = 0
            }else{
                $scope.id= data.length  
                $scope.data = data
            }
           
        });
    }
    getUserData()


   
    // Write data in  fireabase db
    function writeUserData(id, firstname, lastname, email, color) {
        const db = getDatabase();
        set(ref(db, 'users/' + id), {
            id: id,
            firstname: firstname,
            lastname:lastname,
            email: email,
            status:"Available",
            color:color,
            unseenaccepted:0,
            friends: [
                {
                    color,
                    email,
                    name: firstname + " " +lastname,
                    status: "Available",
                    starred:true,

                }
            ]
        });
    }
    function randomrgba() {
        var o = Math.round, r = Math.random, s = 255;
        return 'rgba(' + o(r()*s) + ' ,' + o(r()*s) + ' ,' + o(r()*s)+ ')';
    }
    // chats: [
    //     {
    //        you: ["Hie"],
    //        friend:["Hiee"] 
    //     }
    // ],
  // automatic login
  var current = localStorage.getItem("zoomCurrentUser")
  var currentUser = JSON.parse(current)
  if(currentUser){ 
    $scope.currentUser = currentUser
      ipcRenderer.send("mainwindow")
  }

    // validations

    function validation(){
        var validations = {
         passwordvalidation : /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
         emailvalidation : /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        }
       return validations
    }
    // Hide show
    $scope.invalidemail = false
    $scope.invalidpassword = false
    $scope.invalidfirst = false
    $scope.invalidlast = false
    $scope.invalidloginemail = false
    $scope.invalidloginpassword = false
    $scope.emptyemail = false
    $scope.emptypassword = false
    // $scope.loginpagetrue = true
    // $scope.loadingtrue = false


    // Onchange validation for registration form

    $scope.firstnamechange = (firstname)=>{
        if(firstname.length>0){
            $scope.invalidfirst= false
        }
        if(firstname == ""){
            $scope.invalidfirst = true
        }
    }
    $scope.lastnamechange = (lastname)=>{
        if(lastname.length>0){
            $scope.invalidlast= false
        }
        if(lastname == ""){
            $scope.invalidlast = true
        }
    }
    $scope.emailchange = (email)=>{
        var validations = validation()
        if(validations.emailvalidation.test(email)){
            $scope.invalidemail= false
        }
    }
    $scope.passwordchange = (password)=>{
        var validations = validation()
        if(validations.passwordvalidation.test(password)){
            $scope.invalidpassword= false
        }
    }
    $scope.whenshowpassword = true
    $scope.whenhidepassword = false
    $scope.whenshowlogpassword = true
    $scope.whenhidelogpassword = false
    $scope.showpassword = ()=>{
        $("#password").attr("type", "text")
        $scope.whenshowpassword = false
        $scope.whenhidepassword = true
    }
    $scope.hidepassword = ()=>{
        $("#password").attr("type", "password")
        $scope.whenshowpassword = true
        $scope.whenhidepassword = false
    }
    $scope.showlogpassword = ()=>{
        $("#password1").attr("type", "text")
        $scope.whenshowlogpassword = false
        $scope.whenhidelogpassword = true
    }
    $scope.hidelogpassword = ()=>{
        $("#password1").attr("type", "password")
        $scope.whenshowlogpassword = true
        $scope.whenhidelogpassword = false
    }
 

    $scope.backBtn = ()=>{
        $scope.invalidpassword = false
        $scope.invalidemail = false
        $scope.invalidfirst = false
        $scope.invalidlast = false
    }


    // signup 
  
    $scope.signup = (firstname, lastname, email, password) => {

       var validations = validation()
       if(firstname == undefined){
        $scope.invalidfirst = true
       }
       if(lastname == undefined){
        $scope.invalidlast = true
       }
       if(validations.emailvalidation.test(email) == false){
        $scope.invalidemail = true
       }
       if(validations.passwordvalidation.test(password) == false || password == undefined){
        $scope.invalidpassword = true
       }
        if (validations.emailvalidation.test(email) && validations.passwordvalidation.test(password)) {
            if (firstname, lastname, email, password) {
                $("#signup").attr("href", "#!/login")
                $location.path('/login')
                ipcRenderer.send("register-auth", email, password)
                var color = randomrgba()
                writeUserData($scope.id, firstname, lastname, email, color)
            }
        }
    }
$scope.signupenter = (event, firstname, lastname, email, password) =>{
    if(event.key == "Enter"){
        $scope.signup(firstname, lastname, email, password)
    }
}
$scope.loginenter = (event, email, password) =>{
    if(event.key == "Enter"){
        $scope.login(email, password)
    }
}
    $scope.focuspassword = (email)=>{
       var validations = validation()
        if(validations.emailvalidation.test(email)){
            $scope.invalidemail= false
        }else{
            $scope.invalidemail= true
        }
        $scope.emailclick = (password)=>{
            var validations = validation()
            if(validations.passwordvalidation.test(password)){
                $scope.invalidpassword= false
            }else{
                $scope.invalidpassword= true
            }
        }
        $scope.firstnameclick = (password)=>{
            var validations = validation()
            if(validations.passwordvalidation.test(password)){
                $scope.invalidpassword= false
            }else{
                $scope.invalidpassword= true
            }
        }
        $scope.firstnameclick = (password)=>{
            var validations = validation()
            if(validations.passwordvalidation.test(password)){
                $scope.invalidpassword= false
            }else{
                $scope.invalidpassword= true
            }
        }
    }

    // Login form onchange validation

    $scope.loginemailchange = (email) =>{
        if(email){
            $scope.emptyemail = false
            $scope.invalidloginemail = false
            $scope.invalidloginpassword = false

        }
        if(email == ""){
            $scope.emptyemail = true
            $scope.invalidloginemail = false
            $scope.invalidloginpassword = false
        }
    }
    $scope.loginpasswordchange = (password) =>{
        if(password.length>0){
            $scope.emptypassword = false
            $scope.invalidloginemail = false
            $scope.invalidloginpassword = false
        }
        if(password == ""){
            $scope.emptypassword = true
            $scope.invalidloginemail = false
            $scope.invalidloginpassword = false
        }
    }

    var current = localStorage.getItem("zoomCurrentUser1")
    var currentUser = JSON.parse(current)

    // Login
    $scope.login = (email, password) => {
        if(email == undefined){
            $scope.emptyemail = true
        }
        if(password == undefined){
            $scope.emptypassword = true
        }
        if(email == undefined && password == undefined){
            $scope.emptyemail = true
            $scope.emptypassword= true
        }
        if (email, password) {
            ipcRenderer.send("login-auth", email, password)
            ipcRenderer.on("successfull-login", ()=>{
                var userData = $scope.data
                $scope.findCurrentUser = userData.findIndex((e) => {
                    return e.email == email
                })
                var current = userData[$scope.findCurrentUser]
                var currentUser = JSON.stringify(current)
                var checkbox = document.getElementById("checkbox")
                if(checkbox.checked == true){
                    localStorage.setItem("zoomCurrentUser", currentUser)
                }else{
                    localStorage.setItem("zoomCurrentUser1", currentUser)
                }
                
                ipcRenderer.send("mainwindow")
            // localStorage.setItem("currentUser",email)
            // $scope.currentUser = localStorage.getItem("currentUser")
            // if($scope.currentUser){
              
            // }
            })
        }
       ipcRenderer.on("error", (errormessage)=>{
        $scope.invalidloginemail = true
        $scope.invalidloginpassword = true
      
       })
    }


    // ipcRenderer.on("login-path", ()=>{
    //     $location.path("./login")
    // })
}])



