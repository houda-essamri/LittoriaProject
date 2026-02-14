const currentUser = JSON.parse(sessionStorage.getItem("currentUser"));

const row1 = document.getElementById("row1");
const row2 = document.getElementById("row2"); 
const searchInput = document.getElementById("searchInput");
const subTitle = document.getElementById("subTitle");
const bigTitle = document.getElementById("bigTitle");
const favoritesSide = document.getElementById("favoritesSide");


async function publishedStories() {
    try {
        const response = await fetch('http://localhost:3000/stories/published');
        const data = await response.json();

        if (!data.success) throw new Error('Failed to fetch stories');

        const stories = data.stories;

      
        stories.slice().reverse().forEach((story, index) => {
            const cover = story.cover || `/Frontend/assets/Littoria.png`;
            const genre = story.genre || 'UNKNOWN';

            row1.innerHTML += `
                <div class="story-card" onclick="openStory('${story.id}')">
                    <div class="story-art-frame">
                        <img src="${cover}" alt="Cover">
                    </div>
                    <div class="story-meta">
                        <span class="story-genre">${genre}</span>
                        <h3 class="story-title">${story.title}</h3>
                    </div>
                </div>
            `;
        });
    } catch (error) {
        console.error(error);
        row1.innerHTML = '<p style="color:red">Failed to load stories.</p>';
    }
}


publishedStories();


async function favoritesStories() {
    try {
        if(currentUser){
        const response = await fetch(`http://localhost:3000/users/${currentUser.id}/favorites`);
        const data = await response.json();
        if (!data.success) {
            throw new Error('Failed to fetch stories');
        }
        const stories = data.stories;
        stories.slice().reverse().forEach((story, index) => {
            const cover = story.cover || `/Frontend/assets/Littoria.png`;
            const genre = story.genre || 'UNKNOWN';

            row2.innerHTML += `
                <div class="story-card" onclick="openStory('${story.id}')">
                    <div class="story-art-frame">
                        <img src="${cover}" alt="Cover">
                    </div>
                    <div class="story-meta">
                        <span class="story-genre">${genre}</span>
                        <h3 class="story-title">${story.title}</h3>
                        
                    </div>
                </div>
            `;
        });
    }
    } catch (error) {
        console.error(error);
        row2.innerHTML = '<p style="color:red">Failed to load stories.</p>';
    }
}
favoritesStories();

function openStory(storyId) {
    window.location.href = `/Frontend/src/View/story.html?id=${storyId}`;

}


function scrollSlider(id, direction) {
    const el = document.getElementById(id);
    const step = el.offsetWidth * 0.8;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
}


searchInput.addEventListener("keydown", async (e) => {
    if (e.key === "Enter") {
        const titlesearched = searchInput.value.trim();

        if (titlesearched.length === 0) {
            return;
        }

        try {
           
            const response = await fetch(`http://localhost:3000/stories/search?title=${titlesearched}`);
            const data = await response.json();

            if (data.success) {
                renderStories(data.stories);
            }
        } catch (error) {
            console.error("Search failed:", error);
        }
    }
});

function renderStories(stories) {

    row1.innerHTML = ""; 
    favoritesSide.innerHTML="";
    subTitle.innerText = "SEARCH RESULTS";
    bigTitle.innerText ="Unveiling New Tales";

    if (stories.length === 0) {
        row1.innerHTML = "<p style='color: white; padding: 20px;'>No stories found matching your search.</p>";
        return;
    }

    stories.forEach(story => {
        row1.innerHTML += `
            <div class="story-card" onclick="openStory('${story.id}')">
                <div class="story-art-frame">
                    <img src="${story.cover || `/Frontend/assets/Littoria.png` } " alt="Cover">
                </div>
                <div class="story-meta">
                    <span class="story-genre">${story.genre || 'UNKNOWN'}</span>
                    <h3 class="story-title">${story.title}</h3>
                </div>
            </div>
        `;
    });
}