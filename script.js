/* =================================
   SUPABASE CONNECTION
================================= */

const SUPABASE_URL = "https://tdvrcczoomadtcoxhcmw.supabase.co";
const SUPABASE_KEY = "sb_publishable_Ebw6-XgTaDzJaATcMeoZfw_fMC0Ck4w";

const supabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

/* =================================
   PROFILE DATA
================================= */

const username = "Angel_7777";

const avatar =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&q=80";

const photos = [

  {
    images: [
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1200&q=85",
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1200&q=85"
    ],
    caption: "A little escape from the busy days.",
    likes: "248,391",
    date: "2 DAYS AGO",
    kind: "travel"
  },

  {
    images: [
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=1200&q=85"
    ],
    caption: "Quiet moments before the next scene.",
    likes: "391,204",
    date: "1 WEEK AGO",
    kind: "portrait"
  },

  {
    images: [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1200&q=85"
    ],
    caption: "Last night was something special.",
    likes: "512,087",
    date: "2 WEEKS AGO",
    kind: "event"
  },

  {
    images: [
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=1200&q=85"
    ],
    caption: "Little things lately.",
    likes: "187,020",
    date: "3 WEEKS AGO",
    kind: "fashion"
  },

  {
    images: [
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200&q=85"
    ],
    caption: "Out of office. Back when I'm ready.",
    likes: "302,118",
    date: "1 MONTH AGO",
    kind: "travel"
  },

  {
    images: [
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=1200&q=85"
    ],
    caption: "A night to remember.",
    likes: "628,902",
    date: "1 MONTH AGO",
    kind: "fashion"
  }

];


/* =================================
   ELEMENTS
================================= */

const grid = document.getElementById("grid");
const modal = document.getElementById("modal");
const hero = document.getElementById("hero");
const media = document.getElementById("media");

let current = 0;
let slide = 0;
let liked = false;
let lastTap = 0;


/* =================================
   HIGHLIGHTS
================================= */

const highlights = [
  ["Behind", "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=200"],
  ["Travel", "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=200"],
  ["On set", "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=200"],
  ["Moments", "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=200"]
];

document.getElementById("highlights").innerHTML =
  highlights.map(h => `
    <div class="highlight">
      <img src="${h[1]}" alt="${h[0]}" loading="lazy">
      <div>${h[0]}</div>
    </div>
  `).join("");


/* =================================
   PHOTO GRID
================================= */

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

  // 24 comments per post
  for (let i = 0; i < 24; i++) {

    const nameIndex =
      (i * 5 + postIndex * 3) % data.names.length;

    const messageIndex =
      (i * 7 + postIndex * 4) % data.messages.length;

    const name = data.names[nameIndex] +
      (i % 3 === 0 ? "_" + (21 + i * 3) : "");

    let message = data.messages[messageIndex];

    // Natural variations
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


/* Different avatar sources */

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

  current = index;
  slide = 0;
  liked = false;

  const post = photos[index];

  document.getElementById("like").classList.remove("liked");
  document.getElementById("like").textContent = "♡";

  document.getElementById("caption").innerHTML =
    `<b>${username}</b> ${post.caption}`;

  document.getElementById("likes").textContent =
    post.likes + " likes";

  document.getElementById("date").textContent =
    post.date;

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
    post.images.map((_, i) => `
      <span class="dot ${i === slide ? "on" : ""}"></span>
    `).join("");

}


/* =================================
   HORIZONTAL CAROUSEL
================================= */

function nextSlide() {

  const post = photos[current];

  if (post.images.length < 2) return;

  slide = (slide + 1) % post.images.length;

  renderSlide();

}

function previousSlide() {

  const post = photos[current];

  if (post.images.length < 2) return;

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

  // Restart animation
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

    if (Math.abs(diffX) > 50) {
      diffX < 0 ? nextSlide() : previousSlide();
    }

  } else if (Math.abs(diffY) > 80) {

    if (diffY < 0) {
      openPost(Math.min(current + 1, photos.length - 1));
    } else {
      openPost(Math.max(current - 1, 0));
    }

  }

}, { passive: true });


/* =================================
   CLOSE POST
================================= */

function closePost() {

  modal.classList.remove("open");

}

document.getElementById("close").onclick = closePost;

modal.addEventListener("click", event => {

  if (event.target === modal) closePost();

});

document.addEventListener("keydown", event => {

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
