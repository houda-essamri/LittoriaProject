const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));

const cover = document.getElementById("cover");
const title = document.getElementById("title");
const genre = document.getElementById("genre");
const author = document.getElementById("author");
const description = document.getElementById("description");
const chapterSection = document.getElementById("chapterSection");
const like = document.getElementById("like");
const addToFavorites = document.getElementById("addToFavorites");

const authorLink = document.getElementById('authorLink');

function getStoryIdFromURL() {
    const idUrl = new URLSearchParams(window.location.search);
    return idUrl.get('id'); 
}

const storyId = Number(getStoryIdFromURL());


async function readStory() {
    try {
        const response = await fetch('http://localhost:3000/stories/storyPage', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ id : storyId }) 
    });
    const data = await response.json();
    if(data.success === true) {
        const story = data.story;
        sessionStorage.setItem("currentStory",JSON.stringify(data.story));
        fillTheStoryInfo(story);
        if (currentUser) {
            checkUserInteractions();
    }
        if (currentUser && currentUser.id === story.author.id) {
            accessEditMode(story);
        }
    } else {
        console.log(data);
    }
    } catch (error) {
        console.log(error);
    }
    
}
readStory();


function fillTheStoryInfo(story){
    title.textContent = story.title;
    genre.textContent = story.genre;
    description.textContent = story.description;
    author.textContent = "By    "+ story.author.username;
    cover.innerHTML = `<img src="${story.cover || `/Frontend/assets/Littoria.png`} " alt="Cover" class="cover-image">`;
    const chapters = story.chapters;
    const isAuthor = currentUser && currentUser.id === story.author.id;
    const displayChapters = isAuthor ? chapters : chapters.filter(c => c.status === 'PUBLISHED');

    if(currentUser.id !== story.author.id)

        authorLink.href = `/Frontend/src/View/authorProfile.html?id=${story.author.id}`;
        
    else {
        authorLink.href = '/Frontend/src/View/profile.html';
    }
    let num = 0;
    displayChapters.forEach(chapter => {
        num += 1;

        const buttons = isAuthor? `<div class="story-actions">
                        <button class="btn-action" onclick="handleReading('${chapter.id}')">Edit</button>
                        <button class="btn-action btn-delete" onclick="event.stopPropagation(); deleteChapter('${chapter.id}')">Delete</button>
                    </div>`: "";
        
        if(num < 10) {
            
            chapterSection.innerHTML += `
                <a href="#" class="chapter-item" onclick="handleReading('${chapter.id}')">
                    <span class="chapter-number">0${num}</span>
                    <span class="chapter-title">${chapter.title}</span>
                    ${buttons}
                </a>`
        
        } else {
             chapterSection.innerHTML += `
                <a href="#" class="chapter-item" onclick="handleReading('${chapter.id}')">
                    <span class="chapter-number">${num}</span>
                    <span class="chapter-title">${chapter.title} </span>
                    ${buttons}
                </a>`
        
        }
        
    });
}


function handleReading(chapterId) {
    window.location.href = `/Frontend/src/View/chapter.html?id=${chapterId}`;

}

let coverString = null; 

function accessEditMode(story) {
    cover.innerHTML = `
        <div id="imagePreview" class="cover-image" 
             style="background-image: url('${story.cover || `/Frontend/assets/Littoria.png`}'); background-size: cover; cursor: pointer; position: relative;">
             <div class="edit-overlay" style="position: absolute; bottom: 0; background: rgba(0,0,0,0.5); width: 100%; text-align: center; color: #fff; font-size: 12px; padding: 5px;">
                Click to Change
             </div>
        </div>
        <input type="file" id="editFileInput" style="display:none" accept="image/*">
    `;

    const editFileInput = document.getElementById("editFileInput");
    const imagePreview = document.getElementById("imagePreview");

    imagePreview.addEventListener("click", () => editFileInput.click());

    editFileInput.addEventListener("change", () => {
        const file = editFileInput.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            coverString = reader.result; 
            imagePreview.style.backgroundImage = `url(${coverString})`;
            imagePreview.querySelector(".edit-overlay").innerText = "New Cover Ready!";
        };
        reader.readAsDataURL(file);
    });
    title.contentEditable = true;
    description.contentEditable = true;
    title.classList.add("editable");
    description.classList.add("editable");

    chapterSection.insertAdjacentHTML("beforebegin", `
        <div class="admin-controls">
            <button onclick="addChapter()" class="add-chapter-btn">+ Add Chapter</button>
            <button onclick="saveStoryChanges()" id="saveStoryBtn" class="save-manuscript-btn">Save Changes</button>
        </div>
    `);
}

async function saveStoryChanges() {
    const newTitle = title.innerText;
    const newDescription = description.innerText;

    const updateData = {
        title: newTitle,
        description: newDescription
    };

    if (coverString) {
        updateData.cover = coverString;
    }

    try {
        const response = await fetch(`http://localhost:3000/stories/${storyId}/update`, {
            method: 'PATCH', 
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updateData)
        });

        const data = await response.json();

        if (data.success) {
            alert("Story updated successfully!");
            title.classList.remove("editable");
            description.classList.remove("editable");
            title.contentEditable = false;
            description.contentEditable = false;
            
            // document.querySelector(".admin-controls")?.remove();
            
            coverString = null;
        } else {
            alert("Error: " + data.message);
        }
    } catch (error) {
        console.error("Save failed:", error);
    }
}


function addChapter() {
    window.location.href = "/Frontend/src/View/writeChapter.html";
}



async function deleteChapter(chapterId) {
   try {
        const confirmDelete = confirm("Are you sure about deleting this chapter ?");
        if (!confirmDelete)
            return;
        const response = await fetch(`http://localhost:3000/stories/${chapterId}/deleteChapter`,
        {
            method : 'DELETE',
            headers : {
                'Content-Type' : 'application/json'
            },
            body : JSON.stringify({chapterId}),
        }
        );
        const data = await response.json();
        if (data.success) {
            console.log(data.message);
            window.location.href = `/Frontend/src/View/story.html?id=${storyId}`;
        } else {
            alert(data.message);
        }
   } catch (error) {
        console.log(error);
   }
}

like.addEventListener("click", ()=>{
    handleLike(currentUser.id, storyId);
});

async function handleLike(userId, storyId) {
    if (!currentUser) {
        alert("Please login to like this story");
        return;
    }
    try {
        const response = await fetch(`http://localhost:3000/users/manageLike`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({userId, storyId}),
        });
        const data = await response.json();
        if (data.success) {
           
            like.classList.toggle("active", data.isLiked);
            console.log(data);
            
            if(data.isLiked){
                like.innerHTML = `<span style="font-size: 1.2rem;">♥</span> Liked` ;
            } else {
                like.innerHTML = `<span style="font-size: 1.2rem;">♡</span> Like` ;
            }
            
        }
    } catch (error) {
        console.log("Error toggling like:", error);
    }
}

addToFavorites.addEventListener("click", () => {
    handleFavorites(currentUser.id, storyId); 
});

async function handleFavorites(currentUserId, storyId){
    if(!currentUser){
        return;
    }
    try {
        const response = await fetch(`http://localhost:3000/users/addToFavorites`,
        {
            method : 'POST',
            headers : {
                'Content-Type' : 'application/json'
            },
            body : JSON.stringify({currentUserId, storyId}),
        }
        );
        const data = await response.json();
        if (data.success) {
            addToFavorites.classList.toggle("active", data.isFavorited);
            if (data.isFavorited) {
                console.log(data);
                addToFavorites.innerHTML = `<span style="font-size: 1.2rem;">✦</span> In Favorites`;
            } else {
                addToFavorites.innerHTML = `<span style="font-size: 1.2rem;">✧</span> Add to Favorites`;
            }
        } else {
            console.log(data);
            alert(data.message);
        }
   } catch (error) {
        console.log(error);
   }
}


async function checkUserInteractions() {
    if (!currentUser || !storyId) return;
    try {
        const response = await fetch(`http://localhost:3000/users/story-status/${currentUser.id}/${storyId}`);
        const data = await response.json();
        if (data.isLiked) {
            like.classList.add("active");
            like.innerHTML = `<span style="font-size: 1.2rem;">♥</span> Liked`;
        }

        if (data.isFavorited) {
            addToFavorites.classList.add("active");
            addToFavorites.innerHTML = `<span style="font-size: 1.2rem;">✦</span> In Favorites`;
        }
    } catch (error) {
        console.error(error);
    }
}



