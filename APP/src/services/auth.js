import api from './api';

// Modo mock para desarrollo en web cuando el backend no está corriendo.
// Si en el futuro prefieres desactivar, cambia USE_MOCK a false o leer de env.
const USE_MOCK = true;
const USERS_KEY = 'synapse_users';
const AUTH_KEY = 'synapse_auth';

function validateEmail(email) {
  const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\\.,;:\s@\"]+\.)+[^<>()[\]\\.,;:\s@\"]{2,})$/i;
  return re.test(String(email).toLowerCase());
}

function loadUsers() {
  try {
    const s = localStorage.getItem(USERS_KEY);
    return s ? JSON.parse(s) : [];
  } catch {
    return [];
  }
}

function saveUsers(users) {
  try { localStorage.setItem(USERS_KEY, JSON.stringify(users)); } catch {}
}

function findUserByCorreo(correo) {
  const users = loadUsers();
  return users.find(u => (u.correo || '').toLowerCase() === (correo || '').toLowerCase());
}

async function safePost(path, payload) {
  try {
    const res = await api.post(path, payload);
    return res.data || {};
  } catch (err) {
    if (err && err.response) throw err;
    return null;
  }
}

export async function register(username, correo, password, pregunta, respuesta) {
  if (!username || !correo || !password || !pregunta || !respuesta) throw { error: 'Todos los campos son requeridos' };
  const remote = await safePost('/auth/register', { username, correo, password, pregunta, respuesta });
  if (remote !== null) return remote;
  if (!USE_MOCK) throw { error: 'No se pudo conectar al servidor' };

  if (!validateEmail(correo)) throw { error: 'Email inválido (mock)' };
  if (password.length < 6) throw { error: 'La contraseña debe tener al menos 6 caracteres (mock)' };

  // Guardar usuario en localStorage para persistencia del mock
  const users = loadUsers();
  if (users.find(u => u.correo.toLowerCase() === correo.toLowerCase())) {
    throw { error: 'El correo ya está registrado (mock)' };
  }
  const nuevo = { username, correo, password, pregunta, respuesta };
  users.push(nuevo);
  saveUsers(users);

  return {
    message: 'Usuario registrado (mock)',
    usuario: { username, correo, nombre_completo: username, pregunta },
    access_token: 'mock-token-123'
  };
}

export async function login(correo, password) {
  if (!correo || !password) throw { error: 'Email y contraseña son requeridos' };
  const remote = await safePost('/auth/login', { correo, password });
  if (remote !== null) return remote;
  if (!USE_MOCK) throw { error: 'No se pudo conectar al servidor' };

  // Mock: buscar usuario guardado
  const u = findUserByCorreo(correo);
  if (!u) throw { error: 'Usuario no encontrado (mock)' };
  if (u.password !== password) throw { error: 'Contraseña inválida (mock)' };
  return {
    access_token: 'mock-token-123',
    usuario: { username: u.username, correo: u.correo, nombre_completo: u.username }
  };
}

export async function requestResetQuestion(correo) {
  if (!correo) throw { error: 'Correo es requerido' };
  const remote = await safePost('/auth/request-reset-question', { correo });
  if (remote !== null) return remote;
  if (!USE_MOCK) throw { error: 'No se pudo conectar al servidor' };
  const u = findUserByCorreo(correo);
  if (!u) throw { error: 'Usuario no encontrado (mock)' };
  return { pregunta: u.pregunta };
}

export async function resetPasswordWithAnswer(correo, respuesta, newPassword) {
  if (!correo || !respuesta || !newPassword) throw { error: 'Todos los campos son requeridos' };
  const remote = await safePost('/auth/reset-password-with-answer', { correo, respuesta, newPassword });
  if (remote !== null) return remote;
  if (!USE_MOCK) throw { error: 'No se pudo conectar al servidor' };
  const users = loadUsers();
  const idx = users.findIndex(u => (u.correo || '').toLowerCase() === (correo || '').toLowerCase());
  if (idx === -1) throw { error: 'Usuario no encontrado (mock)' };
  if (users[idx].respuesta.trim().toLowerCase() !== respuesta.trim().toLowerCase()) {
    throw { error: 'Respuesta incorrecta (mock)' };
  }
  users[idx].password = newPassword;
  saveUsers(users);
  return { message: 'Contraseña restablecida (mock)' };
}

// Persistencia del auth actual
export function saveAuth(usuario, token) {
  try { localStorage.setItem(AUTH_KEY, JSON.stringify({ usuario, token })); } catch {}
}
export function loadAuth() { try { const s = localStorage.getItem(AUTH_KEY); return s ? JSON.parse(s) : null; } catch { return null; } }
export function clearAuth() { try { localStorage.removeItem(AUTH_KEY); } catch {} }

export default { register, login, requestResetQuestion, resetPasswordWithAnswer, saveAuth, loadAuth, clearAuth };
