import React, { useState } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, X, ArrowRight, Loader } from 'lucide-react';

export default function Cart({ user, cartItems, updateCartQty, removeFromCart, clearCart, setView, showNotification }) {
  const [checkingOut, setCheckingOut] = useState(false);

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
  };

  const handleCheckout = async () => {
    if (!user) {
      showNotification('Please login to place an order.', 'error');
      setView('login');
      return;
    }

    if (cartItems.length === 0) {
      showNotification('Your cart is empty.', 'error');
      return;
    }

    setCheckingOut(true);
    try {
      // Step 1: Create the Order
      const orderRes = await fetch('/api/orders/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.access}`,
        },
        body: JSON.stringify({ status: 'pending' }),
      });

      if (!orderRes.ok) {
        throw new Error('Failed to initialize order.');
      }

      const orderData = await orderRes.json();
      const orderId = orderData.id;

      // Step 2: Create each OrderItem
      for (const item of cartItems) {
        const itemRes = await fetch('/api/order-items/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${user.access}`,
          },
          body: JSON.stringify({
            order: orderId,
            menu_item: item.id,
            quantity: item.quantity,
          }),
        });

        if (!itemRes.ok) {
          throw new Error(`Failed to add ${item.name} to order.`);
        }
      }

      // Order placed successfully!
      showNotification('Order placed successfully! Check status below.', 'success');
      clearCart();
      setView('orders');
    } catch (err) {
      showNotification(err.message || 'Checkout failed. Please try again.', 'error');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="cart-drawer-overlay" onClick={() => setView('menu')}>
      <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="cart-header">
          <h2>
            <ShoppingCart size={22} style={{ color: 'var(--accent-gold)' }} />
            Your Cart
          </h2>
          <button className="cart-close-btn" onClick={() => setView('menu')}>
            <X size={24} />
          </button>
        </div>

        <div className="cart-items-container">
          {cartItems.length === 0 ? (
            <div className="cart-empty">
              <ShoppingCart size={64} style={{ opacity: 0.15 }} />
              <h3>Your cart is empty</h3>
              <p>Explore our menu and add items to your selection.</p>
              <button className="btn btn-secondary" onClick={() => setView('menu')} style={{ marginTop: '10px' }}>
                Browse Menu
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="cart-item">
                <div className="cart-item-details">
                  <span className="cart-item-name">{item.name}</span>
                  <span className="cart-item-price">${parseFloat(item.price).toFixed(2)}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div className="cart-item-controls">
                    <button 
                      className="cart-item-qty-btn" 
                      onClick={() => updateCartQty(item.id, item.quantity - 1)}
                    >
                      <Minus size={14} />
                    </button>
                    <span className="cart-item-qty">{item.quantity}</span>
                    <button 
                      className="cart-item-qty-btn" 
                      onClick={() => updateCartQty(item.id, item.quantity + 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <button className="cart-item-remove" onClick={() => removeFromCart(item.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total-row">
              <span>Subtotal</span>
              <span className="cart-total-price">${calculateSubtotal().toFixed(2)}</span>
            </div>
            
            <button 
              className="btn btn-primary" 
              onClick={handleCheckout} 
              disabled={checkingOut}
              style={{ width: '100%', height: '50px', fontSize: '1.05rem' }}
            >
              {checkingOut ? (
                <>
                  <Loader size={18} className="animate-spin" />
                  Placing Order...
                </>
              ) : (
                <>
                  Checkout
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
