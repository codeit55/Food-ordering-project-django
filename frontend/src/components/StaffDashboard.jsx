import React, { useState, useEffect } from 'react';
import { Shield, Plus, Edit2, Trash2, Clock, Play, CheckCircle2, ChevronRight, X, User } from 'lucide-react';

export default function StaffDashboard({ user, showNotification }) {
  const [orders, setOrders] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Menu Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
  const [selectedItem, setSelectedItem] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', price: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const headers = {
        'Authorization': `Bearer ${user.access}`,
        'Content-Type': 'application/json',
      };

      const [ordersRes, itemsRes, menuRes] = await Promise.all([
        fetch('/api/orders/', { headers }),
        fetch('/api/order-items/', { headers }),
        fetch('/api/menu/'),
      ]);

      if (!ordersRes.ok || !itemsRes.ok || !menuRes.ok) {
        throw new Error('Failed to load dashboard data.');
      }

      const [ordersData, itemsData, menuData] = await Promise.all([
        ordersRes.json(),
        itemsRes.json(),
        menuRes.json(),
      ]);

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

  // Status Change handler
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.access}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error('Failed to update order status.');
      }

      showNotification(`Order #${orderId} status updated to ${newStatus}.`, 'success');
      
      // Update local state directly
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    } catch (err) {
      showNotification(err.message, 'error');
    }
  };

  // Menu CRUD actions
  const openCreateModal = () => {
    setModalMode('create');
    setFormData({ name: '', description: '', price: '' });
    setSelectedItem(null);
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setModalMode('edit');
    setFormData({ name: item.name, description: item.description, price: item.price.toString() });
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      showNotification('Name and Price are required.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const url = modalMode === 'create' ? '/api/menu/' : `/api/menu/${selectedItem.id}/`;
      const method = modalMode === 'create' ? 'POST' : 'PUT';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.access}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`Failed to ${modalMode === 'create' ? 'create' : 'update'} menu item.`);
      }

      showNotification(`Menu item ${modalMode === 'create' ? 'created' : 'updated'} successfully!`, 'success');
      setIsModalOpen(false);
      
      // Refresh only menu items
      const menuRes = await fetch('/api/menu/');
      if (menuRes.ok) {
        const menuData = await menuRes.json();
        setMenuItems(menuData);
      }
    } catch (err) {
      showNotification(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteMenuItem = async (itemId, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from the menu?`)) {
      return;
    }

    try {
      const response = await fetch(`/api/menu/${itemId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${user.access}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to delete menu item.');
      }

      showNotification('Menu item deleted.', 'success');
      setMenuItems(menuItems.filter(item => item.id !== itemId));
    } catch (err) {
      showNotification(err.message, 'error');
    }
  };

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
        };
      });
  };

  if (loading) {
    return (
      <div className="staff-container" style={{ textAlign: 'center', padding: '100px 20px' }}>
        <div style={{ color: 'var(--text-secondary)' }}>Loading staff panel...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="staff-container" style={{ textAlign: 'center', padding: '100px 20px' }}>
        <div className="glass-panel" style={{ padding: '40px', maxWidth: '500px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
          <Shield size={48} style={{ color: '#ef4444' }} />
          <h3>Error loading dashboard</h3>
          <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
          <button className="btn btn-primary" onClick={fetchData}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="staff-container">
      <div className="staff-header">
        <h1>Staff Administration</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e5c158', fontWeight: 600 }}>
          <Shield size={20} />
          <span>Authorized Access</span>
        </div>
      </div>

      <div className="staff-sections">
        {/* Orders Column */}
        <div className="staff-section-card glass-panel">
          <div className="staff-section-title">
            <Clock size={20} style={{ color: 'var(--accent-gold)' }} />
            <h2>Customer Orders</h2>
          </div>

          {orders.length === 0 ? (
            <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No orders registered in the system.
            </div>
          ) : (
            <div className="staff-orders-list">
              {orders.map((order) => {
                const items = getEnrichedOrderItems(order.id);
                return (
                  <div key={order.id} className="staff-order-card">
                    <div className="staff-order-header">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>Order #{order.id}</span>
                          <span className={`order-badge ${order.status}`} style={{ padding: '2px 8px', fontSize: '0.7rem' }}>
                            {order.status}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <User size={12} />
                          <span>Customer ID: {order.customer}</span>
                        </div>
                      </div>

                      <div className="staff-order-status-ctrl">
                        <select 
                          className="status-select" 
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="preparing">Preparing</option>
                          <option value="completed">Completed</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', paddingLeft: '8px', borderLeft: '2px solid rgba(255, 255, 255, 0.05)' }}>
                      {items.map((it) => (
                        <div key={it.id} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{it.name}</span>
                          {' '}x{it.quantity}
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.04)' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>
                        Total: ${parseFloat(order.total_price).toFixed(2)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Menu Column */}
        <div className="staff-section-card glass-panel">
          <div className="staff-section-title" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Shield size={20} style={{ color: 'var(--accent-gold)' }} />
              <h2>Menu Editor</h2>
            </div>
            <button className="btn btn-primary" onClick={openCreateModal} style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
              <Plus size={16} />
              Add Item
            </button>
          </div>

          <div className="staff-menu-list">
            {menuItems.map((item) => (
              <div key={item.id} className="staff-menu-item">
                <div className="staff-menu-details">
                  <span className="staff-menu-name">{item.name}</span>
                  <span className="staff-menu-price">${parseFloat(item.price).toFixed(2)}</span>
                </div>

                <div className="staff-menu-actions">
                  <button className="btn btn-secondary" onClick={() => openEditModal(item)} style={{ padding: '6px' }} title="Edit">
                    <Edit2 size={14} />
                  </button>
                  <button className="btn btn-danger" onClick={() => handleDeleteMenuItem(item.id, item.name)} style={{ padding: '6px' }} title="Delete">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal for Create/Edit Menu Item */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{modalMode === 'create' ? 'Add Menu Item' : 'Edit Menu Item'}</h2>
            </div>

            <form onSubmit={handleModalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label>Item Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Margherita Pizza"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g. Fresh mozzarella, tomato sauce, basil..."
                  rows={3}
                  style={{ resize: 'none' }}
                />
              </div>

              <div className="form-group">
                <label>Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="e.g. 12.99"
                  required
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
