import React, { useState, useEffect } from 'react';
import { ClipboardList, CheckCircle2, Clock, Play, AlertCircle, ShoppingBag } from 'lucide-react';

export default function Orders({ user, setView, showNotification }) {
  const [orders, setOrders] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const headers = {
        'Authorization': `Bearer ${user.access}`,
        'Content-Type': 'application/json',
      };

      // Fetch Orders, OrderItems, and Menu in parallel
      const [ordersRes, itemsRes, menuRes] = await Promise.all([
        fetch('/api/orders/', { headers }),
        fetch('/api/order-items/', { headers }),
        fetch('/api/menu/'),
      ]);

      if (!ordersRes.ok || !itemsRes.ok || !menuRes.ok) {
        throw new Error('Failed to retrieve order history.');
      }

      const [ordersData, itemsData, menuData] = await Promise.all([
        ordersRes.json(),
        itemsRes.json(),
        menuRes.json(),
      ]);

      // Sort orders by creation date (newest first)
      ordersData.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

      setOrders(ordersData);
      setOrderItems(itemsData);
      setMenuItems(menuData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock size={16} className="text-warning" />;
      case 'preparing':
        return <Play size={16} className="text-info" style={{ transform: 'rotate(0deg)' }} />;
      case 'completed':
        return <CheckCircle2 size={16} className="text-success" />;
      default:
        return null;
    }
  };

  // Map order items to parent orders with names from menu
  const getEnrichedOrderItems = (orderId) => {
    const menuMap = {};
    menuItems.forEach((m) => {
      menuMap[m.id] = m;
    });

    return orderItems
      .filter((item) => item.order === orderId)
      .map((item) => {
        const menuItem = menuMap[item.menu_item];
        return {
          id: item.id,
          name: menuItem ? menuItem.name : `Menu Item #${item.menu_item}`,
          quantity: item.quantity,
          price: item.price,
        };
      });
  };

  if (loading) {
    return (
      <div className="orders-container" style={{ textAlign: 'center', padding: '100px 20px' }}>
        <div style={{ color: 'var(--text-secondary)' }}>Loading order history...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-container" style={{ textAlign: 'center', padding: '100px 20px' }}>
        <div className="glass-panel" style={{ padding: '40px', maxWidth: '500px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
          <AlertCircle size={48} style={{ color: '#ef4444' }} />
          <h3>Error loading orders</h3>
          <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
          <button className="btn btn-primary" onClick={fetchData}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-container">
      <h1 className="orders-title">Your Orders</h1>

      {orders.length === 0 ? (
        <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <ClipboardList size={54} style={{ marginBottom: '16px', color: 'var(--text-muted)' }} />
          <h3>No orders placed yet</h3>
          <p style={{ marginTop: '8px', marginBottom: '24px' }}>You haven't ordered anything yet. Our chef is waiting!</p>
          <button className="btn btn-primary" onClick={() => setView('menu')}>
            <ShoppingBag size={18} />
            Browse Menu
          </button>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => {
            const items = getEnrichedOrderItems(order.id);
            const formattedDate = new Date(order.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div key={order.id} className="order-card glass-panel">
                <div className="order-card-header">
                  <div className="order-meta">
                    <span className="order-id">Order #{order.id}</span>
                    <span className="order-date">{formattedDate}</span>
                  </div>

                  <span className={`order-badge ${order.status}`}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {getStatusIcon(order.status)}
                      {order.status}
                    </span>
                  </span>
                </div>

                <div className="order-items">
                  {items.length === 0 ? (
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No item details found.</div>
                  ) : (
                    items.map((item) => (
                      <div key={item.id} className="order-item-row">
                        <span className="order-item-name">
                          {item.name} <span style={{ color: 'var(--text-muted)' }}>x{item.quantity}</span>
                        </span>
                        <span>${(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                      </div>
                    ))
                  )}
                </div>

                <div className="order-total-row-summary">
                  <span className="order-total-lbl">Total Paid</span>
                  <span className="order-total-val">${parseFloat(order.total_price).toFixed(2)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
