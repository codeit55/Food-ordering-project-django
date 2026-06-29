import React from 'react';
import { ShoppingBag, Utensils, LogOut, ClipboardList, Shield } from 'lucide-react';

export default function Navbar({ user, currentView, setView, cartCount, onLogout }) {
  return (
    <header className="navbar">
      <div className="nav-brand" style={{ cursor: 'pointer' }} onClick={() => setView('menu')}>
        <Utensils size={28} className="text-gold" style={{ stroke: '#e5c158' }} />
        <span>GourmetFlow</span>
      </div>

      <nav className="nav-links">
        {user ? (
          <>
            <button 
              className={`nav-link ${currentView === 'menu' ? 'active' : ''}`}
              onClick={() => setView('menu')}
            >
              Menu
            </button>
            <button 
              className={`nav-link ${currentView === 'orders' ? 'active' : ''}`}
              onClick={() => setView('orders')}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ClipboardList size={18} />
                My Orders
              </span>
            </button>
            {user.is_staff && (
              <button 
                className={`nav-link ${currentView === 'staff' ? 'active' : ''}`}
                onClick={() => setView('staff')}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#e5c158' }}>
                  <Shield size={18} />
                  Staff Panel
                </span>
              </button>
            )}
          </>
        ) : (
          <span className="text-muted" style={{ fontSize: '0.9rem' }}>Welcome, Guest! Log in to order.</span>
        )}
      </nav>

      <div className="nav-auth">
        {user ? (
          <>
            <button 
              className="btn btn-secondary cart-badge-container"
              onClick={() => setView('cart')}
              style={{ padding: '8px 14px' }}
            >
              <ShoppingBag size={20} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{user.username}</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {user.is_staff ? 'Staff Member' : 'Customer'}
              </span>
            </div>
            <button 
              onClick={onLogout}
              className="btn btn-secondary"
              style={{ padding: '8px 12px', color: '#fca5a5' }}
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </>
        ) : (
          <>
            <button onClick={() => setView('login')} className="btn btn-secondary">Log In</button>
            <button onClick={() => setView('register')} className="btn btn-primary">Sign Up</button>
          </>
        )}
      </div>
    </header>
  );
}
