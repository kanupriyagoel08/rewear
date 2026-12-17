import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext.jsx';
import ItemCard from '../components/ItemCard.jsx';

const TABS = ['My items', 'Wishlist', 'Requests received', 'Requests sent'];
const URLS = ['/items/mine', '/auth/wishlist', '/swaps/incoming', '/swaps/outgoing'];

export default function Dashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(() => {
    setRows(null);
    api.get(URLS[tab]).then(setRows).catch((e) => setErr(e.message));
  }, [tab]);
  useEffect(load, [load]);

  const act = async (fn) => { setErr(''); try { await fn(); load(); } catch (e) { setErr(e.message); } };

  return (
    <>
      <div className="row between">
        <h1>Hi, {user.name.split(' ')[0]}</h1>
        <span className="pill static exchange">{user.points} eco points</span>
      </div>
      <div className="tabs">
        {TABS.map((t, i) => <button key={t} className={i === tab ? 'on' : ''} onClick={() => setTab(i)}>{t}</button>)}
      </div>
      {err && <p className="err">{err}</p>}
      {!rows ? <p className="muted">Loading…</p> : rows.length === 0 ? (
        <p className="empty">
          {tab === 0 && <>You haven't listed anything yet. <Link to="/add">List your first item</Link>.</>}
          {tab === 1 && <>Your wishlist is empty. Tap ♡ on any item you like.</>}
          {tab === 2 && <>No one has requested your items yet.</>}
          {tab === 3 && <>You haven't requested anything yet. <Link to="/">Browse items</Link>.</>}
        </p>
      ) : tab < 2 ? (
        <div className="grid">
          {rows.map((i) => (
            <ItemCard key={i._id} item={i}>
              {tab === 0 && <button className="link danger" onClick={() => act(() => api.del('/items/' + i._id))}>Delete</button>}
            </ItemCard>
          ))}
        </div>
      ) : (
        <div className="list">
          {rows.map((s) => {
            const incoming = tab === 2;
            return (
              <div className="swap" key={s._id}>
                <img src={s.item?.images?.[0]} alt="" />
                <div>
                  <strong><Link to={`/items/${s.item?._id}`}>{s.item?.title}</Link></strong>
                  <p className="muted small">
                    {incoming ? `${s.requester?.name} (${s.requester?.email})` : `Owner: ${s.owner?.name}`}
                    {s.offeredItem && <> · offering "{s.offeredItem.title}"</>}
                  </p>
                  {s.message && <p>“{s.message}”</p>}
                </div>
                <div className="row">
                  <span className={`status ${s.status}`}>{s.status}</span>
                  {s.status === 'pending' && incoming && <>
                    <button className="btn small" onClick={() => act(() => api.patch('/swaps/' + s._id, { status: 'accepted' }))}>Accept</button>
                    <button className="btn ghost small" onClick={() => act(() => api.patch('/swaps/' + s._id, { status: 'rejected' }))}>Decline</button>
                  </>}
                  {s.status === 'pending' && !incoming &&
                    <button className="btn ghost small" onClick={() => act(() => api.patch('/swaps/' + s._id, { status: 'cancelled' }))}>Cancel</button>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
