// AdminPanel.js — Панель лікаря
//
// Використовує:
//  GraphQL (Query)    — завантаження записів до цього лікаря
//  REST (PATCH)       — оновлення статусу запису
//  REST (DELETE)      — видалення запису

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { gql, rest, APPOINTMENTS_QUERY } from './api';

// Відображення статусів українською
const STATUS_LABELS = {
  pending:   { label: 'Очікує',    color: 'warning' },
  confirmed: { label: 'Підтверджено', color: 'success' },
  cancelled: { label: 'Скасовано', color: 'danger' },
};

function AdminPanel() {
  const navigate = useNavigate();
  const doctorName = localStorage.getItem('name');
  const doctorId   = localStorage.getItem('doctorId');

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [actionMsg, setActionMsg]       = useState('');

  // ─── Завантаження записів через GraphQL ───────────────────────────────────
  const loadAppointments = useCallback(() => {
    if (!doctorId) { navigate('/login'); return; }

    setLoading(true);
    gql(APPOINTMENTS_QUERY, { doctor_id: doctorId })
      .then(data => {
        setAppointments(data.appointments);
        setLoading(false);
      })
      .catch(err => {
        console.error('GraphQL помилка:', err);
        setError('Не вдалося завантажити записи');
        setLoading(false);
      });
  }, [doctorId, navigate]);

  useEffect(() => {
    if (!doctorName) { navigate('/login'); return; }
    loadAppointments();
  }, [doctorName, navigate, loadAppointments]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  // ─── Зміна статусу через REST PATCH ──────────────────────────────────────
  const handleStatusChange = async (id, newStatus) => {
    try {
      // REST: PATCH /api/appointments/:id/status
      await rest.patch(`/api/appointments/${id}/status`, { status: newStatus });
      setActionMsg(`Статус запису #${id} змінено на "${STATUS_LABELS[newStatus]?.label}"`);
      // Оновлюємо список локально без перезавантаження
      setAppointments(prev =>
        prev.map(a => a.id === id || String(a.id) === String(id) ? { ...a, status: newStatus } : a)
      );
      setTimeout(() => setActionMsg(''), 3000);
    } catch (err) {
      setActionMsg(`Помилка: ${err.message}`);
    }
  };

  // ─── Видалення запису через REST DELETE ───────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm('Видалити цей запис?')) return;
    try {
      // REST: DELETE /api/appointments/:id
      await rest.del(`/api/appointments/${id}`);
      setAppointments(prev => prev.filter(a => String(a.id) !== String(id)));
      setActionMsg(`Запис #${id} видалено`);
      setTimeout(() => setActionMsg(''), 3000);
    } catch (err) {
      setActionMsg(`Помилка видалення: ${err.message}`);
    }
  };

  return (
    <div className="container" style={{ marginTop: '50px' }}>
      <div className="pull-right">
        <button className="btn btn-danger" onClick={handleLogout}>Вийти з системи</button>
      </div>

      <h2 className="text-success">Панель Лікаря: {doctorName}</h2>
      <p className="text-muted">
        Записи завантажуються через <strong>GraphQL</strong>.
        Зміна статусу та видалення — через <strong>REST</strong>.
      </p>
      <hr />

      {actionMsg && (
        <div className="alert alert-info">{actionMsg}</div>
      )}

      {loading ? (
        <div className="text-center">Завантаження даних...</div>
      ) : error ? (
        <div className="alert alert-danger">{error}</div>
      ) : (
        <div className="panel panel-primary">
          <div className="panel-heading">
            <h3 className="panel-title">
              Список записів на прийом
              <span className="badge" style={{ marginLeft: '10px' }}>
                {appointments.length}
              </span>
            </h3>
          </div>
          <table className="table table-striped table-hover">
            <thead>
              <tr>
                <th>#</th>
                <th>Ім'я пацієнта</th>
                <th>Дата</th>
                <th>Час</th>
                <th>Статус</th>
                <th>Дії</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length > 0 ? (
                appointments.map((app, index) => (
                  <tr key={app.id}>
                    <td>{index + 1}</td>
                    <td>{app.patient_name}</td>
                    <td>{app.date}</td>
                    <td>{app.time}</td>
                    <td>
                      <span className={`label label-${STATUS_LABELS[app.status]?.color || 'default'}`}>
                        {STATUS_LABELS[app.status]?.label || app.status}
                      </span>
                    </td>
                    <td>
                      {/* Підтвердити */}
                      {app.status !== 'confirmed' && (
                        <button
                          className="btn btn-xs btn-success"
                          style={{ marginRight: '4px' }}
                          onClick={() => handleStatusChange(app.id, 'confirmed')}
                        >
                          ✓ Підтвердити
                        </button>
                      )}
                      {/* Скасувати */}
                      {app.status !== 'cancelled' && (
                        <button
                          className="btn btn-xs btn-warning"
                          style={{ marginRight: '4px' }}
                          onClick={() => handleStatusChange(app.id, 'cancelled')}
                        >
                          ✗ Скасувати
                        </button>
                      )}
                      {/* Видалити */}
                      <button
                        className="btn btn-xs btn-danger"
                        onClick={() => handleDelete(app.id)}
                      >
                        🗑 Видалити
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center text-muted">
                    Записів поки що немає.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <button
        className="btn btn-default"
        onClick={loadAppointments}
        disabled={loading}
      >
        🔄 Оновити список
      </button>
    </div>
  );
}

export default AdminPanel;
