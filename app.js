import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, query, orderBy, limit, where, updateDoc, serverTimestamp, addDoc, deleteDoc, writeBatch } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBiJS7EqU-CkQTtfpYc088e99tEP4upGXM",
  authDomain: "redesocial1-1f089.firebaseapp.com",
  projectId: "redesocial1-1f089",
  storageBucket: "redesocial1-1f089.firebasestorage.app",
  messagingSenderId: "8288086339",
  appId: "1:8288086339:web:1248b2bd61137284dc67f6",
  measurementId: "G-FNC8WE7RC1"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const $ = selector => document.querySelector(selector);
let currentUser = null;
let authMode = "login";
let profileTarget = null;
let feedVideos = [];
let searchTimer = null;
let toastTimer = null;

function toast(message) {
  const element = $("#toast");
  if (!element) return;
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("show"), 2800);
}
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function initials(value) {
  return String(value || "?").trim().slice(0, 1).toUpperCase();
}
function usernameFrom(name, uid) {
  const base = String(name || "user").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]/g, "").slice(0, 11) || "user";
  return (base + uid.slice(0, 8).toLowerCase()).slice(0, 20);
}
function validVideoUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && /\.(mp4|webm|mov)$/i.test(url.pathname);
  } catch {
    return false;
  }
}
function authError(error) {
  const messages = {
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/email-already-in-use": "Este e-mail já está cadastrado.",
    "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
    "auth/invalid-email": "Digite um e-mail válido.",
    "auth/too-many-requests": "Muitas tentativas. Tente novamente mais tarde.",
    "auth/network-request-failed": "Falha de conexão. Verifique sua internet."
  };
  return messages[error.code] || error.message || "Não foi possível autenticar.";
}
function openAuth(mode = "login") {
  authMode = mode;
  $("#auth-title").textContent = mode === "login" ? "Entre na sua conta." : "Crie sua conta.";
  $("#auth-submit").textContent = mode === "login" ? "Entrar" : "Criar conta";
  $("#name-wrap").classList.toggle("hidden", mode === "login");
  $("#auth-switch").textContent = mode === "login" ? "Não tem conta? Criar agora" : "Já tem conta? Entrar";
  $("#auth-error").textContent = "";
  $("#auth-modal").classList.remove("hidden");
}
function closeAuth() {
  $("#auth-modal").classList.add("hidden");
}
function showView(name) {
  document.querySelectorAll(".view").forEach(view => {
    view.classList.toggle("active", view.id === name + "-view");
  });
  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle("selected", button.dataset.nav === name);
  });
  if (name === "home") loadFeed();
  if (name === "profile") {
    const target = profileTarget || currentUser?.uid;
    profileTarget = null;
    showProfile(target);
  }
  if (name === "search") $("#search-input").focus();
}

document.querySelectorAll("[data-nav]").forEach(button => {
  button.addEventListener("click", () => {
    const destination = button.dataset.nav;
    if ((destination === "upload" || destination === "profile") && !currentUser) {
      openAuth();
      return;
    }
    showView(destination);
  });
});
document.querySelectorAll("[data-action='login']").forEach(button => button.addEventListener("click", () => openAuth()));
document.querySelectorAll("[data-close='auth']").forEach(button => button.addEventListener("click", closeAuth));
$("#search-open").addEventListener("click", () => showView("search"));
$("#top-avatar").addEventListener("click", () => currentUser ? showView("profile") : openAuth());
$("#auth-switch").addEventListener("click", () => openAuth(authMode === "login" ? "signup" : "login"));

$("#auth-form").addEventListener("submit", async event => {
  event.preventDefault();
  const email = $("#auth-email").value.trim();
  const password = $("#auth-password").value;
  const button = $("#auth-submit");
  button.disabled = true;
  $("#auth-error").textContent = "";
  try {
    if (authMode === "signup") {
      const name = $("#auth-name").value.trim();
      if (!name) throw new Error("Digite seu nome.");
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: name });
      await setDoc(doc(db, "users", credential.user.uid), {
        uid: credential.user.uid,
        displayName: name,
        username: usernameFrom(name, credential.user.uid),
        bio: "",
        photoURL: "",
        createdAt: serverTimestamp(),
        followers: 0,
        following: 0
      });
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
    closeAuth();
    toast("Você entrou no Snippy!");
  } catch (error) {
    $("#auth-error").textContent = authError(error);
  } finally {
    button.disabled = false;
  }
});

onAuthStateChanged(auth, async user => {
  currentUser = user;
  $("#top-avatar").textContent = initials(user?.displayName);
  if (user) {
    try {
      const profileRef = doc(db, "users", user.uid);
      const profile = await getDoc(profileRef);
      if (!profile.exists()) {
        await setDoc(profileRef, {
          uid: user.uid,
          displayName: user.displayName || "Pessoa Snippy",
          username: usernameFrom(user.displayName || user.email?.split("@")[0], user.uid),
          bio: "",
          photoURL: user.photoURL || "",
          createdAt: serverTimestamp(),
          followers: 0,
          following: 0
        });
      }
    } catch (error) {
      console.error("Falha ao carregar perfil:", error);
      toast("Não foi possível sincronizar seu perfil. Confira as regras do Firestore.");
    }
  }
  loadFeed();
  if ($("#profile-view").classList.contains("active")) showProfile(user?.uid);
});

async function loadFeed() {
  const feed = $("#feed");
  if (!currentUser) {
    feed.innerHTML = '<div class="empty-state"><div class="empty-symbol">✳</div><h2>Entre para descobrir vídeos</h2><p>Faça login ou crie sua conta para acessar o feed da comunidade.</p><button class="primary-btn" data-action="login">Entrar ou criar conta</button></div>';
    feed.querySelector("button").addEventListener("click", () => openAuth());
    return;
  }
  feed.innerHTML = '<p class="muted center">Carregando vídeos…</p>';
  try {
    const videosQuery = query(collection(db, "videos"), orderBy("createdAt", "desc"), limit(40));
    const snapshot = await getDocs(videosQuery);
    feedVideos = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    if (!feedVideos.length) {
      feed.innerHTML = '<div class="empty-state"><div class="empty-symbol">✳</div><h2>Seu feed começa aqui</h2><p>Quando a comunidade publicar vídeos, eles aparecem aqui.</p><button class="primary-btn" data-nav="upload">Publicar primeiro vídeo</button></div>';
      feed.querySelector("[data-nav='upload']").addEventListener("click", () => showView("upload"));
      return;
    }
    feed.innerHTML = feedVideos.map(feedCard).join("");
    wireFeed();
  } catch (error) {
    console.error("Erro no feed:", error);
    feed.innerHTML = '<div class="empty-state"><h2>Não foi possível carregar o feed</h2><p>Verifique o Firestore, a conexão e as regras publicadas.</p><button class="subtle-btn" id="retry-feed">Tentar novamente</button></div>';
    $("#retry-feed").addEventListener("click", loadFeed);
  }
}
function feedCard(video) {
  const liked = (video.likedBy || []).includes(currentUser?.uid);
  return '<article class="feed-card"><video src="' + esc(video.videoURL) + '" playsinline controls preload="metadata"></video><div class="feed-overlay"><strong>@' + esc(video.username || "snippy") + '</strong><p>' + esc(video.caption || "") + '</p></div><div class="feed-side"><button class="like-btn ' + (liked ? "liked" : "") + '" data-id="' + esc(video.id) + '" aria-label="Curtir">♥<small>' + Number(video.likes || 0) + '</small></button><button class="comment-btn" data-id="' + esc(video.id) + '" aria-label="Comentários">◌<small>Comentar</small></button></div></article>';
}
function wireFeed() {
  document.querySelectorAll(".like-btn").forEach(button => {
    button.addEventListener("click", async () => {
      if (!currentUser) return openAuth();
      const video = feedVideos.find(item => item.id === button.dataset.id);
      if (!video || button.disabled) return;
      button.disabled = true;
      const liked = (video.likedBy || []).includes(currentUser.uid);
      const nextLikedBy = liked
        ? video.likedBy.filter(uid => uid !== currentUser.uid)
        : [...(video.likedBy || []), currentUser.uid];
      try {
        await updateDoc(doc(db, "videos", video.id), {
          likes: nextLikedBy.length,
          likedBy: nextLikedBy
        });
        video.likes = nextLikedBy.length;
        video.likedBy = nextLikedBy;
        button.classList.toggle("liked", !liked);
        button.querySelector("small").textContent = String(video.likes);
      } catch (error) {
        console.error("Erro ao curtir:", error);
        toast("Não foi possível atualizar a curtida.");
      } finally {
        button.disabled = false;
      }
    });
  });
  document.querySelectorAll(".comment-btn").forEach(button => {
    button.addEventListener("click", () => openComments(button.dataset.id));
  });
}

$("#video-url").addEventListener("input", () => {
  const value = $("#video-url").value.trim();
  const valid = validVideoUrl(value);
  $("#publish-btn").disabled = !valid;
  $("#upload-progress").textContent = !value
    ? "Cole um link HTTPS direto para o vídeo."
    : valid ? "Link com formato válido. O servidor externo ainda precisa permitir reprodução pública."
    : "Use um link HTTPS direto terminado em .mp4, .webm ou .mov.";
});
$("#publish-btn").addEventListener("click", async () => {
  if (!currentUser) return openAuth();
  const videoURL = $("#video-url").value.trim();
  if (!validVideoUrl(videoURL)) return toast("Use um link HTTPS direto de vídeo MP4, WebM ou MOV.");
  const button = $("#publish-btn");
  button.disabled = true;
  $("#upload-progress").textContent = "Publicando no feed…";
  try {
    const userSnapshot = await getDoc(doc(db, "users", currentUser.uid));
    if (!userSnapshot.exists()) throw new Error("Seu perfil não foi encontrado. Saia e entre novamente.");
    const profile = userSnapshot.data();
    await addDoc(collection(db, "videos"), {
      uid: currentUser.uid,
      username: profile.username || "snippy",
      displayName: profile.displayName || currentUser.displayName || "Pessoa Snippy",
      videoURL,
      caption: $("#video-caption").value.trim().slice(0, 180),
      likes: 0,
      likedBy: [],
      createdAt: serverTimestamp()
    });
    $("#video-url").value = "";
    $("#video-caption").value = "";
    $("#upload-progress").textContent = "Publicado com sucesso!";
    toast("Seu vídeo foi publicado!");
    showView("home");
  } catch (error) {
    console.error("Erro ao publicar:", error);
    $("#upload-progress").textContent = error.message || "Falha ao publicar.";
    toast("Não foi possível publicar. Verifique as regras do Firestore.");
  } finally {
    button.disabled = !validVideoUrl($("#video-url").value.trim());
  }
});

async function openComments(videoId) {
  if (!currentUser) return openAuth();
  const commentsRef = collection(db, "videos", videoId, "comments");
  try {
    const snapshot = await getDocs(query(commentsRef, orderBy("createdAt", "asc"), limit(50)));
    const lines = snapshot.docs.map(item => {
      const data = item.data();
      return "@" + (data.username || "snippy") + ": " + data.text;
    });
    alert("Comentários\n\n" + (lines.join("\n") || "Ainda não há comentários."));
    const text = prompt("Escreva um comentário (até 500 caracteres):");
    if (text === null) return;
    const clean = text.trim();
    if (!clean) return toast("Escreva um comentário antes de enviar.");
    if (clean.length > 500) return toast("O comentário pode ter até 500 caracteres.");
    const profile = await getDoc(doc(db, "users", currentUser.uid));
    await addDoc(commentsRef, {
      uid: currentUser.uid,
      username: profile.data()?.username || currentUser.displayName || "snippy",
      text: clean,
      createdAt: serverTimestamp()
    });
    toast("Comentário publicado.");
  } catch (error) {
    console.error("Erro nos comentários:", error);
    toast("Não foi possível carregar ou publicar comentários.");
  }
}

async function showProfile(uid) {
  const box = $("#profile-content");
  if (!uid || !currentUser) {
    box.innerHTML = '<div class="empty-state"><h2>Entre para ver seu perfil</h2><button class="primary-btn" id="profile-login">Entrar</button></div>';
    $("#profile-login").addEventListener("click", () => openAuth());
    return;
  }
  box.innerHTML = '<p class="muted">Carregando perfil…</p>';
  try {
    const profileSnapshot = await getDoc(doc(db, "users", uid));
    if (!profileSnapshot.exists()) throw new Error("Perfil não encontrado.");
    const profile = profileSnapshot.data();
    const ownProfile = uid === currentUser.uid;
    const [videosSnapshot, followersSnapshot, followingSnapshot, followingMeSnapshot] = await Promise.all([
      getDocs(query(collection(db, "videos"), where("uid", "==", uid), limit(60))),
      getDocs(collection(db, "users", uid, "followers")),
      getDocs(collection(db, "users", uid, "following")),
      ownProfile ? Promise.resolve(null) : getDoc(doc(db, "users", currentUser.uid, "following", uid))
    ]);
    const isFollowing = Boolean(followingMeSnapshot?.exists());
    box.innerHTML =
      '<div class="profile-head"><div class="profile-top"><div class="profile-photo">' +
      (profile.photoURL ? '<img src="' + esc(profile.photoURL) + '" alt="Foto de perfil">' : esc(initials(profile.displayName))) +
      '</div><div><div class="profile-name">' + esc(profile.displayName || "Pessoa Snippy") +
      '</div><div class="profile-handle">@' + esc(profile.username || "snippy") +
      '</div></div></div><div class="stats"><div><strong>' + videosSnapshot.size +
      '</strong><small>vídeos</small></div><div><strong>' + followersSnapshot.size +
      '</strong><small>seguidores</small></div><div><strong>' + followingSnapshot.size +
      '</strong><small>seguindo</small></div></div><p class="bio">' + esc(profile.bio || "Ainda não adicionou uma bio.") +
      '</p><div class="profile-actions">' +
      (ownProfile ? '<button class="subtle-btn" id="edit-bio">Editar bio</button><button class="subtle-btn" id="logout">Sair da conta</button>' :
        '<button class="subtle-btn" id="follow-btn">' + (isFollowing ? "Deixar de seguir" : "Seguir") + '</button>') +
      '</div></div><div class="video-grid">' +
      videosSnapshot.docs.map(item => '<div class="video-tile"><video src="' + esc(item.data().videoURL) +
        '" muted playsinline controls preload="metadata"></video><span class="video-count">♥ ' +
        Number(item.data().likes || 0) + '</span></div>').join("") +
      '</div>' + (videosSnapshot.empty ? '<p class="muted center">Nenhum vídeo publicado ainda.</p>' : "");

    $("#logout")?.addEventListener("click", async () => {
      try { await signOut(auth); showView("home"); }
      catch (error) { console.error(error); toast("Não foi possível sair da conta."); }
    });
    $("#edit-bio")?.addEventListener("click", async () => {
      const bio = prompt("Sua bio (até 120 caracteres):", profile.bio || "");
      if (bio === null) return;
      try {
        await updateDoc(doc(db, "users", uid), { bio: bio.trim().slice(0, 120) });
        toast("Bio atualizada.");
        showProfile(uid);
      } catch (error) {
        console.error(error);
        toast("Não foi possível atualizar a bio.");
      }
    });
    $("#follow-btn")?.addEventListener("click", async event => {
      const button = event.currentTarget;
      button.disabled = true;
      const followingRef = doc(db, "users", currentUser.uid, "following", uid);
      const followerRef = doc(db, "users", uid, "followers", currentUser.uid);
      try {
        const existing = await getDoc(followingRef);
        const batch = writeBatch(db);
        if (existing.exists()) {
          batch.delete(followingRef);
          batch.delete(followerRef);
        } else {
          batch.set(followingRef, { uid, createdAt: serverTimestamp() });
          batch.set(followerRef, { uid: currentUser.uid, createdAt: serverTimestamp() });
        }
        await batch.commit();
        toast(existing.exists() ? "Você deixou de seguir este perfil." : "Agora você está seguindo este perfil.");
        await showProfile(uid);
      } catch (error) {
        console.error("Erro ao seguir perfil:", error);
        toast("Não foi possível atualizar o seguimento.");
      } finally {
        button.disabled = false;
      }
    });
  } catch (error) {
    console.error("Erro ao abrir perfil:", error);
    box.innerHTML = '<div class="empty-state"><h2>Perfil indisponível</h2><p>' + esc(error.message) + '</p></div>';
  }
}

$("#search-input").addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(searchUsers, 350);
});
async function searchUsers() {
  const term = $("#search-input").value.trim().toLowerCase().replace(/^@/, "");
  const box = $("#search-results");
  if (term.length < 2) {
    box.innerHTML = '<p class="muted center">Digite pelo menos 2 caracteres.</p>';
    return;
  }
  box.innerHTML = '<p class="muted center">Pesquisando…</p>';
  try {
    const snapshot = await getDocs(query(collection(db, "users"), limit(100)));
    const users = snapshot.docs.map(item => ({ id: item.id, ...item.data() })).filter(profile =>
      (profile.displayName || "").toLowerCase().includes(term) ||
      (profile.username || "").toLowerCase().includes(term)
    );
    box.innerHTML = users.length ? users.map(profile =>
      '<div class="user-row"><div class="user-avatar">' +
      (profile.photoURL ? '<img src="' + esc(profile.photoURL) + '" alt="">' : esc(initials(profile.displayName))) +
      '</div><div class="user-info"><strong>' + esc(profile.displayName || "Pessoa Snippy") +
      '</strong><small>@' + esc(profile.username || "snippy") +
      '</small></div><button class="subtle-btn" data-user="' + esc(profile.id) + '">Ver perfil</button></div>'
    ).join("") : '<p class="muted center">Nenhuma pessoa encontrada.</p>';
    box.querySelectorAll("[data-user]").forEach(button => {
      button.addEventListener("click", () => {
        profileTarget = button.dataset.user;
        showView("profile");
      });
    });
  } catch (error) {
    console.error("Erro na pesquisa:", error);
    box.innerHTML = '<p class="muted center">Pesquisa indisponível. Confira as regras do Firestore.</p>';
  }
}
