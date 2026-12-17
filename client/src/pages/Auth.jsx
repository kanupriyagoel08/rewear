import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext.jsx';

export default function Auth({ mode }) {
  const reg = mode === 'register';
  const nav = useNavigate();
  const { login } = useAuth();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      const d = await api.post(reg ? '/auth/register' : '/auth/login', f);
      login(d.token, d.user);
      nav('/');
    } catch (x) { setErr(x.message); }
  };

  return (
    <form className="panel narrow" onSubmit={submit}>
      <h1>{reg ? 'Join ReWear' : 'Welcome back'}</h1>
      {reg && <label>Name<input value={f.name} onChange={set('name')} required /></label>}
      <label>Email<input type="email" value={f.email} onChange={set('email')} required /></label>
      <label>Password<input type="password" value={f.password} onChange={set('password')} minLength={6} required /></label>
      {err && <p className="err">{err}</p>}
      <button className="btn">{reg ? 'Create account' : 'Log in'}</button>
      <p className="muted">
        {reg ? <>Already a member? <Link to="/login">Log in</Link></> : <>New here? <Link to="/register">Create an account</Link></>}
      </p>
    </form>
  );
}
