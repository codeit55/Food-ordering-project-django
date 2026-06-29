import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import Menu from './components/Menu';
import Cart from './components/Cart';
import Orders from './components/Orders';
import StaffDashboard from './components/StaffDashboard';

export default function App() {
  const [user, setUser] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [currentView, setView] = useState('menu'); // 'menu' | 'orders' | 'staff' | 'login' | 'register'
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [notification, setNotification] = useState(null);

  // Load user and cart from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('restaurant_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    const savedCart = localStorage.getItem('restaurant_cart');
    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
  }, []);

  // Sync cart to localStorage
  useEffect(() => {
    if (cartItems.length > 0) {
      localStorage.setItem('restaurant_cart', JSON.stringify(cartItems));
    } else {
      localStorage.removeItem('restaurant_cart');
    }
  }, [cartItems]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 3500);
  };

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('restaurant_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('restaurant_user');
    setCartItems([]);
    localStorage.removeItem('restaurant_cart');
    setView('menu');
    showNotification('Logged out successfully.', 'success');
  };

  // Cart operations
  const addToCart = (item) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((i) => i.id === item.id);
      if (existing) {
        return prevItems.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prevItems, { ...item, quantity: 1 }];
    });
  };

  const updateCartQty = (itemId, qty) => {
    if (qty <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCartItems((prevItems) =>
      prevItems.map((item) => (item.id === itemId ? { ...item, quantity: qty } : item))
    );
  };

  const removeFromCart = (itemId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== itemId));
    showNotification('Item removed from cart.', 'success');
  };

  const clearCart = () => {
    setCartItems([]);
  };

  // Wrapper for switching view (intercepting 'cart' view to trigger overlay instead of page redirect)
  const handleSetView = (viewName) => {
    if (viewName === 'cart') {
      setIsCartOpen(true);
    } else {
      setView(viewName);
      setIsCartOpen(false);
    }
  };

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar 
        user={user} 
        currentView={currentView} 
        setView={handleSetView} 
        cartCount={getCartCount()} 
        onLogout={handleLogout} 
      />

      <main style={{ flexGrow: 1 }}>
        {currentView === 'menu' && (
          <Menu 
            user={user} 
            addToCart={addToCart} 
            setView={handleSetView} 
            showNotification={showNotification} 
          />
        )}
        {currentView === 'login' && (
          <Login 
            onLoginSuccess={handleLoginSuccess} 
            setView={handleSetView} 
            showNotification={showNotification} 
          />
        )}
        {currentView === 'register' && (
          <Register 
            setView={handleSetView} 
            showNotification={showNotification} 
          />
        )}
        {currentView === 'orders' && (
          <Orders 
            user={user} 
            setView={handleSetView} 
            showNotification={showNotification} 
          />
        )}
        {currentView === 'staff' && user?.is_staff && (
          <StaffDashboard 
            user={user} 
            showNotification={showNotification} 
          />
        )}
      </main>

      {/* Cart Side Drawer Overlay */}
      {isCartOpen && (
        <Cart 
          user={user} 
          cartItems={cartItems} 
          updateCartQty={updateCartQty} 
          removeFromCart={removeFromCart} 
          clearCart={clearCart} 
          setView={handleSetView} 
          showNotification={showNotification} 
        />
      )}

      {/* Dynamic Status Notifications */}
      {notification && (
        <div className={`notification-banner ${notification.type}`}>
          <span>{notification.message}</span>
        </div>
      )}
    </div>
  );
}
