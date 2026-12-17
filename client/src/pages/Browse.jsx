import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext.jsx';
import ItemCard from '../components/ItemCard.jsx';
import { CATEGORIES, SIZES, CONDITIONS, TYPES } from '../constants.js';

export default function Browse() {
  const { user } = useAuth();
  const [f, setF] = useState({ q: '', category: '', type: '', size: '', condition: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], pages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams({ ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)), page });
    const t = setTimeout(() => api.get('/items?' + qs).then(setData).finally(() => setLoading(false)), 250);
    return () => clearTimeout(t);
  }, [f, page]);

  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setPage(1); };
  const sel = (k, label, opts) => (
    <select value={f[k]} onChange={set(k)} aria-label={label}>
      <option value="">{label}</option>
      {(Array.isArray(opts) ? opts.map((o) => [o, o]) : Object.entries(opts)).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );

  return (
    <>
      <section className="hero">
        <h1>The best wardrobe is already out there.</h1>
        <p>Swap, donate or resell clothes you've outgrown. Every piece that finds a second owner is one less in landfill.</p>
        <Link to={user ? '/add' : '/register'} className="btn">{user ? 'List an item' : 'Start swapping'}</Link>
      </section>

      <div className="filters">
        <input placeholder="Search clothes…" value={f.q} onChange={set('q')} />
        {sel('category', 'All categories', CATEGORIES)}
        {sel('type', 'Any listing type', TYPES)}
        {sel('size', 'Any size', SIZES)}
        {sel('condition', 'Any condition', CONDITIONS)}
      </div>

      {loading ? <p className="muted">Loading…</p> : data.items.length === 0 ? (
        <p className="empty">Nothing matches these filters yet. Clear a filter or be the first to list one.</p>
      ) : (
        <div className="grid">{data.items.map((i) => <ItemCard key={i._id} item={i} />)}</div>
      )}

      {data.pages > 1 && (
        <div className="row center">
          <button className="btn ghost small" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="muted">Page {page} of {data.pages}</span>
          <button className="btn ghost small" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </>
  );
}
