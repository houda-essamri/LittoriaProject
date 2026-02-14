const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));
const currentStory = JSON.parse(sessionStorage.getItem("currentStory"));

const chapterSection = document.getElementById("chapterSection");
const title = document.getElementById("title");
const content = document.getElementById("content");
const numChapter = document.getElementById("numChapter");
const prevChapter = document.getElementById("prevChapter");
const NextChapter = document.getElementById("NextChapter");

function getChapterIdFromURL() {
    const idUrl = new URLSearchParams(window.location.search);
    return idUrl.get('id'); 
}

const chapterId = Number(getChapterIdFromURL());


async function readChapter() {
    try {
        const response = await fetch('http://localhost:3000/stories/chapterPage', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id : chapterId }) 
    });
    const data = await response.json();
    if(data.success === true) {
        const chapter = data.chapter;
        const story = data.story;
        story.chapters.sort((a, b) => a.id - b.id);
        fillTheChapterInfo(chapter, story);
        if (currentUser && currentUser.id === story.author.id) {
            accessEditMode(chapter)
        }
    } else {
        console.log(data);
    }
    } catch (error) {
        console.log(error);
    } 
}

readChapter();


function fillTheChapterInfo(chapter, story){
    const chapters = story.chapters;
    const currentIndex = chapters.findIndex(c => c.id === chapter.id);
    numChapter.textContent = "Chapter " + (currentIndex + 1);
    title.textContent = chapter.title;
    content.textContent = chapter.content;
    if (currentIndex < chapters.length - 1) {
        const next = chapters[currentIndex + 1];
        NextChapter.textContent = "Next Chapter: " + next.title + " →";
        NextChapter.href = `/Frontend/src/View/chapter.html?id=${next.id}`;
    } else {
        NextChapter.textContent = "This is the last chapter";
        NextChapter.removeAttribute("href");
    }
    
    if (currentIndex > 0) {
        const prev = chapters[currentIndex - 1];
        prevChapter.textContent = "← Previous Chapter: " + prev.title;
        prevChapter.href = `/Frontend/src/View/chapter.html?id=${prev.id}`;
    } else {
        prevChapter.textContent = "";
        prevChapter.removeAttribute("href");
    } 
}


function accessEditMode(chapter) {

    title.contentEditable = true;
    content.contentEditable = true;
    
    title.classList.add("editable");
    content.classList.add("editable");
    chapterSection.insertAdjacentHTML("afterend", `
        <div class="edit-footer">
            <button onclick="saveChapterChanges()" id="saveChapterBtn" class="save-gold-btn">
                <span>Save Changes</span>
                <div class="glow-effect"></div>
            </button>
        </div>
    `);

}


async function saveChapterChanges() {
    const newTitle = title.innerText;
    const newContent = content.innerText;

    try {
        const response = await fetch(`http://localhost:3000/stories/${chapterId}/updateChapter`, {
            method: 'PATCH', 
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: newTitle,
                content: newContent
            })
        });

        const data = await response.json();

        if (data.success) {
            alert("Chapter updated successfully!");
            title.classList.remove("editable");
            content.classList.remove("editable");
        } else {
            alert("Error: " + data.message);
        }
    } catch (error) {
        console.error("Save failed:", error);
    }
}