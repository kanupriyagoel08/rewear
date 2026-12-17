import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { CATEGORIES, SIZES, CONDITIONS, TYPES } from '../constants.js';

export default function AddItem() {
  const nav = useNavigate();
  const [f, setF] = useState({ title: '', description: '', category: CATEGORIES[0], size: 'M', condition: 'Good', type: 'exchange', price: '' });
  const [files, setFiles] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setErr(''); setBusy(true);
    try {
      const fd = new FormData();
      Object.entries(f).forEach(([k, v]) => fd.append(k, v));
      files.forEach((file) => fd.append('images', file));
      const item = await api.post('/items', fd);
      nav('/items/' + item._id);
    } catch (x) { setErr(x.message); setBusy(false); }
  };

  const select = (k, opts) => (
    <select value={f[k]} onChange={set(k)}>
      {(Array.isArray(opts) ? opts.map((o) => [o, o]) : Object.entries(opts)).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  );

  return (
    <form className="panel narrow" onSubmit={submit}>
      <h1>List an item</h1>
      <label>Title<input value={f.title} onChange={set('title')} placeholder="Denim jacket, barely worn" required /></label>
      <label>Description<textarea rows="3" value={f.description} onChange={set('description')} placeholder="Fit, brand, flaws, anything a swapper should know" /></label>
      <div className="two">
        <label>Category{select('category', CATEGORIES)}</label>
        <label>Size{select('size', SIZES)}</label>
        <label>Condition{select('condition', CONDITIONS)}</label>
        <label>Listing type{select('type', TYPES)}</label>
      </div>
      {f.type === 'resale' && <label>Price (₹)<input type="number" min="1" value={f.price} onChange={set('price')} required /></label>}
      <label>Photos (up to 4)
        <input type="file" accept="image/*" multiple onChange={(e) => setFiles([...e.target.files].slice(0, 4))} />
      </label>
      {files.length > 0 && (
        <div className="thumbs">{files.map((file, i) => <img key={i} src={URL.createObjectURL(file)} alt="" />)}</div>
      )}
      {err && <p className="err">{err}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Publishing…' : 'Publish listing'}</button>
    </form>
  );
}
