/**
 * =============================================================================
 * Agromitra - Smart Agricultural Web Application for Farmers
 * Pure Vanilla JavaScript Client Logic (No Frameworks, Pure fetch API)
 * =============================================================================
 */

// Global State
let currentSelectedFile = null;
let currentPredictionData = null;
let currentLanguage = 'en';

// DOM Ready Event Listener
document.addEventListener('DOMContentLoaded', () => {
    initNavigationAndLang();
    initLeafDiseaseDetection();
    initForumModule();
});

// =============================================================================
// 1. TOAST NOTIFICATION UTILITY
// =============================================================================
function showToast(message, type = 'success') {
    let toast = document.getElementById('alertToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'alertToast';
        toast.className = 'alert-toast';
        document.body.appendChild(toast);
    }
    
    toast.className = `alert-toast ${type} show`;
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle';
    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

// =============================================================================
// 2. LANGUAGE TRANSLATION CONTROLLER
// =============================================================================
function initNavigationAndLang() {
    const langSelect = document.getElementById('langSelect');
    if (langSelect) {
        langSelect.addEventListener('change', (e) => {
            currentLanguage = e.target.value;
            if (currentPredictionData) {
                applyTranslation(currentLanguage);
            }
        });
    }
}

async function applyTranslation(targetLang) {
    if (!currentPredictionData) return;

    if (targetLang === 'en') {
        renderPredictionResults(currentPredictionData);
        showToast('Switched to English', 'success');
        return;
    }

    try {
        const textsToTranslate = [
            currentPredictionData.disease_name,
            currentPredictionData.severity,
            ...currentPredictionData.prevention_steps
        ];

        // Call Flask translation API with fetch
        const response = await fetch('/api/translate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                target_lang: targetLang,
                texts: textsToTranslate
            })
        });

        const data = await response.json();
        if (data.success && data.translated_texts) {
            const translatedDisease = data.translated_texts[0];
            const translatedSeverity = data.translated_texts[1];
            const translatedSteps = data.translated_texts.slice(2);

            renderPredictionResults({
                ...currentPredictionData,
                disease_name: translatedDisease,
                severity: translatedSeverity,
                prevention_steps: translatedSteps
            });

            const langName = targetLang === 'hi' ? 'हिन्दी (Hindi)' : 'मराठी (Marathi)';
            showToast(`अनुवाद यशस्वी (${langName})`, 'success');
        }
    } catch (err) {
        console.error('Translation error:', err);
        showToast('Translation error occurred. Showing original advisory.', 'error');
    }
}

// =============================================================================
// 3. LEAF DISEASE DETECTION MODULE (Drag & Drop, Preview, TFHub Prediction)
// =============================================================================
function initLeafDiseaseDetection() {
    const dropzone = document.getElementById('uploadDropzone');
    const fileInput = document.getElementById('leafFileInput');
    const previewContainer = document.getElementById('previewContainer');
    const previewImage = document.getElementById('previewImage');
    const removeBtn = document.getElementById('removeImgBtn');
    const analyzeBtn = document.getElementById('analyzeBtn');

    if (!dropzone || !fileInput) return;

    // Dropzone Click
    dropzone.addEventListener('click', () => fileInput.click());

    // Drag & Drop Events
    ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropzone.classList.add('dragover');
        });
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
            e.preventDefault();
            dropzone.classList.remove('dragover');
        });
    });

    dropzone.addEventListener('drop', (e) => {
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleSelectedFile(e.dataTransfer.files[0]);
        }
    });

    // File Input Change
    fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            handleSelectedFile(e.target.files[0]);
        }
    });

    // Remove Image
    if (removeBtn) {
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            clearSelectedFile();
        });
    }

    // Quick Test Sample Chips
    const sampleChips = document.querySelectorAll('.sample-chip');
    sampleChips.forEach(chip => {
        chip.addEventListener('click', (e) => {
            e.preventDefault();
            const cropType = chip.getAttribute('data-sample');
            loadSampleLeafImage(cropType);
        });
    });

    // Analyze Button Click
    if (analyzeBtn) {
        analyzeBtn.addEventListener('click', performLeafAnalysis);
    }
}

function handleSelectedFile(file) {
    if (!file.type.startsWith('image/')) {
        showToast('Please upload a valid image file (PNG/JPG)', 'error');
        return;
    }

    currentSelectedFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
        const previewImage = document.getElementById('previewImage');
        const previewContainer = document.getElementById('previewContainer');
        const dropzoneText = document.getElementById('dropzoneText');
        const analyzeBtn = document.getElementById('analyzeBtn');

        if (previewImage && previewContainer) {
            previewImage.src = e.target.result;
            previewContainer.style.display = 'block';
            if (dropzoneText) dropzoneText.style.display = 'none';
            if (analyzeBtn) analyzeBtn.disabled = false;
        }
    };
    reader.readAsDataURL(file);
}

function clearSelectedFile() {
    currentSelectedFile = null;
    const fileInput = document.getElementById('leafFileInput');
    const previewContainer = document.getElementById('previewContainer');
    const dropzoneText = document.getElementById('dropzoneText');
    const analyzeBtn = document.getElementById('analyzeBtn');

    if (fileInput) fileInput.value = '';
    if (previewContainer) previewContainer.style.display = 'none';
    if (dropzoneText) dropzoneText.style.display = 'block';
    if (analyzeBtn) analyzeBtn.disabled = true;
}

// Generate realistic dynamic sample test image on canvas
function loadSampleLeafImage(cropType) {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');

    // Draw background leaf shape
    ctx.fillStyle = '#1b3b1e';
    ctx.fillRect(0, 0, 400, 300);

    // Draw realistic leaf base
    ctx.beginPath();
    ctx.ellipse(200, 150, 160, 100, 0, 0, Math.PI * 2);
    ctx.fillStyle = cropType === 'healthy' ? '#2e7d32' : '#33691e';
    ctx.fill();

    // Add disease symptoms
    if (cropType === 'tomato_blight') {
        // Dark concentric lesions
        ctx.fillStyle = '#4e342e';
        ctx.beginPath();
        ctx.arc(160, 120, 35, 0, Math.PI * 2);
        ctx.arc(240, 170, 40, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fbc02d';
        ctx.lineWidth = 6;
        ctx.stroke();
    } else if (cropType === 'potato_early_blight') {
        // Brown target spots
        ctx.fillStyle = '#5d4037';
        for (let i = 0; i < 5; i++) {
            ctx.beginPath();
            ctx.arc(120 + (i * 40), 100 + (i % 2 * 60), 20 + i * 3, 0, Math.PI * 2);
            ctx.fill();
        }
    } else if (cropType === 'cotton_curl') {
        // Yellow chlorosis
        ctx.fillStyle = '#fdd835';
        ctx.beginPath();
        ctx.arc(220, 140, 60, 0, Math.PI * 2);
        ctx.fill();
    } else if (cropType === 'rice_blast') {
        // Spindle lesions
        ctx.fillStyle = '#3e2723';
        ctx.beginPath();
        ctx.ellipse(190, 140, 50, 18, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
    }

    canvas.toBlob((blob) => {
        const file = new File([blob], `sample_${cropType}.jpg`, { type: 'image/jpeg' });
        handleSelectedFile(file);
        showToast(`Loaded sample leaf for ${cropType.replace('_', ' ').toUpperCase()}`, 'success');
    }, 'image/jpeg');
}

// Perform AI Leaf Prediction via Flask API
async function performLeafAnalysis() {
    if (!currentSelectedFile) {
        showToast('Please select or upload a crop leaf image first', 'error');
        return;
    }

    const analyzeBtn = document.getElementById('analyzeBtn');
    const resultsPlaceholder = document.getElementById('resultsPlaceholder');
    const resultsActive = document.getElementById('resultsActive');

    // Show loading spinner on button
    if (analyzeBtn) {
        analyzeBtn.disabled = true;
        analyzeBtn.innerHTML = `<span class="spinner"></span> <span>Analyzing with AI Model...</span>`;
    }

    const formData = new FormData();
    formData.append('image', currentSelectedFile);

    try {
        const response = await fetch('/api/predict', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            currentPredictionData = data;
            
            // Check if user already picked a different language
            const langSelect = document.getElementById('langSelect');
            const targetLang = langSelect ? langSelect.value : 'en';
            
            if (targetLang !== 'en') {
                applyTranslation(targetLang);
            } else {
                renderPredictionResults(data);
            }

            if (resultsPlaceholder) resultsPlaceholder.style.display = 'none';
            if (resultsActive) resultsActive.style.display = 'block';
            showToast('AI Analysis Completed Successfully!', 'success');
        } else {
            showToast(data.error || 'Failed to analyze leaf image', 'error');
        }
    } catch (err) {
        console.error('Prediction API error:', err);
        showToast('Server error while connecting to AI model', 'error');
    } finally {
        if (analyzeBtn) {
            analyzeBtn.disabled = false;
            analyzeBtn.innerHTML = `<i class="fa-solid fa-microscope"></i> <span>Analyze Leaf Disease</span>`;
        }
    }
}

function renderPredictionResults(data) {
    const cropTag = document.getElementById('resCropTag');
    const severityTag = document.getElementById('resSeverityTag');
    const diseaseName = document.getElementById('resDiseaseName');
    const confidenceText = document.getElementById('resConfidenceText');
    const confidenceBar = document.getElementById('resConfidenceBar');
    const causeText = document.getElementById('resCauseText');
    const preventionList = document.getElementById('resPreventionList');

    if (cropTag) cropTag.textContent = data.crop || 'Crop Plant';
    
    if (severityTag) {
        severityTag.textContent = data.severity || 'Moderate';
        severityTag.className = `severity-tag severity-${data.severity || 'Moderate'}`;
    }

    if (diseaseName) diseaseName.textContent = data.disease_name;
    if (confidenceText) confidenceText.textContent = data.confidence;
    
    if (confidenceBar) {
        const val = data.confidence_value || 90;
        confidenceBar.style.width = `${val}%`;
    }

    if (causeText) causeText.textContent = data.cause || 'Analysis based on pretrained agronomic plant classifier.';

    if (preventionList && data.prevention_steps) {
        preventionList.innerHTML = '';
        data.prevention_steps.forEach((step, idx) => {
            const li = document.createElement('li');
            li.className = 'prevention-step-item';
            li.innerHTML = `
                <span class="step-num-icon">${idx + 1}</span>
                <span class="step-text">${step}</span>
            `;
            preventionList.appendChild(li);
        });
    }
}

// =============================================================================
// 4. COMMUNITY FORUM MODULE (Posts, Comments, Image Uploads)
// =============================================================================
function initForumModule() {
    const postForm = document.getElementById('createPostForm');
    const postsFeed = document.getElementById('postsFeed');

    if (postForm) {
        postForm.addEventListener('submit', handleCreatePost);
    }

    if (postsFeed) {
        loadCommunityPosts();
    }
}

async function loadCommunityPosts() {
    const postsFeed = document.getElementById('postsFeed');
    if (!postsFeed) return;

    try {
        const response = await fetch('/api/posts');
        const data = await response.json();

        if (data.success && data.posts) {
            renderPosts(data.posts);
        }
    } catch (err) {
        console.error('Error fetching posts:', err);
    }
}

function renderPosts(posts) {
    const postsFeed = document.getElementById('postsFeed');
    if (!postsFeed) return;

    if (posts.length === 0) {
        postsFeed.innerHTML = `
            <div class="card" style="text-align: center; padding: 2.5rem;">
                <i class="fa-solid fa-comments" style="font-size: 2.5rem; color: #a5d6a7; margin-bottom: 1rem;"></i>
                <h3 style="color: var(--primary-dark);">No discussions yet</h3>
                <p style="color: var(--text-muted);">Be the first farmer to share your query or advice!</p>
            </div>
        `;
        return;
    }

    postsFeed.innerHTML = posts.map(post => `
        <div class="post-card" id="post-${post.id}">
            <div class="post-header">
                <div class="farmer-profile">
                    <div class="farmer-avatar">${(post.farmer_name || 'F')[0].toUpperCase()}</div>
                    <div class="farmer-info">
                        <h4>${escapeHTML(post.farmer_name)}</h4>
                        <span class="post-time"><i class="fa-regular fa-clock"></i> ${post.created_at || 'Recently'}</span>
                    </div>
                </div>
                <span class="crop-tag"><i class="fa-solid fa-shield-halved"></i> Verified Farmer</span>
            </div>
            <div class="post-body">
                <p class="post-caption">${escapeHTML(post.caption)}</p>
                ${post.image_path ? `
                    <div class="post-image-wrap">
                        <img src="${post.image_path}" alt="Crop post image" class="post-img" onerror="this.parentElement.style.display='none'">
                    </div>
                ` : ''}
                <div class="post-actions">
                    <button class="action-btn" onclick="toggleLike(this)">
                        <i class="fa-regular fa-thumbs-up"></i> <span>Helpful</span>
                    </button>
                    <button class="action-btn" onclick="focusComment(${post.id})">
                        <i class="fa-regular fa-comment"></i> <span>${(post.comments || []).length} Replies</span>
                    </button>
                </div>
            </div>
            
            <!-- Comments Section -->
            <div class="comments-section">
                <div class="comments-list" id="comments-list-${post.id}">
                    ${(post.comments || []).map(c => `
                        <div class="comment-bubble">
                            <div class="comment-author">
                                <span><i class="fa-solid fa-user-check" style="color: var(--primary-main);"></i> ${escapeHTML(c.user_name)}</span>
                                <small style="color: var(--text-muted); font-size: 0.75rem;">${c.created_at || ''}</small>
                            </div>
                            <p class="comment-text">${escapeHTML(c.comment_text)}</p>
                        </div>
                    `).join('')}
                </div>

                <form class="comment-form" onsubmit="handleCommentSubmit(event, ${post.id})">
                    <input type="text" placeholder="Your name (e.g. Dr. Patil)" class="comment-input" id="comment-author-${post.id}" required style="max-width: 150px;">
                    <input type="text" placeholder="Write agricultural advice or reply..." class="comment-input" id="comment-text-${post.id}" required>
                    <button type="submit" class="comment-submit-btn"><i class="fa-solid fa-paper-plane"></i></button>
                </form>
            </div>
        </div>
    `).join('');
}

async function handleCreatePost(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');

    const farmerName = document.getElementById('farmerNameInput').value.trim();
    const caption = document.getElementById('postCaptionInput').value.trim();
    const imageInput = document.getElementById('postImageInput');

    if (!farmerName || !caption) {
        showToast('Please enter your name and discussion caption', 'error');
        return;
    }

    const formData = new FormData();
    formData.append('farmer_name', farmerName);
    formData.append('caption', caption);
    if (imageInput.files && imageInput.files[0]) {
        formData.append('image', imageInput.files[0]);
    }

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span class="spinner"></span> Publishing...`;
    }

    try {
        const response = await fetch('/api/posts', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();
        if (data.success) {
            showToast('Post published to Community Forum!', 'success');
            form.reset();
            loadCommunityPosts();
        } else {
            showToast(data.error || 'Failed to publish post', 'error');
        }
    } catch (err) {
        console.error('Post creation error:', err);
        showToast('Server error while publishing post', 'error');
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `<i class="fa-solid fa-paper-plane"></i> Publish Query`;
        }
    }
}

async function handleCommentSubmit(e, postId) {
    e.preventDefault();
    const authorInput = document.getElementById(`comment-author-${postId}`);
    const textInput = document.getElementById(`comment-text-${postId}`);

    const userName = authorInput.value.trim();
    const commentText = textInput.value.trim();

    if (!userName || !commentText) return;

    try {
        const response = await fetch(`/api/posts/${postId}/comment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_name: userName,
                comment_text: commentText
            })
        });

        const data = await response.json();
        if (data.success) {
            showToast('Reply added successfully!', 'success');
            authorInput.value = '';
            textInput.value = '';
            loadCommunityPosts();
        } else {
            showToast(data.error || 'Failed to post reply', 'error');
        }
    } catch (err) {
        console.error('Comment error:', err);
        showToast('Error sending reply', 'error');
    }
}

function focusComment(postId) {
    const input = document.getElementById(`comment-text-${postId}`);
    if (input) input.focus();
}

function toggleLike(btn) {
    btn.classList.toggle('liked');
    const icon = btn.querySelector('i');
    if (btn.classList.contains('liked')) {
        icon.className = 'fa-solid fa-thumbs-up';
        showToast('Marked as helpful advice!', 'success');
    } else {
        icon.className = 'fa-regular fa-thumbs-up';
    }
}

function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}
