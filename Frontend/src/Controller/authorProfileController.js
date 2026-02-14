const urlParams = new URLSearchParams(window.location.search);
const profileId = urlParams.get('id');

const userName = document.getElementById("userName");
const userQuote = document.getElementById("userQuote");
const workCount = document.getElementById("workCount");
const storyGrid = document.getElementById("publicStoriesGrid");

async function loadPublicProfile() {
    if (!profileId) {
        console.error("No profile ID found");
        return;
    }

    try {
        const response = await fetch(`http://localhost:3000/users/${profileId}/profilePub`);
        const data = await response.json();

        if (data.success) {
            const user = data.user;

            userName.textContent = user.username;
            userQuote.textContent = user.bio || "Witnessing the world through ink.";
            

            const publicStories = user.stories.filter(s => s.status === 'PUBLISHED');
            workCount.textContent = publicStories.length;

            storyGrid.innerHTML = '';

            if (publicStories.length === 0) {
                storyGrid.innerHTML = `<p style="grid-column: span 6; color: grey; font-style: italic; text-align: center; padding: 50px;">This archive is currently empty.</p>`;
                return;
            }

            publicStories.slice().reverse().forEach((story, i) => {
                const card = document.createElement('div');
                card.className = 'story-card';
                card.style.animationDelay = `${i * 0.1}s`; 
                card.onclick = () => window.location.href = `story.html?id=${story.id}`;

                card.innerHTML = `
                    <div class="img-frame">
                        <img src="${story.cover || `/Frontend/assets/Littoria.png`}" alt="${story.title}">
                    </div>
                    <div class="story-info">
                        <span class="story-genre">${story.genre || "UNKNOWN"}</span>
                        <h2 class="title">${story.title}</h2>
                    </div>
                `;
                storyGrid.appendChild(card);
            });
        }
    } catch (error) {
        console.error("Failed to fetch public profile:", error);
    }
}

loadPublicProfile();