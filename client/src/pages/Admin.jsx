import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Admin() {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [err, setErr] = useState('');

  const load = () => {
    api.get('/admin/stats').then(setStats);
    api.get('/admin/users').then(setUsers);
    api.get('/admin/reports').then(setReports).catch((e) => setErr(e.message));
  };
  useEffect(load, []);
  const act = async (fn) => { setErr(''); try { await fn(); load(); } catch (e) { setErr(e.message); } };

  return (
    <>
      <h1>Admin</h1>
      <div className="stats">
        {[['Users', stats.users], ['Listings', stats.items], ['Requests', stats.swaps], ['Completed swaps', stats.completed], ['Reported', stats.reported]].map(([l, v]) => (
          <div key={l}><b>{v ?? '–'}</b><span className="muted">{l}</span></div>
        ))}
      </div>
      {err && <p className="err">{err}</p>}

      <h2>Reported listings</h2>
      {reports.length === 0 ? <p className="empty">No reports to review.</p> : reports.map((i) => (
        <div className="swap" key={i._id}>
          <img src={i.images[0]} alt="" />
          <div>
            <strong><Link to={`/items/${i._id}`}>{i.title}</Link></strong>
            <p className="muted small">Owner: {i.owner?.name} ({i.owner?.email})</p>
            {i.reports.map((r) => <p key={r._id} className="small">• {r.reason} <span className="muted">— {r.by?.name}</span></p>)}
          </div>
          <div className="row">
            <button className="btn ghost small" onClick={() => act(() => api.patch(`/admin/items/${i._id}/dismiss`))}>Dismiss</button>
            <button className="btn danger small" onClick={() => act(() => api.del('/items/' + i._id))}>Remove listing</button>
          </div>
        </div>
      ))}

      <h2>Users</h2>
      <div className="scroll">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Points</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.points}</td>
                <td>{u.role !== 'admin' && (
                  <button className={`btn small ${u.banned ? '' : 'ghost'}`} onClick={() => act(() => api.patch(`/admin/users/${u._id}/ban`))}>
                    {u.banned ? 'Reinstate' : 'Suspend'}
                  </button>
                )}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
