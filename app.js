// Registration
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", e => {
    e.preventDefault();
    const name = document.getElementById("fullname").value;
    const email = document.getElementById("email").value;
    const pass = document.getElementById("password").value;
    const confirm = document.getElementById("confirm_password").value;

    if (pass !== confirm) {
      alert("Passwords do not match!");
      return;
    }
    localStorage.setItem("lf_user", JSON.stringify({ name, email }));
    window.location.href = "dashboard.html";
  });
}

// Dashboard
const user = JSON.parse(localStorage.getItem("lf_user") || "{}");
const welcomeName = document.getElementById("welcomeName");
if (welcomeName && user.name) welcomeName.textContent = "Hello, " + user.name;

const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("lf_user");
  localStorage.removeItem("lf_items");
  window.location.href = "register.html";
});

// Camera
const cameraStream = document.getElementById("cameraStream");
if (cameraStream) {
  navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => { cameraStream.srcObject = stream; })
    .catch(err => alert("Camera access denied: " + err));
}

// Capture snapshot
const captureBtn = document.getElementById("captureBtn");
const imagePreview = document.createElement("img");
if (captureBtn) {
  captureBtn.addEventListener("click", () => {
    const canvas = document.createElement("canvas");
    canvas.width = cameraStream.videoWidth;
    canvas.height = cameraStream.videoHeight;
    canvas.getContext("2d").drawImage(cameraStream, 0, 0);
    imagePreview.src = canvas.toDataURL("image/jpeg");
  });
}

// Upload item
const postItemBtn = document.getElementById("postItemBtn");
if (postItemBtn) {
  postItemBtn.addEventListener("click", () => {
    const desc = document.getElementById("itemDesc").value.trim();
    const fileInput = document.getElementById("fileInput");
    let imgSrc = imagePreview.src || "";

    if (fileInput.files.length > 0) {
      const reader = new FileReader();
      reader.onload = () => {
        imgSrc = reader.result;
        saveItem(desc, imgSrc);
      };
      reader.readAsDataURL(fileInput.files[0]);
    } else {
      saveItem(desc, imgSrc);
    }
  });
}

function saveItem(desc, imgSrc) {
  if (!desc || !imgSrc) {
    alert("Please provide description and image.");
    return;
  }
  const items = JSON.parse(localStorage.getItem("lf_items") || "[]");
  items.unshift({ description: desc, image: imgSrc, posterName: user.name });
  localStorage.setItem("lf_items", JSON.stringify(items));
  renderGallery();
}

// Render gallery
function renderGallery(filter = "") {
  const gallery = document.getElementById("gallery");
  const emptyState = document.getElementById("emptyState");
  const noResults = document.getElementById("noResults");
  if (!gallery) return;

  const items = JSON.parse(localStorage.getItem("lf_items") || "[]");
  gallery.innerHTML = "";

  if (!items.length) {
    emptyState.classList.remove("hidden");
    noResults.classList.add("hidden");
    return;
  }
  emptyState.classList.add("hidden");

  const filtered = items.filter(it =>
    it.description.toLowerCase().includes(filter) ||
    it.posterName.toLowerCase().includes(filter)
  );

  if (!filtered.length) {
    noResults.classList.remove("hidden");
    return;
  }
  noResults.classList.add("hidden");

  filtered.forEach(it => {
    const card = document.createElement("div");
    card.className = "item-card";
    const img = document.createElement("img");
    img.src = it.image;
    const meta = document.createElement("div");
    meta.className = "item-meta";
    meta.innerHTML = `<div class="title">${it.description}</div>
                      <div class="poster">Posted by ${it.posterName}</div>`;
    card.appendChild(img);
    card.appendChild(meta);
    gallery.appendChild(card);
  });
}

// Search
const searchBox = document.get