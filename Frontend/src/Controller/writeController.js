const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));

const titleInput = document.getElementById("in-title");
const genreInput = document.getElementById("in-genre");
const descInput = document.getElementById("in-desc");
const startBtn = document.getElementById("startBtn");
const fileInput = document.getElementById("file-input");
const imagePreview = document.getElementById("image-preview");
const saveDefaultBtn = document.getElementById("saveStory");
const publishStoryBtn = document.getElementById("publishStory");

let coverString = null;

imagePreview.addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    coverString = reader.result; 
    imagePreview.style.backgroundImage = `url(${coverString})`;
    imagePreview.innerText = "";
  };

  reader.readAsDataURL(file);
});


saveDefaultBtn.addEventListener("click", handleSaving);

async function handleSaving(){
    try {
        const title = titleInput.value;
        const genre = genreInput.value;
        const description = descInput.value;
        if(!title){
            alert("Story title is required!");
            return;
        }

        const response = await fetch("http://localhost:3000/stories/create", {
            method : "POST",
            headers : {
                "Content-Type" : "application/json",
            },
            body : JSON.stringify({
                title, 
                genre, 
                description, 
                cover: coverString, 
                status: "DRAFT", 
                author : currentUser.id
            })
        });
        const data = await response.json();
        if(data.success === true) {
            sessionStorage.setItem("currentStory",JSON.stringify(data.story));   
            alert("saved successfully");
            return true;
        } else {
            alert(data.message);
            return false;
        }
    } catch (error) {
        console.log(error);
        return false;
    }
}


publishStoryBtn.addEventListener("click", publishStory);

async function publishStory(){
    try {

        const title = titleInput.value;
        const genre = genreInput.value;
        const description = descInput.value;
        if(!title){
            alert("Story title is required!");
            return;
        }

        const response = await fetch("http://localhost:3000/stories/create", {
            method : "POST",
            headers : {
                "Content-Type" : "application/json",
            },
            body : JSON.stringify({
                title, 
                genre, 
                description, 
                cover: coverString, 
                status: "PUBLISHED", 
                author : currentUser.id
            })
        })
        const data = await response.json();
        if(data.success === true) {   
            sessionStorage.setItem("currentStory",JSON.stringify(data.story));
            alert("saved successfully");
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.log(error);
    }
}



startBtn.addEventListener("click", startWritnig);

async function startWritnig() {
    const saved = await handleSaving();
    if (saved) {
        window.location.href = "/Frontend/src/View/writeChapter.html";
    } else {
        console.log("Sorry: Story not saved.");
    }
}


