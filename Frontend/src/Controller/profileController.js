const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));
const userName = document.getElementById("userName");
const userQuote = document.getElementById("userQuote");
const workCount = document.getElementById("workCount");
const mainGrid = document.getElementById("mainGrid");
const publishedCount = document.getElementById("publishedCount");

async function loadProfile() {
    try {
        const response = await fetch(`http://localhost:3000/users/${currentUser.id}/profile`);
        const data = await response.json();

        if (data.success) {
            const user = data.user;
            sessionStorage.setItem("currentUser", JSON.stringify(user));

            userName.textContent = user.username;
            userQuote.textContent = user.bio;
            workCount.textContent = `${user.totalWorks} Total work`;
            publishedCount.textContent = `${user.publishedWorksCount} Published work`;
            
            renderStories(user.stories, 'all');
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error("Failed to load profile:", error);
    }
}

async function filterWork(type, event) {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }

    const addBtn = document.querySelector('.btn-add'); 
    if (addBtn) {
        addBtn.style.display = (type === 'all') ? 'block' : 'none';
    }

    if (type === 'all') {
        loadProfile();
        return;
    }

    try {
        const response = await fetch(`http://localhost:3000/users/${currentUser.id}/${type}`);
        const data = await response.json();

        if (data.success) {
            renderStories(data.stories, type); 
        } else {
            renderStories([], type); 
        }
    } catch (error) {
        console.error("Error filtering:", error);
        renderStories([], type);
    }
}

function renderStories(stories, type) {
    mainGrid.innerHTML = '';
    if (!stories || stories.length === 0) {
        let text = "The ink hasn't touched the paper yet.";
        if (type === 'favorites') text = "Add your favorite story to see it here!";
        if (type === 'likes') text = "Stories you like will appear in this sanctuary.";
        if (type === 'all'){
            mainGrid.innerHTML = `
            <div class="empty-state">
                <p class="empty-msg">${text}</p>
                <button class="btn-add-empty" onclick="addWork()">+ Create New</button>
            </div>`;
        return;
        } 
        mainGrid.innerHTML = `
            <div class="empty-state">
                <p class="empty-msg">${text}</p>
                <button class="btn-add-empty" onclick="goHome()">+ add one</button>
            </div>`;
        return;
    }

    stories.slice().reverse().forEach((story, i) => {
        const isPublished = story.status === 'PUBLISHED';
        const buttonText = isPublished ? 'Move to Draft' : 'Publish Story';

        const showControls = (type === 'all');

        mainGrid.innerHTML += `
            <section class="story-list">
                <div class="story-item" onclick="openStory(${story.id})">
                    <img src="${story.cover || `/Frontend/assets/Littoria.png`}" alt="" class="small-cover">
                    <div class="story-info">
                        <span class="story-category">${story.genre}</span>
                        <h2 class="story-title">${story.title}</h2>
                        ${showControls ? `<span class="story-status-text">${story.status.toUpperCase()}</span>` : ''}

                        <div class="story-actions">
                            ${showControls ? `
                                <button class="btn-action" onclick="event.stopPropagation(); addChapter('${story.id}')">+ Add</button>
                                <button class="btn-action" onclick="event.stopPropagation(); openStory('${story.id}')">Edit</button>
                                <button class="btn-action btn-delete" onclick="event.stopPropagation(); deleteStory('${story.id}')">Delete</button>
                                <button class="btn-status-toggle" onclick="event.stopPropagation(); toggleStoryStatus('${story.id}', '${isPublished ? 'DRAFT' : 'PUBLISHED'}')">
                                    ${buttonText}
                                </button>
                            ` : `
                                <button class="btn-action" onclick="openStory('${story.id}')">Read Story</button>
                            `}
                        </div>
                    </div>
                </div>
            </section>`;
    });
}


 async function editProfile() {
     try {
         const newUsername = prompt("Change your username:", currentUser.username);
         const newBio = prompt("Change your bio:", currentUser.bio);

         if (newUsername && newUsername !== currentUser.username) {
             const response = await fetch(
                 `http://localhost:3000/users/${currentUser.id}/username`,
                 {
                     method: 'PATCH',
                     headers: { 'Content-Type': 'application/json' },
                     body: JSON.stringify({ username: newUsername }),
                 }
             );
             const data = await response.json();
           if (data.success) {
                 currentUser.username = data.currentUser.username;
                 sessionStorage.setItem("currentUser", JSON.stringify(currentUser));
                 userName.textContent = currentUser.username;
             } else {
                 alert(data.message);
             }
         }

         if (newBio && newBio !== currentUser.bio) {
             const response = await fetch(`http://localhost:3000/users/${currentUser.id}/bio`,
                 {
                     method: 'PATCH',
                     headers: { 'Content-Type': 'application/json' },
                     body: JSON.stringify({ bio: newBio }),
                 }
             );
             const data = await response.json();
             if (data.success) {
                 currentUser.bio = data.currentUser.bio;
                 sessionStorage.setItem("currentUser", JSON.stringify(currentUser));
                 userQuote.textContent = currentUser.bio;
             } else {
                 alert(data.message);
             }
         }

     } catch (error) {
         console.error("Error updating profile:", error);
         alert("Something went wrong while updating profile");
    }
 }


async function deleteStory(storyId) {
    try {
        const confirmDelete = confirm("Are you sure about deleting this story ?");
        if (!confirmDelete) return;
        const response = await fetch(`http://localhost:3000/stories/${storyId}/delete`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ storyId }),
        });
        const data = await response.json();
        if (data.success) {
            loadProfile(); 
        } else {
            alert(data.message);
        }
    } catch (error) { console.log(error); }
}

async function toggleStoryStatus(storyId, storyStatus) {
    try {
        const confirmAction = confirm(`Are you sure?`);
        if (!confirmAction) return;
        const response = await fetch(`http://localhost:3000/stories/${storyId}/changeStatus`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ storyStatus })
        });
        const data = await response.json();
        if (data.success) loadProfile();
    } catch (error) { console.error(error); }
}


function addChapter(storyId) {
    sessionStorage.setItem("currentStory", JSON.stringify({ id: storyId }));
    window.location.href = `/Frontend/src/View/writeChapter.html?id=${storyId}`;
}
function openStory(storyId) { window.location.href = `/Frontend/src/View/story.html?id=${storyId}`; }

function addWork() {
    window.location.href = "/Frontend/src/View/write.html";
}

function goHome() {
    window.location.href = "/Frontend/src/View/home.html";
}

loadProfile();