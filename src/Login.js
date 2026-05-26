// Login.js — Сторінка входу
// Використовує REST POST /api/login

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { rest } from './api';

function Login() {
  const [login, setLogin]       = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // REST: POST /api/login
      const data = await rest.post('/api/login', { login, password });

      // Зберігаємо дані користувача в localStorage
      localStorage.setItem('token',     data.token);
      localStorage.setItem('role',      data.role);
      localStorage.setItem('name',      data.name);
      localStorage.setItem('userId',    data.id);
      localStorage.setItem('doctorId',  data.doctor_id || '');

      // Перенаправлення залежно від ролі
      if (data.role === 'doctor') {
        navigate('/admin');
      } else {
        navigate('/cabinet');
      }
    } catch (err) {
      setError(err.message || 'Помилка входу');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ marginTop: '100px', maxWidth: '400px' }}>
      <div className="panel panel-primary">
        <div className="panel-heading">
          <h3 className="panel-title text-center">Вхід у систему</h3>
        </div>
        <div className="panel-body">
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Логін:</label>
              <input
                type="text"
                className="form-control"
                value={login}
                onChange={e => setLogin(e.target.value)}
                required
                placeholder="doctor1 або patient"
              />
            </div>
            <div className="form-group">
              <label>Пароль:</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="1234"
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={loading}
            >
              {loading ? 'Завантаження...' : 'Увійти'}
            </button>
          </form>

          {error && (
            <div className="alert alert-danger" style={{ marginTop: '15px' }}>
              {error}
            </div>
          )}

          <div className="text-center" style={{ marginTop: '15px' }}>
            Немає акаунту? <Link to="/register">Зареєструватися</Link>
          </div>

          <div className="alert alert-info" style={{ marginTop: '15px', fontSize: '12px' }}>
            <strong>Тестові акаунти:</strong><br />
            Лікар: <code>doctor1</code> / <code>1234</code><br />
            Пацієнт: <code>patient</code> / <code>1234</code>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
