import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { TYPES } from '../constants.js';

export default function ItemCard({ item, children }) {
  const { user, toggleWish } = useAuth();
  const wished = user?.wishlist?.includes(item._id);
  return (
    <article className="tag">
      <span className="hole" />
      <Link to={`/items/${item._id}`} className="pic">
        <img src={item.images[0]} alt={item.title} loading="lazy" />
        <span className={`pill ${item.type}`}>{item.type === 'resale' ? `₹${item.price}` : TYPES[item.type]}</span>
        {item.status === 'swapped' && <span className="pill done">Swapped</span>}
      </Link>
      <div className="tag-body">
        <Link to={`/items/${item._id}`}><h3>{item.title}</h3></Link>
        <p className="muted">{item.category} · Size {item.size} · {item.condition}</p>
        <div className="row between">
          {item.owner?.name && <span className="muted small">by {item.owner.name}</span>}
          {user && item.owner?._id !== user._id && (
            <button className={`heart ${wished ? 'on' : ''}`} onClick={() => toggleWish(item._id)} aria-label="Toggle wishlist" title="Wishlist">
              {wished ? '♥' : '♡'}
            </button>
          )}
        </div>
        {children}
      </div>
    </article>
  );
}
