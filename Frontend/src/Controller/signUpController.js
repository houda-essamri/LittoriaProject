const InputUsername = document.getElementById("username");
const InputEmail = document.getElementById("email");
const InputPassword = document.getElementById("password");
const InputConfirmation = document.getElementById("confirmPassword");
const submitBtn = document.getElementById("submitBtn");


submitBtn.addEventListener("click",handleSignUp);

async function handleSignUp(event){
    event.preventDefault();
    try {
        const username = InputUsername.value;
        const email = InputEmail.value;
        const password = InputPassword.value;
        const confirmPassword = InputConfirmation.value;
        if(username.trim() === "" || email.trim() === "" || password.trim() === "", confirmPassword.trim() === "") {
            alert("Please fill in all the information");
            return;
        }
        if(password.length < 4) {
            alert("Strong password is required (at least 4 caracters)");
            return;
        }
        if(password !== confirmPassword) {
            alert("Confirm your password please");
            return;
        } else {
            const response = await fetch('http://localhost:3000/users/signUp',{
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({username, email, password})
            });

            const data = await response.json();
            if(data.success === true) {
                sessionStorage.setItem("currentUser",JSON.stringify(data.currentUser));
                submitBtn.textContent = "verification...";
                setTimeout(()=>{
                    window.location.href = "../View/home.html";
                }, 500);
                
            } else {
                alert(data.message);
            }
        }
    } catch (error) {
        console.log(error);
    }

}