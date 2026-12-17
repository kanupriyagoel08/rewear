import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <Link to="/" className="logo">ReWear</Link>
        <nav>
          <NavLink to="/">Browse</NavLink>
          {user ? (
            <>
              <NavLink to="/add">List an item</NavLink>
              <NavLink to="/dashboard">Dashboard</NavLink>
              {user.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
              <button className="link" onClick={() => { logout(); nav('/'); }}>Log out ({user.name.split(' ')[0]})</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <Link to="/register" className="btn small">Join ReWear</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
