import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext.jsx';
import { TYPES } from '../constants.js';

export default function ItemDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user, toggleWish } = useAuth();
  const [item, setItem] = useState(null);
  const [img, setImg] = useState(0);
  const [mine, setMine] = useState([]);
  const [panel, setPanel] = useState(null); // 'request' | 'report'
  const [form, setForm] = useState({ message: '', offeredItemId: '', reason: '' });
  const [note, setNote] = useState({ ok: '', err: '' });

  useEffect(() => { api.get('/items/' + id).then(setItem).catch((e) => setNote({ err: e.message })); }, [id]);
  useEffect(() => {
    if (user) api.get('/items/mine').then((l) => setMine(l.filter((x) => x.status === 'available')));
  }, [user]);

  if (!item) return <p className={note.err ? 'err' : 'muted'}>{note.err || 'Loading…'}</p>;
  const isOwner = user && item.owner?._id === user._id;
  const wished = user?.wishlist?.includes(item._id);
  const run = async (fn, ok) => {
    setNote({ ok: '', err: '' });
    try { await fn(); setNote({ ok, err: '' }); setPanel(null); } catch (e) { setNote({ ok: '', err: e.message }); }
  };

  return (
    <div className="detail">
      <div>
        <img className="big" src={item.images[img]} alt={item.title} />
        {item.images.length > 1 && (
          <div className="thumbs">
            {item.images.map((src, i) => <img key={src} src={src} alt="" className={i === img ? 'sel' : ''} onClick={() => setImg(i)} />)}
          </div>
        )}
      </div>
      <div>
        <span className={`pill static ${item.type}`}>{item.type === 'resale' ? `₹${item.price}` : TYPES[item.type]}</span>
        <h1>{item.title}</h1>
        <p className="muted">{item.category} · Size {item.size} · {item.condition}</p>
        <p>{item.description || 'No description provided.'}</p>
        <p className="muted small">Listed by {item.owner?.name}</p>

        {item.status === 'swapped' ? <p className="empty">This item has found a new home.</p> : (
          <div className="row">
            {!user && <Link className="btn" to="/login">Log in to request</Link>}
            {user && !isOwner && <button className="btn" onClick={() => setPanel(panel === 'request' ? null : 'request')}>
              {item.type === 'donate' ? 'Request this' : item.type === 'resale' ? 'Ask to buy' : 'Request exchange'}</button>}
            {user && !isOwner && <button className="btn ghost" onClick={() => toggleWish(item._id)}>{wished ? '♥ In wishlist' : '♡ Add to wishlist'}</button>}
            {user && !isOwner && <button className="link" onClick={() => setPanel(panel === 'report' ? null : 'report')}>Report</button>}
          </div>
        )}
        {(isOwner || user?.role === 'admin') && (
          <button className="link danger" onClick={() => run(async () => { await api.del('/items/' + item._id); nav('/dashboard'); }, 'Removed')}>
            Delete listing
          </button>
        )}

        {panel === 'request' && (
          <form className="panel" onSubmit={(e) => { e.preventDefault(); run(() => api.post('/swaps', { itemId: item._id, offeredItemId: form.offeredItemId || undefined, message: form.message }), 'Request sent. Track it from your dashboard.'); }}>
            {item.type === 'exchange' && (
              <label>Offer one of your items
                <select value={form.offeredItemId} onChange={(e) => setForm({ ...form, offeredItemId: e.target.value })}>
                  <option value="">Decide later in chat</option>
                  {mine.map((m) => <option key={m._id} value={m._id}>{m.title}</option>)}
                </select>
              </label>
            )}
            <label>Message<textarea rows="2" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Say hello and suggest how to meet or ship" /></label>
            <button className="btn small">Send request</button>
          </form>
        )}
        {panel === 'report' && (
          <form className="panel" onSubmit={(e) => { e.preventDefault(); run(() => api.post(`/items/${item._id}/report`, { reason: form.reason }), 'Thanks, an admin will review this listing.'); }}>
            <label>What is wrong with this listing?<textarea rows="2" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required /></label>
            <button className="btn small">Submit report</button>
          </form>
        )}
        {note.ok && <p className="ok">{note.ok}</p>}
        {note.err && <p className="err">{note.err}</p>}
      </div>
    </div>
  );
}
