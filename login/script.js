let userid=document.getElementById("userid");
let username=document.getElementById("username");
let password=document.getElementById("password");
let designation=document.getElementById("designation");
let btn=document.getElementById("btn");

btn.addEventListener('click',async()=>{
    let user = {userid: userid.value,username: username.value,password: password.value,designation: designation.value};
    let response=await fetch("http://localhost:3000/signup",{
        method:"POST",
        headers: {
            "Content-Type":"application/json"
        },
        body: JSON.stringify(user)
    });
    let data = await response.json();
    localStorage.setItem("token", data.token);
    console.log(data.token);
    alert("Token saved successfully");
    location.href = "../home/index.html";
});