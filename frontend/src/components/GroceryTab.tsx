import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { PlusIcon, CloseIcon, TrashIcon } from './Icons';
import '../styles/components.css';

interface GroceryItem {
  id: number;
  item: string;
  quantity: string;
  category: string;
  purchased: boolean;
  created_at: string;
}

const categories = ['General', 'Fruits', 'Vegetables', 'Dairy', 'Meat', 'Pantry', 'Frozen'];

const GroceryTab: React.FC = () => {
  const { api } = useAuth();
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newItem, setNewItem] = useState('');
  const [newQuantity, setNewQuantity] = useState('');
  const [newCategory, setNewCategory] = useState('General');

  useEffect(() => {
    fetchItems();
  }, [api]);

  const fetchItems = async () => {
    try {
      const response = await api.get('/api/grocery');
      setItems(response.data.items);
    } catch (error) {
      console.error('Failed to fetch grocery items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;

    try {
      await api.post('/api/grocery', {
        item: newItem,
        quantity: newQuantity,
        category: newCategory,
      });
      setNewItem('');
      setNewQuantity('');
      setNewCategory('General');
      setShowForm(false);
      fetchItems();
    } catch (error) {
      console.error('Failed to add item:', error);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await api.patch(`/api/grocery/${id}/toggle`);
      fetchItems();
    } catch (error) {
      console.error('Failed to toggle item:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this item?')) return;
    try {
      await api.delete(`/api/grocery/${id}`);
      fetchItems();
    } catch (error) {
      console.error('Failed to delete item:', error);
    }
  };

  if (loading) return <div className="loading">Loading…</div>;

  const purchased = items.filter((i) => i.purchased);
  const unpurchased = items.filter((i) => !i.purchased);

  const renderItem = (item: GroceryItem) => (
    <li key={item.id} className={`item ${item.purchased ? 'purchased' : ''}`}>
      <input
        type="checkbox"
        checked={item.purchased}
        onChange={() => handleToggle(item.id)}
        aria-label={`Mark ${item.item} as ${item.purchased ? 'not purchased' : 'purchased'}`}
      />
      <div className="item-info">
        <span className="item-name">{item.item}</span>
        <span className="item-meta">
          {item.quantity && <span className="item-detail">{item.quantity}</span>}
          <span className="item-category">{item.category}</span>
        </span>
      </div>
      <button onClick={() => handleDelete(item.id)} className="delete-btn" aria-label={`Delete ${item.item}`}>
        <TrashIcon size={18} />
      </button>
    </li>
  );

  return (
    <div className="tab-panel">
      <div className="toolbar">
        <span className="toolbar-meta">
          {unpurchased.length} to buy
        </span>
        <button className={`btn btn-sm ${showForm ? 'btn-ghost' : 'btn-primary'}`} onClick={() => setShowForm((v) => !v)}>
          {showForm ? <CloseIcon size={16} /> : <PlusIcon size={16} />}
          {showForm ? 'Close' : 'Add item'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAddItem} className="add-form">
          <div className="field">
            <label htmlFor="g-item">Item</label>
            <input id="g-item" type="text" value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="e.g. Oat milk" required autoFocus />
          </div>
          <div className="form-row">
            <div className="field">
              <label htmlFor="g-qty">Quantity</label>
              <input id="g-qty" type="text" value={newQuantity} onChange={(e) => setNewQuantity(e.target.value)} placeholder="e.g. 2" />
            </div>
            <div className="field">
              <label htmlFor="g-cat">Category</label>
              <select id="g-cat" value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-block">Add to list</button>
        </form>
      )}

      <section className="items-section">
        <h2 className="section-title">To buy <span className="count-pill">{unpurchased.length}</span></h2>
        {unpurchased.length === 0 ? (
          <p className="empty-message">Your list is empty. Tap “Add item” to start.</p>
        ) : (
          <ul className="items-list">{unpurchased.map(renderItem)}</ul>
        )}
      </section>

      {purchased.length > 0 && (
        <section className="items-section">
          <h2 className="section-title">Purchased <span className="count-pill">{purchased.length}</span></h2>
          <ul className="items-list">{purchased.map(renderItem)}</ul>
        </section>
      )}
    </div>
  );
};

export default GroceryTab;
