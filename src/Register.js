// Register.js — Сторінка реєстрації нового пацієнта
// Використовує REST POST /api/register

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { rest } from './api';

function Register() {
  const [name, setName]         = useState('');
  const [login, setLogin]       = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage]   = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      // REST: POST /api/register
      await rest.post('/api/register', { name, login, password });

      setMessage('Реєстрація успішна! Зараз вас буде перенаправлено на сторінку входу...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.message || 'Помилка при реєстрації');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ marginTop: '100px', maxWidth: '400px' }}>
      <div className="panel panel-info">
        <div className="panel-heading">
          <h3 className="panel-title text-center">Реєстрація Нового Пацієнта</h3>
        </div>
        <div className="panel-body">
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label>ПІБ (Повне ім'я):</label>
              <input
                type="text"
                className="form-control"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                placeholder="Наприклад: Іванов Іван Іванович"
              />
            </div>
            <div className="form-group">
              <label>Придумайте логін:</label>
              <input
                type="text"
                className="form-control"
                value={login}
                onChange={e => setLogin(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Придумайте пароль:</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="btn btn-info btn-block"
              disabled={loading}
            >
              {loading ? 'Реєстрація...' : 'Створити акаунт'}
            </button>
          </form>

          {message && (
            <div className="alert alert-success" style={{ marginTop: '15px' }}>
              {message}
            </div>
          )}
          {error && (
            <div className="alert alert-danger" style={{ marginTop: '15px' }}>
              {error}
            </div>
          )}

          <div className="text-center" style={{ marginTop: '15px' }}>
            Вже є акаунт? <Link to="/login">Увійти тут</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
