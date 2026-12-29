/* =================================
   SUPABASE CONNECTION
================================= */

const SUPABASE_URL = "https://tdvrcczoomadtcoxhcmw.supabase.co";
const SUPABASE_KEY = "sb_publishable_Ebw6-XgTaDzJaATcMeoZfw_fMC0Ck4w";
const ADMIN_UID = "ebb816c6-29d2-4bab-8e0b-0e705b9dec3f";
const STORAGE_BUCKET = "posts";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

/* =================================
   PROFILE DATA
================================= */

const username = "Angel_7777";

const avatar = "profil.jpeg";

const defaultHighlights = [];

const samplePhotos = [];

let supabasePosts = [];
let supabaseHighlights = [];
let highlightGroups = [];
let photos = [...samplePhotos];
let activeCategory = "feed";


/* =================================
   ELEMENTS
================================= */

const profileView = document.getElementById("profileView");
const adminView = document.getElementById("adminView");
const openAdminBtn = document.getElementById("openAdminBtn");
const backToProfileBtn = document.getElementById("backToProfileBtn");
const adminLogoutBtn = document.getElementById("adminLogoutBtn");

const adminLoginBox = document.getElementById("adminLoginBox");
const adminLoginForm = document.getElementById("adminLoginForm");
const adminEmail = document.getElementById("adminEmail");
const adminPassword = document.getElementById("adminPassword");
const adminLoginSubmit = document.getElementById("adminLoginSubmit");
const adminLoginStatus = document.getElementById("adminLoginStatus");

const adminPanel = document.getElementById("adminPanel");
const catFeedBtn = document.getElementById("catFeedBtn");
const catHighlightBtn = document.getElementById("catHighlightBtn");
const adminFormHeading = document.getElementById("adminFormHeading");
const newPostForm = document.getElementById("newPostForm");
const highlightTitleGroup = document.getElementById("highlightTitleGroup");
const highlightTitleInput = document.getElementById("highlightTitleInput");
const highlightTitleOptions = document.getElementById("highlightTitleOptions");
const postImageInput = document.getElementById("postImageInput");
const postPreview = document.getElementById("postPreview");
const uploadPlaceholder = document.getElementById("uploadPlaceholder");
const uploadHint = document.getElementById("uploadHint");
const postPreviewStrip = document.getElementById("postPreviewStrip");
const postCaptionInput = document.getElementById("postCaptionInput");
const feedStatsGroup = document.getElementById("feedStatsGroup");
const postLikesInput = document.getElementById("postLikesInput");
const postCommentsCountInput = document.getElementById("postCommentsCountInput");
const publishPostBtn = document.getElementById("publishPostBtn");
const postFormStatus = document.getElementById("postFormStatus");
const adminListTitle = document.getElementById("adminListTitle");
const adminPostCount = document.getElementById("adminPostCount");
const adminPostList = document.getElementById("adminPostList");

const highlightsEl = document.getElementById("highlights");
const grid = document.getElementById("grid");
const modal = document.getElementById("modal");
const hero = document.getElementById("hero");
const media = document.getElementById("media");

const storyModal = document.getElementById("storyModal");
const storyBars = document.getElementById("storyBars");
const storyAvatar = document.getElementById("storyAvatar");
const storyTitle = document.getElementById("storyTitle");
const storyDate = document.getElementById("storyDate");
const storyClose = document.getElementById("storyClose");
const storyMedia = document.getElementById("storyMedia");
const storyImage = document.getElementById("storyImage");
const storyPrev = document.getElementById("storyPrev");
const storyNext = document.getElementById("storyNext");
const storyCaption = document.getElementById("storyCaption");

let current = 0;
let slide = 0;
let liked = false;
let lastTap = 0;
let previewObjectUrls = [];

let activeStoryGroup = null;
let activeStoryIndex = 0;


/* =================================
   HELPERS
================================= */

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function setStatus(el, message, type = "") {
  el.textContent = message;
  el.className = "admin-status" + (type ? " " + type : "");
}

function formatPostDate(isoDate) {
  if (!isoDate) return "RECENT";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "RECENT";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).toUpperCase();
}

function mapSupabasePost(row) {
  const images =
    Array.isArray(row.image_urls) && row.image_urls.length > 0
      ? row.image_urls
      : [row.image_url];
  const storagePaths =
    Array.isArray(row.storage_paths) && row.storage_paths.length > 0
      ? row.storage_paths
      : row.storage_path
        ? [row.storage_path]
        : [];

  return {
    id: row.id,
    storage_path: row.storage_path || "",
    storage_paths: storagePaths,
    images,
    caption: row.caption || "",
    likes: row.likes_text || "1,204",
    commentsCount: row.comments_count || "24",
    date: formatPostDate(row.created_at),
    kind: "portrait",
    created_at: row.created_at
  };
}


/* =================================
   HIGHLIGHTS & STORY VIEWER
================================= */

function buildHighlightGroups() {
  const map = new Map();

  defaultHighlights.forEach(([title, cover]) => {
    const key = title.toLowerCase();
    map.set(key, {
      title,
      cover,
      items: []
    });
  });

  supabaseHighlights.forEach(item => {
    const title = (item.title || "Moments").trim();
    const key = title.toLowerCase();

    if (!map.has(key)) {
      map.set(key, {
        title,
        cover: item.image_url,
        items: []
      });
    }

    const group = map.get(key);
    group.items.push({
      id: item.id,
      title: group.title,
      image_url: item.image_url,
      caption: item.caption || "",
      date: formatPostDate(item.created_at)
    });
  });

  highlightGroups = Array.from(map.values()).map(group => {
    if (group.items.length > 0) {
      return {
        ...group,
        cover: group.items[group.items.length - 1].image_url
      };
    }
    return {
      ...group,
      items: [
        {
          id: null,
          title: group.title,
          image_url: group.cover,
          caption: "",
          date: "HIGHLIGHT"
        }
      ]
    };
  });

  updateHighlightDatalist();
}

function updateHighlightDatalist() {
  if (!highlightTitleOptions) return;
  const titles = highlightGroups.map(g => g.title);
  highlightTitleOptions.innerHTML = titles
    .map(title => `<option value="${escapeHtml(title)}"></option>`)
    .join("");
}

function renderHighlights() {
  buildHighlightGroups();
  highlightsEl.innerHTML = "";

  highlightGroups.forEach(group => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "highlight";
    btn.setAttribute("aria-label", `Open ${group.title} highlight`);

    const img = document.createElement("img");
    img.src = group.cover;
    img.alt = group.title;
    img.loading = "lazy";

    const label = document.createElement("div");
    label.textContent = group.title;

    btn.appendChild(img);
    btn.appendChild(label);
    btn.addEventListener("click", () => openStoryGroup(group));

    highlightsEl.appendChild(btn);
  });
}

function openStoryGroup(group) {
  if (!group || !group.items.length) return;
  activeStoryGroup = group;
  activeStoryIndex = 0;
  storyModal.hidden = false;
  renderStorySlide();
}

function closeStory() {
  storyModal.hidden = true;
  activeStoryGroup = null;
  activeStoryIndex = 0;
}

function renderStorySlide() {
  if (!activeStoryGroup) return;
  const items = activeStoryGroup.items;
  const item = items[activeStoryIndex];
  if (!item) return;

  storyBars.innerHTML = items
    .map((_, i) => {
      const cls =
        i < activeStoryIndex ? "done" : i === activeStoryIndex ? "active" : "";
      return `<div class="story-bar ${cls}"><div class="story-bar-fill"></div></div>`;
    })
    .join("");

  storyAvatar.src = activeStoryGroup.cover;
  storyAvatar.alt = activeStoryGroup.title;
  storyTitle.textContent = activeStoryGroup.title;
  storyDate.textContent = item.date;
  storyImage.src = item.image_url;
  storyImage.alt = item.caption || activeStoryGroup.title;

  if (item.caption) {
    storyCaption.textContent = item.caption;
    storyCaption.hidden = false;
  } else {
    storyCaption.textContent = "";
    storyCaption.hidden = true;
  }

  storyPrev.style.display = items.length > 1 ? "block" : "none";
  storyNext.style.display = items.length > 1 ? "block" : "none";
}

function nextStory() {
  if (!activeStoryGroup) return;
  if (activeStoryIndex < activeStoryGroup.items.length - 1) {
    activeStoryIndex += 1;
    renderStorySlide();
  } else {
    closeStory();
  }
}

function prevStory() {
  if (!activeStoryGroup) return;
  if (activeStoryIndex > 0) {
    activeStoryIndex -= 1;
    renderStorySlide();
  }
}

storyClose.addEventListener("click", closeStory);
storyPrev.addEventListener("click", event => {
  event.stopPropagation();
  prevStory();
});
storyNext.addEventListener("click", event => {
  event.stopPropagation();
  nextStory();
});
storyModal.addEventListener("click", event => {
  if (event.target === storyModal) closeStory();
});
storyMedia.addEventListener("click", event => {
  if (event.target.closest(".story-nav")) return;
  const rect = storyMedia.getBoundingClientRect();
  const clickX = event.clientX - rect.left;
  if (clickX < rect.width * 0.35) {
    prevStory();
  } else {
    nextStory();
  }
});

renderHighlights();


/* =================================
   PHOTO GRID
================================= */

function renderGrid() {
  grid.innerHTML = "";

  photos.forEach((post, index) => {

    const button = document.createElement("button");
    button.className = "tile";

    const image = document.createElement("img");
    image.src = post.images[0];
    image.alt = "Post " + (index + 1);
    image.loading = "lazy";

    button.appendChild(image);

    if (post.images.length > 1) {
      const multi = document.createElement("span");
      multi.className = "multi";
      multi.textContent = "▧";
      button.appendChild(multi);
    }

    button.addEventListener("click", () => openPost(index));

    grid.appendChild(button);

  });
}

renderGrid();


/* =================================
   COMMENT DATA
================================= */

const commentData = {

  travel: {
    names: [
      "wanderwithmia", "thevalefiles", "sunsetdiary",
      "moonlit.elena", "travelwithme", "goldenhourclub",
      "dailyvale", "cloudnine.jpg", "mariavibes",
      "softdaysonly", "filmbyjune", "its_lauren"
    ],

    messages: [
      "This place looks absolutely unreal.",
      "You deserve every peaceful moment.",
      "Where is this? Adding it to my bucket list!",
      "The view is breathtaking.",
      "I can almost feel the ocean breeze.",
      "Take us with you next time!",
      "This is your sign to travel more.",
      "The colors are so beautiful.",
      "You look genuinely happy here.",
      "A little escape we all need.",
      "Please share more pictures from this trip.",
      "Living for these quiet moments.",
      "This looks like a dream.",
      "I need a vacation immediately."
    ]
  },

  portrait: {
    names: [
      "thevalefiles", "angelarchive", "moonlit.elena",
      "softfocusdaily", "cinemadiary", "mariavibes",
      "valeupdates", "starlightclub", "prettyframes",
      "dailyangel", "filmlover22", "yourfavoritegirl"
    ],

    messages: [
      "The camera really loves you.",
      "This is such a beautiful portrait.",
      "Your smile is my favorite thing.",
      "The softest energy ever.",
      "How can someone look this effortless?",
      "Saving this one immediately.",
      "You look like a movie scene.",
      "The lighting is perfect.",
      "I love this side of you.",
      "This deserves to be framed.",
      "Absolutely stunning.",
      "The expression, the lighting, everything.",
      "You never disappoint us.",
      "A whole painting."
    ]
  },

  event: {
    names: [
      "redcarpetdaily", "thevalefiles", "popcultureclub",
      "angelarchive", "cinemafanpage", "moonlit.elena",
      "starlightclub", "dailycelebrity", "mariavibes",
      "filmlover22", "valeupdates", "fashionwatch"
    ],

    messages: [
      "That night was truly iconic.",
      "The look. THE LOOK.",
      "You owned that entire room.",
      "Everyone is still talking about this!",
      "Need the full outfit details.",
      "The cameras were lucky that night.",
      "You were born for the spotlight.",
      "This is such a memorable moment.",
      "The whole event was yours.",
      "Still not over this appearance.",
      "Absolutely unforgettable.",
      "You looked incredible that night.",
      "Red carpet royalty.",
      "The energy was unmatched."
    ]
  },

  fashion: {
    names: [
      "fashiondiary", "thevalefiles", "stylebyjune",
      "angelarchive", "closetobsessed", "moonlit.elena",
      "dailylooks", "runwaywatch", "mariavibes",
      "softfocusdaily", "stylefiles", "coutureclub"
    ],

    messages: [
      "Who is the designer?",
      "The styling is perfection.",
      "You never miss with an outfit.",
      "Saving this look forever!",
      "The details are everything.",
      "This color looks amazing on you.",
      "A whole fashion moment.",
      "Need this entire outfit.",
      "The silhouette is beautiful.",
      "This belongs on a magazine cover.",
      "The styling team understood the assignment.",
      "Absolutely obsessed with this look.",
      "Effortlessly elegant.",
      "This is going straight to my inspiration folder."
    ]
  }

};


/* =================================
   COMMENT GENERATOR
================================= */

function makeComments(kind, postIndex) {

  const data = commentData[kind] || commentData.portrait;

  let output = "";

  for (let i = 0; i < 24; i++) {

    const nameIndex =
      (i * 5 + postIndex * 3) % data.names.length;

    const messageIndex =
      (i * 7 + postIndex * 4) % data.messages.length;

    const name = data.names[nameIndex] +
      (i % 3 === 0 ? "_" + (21 + i * 3) : "");

    let message = data.messages[messageIndex];

    if (i % 6 === 0) message += " ♡";
    if (i % 8 === 0) message = message.toUpperCase();

    const likes = Math.floor(
      15 + ((i * 37 + postIndex * 29) % 850)
    );

    const hours = i + 1;

    const replies = i % 4 === 0
      ? `<small>View ${1 + (i % 3)} replies</small>`
      : "";

    output += `
      <div class="comment">

        <img
          class="miniavatar"
          src="${getCommentAvatar(i, postIndex)}"
          alt=""
          loading="lazy"
        >

        <div class="comment-content">
          <b>${name}</b>
          ${message}

          <small>${hours}h · Reply</small>
          ${replies}
        </div>

        <span class="clike">${likes} ♥</span>

      </div>
    `;

  }

  return output;

}


const commentAvatars = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
  "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=100",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100"
];

function getCommentAvatar(index, postIndex) {

  return commentAvatars[
    (index + postIndex * 2) % commentAvatars.length
  ];

}


/* =================================
   OPEN POST
================================= */

function openPost(index) {

  const post = photos[index];
  if (!post) return;

  current = index;
  slide = 0;
  liked = false;

  document.getElementById("like").classList.remove("liked");
  document.getElementById("like").textContent = "♡";

  document.getElementById("caption").innerHTML =
    `<b>${username}</b> ${escapeHtml(post.caption)}`;

  document.getElementById("likes").textContent =
    post.likes + " likes";

  document.getElementById("date").textContent =
    post.date;
   
const viewBtn = document.getElementById("viewCommentsBtn");
  if (viewBtn) {
    viewBtn.textContent = `View all ${post.commentsCount || "24"} comments`;
  }
   
  document.getElementById("comments").innerHTML =
    makeComments(post.kind, index);

  modal.classList.add("open");

  renderSlide();

}


/* =================================
   IMAGE DISPLAY + ERROR HANDLING
================================= */

function renderSlide() {

  const post = photos[current];
  if (!post) return;

  hero.style.display = "block";
  hero.alt = "Post photo";

  hero.onerror = function () {
    this.style.display = "none";
    media.style.background = "#f1f1f1";
  };

  hero.onload = function () {
    this.style.display = "block";
  };

  hero.src = post.images[slide];

  document.getElementById("prev").style.display =
    post.images.length > 1 ? "block" : "none";

  document.getElementById("next").style.display =
    post.images.length > 1 ? "block" : "none";

  document.getElementById("dots").innerHTML =
    post.images.length > 1
      ? post.images.map((_, i) => `
          <span class="dot ${i === slide ? "on" : ""}"></span>
        `).join("")
      : "";

}


/* =================================
   HORIZONTAL CAROUSEL
================================= */

function nextSlide() {

  const post = photos[current];
  if (!post || post.images.length < 2) return;

  slide = (slide + 1) % post.images.length;

  renderSlide();

}

function previousSlide() {

  const post = photos[current];
  if (!post || post.images.length < 2) return;

  slide =
    (slide + post.images.length - 1) %
    post.images.length;

  renderSlide();

}

document.getElementById("prev").onclick = previousSlide;
document.getElementById("next").onclick = nextSlide;


/* =================================
   LIKE ANIMATION
================================= */

function toggleLike() {

  liked = !liked;

  const button = document.getElementById("like");

  button.classList.toggle("liked", liked);
  button.textContent = liked ? "♥" : "♡";

  button.style.animation = "none";
  button.offsetHeight;
  button.style.animation = "";

  if (liked) {
    button.style.animation = "heartPop .35s ease";
  }

}


/* =================================
   DOUBLE TAP HEART
================================= */

const bigHeart = document.createElement("div");

bigHeart.className = "big-heart";
bigHeart.textContent = "♥";

media.appendChild(bigHeart);

function showBigHeart() {

  bigHeart.classList.remove("show");
  bigHeart.offsetHeight;
  bigHeart.classList.add("show");

  if (!liked) {
    toggleLike();
  }

}

document.getElementById("like").onclick = toggleLike;

media.addEventListener("click", event => {

  if (event.target.closest(".arrow")) return;

  const now = Date.now();

  if (now - lastTap < 320) {
    showBigHeart();
  }

  lastTap = now;

});


/* =================================
   SWIPE GESTURES
================================= */

let touchStartX = 0;
let touchStartY = 0;

media.addEventListener("touchstart", event => {

  touchStartX = event.changedTouches[0].screenX;
  touchStartY = event.changedTouches[0].screenY;

}, { passive: true });

media.addEventListener("touchend", event => {

  const endX = event.changedTouches[0].screenX;
  const endY = event.changedTouches[0].screenY;

  const diffX = endX - touchStartX;
  const diffY = endY - touchStartY;

 if (Math.abs(diffX) > Math.abs(diffY)) {

    if (Math.abs(diffX) > 35) {
      diffX < 0 ? nextSlide() : previousSlide();
    }

  } else if (Math.abs(diffY) > 50) {

    if (diffY < 0) {
      openPost(Math.min(current + 1, photos.length - 1));
    } else {
      openPost(Math.max(current - 1, 0));
    }

  }

}, { passive: true });


/* =================================
   CLOSE POST & KEYBOARD NAV
================================= */

function closePost() {

  modal.classList.remove("open");

}

document.getElementById("close").onclick = closePost;

modal.addEventListener("click", event => {

  if (event.target === modal) closePost();

});

document.addEventListener("keydown", event => {

  if (!storyModal.hidden) {
    if (event.key === "Escape") closeStory();
    if (event.key === "ArrowRight") nextStory();
    if (event.key === "ArrowLeft") prevStory();
    return;
  }

  if (!adminView.hidden) return;

  if (event.key === "Escape") closePost();

  if (!modal.classList.contains("open")) return;

  if (event.key === "ArrowRight") nextSlide();
  if (event.key === "ArrowLeft") previousSlide();

  if (event.key === "ArrowDown") {
    openPost(Math.min(current + 1, photos.length - 1));
  }

  if (event.key === "ArrowUp") {
    openPost(Math.max(current - 1, 0));
  }

});


/* =================================
   SUPABASE DATA LOADERS
================================= */

async function loadPosts() {
  try {
    const { data, error } = await db
      .from("posts")
     .select("id, image_url, image_urls, caption, created_at, storage_path, storage_paths, likes_text, comments_count")
      .order("created_at", { ascending: false });

    if (error) throw error;

    supabasePosts = data || [];
    photos = [
      ...supabasePosts.map(mapSupabasePost),
      ...samplePhotos
    ];

    renderGrid();
    renderAdminList();
  } catch (err) {
    console.error("Failed to load posts:", err);
  }
}

async function loadHighlights() {
  try {
    const { data, error } = await db
      .from("highlights")
      .select("id, title, image_url, caption, storage_path, created_at")
      .order("created_at", { ascending: true });

    if (error) throw error;

    supabaseHighlights = data || [];
    renderHighlights();
    renderAdminList();
  } catch (err) {
    console.error("Failed to load highlights:", err);
  }
}


/* =================================
   HIDDEN ADMIN ROUTING
================================= */

function showAdminView() {
  closePost();
  closeStory();
  profileView.hidden = true;
  adminView.hidden = false;
  if (window.location.hash !== "#admin") {
    window.location.hash = "admin";
  }
  syncAdminAuthState();
}

function showProfileView() {
  adminView.hidden = true;
  profileView.hidden = false;
  if (window.location.hash === "#admin") {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
}

openAdminBtn.addEventListener("click", showAdminView);
backToProfileBtn.addEventListener("click", showProfileView);

window.addEventListener("hashchange", () => {
  if (window.location.hash === "#admin") {
    showAdminView();
  } else if (!adminView.hidden) {
    showProfileView();
  }
});


/* =================================
   ADMIN CATEGORY SWITCHER
================================= */

function setCategory(category) {
  activeCategory = category === "highlight" ? "highlight" : "feed";
  const isHighlight = activeCategory === "highlight";

  catFeedBtn.classList.toggle("active", !isHighlight);
  catFeedBtn.setAttribute("aria-selected", String(!isHighlight));
  catHighlightBtn.classList.toggle("active", isHighlight);
  catHighlightBtn.setAttribute("aria-selected", String(isHighlight));

  highlightTitleGroup.hidden = !isHighlight;
   if (feedStatsGroup) feedStatsGroup.hidden = isHighlight;
  highlightTitleInput.required = isHighlight;

  adminFormHeading.textContent = isHighlight ? "Add to highlight" : "Create new post";
  postCaptionInput.placeholder = isHighlight
    ? "Write a story caption (optional)..."
    : "Write a caption...";
  publishPostBtn.textContent = isHighlight ? "Add highlight" : "Share";
  adminListTitle.textContent = isHighlight ? "Published highlights" : "Published posts";

   postImageInput.multiple = !isHighlight;
  if (uploadHint) {
    uploadHint.textContent = isHighlight
      ? "Select photo from computer"
      : "Select 1–3 photos from computer";
  }
  resetPostForm();

  setStatus(postFormStatus, "");
  renderAdminList();
}

catFeedBtn.addEventListener("click", () => setCategory("feed"));
catHighlightBtn.addEventListener("click", () => setCategory("highlight"));


/* =================================
   ADMIN AUTHENTICATION
================================= */

async function syncAdminAuthState() {
  const { data, error } = await db.auth.getSession();

  if (error || !data?.session?.user) {
    adminLoginBox.hidden = false;
    adminPanel.hidden = true;
    adminLogoutBtn.hidden = true;
    return;
  }

  const user = data.session.user;

  if (user.id !== ADMIN_UID) {
    await db.auth.signOut();
    adminLoginBox.hidden = false;
    adminPanel.hidden = true;
    adminLogoutBtn.hidden = true;
    setStatus(adminLoginStatus, "This account does not have admin access.", "error");
    return;
  }

  adminLoginBox.hidden = true;
  adminPanel.hidden = false;
  adminLogoutBtn.hidden = false;
  setStatus(adminLoginStatus, "");
  renderAdminList();
}

adminLoginForm.addEventListener("submit", async event => {
  event.preventDefault();

  const email = adminEmail.value.trim();
  const password = adminPassword.value;

  adminLoginSubmit.disabled = true;
  setStatus(adminLoginStatus, "Signing in...");

  try {
    const { data, error } = await db.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;

    if (data.user.id !== ADMIN_UID) {
      await db.auth.signOut();
      throw new Error("This account does not have admin access.");
    }

    adminPassword.value = "";
    await syncAdminAuthState();
    await Promise.all([loadPosts(), loadHighlights()]);
  } catch (err) {
    setStatus(adminLoginStatus, err.message || "Sign in failed.", "error");
  } finally {
    adminLoginSubmit.disabled = false;
  }
});

adminLogoutBtn.addEventListener("click", async () => {
  await db.auth.signOut();
  resetPostForm();
  await syncAdminAuthState();
});


/* =================================
   IMAGE PREVIEW & PUBLISH
================================= */

function clearPreviewUrls() {
  previewObjectUrls.forEach(url => URL.revokeObjectURL(url));
  previewObjectUrls = [];
  if (postPreviewStrip) {
    postPreviewStrip.innerHTML = "";
    postPreviewStrip.hidden = true;
  }
}

function resetPostForm() {
  const currentTitle = highlightTitleInput.value;
  newPostForm.reset();
  if (activeCategory === "highlight") {
    highlightTitleInput.value = currentTitle;
  }
  clearPreviewUrls();
  postPreview.hidden = true;
  postPreview.removeAttribute("src");
  uploadPlaceholder.hidden = false;
}

postImageInput.addEventListener("change", () => {
  const files = Array.from(postImageInput.files || []);
  clearPreviewUrls();

  if (files.length === 0) {
    postPreview.hidden = true;
    uploadPlaceholder.hidden = false;
    return;
  }

  files.forEach(file => {
    previewObjectUrls.push(URL.createObjectURL(file));
  });

  postPreview.src = previewObjectUrls[0];
  postPreview.hidden = false;
  uploadPlaceholder.hidden = true;

  if (files.length > 1 && postPreviewStrip) {
    postPreviewStrip.innerHTML = previewObjectUrls
      .map(
        (url, i) => `
          <div class="preview-thumb-wrap">
            <img src="${url}" alt="Photo ${i + 1}">
            <span class="preview-badge">${i + 1}</span>
          </div>
        `
      )
      .join("");
    postPreviewStrip.hidden = false;
  }

  setStatus(
    postFormStatus,
    files.length > 1 ? `${files.length} photos selected.` : ""
  );
});

newPostForm.addEventListener("submit", async event => {
  event.preventDefault();

  const files = Array.from(postImageInput.files || []);
  const caption = postCaptionInput.value.trim();
  const isHighlight = activeCategory === "highlight";
  const highlightTitle = highlightTitleInput.value.trim();

  if (isHighlight && !highlightTitle) {
    setStatus(postFormStatus, "Please enter a highlight name.", "error");
    return;
  }

  if (files.length === 0) {
    setStatus(postFormStatus, "Please select a photo first.", "error");
    return;
  }

  const selectedFiles = isHighlight ? [files[0]] : files.slice(0, 5);

  publishPostBtn.disabled = true;
  publishPostBtn.textContent = isHighlight ? "Uploading..." : "Sharing...";
  setStatus(
    postFormStatus,
    selectedFiles.length > 1
      ? `Uploading ${selectedFiles.length} photos...`
      : "Uploading photo..."
  );

  const uploadedPaths = [];
  const uploadedUrls = [];

  try {
    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      const ext = (file.name.split(".").pop() || "jpg")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      const safeExt = ext || "jpg";
      const fileName = `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;
      const path = isHighlight ? `highlights/${fileName}` : fileName;

      const { error: uploadError } = await db.storage
        .from(STORAGE_BUCKET)
        .upload(path, file, {
          cacheControl: "3600",
          upsert: false
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = db.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(path);

      uploadedPaths.push(path);
      uploadedUrls.push(urlData.publicUrl);
    }

    if (isHighlight) {
      const { error: insertError } = await db
        .from("highlights")
        .insert([
          {
            title: highlightTitle,
            image_url: uploadedUrls[0],
            caption: caption,
            storage_path: uploadedPaths[0]
          }
        ]);

      if (insertError) throw insertError;

      resetPostForm();
      setStatus(postFormStatus, "Highlight added.", "ok");
      await loadHighlights();
    } else {
      const { error: insertError } = await db
        .from("posts")
        .insert([
          {
            image_url: uploadedUrls[0],
            image_urls: uploadedUrls,
            caption: caption,
            storage_path: uploadedPaths[0],
            storage_paths: uploadedPaths,
            likes_text: (postLikesInput?.value || "").trim(),
            comments_count: (postCommentsCountInput?.value || "").trim()
          }
        ]);

      if (insertError) throw insertError;

      resetPostForm();
      setStatus(postFormStatus, "Post published.", "ok");
      await loadPosts();
    }
  } catch (err) {
    if (uploadedPaths.length > 0) {
      await db.storage.from(STORAGE_BUCKET).remove(uploadedPaths);
    }
    setStatus(postFormStatus, err.message || "Failed to publish.", "error");
  } finally {
    publishPostBtn.disabled = false;
    publishPostBtn.textContent = isHighlight ? "Add highlight" : "Share";
  }
});

/* =================================
   ADMIN LIST & DELETE
================================= */

function renderAdminList() {
  const isHighlight = activeCategory === "highlight";
  const items = isHighlight
    ? [...supabaseHighlights].reverse()
    : supabasePosts;

  adminPostCount.textContent = String(items.length);

  if (items.length === 0) {
    adminPostList.innerHTML = isHighlight
      ? '<div class="admin-empty">No highlight photos yet.</div>'
      : '<div class="admin-empty">No published posts yet.</div>';
    return;
  }

  adminPostList.innerHTML = "";

  items.forEach(item => {
    const row = document.createElement("div");
    row.className = "admin-post-item";

    const img = document.createElement("img");
    img.className = "admin-post-thumb";
    img.src = item.image_url;
    img.alt = item.caption || item.title || "Thumbnail";
    img.loading = "lazy";

    const info = document.createElement("div");
    info.className = "admin-post-info";

    const cap = document.createElement("div");
    cap.className = "admin-post-caption";
    cap.textContent = isHighlight
      ? (item.caption ? `${item.title} — ${item.caption}` : item.title)
      : (item.caption || "(No caption)");

    const dt = document.createElement("div");
    dt.className = "admin-post-date";
    dt.textContent = formatPostDate(item.created_at);

    info.appendChild(cap);
    info.appendChild(dt);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "admin-delete-btn";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => {
      if (isHighlight) {
        deleteHighlight(item, delBtn);
      } else {
        deletePost(item, delBtn);
      }
    });

    row.appendChild(img);
    row.appendChild(info);
    row.appendChild(delBtn);

    adminPostList.appendChild(row);
  });
}

async function deletePost(post, btn) {
  if (!confirm("Delete this post?")) return;

  btn.disabled = true;
  btn.textContent = "...";

  try {
    const { error: dbError } = await db
      .from("posts")
      .delete()
      .eq("id", post.id);

    if (dbError) throw dbError;

    const pathsToRemove =
      Array.isArray(post.storage_paths) && post.storage_paths.length > 0
        ? post.storage_paths
        : post.storage_path
          ? [post.storage_path]
          : [];

    if (pathsToRemove.length > 0) {
      const { error: storageError } = await db.storage
        .from(STORAGE_BUCKET)
        .remove(pathsToRemove);

      if (storageError) {
        console.warn("Storage cleanup warning:", storageError);
      }
    }

    setStatus(postFormStatus, "Post deleted.", "ok");
    await loadPosts();
  } catch (err) {
    setStatus(postFormStatus, err.message || "Failed to delete post.", "error");
    btn.disabled = false;
    btn.textContent = "Delete";
  }
}
async function deleteHighlight(highlight, btn) {
  if (!confirm("Delete this highlight photo?")) return;

  btn.disabled = true;
  btn.textContent = "...";

  try {
    const { error: dbError } = await db
      .from("highlights")
      .delete()
      .eq("id", highlight.id);

    if (dbError) throw dbError;

    if (highlight.storage_path) {
      const { error: storageError } = await db.storage
        .from(STORAGE_BUCKET)
        .remove([highlight.storage_path]);

      if (storageError) {
        console.warn("Storage cleanup warning:", storageError);
      }
    }

    setStatus(postFormStatus, "Highlight deleted.", "ok");
    await loadHighlights();
  } catch (err) {
    setStatus(postFormStatus, err.message || "Failed to delete highlight.", "error");
    btn.disabled = false;
    btn.textContent = "Delete";
  }
}


/* =================================
   INIT
================================= */

loadPosts();
loadHighlights();

if (window.location.hash === "#admin") {
  showAdminView();
}

/* =================================
   MOBILE TOP BAR & COMMENTS SHEET
================================= */

const mobilePostBack = document.getElementById("mobilePostBack");
const openCommentsBtn = document.getElementById("openCommentsBtn");
const viewCommentsBtn = document.getElementById("viewCommentsBtn");
const closeCommentsBtn = document.getElementById("closeCommentsBtn");
const commentsBackdrop = document.getElementById("commentsBackdrop");
const commentsSheet = document.getElementById("commentsSheet");

function openCommentsSheet() {
  if (!commentsSheet || !commentsBackdrop) return;
  commentsSheet.classList.add("open");
  commentsBackdrop.classList.add("open");
}

function closeCommentsSheet() {
  if (!commentsSheet || !commentsBackdrop) return;
  commentsSheet.classList.remove("open");
  commentsBackdrop.classList.remove("open");
}

if (mobilePostBack) {
  mobilePostBack.addEventListener("click", () => {
    closeCommentsSheet();
    closePost();
  });
}

if (openCommentsBtn) {
  openCommentsBtn.addEventListener("click", openCommentsSheet);
}

if (viewCommentsBtn) {
  viewCommentsBtn.addEventListener("click", openCommentsSheet);
}

if (closeCommentsBtn) {
  closeCommentsBtn.addEventListener("click", closeCommentsSheet);
}

if (commentsBackdrop) {
  commentsBackdrop.addEventListener("click", closeCommentsSheet);
}
