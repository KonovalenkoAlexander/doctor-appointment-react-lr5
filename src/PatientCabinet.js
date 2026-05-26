// PatientCabinet.js — Особистий кабінет пацієнта
//
// Використовує:
//  GraphQL (Query)    — завантаження списку доступних лікарів
//  REST (POST)        — створення запису на прийом

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { gql, rest, DOCTORS_QUERY } from './api';

// Доступні слоти часу для прийому
const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
];

function PatientCabinet() {
  const navigate = useNavigate();
  const patientName = localStorage.getItem('name');

  // ─── Стан компонента ──────────────────────────────────────────────────────
  const [doctors, setDoctors]             = useState([]);
  const [selectedDoctorId, setDoctorId]   = useState('');
  const [date, setDate]                   = useState('');
  const [time, setTime]                   = useState('');
  const [message, setMessage]             = useState({ text: '', type: '' });
  const [loading, setLoading]             = useState(true);
  const [submitting, setSubmitting]       = useState(false);

  // ─── Завантаження лікарів через GraphQL ───────────────────────────────────
  useEffect(() => {
    if (!patientName) { navigate('/login'); return; }

    gql(DOCTORS_QUERY, { available: true })
      .then(data => {
        setDoctors(data.doctors);
        setLoading(false);
      })
      .catch(err => {
        console.error('GraphQL помилка:', err);
        setMessage({ text: 'Не вдалося завантажити список лікарів', type: 'danger' });
        setLoading(false);
      });
  }, [patientName, navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  // ─── Відправка форми: REST POST /api/appointments ─────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    if (!selectedDoctorId || !date || !time) {
      setMessage({ text: 'Будь ласка, оберіть лікаря, дату та час.', type: 'warning' });
      return;
    }

    // Перевірка що дата не в минулому
    if (new Date(date) < new Date(new Date().toDateString())) {
      setMessage({ text: 'Оберіть майбутню дату', type: 'warning' });
      return;
    }

    setSubmitting(true);
    try {
      // REST: POST /api/appointments
      const result = await rest.post('/api/appointments', {
        patient_name: patientName,
        doctor_id:    Number(selectedDoctorId),
        date,
        time,
      });

      const doctor = doctors.find(d => d.id === selectedDoctorId || String(d.id) === String(selectedDoctorId));
      setMessage({
        text: `✅ Запис успішно створено! Лікар: ${doctor?.name}, ${date} о ${time}`,
        type: 'success',
      });
      // Очищаємо форму
      setDoctorId('');
      setDate('');
      setTime('');
    } catch (err) {
      setMessage({ text: err.message || 'Помилка при створенні запису', type: 'danger' });
    } finally {
      setSubmitting(false);
    }
  };

  // Мінімальна дата — сьогодні
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="container" style={{ marginTop: '50px', maxWidth: '600px' }}>
      <div className="pull-right">
        <button className="btn btn-danger" onClick={handleLogout}>Вийти з системи</button>
      </div>
      <h2 className="text-info">Особистий кабінет</h2>
      <p className="lead">Вітаємо, <strong>{patientName}</strong>!</p>
      <hr />

      <div className="panel panel-default">
        <div className="panel-heading">
          <h3 className="panel-title">
            Новий запис на прийом
            <small style={{ marginLeft: '10px', fontWeight: 'normal', color: '#aaa' }}>
              (лікарі завантажуються через GraphQL)
            </small>
          </h3>
        </div>
        <div className="panel-body">
          {loading ? (
            <div className="text-center text-muted">Завантаження лікарів...</div>
          ) : (
            <form onSubmit={handleSubmit}>
              {/* Вибір лікаря */}
              <div className="form-group">
                <label>Оберіть лікаря:</label>
                <select
                  className="form-control"
                  value={selectedDoctorId}
                  onChange={e => setDoctorId(e.target.value)}
                  required
                >
                  <option value="">-- Не обрано --</option>
                  {doctors.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.name} — {doctor.specialty}
                    </option>
                  ))}
                </select>
              </div>

              {/* Вибір дати */}
              <div className="form-group" style={{ marginTop: '15px' }}>
                <label>Оберіть дату:</label>
                <input
                  type="date"
                  className="form-control"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  min={today}
                  required
                />
              </div>

              {/* Вибір часу */}
              <div className="form-group" style={{ marginTop: '15px' }}>
                <label>Оберіть час прийому:</label>
                <select
                  className="form-control"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  required
                >
                  <option value="">-- Не обрано --</option>
                  {TIME_SLOTS.map(slot => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="btn btn-success btn-block"
                style={{ marginTop: '20px' }}
                disabled={submitting}
              >
                {submitting ? 'Збереження...' : 'Підтвердити запис'}
              </button>
            </form>
          )}

          {message.text && (
            <div
              className={`alert alert-${message.type}`}
              style={{ marginTop: '20px', textAlign: 'center' }}
            >
              <strong>{message.text}</strong>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default PatientCabinet;
