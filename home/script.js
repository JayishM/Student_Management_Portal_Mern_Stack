let token = localStorage.getItem("token");

let payload = JSON.parse(atob(token.split(".")[1]));

document.getElementById("welcome").innerHTML += `${payload.username}`;