import React, { useState, useEffect } from 'react';
import { Plus, Coffee, Pizza, Cake, HelpCircle, Flame, Wine, Sparkles, AlertCircle } from 'lucide-react';

export default function Menu({ user, addToCart, setView, showNotification }) {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/menu/');
      if (!response.ok) {
        throw new Error('Failed to fetch menu items.');
      }
      const data = await response.json();
      setMenuItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Dynamically map food items to relevant Lucide icons
  const getFoodIcon = (name) => {
    const lowercaseName = name.toLowerCase();
    const iconSize = 48;
    if (lowercaseName.includes('pizza')) {
      return <Pizza size={iconSize} style={{ color: '#f97316' }} />;
    }
    if (lowercaseName.includes('burger') || lowercaseName.includes('sandwich') || lowercaseName.includes('wrap')) {
      return <Flame size={iconSize} style={{ color: '#ef4444' }} />;
    }
    if (lowercaseName.includes('coffee') || lowercaseName.includes('tea') || lowercaseName.includes('latte') || lowercaseName.includes('cappuccino')) {
      return <Coffee size={iconSize} style={{ color: '#8b5cf6' }} />;
    }
    if (lowercaseName.includes('cake') || lowercaseName.includes('dessert') || lowercaseName.includes('muffin') || lowercaseName.includes('pastry') || lowercaseName.includes('sweet')) {
      return <Cake size={iconSize} style={{ color: '#ec4899' }} />;
    }
    if (lowercaseName.includes('wine') || lowercaseName.includes('beer') || lowercaseName.includes('drink') || lowercaseName.includes('cocktail') || lowercaseName.includes('juice') || lowercaseName.includes('soda')) {
      return <Wine size={iconSize} style={{ color: '#3b82f6' }} />;
    }
    return <Sparkles size={iconSize} style={{ color: '#e5c158' }} />;
  };

  const handleAddToCart = (item) => {
    if (!user) {
      showNotification('Please log in to add items to your cart.', 'error');
      setView('login');
      return;
    }
    addToCart(item);
    showNotification(`${item.name} added to cart!`, 'success');
  };

  if (loading) {
    return (
      <div className="menu-container" style={{ textAlign: 'center', padding: '100px 20px' }}>
        <div className="loading-spinner" style={{ fontSize: '1.5rem', color: 'var(--text-secondary)' }}>
          Loading menu items...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="menu-container" style={{ textAlign: 'center', padding: '100px 20px' }}>
        <div className="error-panel glass-panel" style={{ padding: '40px', maxWidth: '500px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
          <AlertCircle size={48} style={{ color: '#ef4444' }} />
          <h3>Error loading menu</h3>
          <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
          <button className="btn btn-primary" onClick={fetchMenu}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="menu-container">
      <div className="menu-header">
        <div className="menu-title-section">
          <h1>Explore Our Menu</h1>
          <p>Handcrafted culinary creations made with fresh, local ingredients.</p>
        </div>
        {user?.is_staff && (
          <button className="btn btn-secondary" onClick={() => setView('staff')}>
            Manage Menu
          </button>
        )}
      </div>

      {menuItems.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <HelpCircle size={48} style={{ marginBottom: '16px', color: 'var(--text-muted)' }} />
          <h3>No menu items available</h3>
          <p style={{ marginTop: '8px' }}>Please check back later or add items from the staff dashboard.</p>
        </div>
      ) : (
        <div className="menu-grid">
          {menuItems.map((item) => (
            <div key={item.id} className="menu-item-card glass-panel">
              <div className="menu-item-image-placeholder">
                {getFoodIcon(item.name)}
              </div>
              <div className="menu-item-info">
                <div className="menu-item-name-row">
                  <h3 className="menu-item-name">{item.name}</h3>
                  <span className="menu-item-price">${parseFloat(item.price).toFixed(2)}</span>
                </div>
                <p className="menu-item-desc">
                  {item.description || "No description provided for this culinary selection."}
                </p>
                <div className="menu-item-actions">
                  <button 
                    onClick={() => handleAddToCart(item)}
                    className="btn btn-primary"
                  >
                    <Plus size={16} />
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
