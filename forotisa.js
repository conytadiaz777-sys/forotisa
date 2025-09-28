// ====== Configuración ======
const STORAGE_KEY = "foro_comentarios_v1";
const REACTION_PREFIX = "foro_reaccion_";
const ADMIN_PASS = "tisa2025";

// ====== Estado ======
let comentarios = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let currentSection = "reclamos";
let isAdmin = sessionStorage.getItem("foro_isAdmin") === "true";

// ====== Inicialización ======
document.addEventListener("DOMContentLoaded", () => {
  setActiveNav();
  cambiarSeccion("reclamos");
  ["reclamos", "sugerencias", "recomendaciones"].forEach(renderSeccion);
  actualizarEstadoAdmin();
});

// ====== Cambiar sección ======
function cambiarSeccion(section) {
  currentSection = section;
  setActiveNav();

  document.querySelectorAll('.composer').forEach(sec => sec.classList.remove('active'));

  const seccionActual = document.getElementById(`seccion-${section}`);
  if (seccionActual) seccionActual.classList.add('active');
}

// ====== Marcar botón activo ======
function setActiveNav() {
  const buttons = document.querySelectorAll(".nav-btn");
  buttons.forEach(btn => {
    btn.classList.toggle("active", btn.dataset.section === currentSection);
  });
}

// ====== Publicar comentario desde sección específica ======
function publicarDesde(section) {
  const seccion = document.getElementById(`seccion-${section}`);
  const textarea = seccion.querySelector("textarea");
  const texto = textarea.value.trim();
  if (!texto) return alert("Escribe algo antes de publicar.");

  const nuevo = {
    id: generarId(),
    texto,
    section,
    likes: 0,
    dislikes: 0,
    created: Date.now()
  };

  comentarios.push(nuevo);
  guardarComentarios();
  textarea.value = "";
  renderSeccion(section);
}

// ====== Generar ID único ======
function generarId() {
  return Date.now().toString() + "_" + Math.random().toString(36).slice(2, 6);
}

// ====== Renderizar comentarios por sección ======
function renderSeccion(section) {
  const contenedor = document.getElementById(`feed-${section}`);
  if (!contenedor) return;

  contenedor.innerHTML = "";

  const filtradas = comentarios
    .filter(c => c.section === section)
    .sort((a, b) => b.likes - a.likes || b.created - a.created);

  if (filtradas.length === 0) {
    contenedor.innerHTML = `<div class="comentario"><p>No hay publicaciones.</p></div>`;
    return;
  }

  filtradas.forEach(pub => {
    const reacted = localStorage.getItem(REACTION_PREFIX + pub.id);
    const div = document.createElement("div");
    div.className = "comentario";
    div.innerHTML = `
      <p>${escapeHtml(pub.texto)}</p>
      <div class="reacciones">
        <button class="${reacted === 'like' ? 'reaccion-activa' : ''}" onclick="reaccionar('${pub.id}','like')">❤️ ${pub.likes}</button>
        <button class="${reacted === 'dislike' ? 'reaccion-activa' : ''}" onclick="reaccionar('${pub.id}','dislike')">👎🏽 ${pub.dislikes}</button>
        ${isAdmin ? `<button class="del-btn" onclick="eliminarComentario('${pub.id}')">❌ Eliminar</button>` : ""}
      </div>
    `;
    contenedor.appendChild(div);
  });
}

// ====== Guardar comentarios en localStorage ======
function guardarComentarios() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(comentarios));
}

// ====== Reaccionar (like / dislike) ======
function reaccionar(id, tipo) {
  const key = REACTION_PREFIX + id;
  const pub = comentarios.find(c => c.id === id);
  if (!pub) return;

  const reaccionAnterior = localStorage.getItem(key); // "like", "dislike", o null

  // Si ya reaccionaste con el mismo tipo, lo quitamos (toggle)
  if (reaccionAnterior === tipo) {
    if (tipo === "like") pub.likes--;
    if (tipo === "dislike") pub.dislikes--;
    localStorage.removeItem(key);
  }
  // Si ya reaccionaste con el otro tipo, lo cambiamos
  else if (reaccionAnterior) {
    if (reaccionAnterior === "like") pub.likes--;
    if (reaccionAnterior === "dislike") pub.dislikes--;

    if (tipo === "like") pub.likes++;
    if (tipo === "dislike") pub.dislikes++;
    localStorage.setItem(key, tipo);
  }
  // Si no habías reaccionado antes
  else {
    if (tipo === "like") pub.likes++;
    if (tipo === "dislike") pub.dislikes++;
    localStorage.setItem(key, tipo);
  }

  guardarComentarios();
  renderSeccion(pub.section);
}

// ====== Eliminar comentario (modo admin) ======
function eliminarComentario(id) {
  if (!isAdmin) {
    alert("Debes activar el modo administrador.");
    return;
  }
  if (!confirm("¿Seguro que deseas eliminar este comentario?")) return;

  const pub = comentarios.find(c => c.id === id);
  if (!pub) return;

  comentarios = comentarios.filter(c => c.id !== id);
  localStorage.removeItem(REACTION_PREFIX + id);
  guardarComentarios();
  renderSeccion(pub.section);
}

// ====== Activar modo administrador ======
function activarAdmin() {
  const pass = prompt("Introduce la contraseña de administrador:");
  if (pass === ADMIN_PASS) {
    isAdmin = true;
    sessionStorage.setItem("foro_isAdmin", "true");
    alert("Modo administrador activado ✅");
    actualizarEstadoAdmin();
    renderSeccion(currentSection);
  } else {
    alert("Contraseña incorrecta ❌");
  }
}

// ====== Actualizar botón de admin ======
function actualizarEstadoAdmin() {
  const btn = document.getElementById("adminBtn");
  if (btn) {
    if (isAdmin) {
      btn.classList.add("active-admin");
      btn.textContent = "🔓 Administrador ON";
    } else {
      btn.classList.remove("active-admin");
      btn.textContent = "🔐 Administrador";
    }
  }
}

// ====== Escapar HTML para seguridad ======
function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// ====== Ocultar portada después de unos segundos ======
window.addEventListener("load", () => {
  const portada = document.getElementById("portada");
  setTimeout(() => {
    portada.classList.add("oculta");
  }, 2000); // Cambia el tiempo si quieres que dure más
});
