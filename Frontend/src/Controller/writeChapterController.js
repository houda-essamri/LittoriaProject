const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));
const currentStory = JSON.parse(sessionStorage.getItem("currentStory"));

const chapterTitleInput = document.querySelector(".chapter-title-input");
const textEditor = document.querySelector(".text-editor");
const publishBtn = document.getElementById("publishStory");



publishBtn.addEventListener("click", ()=>saveChapter());

async function saveChapter() {
    const title = chapterTitleInput.value;
    const content = textEditor.value;

    if(!title || !content){
        alert("Chapter title and content are required!");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/stories/creatChapter", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                title,
                content,
                story : currentStory.id
            })
        });

        const data = await response.json();
        if(data.success){
            alert("Chapter saved successfully!");
            window.location.href = `/Frontend/src/View/story.html?id=${currentStory.id}` 
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.log(error);
        alert("Server error");
    }
}

