const InputUsername = document.getElementById("username");
const InputPassword = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");

loginBtn.addEventListener("click",handleSignIn);
async function handleSignIn(event){
    event.preventDefault();
    try {
        const username = InputUsername.value;
        const password = InputPassword.value;
        if(username.trim() === ""  || password.trim() === "") {
            alert("Please fill in all the information");
            return;
        }
        const response = await fetch('http://localhost:3000/auth/signIn',{
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({username, password})
        });
        const data = await response.json();
        if(data.success === true) {   
            sessionStorage.setItem("currentUser",JSON.stringify(data.currentUser));
            loginBtn.textContent = "verification...";
            setTimeout(()=>{
                window.location.href = "../View/home.html";
            }, 500);
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.log(error);
    }
}
