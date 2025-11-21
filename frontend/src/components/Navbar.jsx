// Este archivo define la barra de navegación, gestionando enlaces, temas y autenticación.

import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { getUsuario } from '../services/auth';
import { Home, LayoutDashboard, Brain, Clock, Users, Calendar, Star, Shield, User, LogIn, UserPlus, Menu, X } from "lucide-react";
import isotipo from "../IMG/isotipo.png";
import ThemeSelector from './ThemeSelector';
import '../pages/styles/Navbar.css';

export default function Navbar({ user, onAuthClick, onLogout, theme, setTheme }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openProfile, setOpenProfile] = useState(false);
  // Usamos sólo español estático en el navbar; quitamos i18n para evitar traducciones dinámicas
  // Por defecto colapsado; se expandirá solo cuando el usuario pase el mouse
  // por encima (hover) en pantallas grandes.
  const [expanded, setExpanded] = useState(false);
  const location = useLocation();

  // Computed user state derived from prop, localStorage or token.
  const [computedUser, setComputedUser] = useState(() => {
    try {
      return user || getUsuario() || null;
    } catch (e) { return user || null; }
  });

  // On mount, ensure computedUser is accurate by checking token if needed
  useEffect(() => {
    if (!computedUser) {
      try {
        const token = null; // placeholder - we don't need token parsing here
        const fromStorage = getUsuario();
        if (fromStorage) setComputedUser(fromStorage);
      } catch (e) {}
    }
    // if prop user changed, keep in sync
    if (user && user !== computedUser) setComputedUser(user);
  }, [user]);

  // Mantiene una clase global en <body> para facilitar reglas CSS que dependan
  // del estado de la barra lateral (evita selectors frágiles entre hermanos).

  // En lugar de manipular clases globales, exponemos el ancho de la barra
  // lateral como una variable CSS `--sidebar-width`. Así el contenido puede
  // reaccionar sin depender de selectores frágiles. También forzamos ancho 0
  // en pantallas pequeñas para evitar solapamientos.
  useEffect(() => {
    try {
      const updateVar = () => {
        const isSmall = window.innerWidth <= 900;
        const width = isSmall ? '0px' : (expanded ? '220px' : '64px');
        document.documentElement.style.setProperty('--sidebar-width', width);
      };

      updateVar();
      window.addEventListener('resize', updateVar);
      return () => {
        try {
          window.removeEventListener('resize', updateVar);
          // restore default variable (optional)
          document.documentElement.style.removeProperty('--sidebar-width');
        } catch (e) {}
      };
    } catch (e) {
      // ignore
    }
  }, [expanded]);

  // Escucha cambios de tamaño para forzar colapso en pantallas pequeñas
  useEffect(() => {
    const handleResize = () => {
      try {
        if (window.innerWidth <= 900 && expanded) setExpanded(false);
      } catch (e) {}
    };
    try {
      window.addEventListener('resize', handleResize);
    } catch (e) {}
    return () => { try { window.removeEventListener('resize', handleResize); } catch (e) {} };
  }, [expanded]);

  // Definir rutas estrictas por rol (etiquetas en español fijo)
  const adminNavItems = [
    { path: '/admin', label: 'Admin', icon: <Shield size={18} /> },
    { path: '/perfil', label: 'Perfil', icon: <User size={18} /> },
  ];
  const clientNavItems = [
    { path: '/bienvenida', label: 'Inicio', icon: <Home size={18} />, requiresAuth: true },
    { path: '/tecnicas', label: 'Técnicas', icon: <LayoutDashboard size={18} /> },
    { path: '/sesion-grupal', label: 'Sesión grupal', icon: <Users size={18} />, requiresAuth: true },
    { path: '/tareas', label: 'Tareas', icon: <Calendar size={18} />, requiresAuth: true },
    { path: '/recompensas', label: 'Recompensas', icon: <Star size={18} />, requiresAuth: true },
  ];
  let navItems = [];
  if (computedUser?.rol_id === 1) {
    navItems = adminNavItems;
  } else if (computedUser) {
    navItems = clientNavItems;
  } else {
    // Mostrar todas las vistas cliente en el menú aunque el usuario NO esté autenticado.
    // La protección de acceso (redirección a login) debería gestionarla el guard de rutas (PrivateRoute)
    // si existe. Esto permite navegar a las páginas desde el menú incluso sin sesión.
    navItems = clientNavItems;
  }

  const handleProfileMenuMouseLeave = () => {
    setTimeout(() => setOpenProfile(false), 150); 
  };
  
  const closeProfileMenu = () => {
    setOpenProfile(false);
    setIsMenuOpen(false); 
  }
  
  // Lógica de tema: eliminamos 'dark' y mantenemos únicamente 'midnight'
  const isMidnight = theme === 'midnight';

  // Define los estilos del menú basados en el tema
  const menuStyles = {
    background: isMidnight ? '#1f2937' : '#ffffff',
    textColor: isMidnight ? '#f3f4f6' : '#111827',
    logoutColor: isMidnight ? '#f87171' : '#ef4444',
    boxShadow: isMidnight ? '0 8px 30px rgba(0,0,0,0.4)' : '0 8px 30px rgba(2,6,23,0.12)',
  };

  const selectorLiftDistance = openProfile ? '-140px' : '0';
  const profileMenuBottom = '48px'; 

  return (
    <>
  <aside
        className={`sidebar ${isMenuOpen ? 'open' : ''} ${expanded ? 'expanded' : 'collapsed'}`}
        aria-label={"Navegación principal"}
        onMouseEnter={() => { if (window && window.innerWidth > 900) setExpanded(true); }}
        onMouseLeave={() => { if (window && window.innerWidth > 900) setExpanded(false); }}
      >
        <div className="sidebar-top">
            <Link to="/" className="nav-logo">
            <img src={isotipo} alt="Logo" className="logo-img" />
            <span className="logo-text">Inicio</span>
          </Link>
        </div>

        <nav>
          <ul className="sidebar-menu">
            {navItems.map(item => {
              // Mostrar todos los items; la lógica de acceso se debe controlar en las rutas si es necesario.
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link to={item.path} className={`sidebar-link ${isActive ? 'active' : ''}`} aria-current={isActive ? 'page' : undefined} onClick={() => setIsMenuOpen(false)}>
                    <span className="link-icon">{item.icon}</span>
                    <span className="link-label">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-bottom">
          
          {!computedUser ? (
            <>
              {/* Selectores para usuarios NO autenticados */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', marginBottom: 6 }}>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <ThemeSelector theme={theme} setTheme={setTheme} compact={!expanded} />
                </div>
              </div>
              <button onClick={() => onAuthClick('login')} className="btn-login">
                <LogIn size={16} className="btn-icon" />
                <span className="btn-label">Iniciar sesión</span>
              </button>
              <button onClick={() => onAuthClick('register')} className="btn-register">
                <UserPlus size={16} className="btn-icon" />
                <span className="btn-label">Registrar</span>
              </button>
            </>
          ) : (
            // Bloque para usuario AUTENTICADO
            <>
              {/* 1. Selectores de Tema/Lenguaje (con animación de elevación) */}
                <div 
                  style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      gap: 6, 
                      alignItems: 'center', 
                      marginBottom: 6,
                      transform: `translateY(${selectorLiftDistance})`, 
                      transition: 'transform 200ms ease-out', 
                  }}
              >
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <ThemeSelector theme={theme} setTheme={setTheme} compact={!expanded} />
                </div>
              </div>

              {/* 2. Botón de Perfil y Menú Desplegable (Abre con Click) */}
              <div 
                  style={{ position: 'relative' }}
                  onMouseLeave={handleProfileMenuMouseLeave} 
              >
                <button 
                    onClick={() => setOpenProfile(s => !s)} // Abre/Cierra con CLICK
                    className="btn-register" 
                    aria-expanded={openProfile} 
                    aria-haspopup="true" 
                    style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'flex-start' }}
                >
                  <div style={{ width:28, height:28, borderRadius:999, background:'#7c3aed', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700 }}>{(computedUser?.Username || computedUser?.username || computedUser?.nombre || computedUser?.correo || 'U').charAt(0).toUpperCase()}</div>
                  <span className="btn-label" style={{ textAlign: 'left' }}>{computedUser?.username || computedUser?.Username || computedUser?.nombre || computedUser?.correo}</span>
                </button>

                {openProfile && (
                  <div 
                      style={{ 
                          position: 'absolute', 
                          // CLAVE CORREGIDA: Mantiene el borde derecho del menú dentro de la barra lateral.
                          right: expanded ? '0' : '8px', 
                          bottom: profileMenuBottom, 
                          transition: 'bottom 200ms ease-out', 
                          background: menuStyles.background, 
                          boxShadow: menuStyles.boxShadow, 
                          borderRadius:8, 
                          overflow:'hidden', 
                          minWidth:180,
                          zIndex: 1001, 
                      }}
                      onMouseEnter={() => setOpenProfile(true)} 
                      onMouseLeave={handleProfileMenuMouseLeave}
                  >
                    {/* Secciones de Perfil y Configuración */}
                    <Link to="/perfil" onClick={closeProfileMenu} style={{ display:'block', padding:'10px 12px', textDecoration:'none', color: menuStyles.textColor }}>Perfil</Link>
                    <Link to="/config" onClick={closeProfileMenu} style={{ display:'block', padding:'10px 12px', textDecoration:'none', color: menuStyles.textColor }}>Configuración</Link>
                    <button onClick={() => { closeProfileMenu(); onLogout && onLogout(); }} style={{ display:'block', width:'100%', textAlign:'left', padding:'10px 12px', border:'none', background:'transparent', cursor:'pointer', color: menuStyles.logoutColor }}>Cerrar sesión</button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </aside>

      {/* Hamburger fixed small square in top-right (separate from sidebar to avoid hover expanding the bar) */}
        <div className="hamburger-wrap" aria-hidden={isMenuOpen ? 'false' : 'true'}>
          <button
          className="hamburger-btn"
          aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(prev => !prev)}
        >
          <Menu size={16} />
        </button>
      </div>

      {/* Mobile menu dropdown shown when hamburger is open */}
      <div className={`mobile-menu ${isMenuOpen ? 'open' : ''}`} aria-hidden={!isMenuOpen}>
      <div className="mobile-menu-card" role="dialog" aria-modal={isMenuOpen} tabIndex={-1}>
              <div className="mobile-menu-header">
                <div className="mobile-selectors-top">
                  <ThemeSelector theme={theme} setTheme={setTheme} compact={true} />
                </div>
                <button className="mobile-close" aria-label={'Cerrar menú'} onClick={() => setIsMenuOpen(false)}>
                  <X size={18} />
                </button>
              </div>

              <nav className="mobile-nav">
                <ul>
                  {navItems.map(item => {
                    // Mostrar todos los items también en el menú móvil; la protección de acceso
                    // debe gestionarse en las rutas (PrivateRoute) si corresponde.
                    return (
                      <li key={`mobile-${item.path}`}>
                        <Link to={item.path} className="mobile-link" onClick={() => setIsMenuOpen(false)}>
                          <span className="link-icon">{item.icon}</span>
                          <span className="link-label">{item.label}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="mobile-actions">
                {!computedUser ? (
                  <>
                    <button onClick={() => { onAuthClick('login'); setIsMenuOpen(false); }} className="mobile-action-btn btn-login">
                      <LogIn size={16} />
                      <span>Iniciar sesión</span>
                    </button>
                    <button onClick={() => { onAuthClick('register'); setIsMenuOpen(false); }} className="mobile-action-btn btn-register">
                      <UserPlus size={16} />
                      <span>Registrar</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/perfil" className="mobile-action-btn" onClick={() => setIsMenuOpen(false)}>
                      <User size={16} />
                      <span>Mi cuenta</span>
                    </Link>
                    <button onClick={() => { onLogout(); setIsMenuOpen(false); }} className="mobile-action-btn btn-logout">
                      <User size={16} />
                      <span>Cerrar sesión</span>
                    </button>
                  </>
                )}
              </div>

              <div className="mobile-footer">
                <small>Bienvenido</small>
              </div>
            </div>
      </div>


      <style>{`
        .sidebar {
          position: fixed;
          left: 0;
          top: 0;
          bottom: 0;
          width: 64px; /* collapsed width */
          background: #d1d5db; /* gray background as requested */
          backdrop-filter: blur(4px);
          border-right: 1px solid rgba(0,0,0,0.06);
          border-bottom: none !important;
          box-shadow: none !important;
          padding: 1rem 0.6rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 1rem;
          z-index: 1000;
          transition: width 200ms ease, background 200ms ease;
          overflow: visible; /* Mantener visible para el menú desplegable */
        }

        /* Ajuste del contenido principal para evitar solapamiento con la sidebar.
           Usamos la variable --sidebar-width (definida por el componente)
           para empujar el contenido, evitando seletores frágiles. */
        .main-with-sidebar {
          margin-left: var(--sidebar-width, 64px); /* fallback 64px */
          transition: margin-left 200ms ease, padding-top 200ms ease;
        }

        /* En pantallas pequeñas la sidebar se convierte en topbar, quitar margen lateral */
        @media (max-width: 900px) {
          .main-with-sidebar { margin-left: 0; padding-top: 86px; }
        }

        /* hide hamburger and mobile menu by default (visible only on small screens) */
        .hamburger-wrap { display: none; }
        .hamburger-btn { display: none; }
        .mobile-menu { display: none; }

        .sidebar.expanded { width: 220px; padding-left: 1rem; padding-right: 1rem; }
        .sidebar .nav-logo { display:flex; align-items:center; gap:0.65rem; text-decoration:none; }
        .sidebar .logo-img { width:36px; height:36px; object-fit:contain; border-radius:6px; }
          .sidebar-top { display:flex; align-items:center; justify-content:space-between; position: relative; }
        .sidebar .logo-text { font-weight:800; color: #111827; font-size:0.95rem; }
        /* hide logo text when collapsed */
        .sidebar.collapsed .logo-text { display: none; }

  /* Center icons and logo when collapsed */
  .sidebar.collapsed { display:flex; align-items:flex-start; }
  .sidebar.collapsed .sidebar-top { justify-content: center; }
  .sidebar.collapsed .sidebar-menu { align-items: center; }
  .sidebar.collapsed .sidebar-link { justify-content: center; padding-left: 0.25rem; padding-right: 0.25rem; }
  .sidebar.collapsed .sidebar-bottom { align-items: center; }

        .sidebar-menu { list-style:none; padding:0; margin: 0.75rem 0; display:flex; flex-direction:column; gap:0.5rem; }
        .sidebar-link { display:flex; align-items:center; gap:0.75rem; color: #111827; text-decoration:none; padding:0.5rem 0.6rem; border-radius:10px; font-weight:600; transition: all 0.18s ease; outline: none; }
        .sidebar-link .link-icon { display:inline-flex; width:28px; height:28px; align-items:center; justify-content:center; color: #111827; }
        .sidebar-link .link-label { color: #111827; }
        /* Hide labels when collapsed */
        .sidebar.collapsed .link-label { display: none; }
        .sidebar.expanded .link-label { display: inline-block; }
        .sidebar-link:hover, .sidebar-link:focus, .sidebar-link:active { background: rgba(0,0,0,0.04); color:#111827; transform: none; outline: none; }
        .sidebar-link.active { background: transparent; color: #ffffff; }
        .sidebar-link.active { background: rgba(0,0,0,0.06); }
        .sidebar-link.active .link-icon { color: #111827; }

        .sidebar-bottom { display:flex; flex-direction:column; gap:0.5rem; }
  .btn-login { background:transparent; border:1px solid transparent; color:#111827; padding:0.5rem; text-align:left; cursor:pointer; border-radius:8px; display:flex; align-items:center; gap:0.5rem; }
  .btn-login:hover { background: rgba(0,0,0,0.04); }
  /* Default register gradient (now warm pink->orange like design) */
  /* Registrar: volver al morado anterior (gradiente púrpura) */
  .btn-register { background: linear-gradient(90deg,#7c3aed,#6d28d9); color:white; border:none; padding:0.55rem 0.9rem; border-radius:999px; cursor:pointer; box-shadow: 0 6px 18px rgba(0,0,0,0.12); display:flex; align-items:center; gap:0.5rem; }
        .btn-icon { color: #111827; }
        .btn-label { display: inline-block; }
        /* hide labels when collapsed */
        .sidebar.collapsed .btn-label { display: none; }

        /* Keep the bottom area visually pinned on tall sidebars */
        .sidebar-bottom { margin-top: auto; }

        /* Responsive: collapse sidebar to top bar on small screens */
        @media (max-width: 900px) {
        .mobile-menu-header {
    display: flex;
    align-items: center;
    justify-content: space-between; 
    padding: 0.75rem 1rem; 
    border-bottom: 1px solid rgba(0, 0, 0, 0.04);
}
.mobile-selectors-top {
    display: flex;
    gap: 12px; 
    align-items: center;
}
          .sidebar { position: fixed; width: 100%; height: 70px; bottom: auto; left: 0; right:0; display:flex; flex-direction:row; align-items:center; padding:0.5rem 1rem; }
          .sidebar-menu { flex-direction:row; gap:1rem; margin:0; display: none; }
          .sidebar-bottom { flex-direction:row; gap:0.5rem; margin-left:auto; display: none; }
          .sidebar .logo-text { display:none; }
          .sidebar .link-label { display:none; }

          /* Disable hover expansion behavior on small screens so navbar doesn't shift left/right */
          .sidebar { width: 100% !important; }
          .sidebar.expanded, .sidebar.collapsed { width: 100% !important; }
          .sidebar .logo-img { width:32px; height:32px; }

          /* Hamburger: small fixed square in the corner. Only this small box responds to hover. */
  .hamburger-wrap { display:flex !important; position: fixed; right: 8px; top: 8px; width:34px; height:34px; align-items:center; justify-content:center; z-index:1101; border-radius:6px; background: transparent !important; box-shadow: none !important; transition: background 160ms ease, transform 120ms ease; }
        .hamburger-wrap:hover { background: linear-gradient(90deg,#7c3aed,#667eea) !important; transform: scale(1.02); }
        .hamburger-btn { display:inline-flex !important; background: transparent !important; border: none !important; width:22px; height:22px; align-items:center; justify-content:center; padding:0; cursor:pointer; color: #6b7280 !important; box-shadow: none !important; }
        .hamburger-btn svg { display:block; }
        .hamburger-wrap:hover .hamburger-btn { color: #ffffff !important; }

  /* Midnight theme overrides: make login text and register colors match midnight look */
  [data-theme="midnight"] .btn-login { color: #ffffff; background: transparent; }
  [data-theme="midnight"] .btn-register { background: linear-gradient(90deg,#ff7a59,#ff8e9a); box-shadow: 0 6px 18px rgba(0,0,0,0.36); }

          /* Lower logo slightly and ensure full visibility */
          .sidebar .logo-img { margin-top:10px; width:40px; height:40px; }

          /* Mobile menu dropdown (hidden by default) */
          .mobile-menu { display:block; position: fixed; top: 70px; left: 0; right: 0; background: transparent; max-height: 0; overflow: hidden; transition: max-height 220ms ease, opacity 200ms ease; opacity: 0; z-index: 999; display:flex; justify-content:center; }
          .mobile-menu.open { max-height: 80vh; opacity: 1; }
          .mobile-menu-card { width: 100%; max-width: 520px; background: #ffffff; border-radius: 10px; margin: 0.5rem; box-shadow: 0 8px 30px rgba(2,6,23,0.08); overflow: hidden; display:flex; flex-direction:column; }

          .mobile-menu-header {display:flex; align-items:center;justify-content:space-between; padding:0.75rem 1rem; border-bottom:1px solid rgba(0,0,0,0.04);  }
          .mobile-close { background: transparent; border:none; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; padding:6px; width:28px; height:28px; border-radius:6px; color:#374151; }
          .mobile-close:hover { background: rgba(0,0,0,0.03); }
          .mobile-selectors-top {display: flex;gap: 12px; align-items: center;}
          .mobile-nav ul { list-style:none; margin:0; padding:0.5rem 0.75rem; display:flex; flex-direction:column; gap:4px; }
          .mobile-link { display:flex; align-items:center; gap:0.75rem; padding:0.75rem 0.75rem; text-decoration:none; color:#111827; border-radius:8px; }
          .mobile-link:hover { background: rgba(0,0,0,0.04); }

          .mobile-actions { display:flex; flex-direction:column; gap:0.5rem; padding:0.75rem; }
          .mobile-action-btn { display:flex; align-items:center; gap:0.6rem; width:100%; padding:0.7rem 0.9rem; border-radius:10px; border: none; cursor:pointer; text-decoration:none; color:#111827; background: transparent; justify-content:center; }
          /* medium-light gray actions on mobile */
          .mobile-action-btn.btn-register { background: linear-gradient(90deg,#7c3aed,#6d28d9); color:#ffffff; border:none; }
          .mobile-action-btn.btn-login { background: linear-gradient(90deg,#ffffff,#eef0f2); border:1px solid #d1d5db; color:#374151; }
          .mobile-action-btn.btn-logout { background: linear-gradient(90deg,#ef4444,#f97316); color: #fff; }

          .mobile-footer { padding:0.6rem 1rem 1rem; border-top:1px solid rgba(0,0,0,0.04); color:#6b7280; font-size:0.85rem; }
        }
          /* ==================== */
  /* Corrección de Color de ÍCONOS Fijos */
  /* ==================== */

  /* Selecciona el span que contiene el ícono y fuerza su color */
  .sidebar-link .link-icon { 
      /* El color gris oscuro deseado que no debe cambiar */
      color: #374151 !important; 
  }

  /* Asegura que los íconos SVG dentro del link-icon también usen ese color */
  .sidebar-link .link-icon svg {
      color: #374151 !important;
      /* Relleno (fill) opcional si los íconos lo usan */
      fill: none !important; 
  }

  /* Manejo del color cuando el link está ACTIVO (puede ser diferente) */
  .sidebar-link.active .link-icon,
  .sidebar-link.active .link-icon svg {
      /* Si quieres que los íconos activos SÍ cambien (ej. al color primario o blanco) 
         ajusta este color. De lo contrario, mantenlo fijo. */
      color: #111827 !important; /* Ejemplo: se vuelven más oscuros cuando están activos */
  }
      `}</style>
    </>
  );
}