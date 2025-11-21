import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { getUsuario } from '../services/auth';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import '../styles.css';

export default function AdminProfile() {
  const [usuario, setUsuario] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const user = getUsuario();
        setUsuario(user);
        const res = await api.get('/usuarios');
        setUsuarios(res.data || []);
      } catch (e) {
        setError('No se pudo cargar la información de admin');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Dashboard métricas
  const totalUsuarios = usuarios.length;
  const totalAdmins = usuarios.filter(u => Number(u.rol_id) === 1).length;
  const totalActivos = usuarios.filter(u => u.activo).length;
  const totalTareas = usuarios.reduce((acc, u) => acc + (u.tareas ? u.tareas.length : 0), 0);

  // PDF Reporte
  const generarReportePDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Reporte de Usuarios', 14, 20);
    doc.setFontSize(10);
    doc.text(`Fecha: ${new Date().toLocaleDateString()}`, 14, 30);
    const tableData = usuarios.map(user => [
      user.id_usuario || user.id || 'N/A',
      user.username || user.Username || 'N/A',
      user.correo || 'N/A',
      Number(user.rol_id) === 1 ? 'Admin' : 'Cliente',
      user.activo ? 'Activo' : 'Inactivo',
      user.celular || user.telefono || 'N/A'
    ]);
    const tableHeaders = [
      ['ID', 'Nombre de Usuario', 'Correo', 'Rol', 'Estado', 'Teléfono']
    ];
    doc.autoTable({
      head: tableHeaders,
      body: tableData,
      startY: 40,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255] },
      styles: { fontSize: 10 },
      columnStyles: {
        0: { cellWidth: 20 },
        1: { cellWidth: 40 },
        2: { cellWidth: 50 },
        3: { cellWidth: 25 },
        4: { cellWidth: 25 },
        5: { cellWidth: 35 }
      }
    });
    doc.save(`reporte_usuarios_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  if (loading) return <div className="admin-panel">Cargando perfil de administrador...</div>;
  if (error) return <div className="admin-panel error-message">{error}</div>;
  if (!usuario) return <div className="admin-panel">No autenticado</div>;

  return (
    <div className="admin-panel" style={{maxWidth: 900, margin: '0 auto'}}>
      <h1>Perfil de Administrador</h1>
      <div className="dashboard-cards">
        <div className="dashboard-card">
          <div className="card-title">Usuarios totales</div>
          <div className="card-value">{totalUsuarios}</div>
          <div className="card-desc">Registrados en la plataforma</div>
        </div>
        <div className="dashboard-card">
          <div className="card-title">Usuarios activos</div>
          <div className="card-value">{totalActivos}</div>
          <div className="card-desc">Con acceso habilitado</div>
        </div>
        <div className="dashboard-card">
          <div className="card-title">Administradores</div>
          <div className="card-value">{totalAdmins}</div>
          <div className="card-desc">Con rol de admin</div>
        </div>
        <div className="dashboard-card">
          <div className="card-title">Tareas totales</div>
          <div className="card-value">{totalTareas}</div>
          <div className="card-desc">Asignadas a usuarios</div>
        </div>
      </div>
      <div className="admin-profile-info" style={{marginTop: 32, marginBottom: 32}}>
        <div style={{fontSize: 22, fontWeight: 800, color: 'var(--primary-purple-dark)'}}>{usuario?.nombre_completo || usuario?.username}</div>
        <div style={{color: 'var(--text-secondary)', fontSize: 16}}>{usuario?.correo}</div>
        <div style={{color: 'var(--text-tertiary)', fontSize: 15, marginTop: 4}}>Rol: <b>Administrador</b></div>
      </div>
      <button onClick={generarReportePDF} className="generate-pdf-btn">Generar Reporte de Usuarios (PDF)</button>
      <div style={{marginTop: 32}}>
        <a href="/admin" className="btn-premium">Ir al Panel de Administración</a>
      </div>
    </div>
  );
}
