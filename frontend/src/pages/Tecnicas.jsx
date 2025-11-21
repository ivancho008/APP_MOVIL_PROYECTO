import PageHeader from '../components/PageHeader';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Heart, Clock, Sparkles, BookOpen, Activity, Moon, Feather, X } from 'lucide-react';

export default function Tecnicas() {
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const navigate = useNavigate();
  const techniques = [
    {
      id: 'journaling',
      title: 'Journaling rápido',
      desc: 'Un ejercicio de 5 minutos para clarificar pensamientos y priorizar tareas. Escribe sin juzgar.',
      icon: <BookOpen size={24} />,
      color: '#7c3aed',
      gradient: 'linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%)'
    },
    {
      id: 'estiramientos',
      title: 'Estiramientos cortos',
      desc: 'Secuencia de movimientos sencillos para liberar tensión física y mejorar la postura en 3 minutos.',
      icon: <Activity size={24} />,
      color: '#059669',
      gradient: 'linear-gradient(135deg, #059669 0%, #10b981 100%)'
    },
    {
      id: 'visualizacion',
      title: 'Visualización guiada',
      desc: 'Imagina un lugar seguro y recorre sus detalles: luz, texturas y sonidos. Ayuda a reducir el estrés rápidamente.',
      icon: <Sparkles size={24} />,
      color: '#f97316',
      gradient: 'linear-gradient(135deg, #f97316 0%, #f43f5e 100%)'
    },
    {
      id: 'rutina_sueno',
      title: 'Rutina para dormir mejor',
      desc: 'Pequeños hábitos nocturnos que promueven el sueño profundo: luz tenue, desconexión 30 min antes y respiración lenta.',
      icon: <Moon size={24} />,
      color: '#0f172a',
      gradient: 'linear-gradient(135deg, #0f172a 0%, #374151 100%)'
    },
    {
      id: 'micro_pausas',
      title: 'Pausas de atención',
      desc: 'Micro-ejercicios de 60 segundos para reenfocar la mente durante jornadas largas: mira lejos, respira y estira.',
      icon: <Feather size={24} />,
      color: '#2563eb',
      gradient: 'linear-gradient(135deg, #2563eb 0%, #60a5fa 100%)'
    }
  ];

  return (
    <div style={{ minHeight: '100vh', padding: 32, fontFamily: 'Segoe UI, Roboto, sans-serif' }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        <PageHeader
          title="Técnicas de Bienestar"
          subtitle="Descubre herramientas para mejorar tu salud mental"
        >
          <button style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: 14, padding: '16px 32px', fontSize: '1rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 8px 24px rgba(102,126,234,0.4)', transition: 'all 0.3s ease', float: 'right' }} onClick={() => setSelectorOpen(true)}>
            <Sparkles size={20} /> Explorar Técnicas
          </button>
        </PageHeader>
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20, marginTop: 20 }}>
          {techniques.map(t => (
            <article key={t.id} style={{ borderRadius: 16, padding: 20, background: 'rgba(255,255,255,0.95)', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', border: '1px solid rgba(255,255,255,0.3)', cursor: 'pointer', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 56, height: 56, borderRadius: 12, background: t.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>{t.icon}</div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800 }}>{t.title}</h3>
                  <p style={{ margin: '6px 0 0', color: '#6b7280' }}>{t.desc}</p>
                </div>
              </div>
              <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button onClick={() => setExpanded(expanded === t.id ? null : t.id)} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid rgba(15,23,42,0.06)', background: expanded === t.id ? t.gradient : 'transparent', color: expanded === t.id ? 'white' : t.color, fontWeight: 700, cursor: 'pointer' }}>{expanded === t.id ? 'Menos detalles' : 'Ver detalles'}</button>
                <div style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Duración estimada: 3–10 min</div>
              </div>
              {expanded === t.id && (
                <div style={{ marginTop: 10, background: '#f3f4f6', borderRadius: 10, padding: 16 }}>
                  <p style={{ margin: 0, lineHeight: 1.6 }}>{t.title} — {t.desc} Aquí encontrarás pasos concretos y recomendaciones rápidas para integrarla en tu rutina.</p>
                  <ul style={{ marginTop: 10, paddingLeft: 18 }}>
                    <li>Paso 1: Empieza con intención y define 1 objetivo pequeño.</li>
                    <li>Paso 2: Aplica la técnica entre 3 y 10 minutos.</li>
                    <li>Consejo: Consistencia &gt; intensidad — prueba incorporarla 3 veces/semana.</li>
                  </ul>
                </div>
              )}
            </article>
          ))}
        </section>
        {selectorOpen && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }} onClick={() => setSelectorOpen(false)}>
            <div style={{ background: 'white', borderRadius: 32, padding: 48, maxWidth: 900, width: '100%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 80px rgba(0,0,0,0.3)', position: 'relative' }} onClick={e => e.stopPropagation()}>
              <button style={{ position: 'absolute', top: 24, right: 24, background: '#f3f4f6', border: 'none', borderRadius: 12, width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#6b7280' }} onClick={() => setSelectorOpen(false)}><X size={24} /></button>
              <h2 style={{ margin: '0 0 16px', fontSize: '2.5rem', fontWeight: 800, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Elige tu técnica</h2>
              <p style={{ margin: '0 0 40px', fontSize: '1.1rem', color: '#6b7280' }}>Selecciona la técnica que mejor se adapte a tus necesidades</p>
              <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', justifyContent: 'center' }}>
                <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #60a5fa 100%)', borderRadius: 20, padding: 32, minWidth: 260, maxWidth: 320, cursor: 'pointer', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 8px 24px rgba(102,126,234,0.2)' }} onClick={() => { setSelectorOpen(false); navigate('/pomodoro'); }}>
                  <Clock size={28} />
                  <h3 style={{ margin: '16px 0 8px', fontWeight: 700 }}>Pomodoro</h3>
                  <p style={{ margin: 0, fontSize: '1rem', textAlign: 'center' }}>Técnica de concentración por bloques temporales. 25 minutos de trabajo + 5 de descanso.</p>
                  <button style={{ marginTop: 16, background: 'white', color: '#667eea', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 700, cursor: 'pointer' }}>Iniciar Pomodoro</button>
                </div>
                <div style={{ background: 'linear-gradient(135deg, #f43f5e 0%, #a78bfa 100%)', borderRadius: 20, padding: 32, minWidth: 260, maxWidth: 320, cursor: 'pointer', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 8px 24px rgba(244,63,94,0.15)' }} onClick={() => { setSelectorOpen(false); navigate('/meditacion'); }}>
                  <Heart size={28} />
                  <h3 style={{ margin: '16px 0 8px', fontWeight: 700 }}>Meditación</h3>
                  <p style={{ margin: 0, fontSize: '1rem', textAlign: 'center' }}>Ejercicios de respiración y atención plena para reducir el estrés y la ansiedad.</p>
                  <button style={{ marginTop: 16, background: 'white', color: '#f43f5e', border: 'none', borderRadius: 8, padding: '10px 20px', fontWeight: 700, cursor: 'pointer' }}>Comenzar Meditación</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}