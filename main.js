// ================================
// Firebase App & Auth Setup
// ================================
import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider
} from "firebase/auth";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDyvSTSWdN9Pa5w4gWrwNuK1FN98h_kVhY",
  authDomain: "mavor-gd-project.firebaseapp.com",
  databaseURL: "https://mavor-gd-project-default-rtdb.firebaseio.com",
  projectId: "mavor-gd-project",
  storageBucket: "mavor-gd-project.firebasestorage.app",
  messagingSenderId: "443695858478",
  appId: "1:443695858478:web:3a28c047fc7d95e0c330bf"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// ================================
// AUTH MODAL & NAVBAR BUTTONS
// ================================
const authModal = document.getElementById("authModal");
const loginBox = document.getElementById("loginBox");
const signupBox = document.getElementById("signupBox");

function openAuthModal(defaultTab = "login") {
  authModal.classList.remove("hidden");
  defaultTab === "login" ? showLogin() : showSignup();
}
function closeAuthModal() { authModal.classList.add("hidden"); }
function showLogin() {
  loginBox.classList.remove("hidden");
  signupBox.classList.add("hidden");
  document.getElementById("loginTab").classList.add("text-yellow-300");
  document.getElementById("signupTab").classList.remove("text-yellow-300");
}
function showSignup() {
  signupBox.classList.remove("hidden");
  loginBox.classList.add("hidden");
  document.getElementById("signupTab").classList.add("text-yellow-300");
  document.getElementById("loginTab").classList.remove("text-yellow-300");
}

// Navbar buttons
document.getElementById("navLoginBtn")?.addEventListener("click", () => openAuthModal("login"));
document.getElementById("navSignupBtn")?.addEventListener("click", () => openAuthModal("signup"));

// ================================
// EMAIL/PASSWORD AUTH
// ================================
window.signupEmail = () => {
  const email = document.getElementById("signupEmail").value;
  const password = document.getElementById("signupPassword").value;
  createUserWithEmailAndPassword(auth, email, password)
    .then(userCredential => {
      alert("Signup successful: " + userCredential.user.email);
      closeAuthModal();
    })
    .catch(error => alert("Error: " + error.message));
};

window.loginEmail = () => {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;
  signInWithEmailAndPassword(auth, email, password)
    .then(userCredential => {
      alert("Login successful: " + userCredential.user.email);
      closeAuthModal();
      populateProfile(userCredential.user);
    })
    .catch(error => alert("Error: " + error.message));
};

// ================================
// GOOGLE LOGIN
// ================================
const googleProvider = new GoogleAuthProvider();
window.googleLogin = () => {
  signInWithPopup(auth, googleProvider)
    .then(result => {
      alert("Google login successful: " + result.user.email);
      closeAuthModal();
      populateProfile(result.user);
    })
    .catch(error => alert("Error: " + error.message));
};

// ================================
// DASHBOARD PROFILE
// ================================
function populateProfile(user) {
  document.getElementById("profileName").textContent = user.displayName || "Customer";
  document.getElementById("profileEmail").textContent = user.email || "-";
  document.getElementById("profileCompany").textContent = "Your Company";
}

function showProfile() { document.getElementById("profileModal").classList.remove("hidden"); }
function closeProfile() { document.getElementById("profileModal").classList.add("hidden"); }
function logout() {
  if (confirm("Are you sure you want to logout?")) {
    auth.signOut().then(() => location.reload());
  }
}

// ================================
// REQUIREMENT FORM SUBMISSION
// ================================
document.getElementById("requirementForm")?.addEventListener("submit", async function(e){
  e.preventDefault();
  const formData = new FormData(this);
  const data = {};
  formData.forEach((value,key)=>{
    if(data[key]){
      if(!Array.isArray(data[key])) data[key] = [data[key]];
      data[key].push(value);
    } else data[key]=value;
  });

  if(!data.graphic && !data.creative && !data.tech){
    alert("Select at least one service."); return;
  }

  try {
    const res = await fetch("/submit-requirements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    if(res.ok){ alert("Requirements submitted successfully!"); this.reset(); }
    else alert("Failed to submit.");
  } catch(err){ console.error(err); alert("Error submitting form."); }
});

// ================================
// DASHBOARD CHARTS
// ================================
document.addEventListener("DOMContentLoaded", () => {
  const growthChartEl = document.getElementById("growthChart");
  if(growthChartEl){
    new Chart(growthChartEl, {
      type: "line",
      data: { labels: ["Jan","Feb","Mar","Apr","May","Jun"], datasets:[{ label:"Projects", data:[12,18,26,38,54,72], borderWidth:2, tension:0.4 }] }
    });
  }

  const serviceChartEl = document.getElementById("serviceChart");
  if(serviceChartEl){
    new Chart(serviceChartEl, {
      type: "doughnut",
      data: { labels:["Graphic Design","Branding","Web Dev","Marketing"], datasets:[{ data:[40,25,20,15] }] }
    });
  }

  // Card fade-in animation
  const cards = document.querySelectorAll(".card");
  const observer = new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
      }
    });
  }, { threshold:0.2 });
  cards.forEach(card=>{
    card.style.opacity="0";
    card.style.transform="translateY(40px)";
    observer.observe(card);
  });
});

// ================================
// NAVBAR SCROLL EFFECT
// ================================
window.addEventListener("scroll", () => {
  const nav = document.querySelector("nav");
  if(nav) window.scrollY>50 ? nav.classList.add("bg-black/90") : nav.classList.remove("bg-black/90");
});

// ================================
// WHATSAPP WIDGET
// ================================
const waIcon = document.getElementById("waIcon");
const waClose = document.getElementById("waClose");
const waContainer = document.getElementById("waContainer");

waIcon?.addEventListener("click", ()=>{
  waContainer?.classList.add("active");
  waClose.classList.remove("hidden");
});
waClose?.addEventListener("click", ()=>{
  waContainer?.classList.remove("active");
  waClose.classList.add("hidden");
});
const codeBox = document.querySelector('.code-box');
const codeContent = document.querySelector('.code-content');
let pos = 0;

setInterval(()=>{
  pos -= 1;
  if(Math.abs(pos) > codeContent.scrollHeight/2){
    pos = 0;
  }
  codeContent.style.transform = `translateY(${pos}px)`;
}, 50);
<script>
const track = document.querySelector(".code-content");
let scroll = 0;

function animateCode() {
  scroll -= 1;
  if (Math.abs(scroll) >= track.scrollHeight / 2) scroll = 0;
  track.style.transform = `translateY(${scroll}px)`;
  requestAnimationFrame(animateCode);
}

animateCode();
</script>
 function openSidebar(){
    document.getElementById('sidebar').classList.remove('translate-x-full');
    document.getElementById('sidebarOverlay').classList.remove('hidden');
    document.body.style.overflow="hidden";
  }
  function closeSidebar(){
    document.getElementById('sidebar').classList.add('translate-x-full');
    document.getElementById('sidebarOverlay').classList.add('hidden');
    document.body.style.overflow="auto";
  }
  function openSettings(){
    document.getElementById('settingsModal').classList.remove('hidden');
    document.getElementById('settingsModal').classList.add('flex');
    document.body.style.overflow="hidden";
  }
  function closeSettings(){
    document.getElementById('settingsModal').classList.add('hidden');
    document.getElementById('settingsModal').classList.remove('flex');
    document.body.style.overflow="auto";
  }
  <script>
window.addEventListener("scroll",()=>{
  document.querySelectorAll(".parallax").forEach(el=>{
    const speed = el.dataset.speed || 0.2;
    el.style.transform = `translateY(${window.scrollY * speed}px)`;
  });
});
</script>
<script>
document.addEventListener("DOMContentLoaded",()=>{
  const video=document.querySelector(".hero video");
  if(video){
    video.play().catch(()=>{});
  }
});
</script>
<script>
const reveals = document.querySelectorAll(".reveal");

const observer = new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add("show");
    }
  });
},{ threshold:0.18 });

reveals.forEach(el=>observer.observe(el));
</script>


console.log("MAVOR DASHBOARD JS loaded successfully 🚀");
