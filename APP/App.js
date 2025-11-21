import React, { useState, useEffect } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import Navbar from './src/components/Navbar';
import AuthModal from './src/components/AuthModal';
import authService from './src/services/auth';

export default function App() {
  const [route, setRoute] = useState('home');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');

  const navigate = (r) => setRoute(r);

  const openAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const closeAuth = () => setAuthOpen(false);

  const handleAuthSuccess = (type, u) => {
    // type is 'login' or 'register'
    // u can be either usuario object or { usuario, token }
    let usuario = null;
    let tokenVal = null;
    if (u && u.usuario) {
      usuario = u.usuario;
      tokenVal = u.token || null;
    } else {
      usuario = u;
    }

    // Normalize user fields for UI (email)
    if (usuario) {
      usuario.email = usuario.correo || usuario.email || usuario.username || null;
    }

    setUser(usuario);
    setToken(tokenVal);
    // Persist auth for web
    try { authService.saveAuth(usuario, tokenVal); } catch (e) {}
    setAuthOpen(false);
    setRoute('home');
  };

  useEffect(() => {
    // Load persisted auth on mount
    try {
      const stored = authService.loadAuth();
      if (stored && stored.usuario) {
        const usuario = stored.usuario;
        usuario.email = usuario.correo || usuario.email || usuario.username || null;
        setUser(usuario);
        setToken(stored.token || null);
      }
    } catch (e) {}
  }, []);

  const logout = () => {
    try { authService.clearAuth(); } catch (e) {}
    setUser(null);
    setToken(null);
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
  <Navbar user={user} onAuthClick={openAuth} setPage={navigate} onLogout={logout} />

  {route === 'home' && <HomeScreen user={user} onNavigate={navigate} openAuth={openAuth} />}

      {/* Keep the full-screen routes as fallback (not used when modal is open) */}
  {route === 'login' && <LoginScreen onSuccess={(u) => { handleAuthSuccess('login', u); }} onBack={() => setRoute('home')} />}
  {route === 'register' && <RegisterScreen onSuccess={(u) => { handleAuthSuccess('register', u); }} onBack={() => setRoute('home')} />}

      <AuthModal
        open={authOpen}
        mode={authMode}
        onClose={closeAuth}
        onAuthSuccess={handleAuthSuccess}
        openAuth={(m) => openAuth(m)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({});
