const signInbtn = document.getElementById("signInbtn");
const signUpbtn = document.getElementById("signUpbtn");


signInbtn.addEventListener("click", signInTraitement);

function signInTraitement(){
    signInbtn.textContent= "loading...";
    setTimeout(()=>{
        window.location.href = "/Frontend/src/View/signIn.html";
    }, 500);
}



signUpbtn.addEventListener("click", signUpTraitement);

function signUpTraitement(){
    signUpbtn.textContent= "loading...";
    setTimeout(()=>{
        window.location.href = "/Frontend/src/View/signUp.html";
    }, 500);
}