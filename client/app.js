let currentUser = "";


/* LOGIN */

function login(){

const username = document.getElementById("username").value;
const password = document.getElementById("password").value;

fetch("http://localhost:5000/api/login",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({
username,
password
})

})
.then(res => res.json())

.then(data => {

if(data.success){

currentUser = username;

document.getElementById("loginBox").style.display="none";

document.getElementById("dashboard").style.display="block";

alert("Login Successful");

}

else{

alert(data.message);

}

});

}


/* CHECK BALANCE */

function getBalance(){

fetch("http://localhost:5000/api/balance/" + currentUser)

.then(res => res.json())

.then(data => {

document.getElementById("balance").innerText =
"Balance : ₹ " + data.balance;

});

}


/* SHOW TRANSFER BOX */

function showTransfer(){

document.getElementById("transferBox").style.display="block";

}


/* TRANSFER MONEY */

function transfer(){

const receiver = document.getElementById("receiver").value;
const amount = document.getElementById("amount").value;

fetch("http://localhost:5000/api/transfer",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({

fromUser:currentUser,
toUser:receiver,
amount:Number(amount)

})

})
.then(res => res.json())

.then(data => {

alert(data.message);

});

}
