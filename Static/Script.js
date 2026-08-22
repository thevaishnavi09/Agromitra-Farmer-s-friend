function showMessage(id, text, type = "success") {
    const box = document.getElementById(id);
    if (!box) return;
    box.className = `alert alert-${type}`;
    box.innerText = text;
    box.style.display = "block";
}

async function detectDisease() {
    const fileInput = document.getElementById("leafImage");
    const lang = document.getElementById("languageSelect").value;
    const resultBox = document.getElementById("resultBox");
    const preventionBox = document.getElementById("preventionBox");

    if (!fileInput.files.length) {
        showMessage("diseaseAlert", "Please upload an image.", "error");
        return;
    }

    const formData = new FormData();
    formData.append("image", fileInput.files[0]);

    try {
        const res = await fetch("/api/predict", {
            method: "POST",
            body: formData
        });
        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || "Prediction failed");
        }

        resultBox.innerHTML = `
            <h3>${data.disease_name}</h3>
            <p><strong>Confidence:</strong> ${data.confidence}%</p>
        `;

        const translateRes = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                text: data.prevention_steps,
                target_lang: lang
            })
        });

        const translated = await translateRes.json();
        if (!translateRes.ok) {
            throw new Error(translated.error || "Translation failed");
        }

        preventionBox.innerHTML = `<p>${translated.translated_text}</p>`;
        showMessage("diseaseAlert", "Disease detection completed successfully.", "success");
    } catch (error) {
        showMessage("diseaseAlert", error.message, "error");
    }
}

async function loadPosts() {
    const container = document.getElementById("postsContainer");
    if (!container) return;

    try {
        const res = await fetch("/api/posts");
        const posts = await res.json();

        container.innerHTML = posts.map(post => `
            <div class="post">
                <h3>${post.farmer_name}</h3>
                <p>${post.caption}</p>
                <img src="/static/${post.image_path}" alt="Post Image">
                <div>
                    <h4>Comments</h4>
                    ${(post.comments || []).map(c => `
                        <div class="comment">
                            <strong>${c.user_name}</strong>
                            <p>${c.comment_text}</p>
                        </div>
                    `).join("")}
                </div>
                <form onsubmit="event.preventDefault(); addComment(${post.id});">
                    <input type="text" id="user_name_${post.id}" placeholder="Your Name" required>
                    <textarea id="comment_text_${post.id}" placeholder="Write a comment" required></textarea>
                    <button type="submit">Add Comment</button>
                </form>
            </div>
        `).join("");
    } catch (error) {
        container.innerHTML = `<p>Failed to load posts.</p>`;
    }
}

async function createPost() {
    const farmerName = document.getElementById("farmerName").value.trim();
    const caption = document.getElementById("caption").value.trim();
    const image = document.getElementById("postImage").files[0];

    if (!farmerName || !caption || !image) {
        showMessage("forumAlert", "All fields are required.", "error");
        return;
    }

    const formData = new FormData();
    formData.append("farmer_name", farmerName);
    formData.append("caption", caption);
    formData.append("image", image);

    try {
        const res = await fetch("/api/posts", {
            method: "POST",
            body: formData
        });
        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || "Post creation failed");
        }

        showMessage("forumAlert", "Post created successfully.", "success");
        document.getElementById("postForm").reset();
        loadPosts();
    } catch (error) {
        showMessage("forumAlert", error.message, "error");
    }
}

async function addComment(postId) {
    const userName = document.getElementById(`user_name_${postId}`).value.trim();
    const commentText = document.getElementById(`comment_text_${postId}`).value.trim();

    if (!userName || !commentText) {
        alert("Please enter name and comment.");
        return;
    }

    try {
        const res = await fetch(`/api/posts/${postId}/comment`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                user_name: userName,
                comment_text: commentText
            })
        });
        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || "Comment failed");
        }

        loadPosts();
    } catch (error) {
        alert(error.message);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("postsContainer")) {
        loadPosts();
    }
});
