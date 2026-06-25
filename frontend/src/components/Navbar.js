import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span />
          Inkwell
        </Link>
        <div className="navbar-links">
          {user ? (
            <>
              <Link to="/create" className="nav-btn">+ Write</Link>
              <div className="nav-user">
                <Link to={`/profile/${user.id}`}>
                  <img src={user.avatar} alt={user.username} className="nav-avatar" />
                </Link>
                <Link to={`/profile/${user.id}`} className="nav-link nav-user-name">{user.username}</Link>
              </div>
              <button onClick={handleLogout} className="nav-logout">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Sign in</Link>
              <Link to="/register" className="nav-btn">Get started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
