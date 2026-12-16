import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../styles/components.css';

interface GroceryItem {
  id: number;
  item: string;
  quantity: string;
  category: string;
  purchased: boolean;
  created_at: string;
}

const GroceryTab: React.FC = () => {
  const { api } = useAuth();
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newItem, setNewItem] = useState('');
  const [newQuantity, setNewQuantity] = useState('');
  const [newCategory, setNewCategory] = useState('General');

  const categories = ['General', 'Fruits', 'Vegetables', 'Dairy', 'Meat', 'Pantry', 'Frozen'];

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

  const purchased = items.filter((i) => i.purchased);
  const unpurchased = items.filter((i) => !i.purchased);

  return (
    <div className="tab-panel">
      <form onSubmit={handleAddItem} className="add-form">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder="Add grocery item..."
          required
        />
        <input
          type="text"
          value={newQuantity}
          onChange={(e) => setNewQuantity(e.target.value)}
          placeholder="Quantity"
        />
        <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <button type="submit">Add</button>
      </form>

      <div className="items-section">
        <h3>To Buy ({unpurchased.length})</h3>
        <div className="items-list">
          {unpurchased.map((item) => (
            <div key={item.id} className="item">
              <input
                type="checkbox"
                checked={item.purchased}
                onChange={() => handleToggle(item.id)}
              />
              <span className="item-info">
                <span className="item-name">{item.item}</span>
                {item.quantity && <span className="item-detail">{item.quantity}</span>}
                <span className="item-category">{item.category}</span>
              </span>
              <button onClick={() => handleDelete(item.id)} className="delete-btn">
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      {purchased.length > 0 && (
        <div className="items-section">
          <h3>Purchased ({purchased.length})</h3>
          <div className="items-list">
            {purchased.map((item) => (
              <div key={item.id} className="item purchased">
                <input
                  type="checkbox"
                  checked={item.purchased}
                  onChange={() => handleToggle(item.id)}
                />
                <span className="item-info">
                  <span className="item-name">{item.item}</span>
                  {item.quantity && <span className="item-detail">{item.quantity}</span>}
                  <span className="item-category">{item.category}</span>
                </span>
                <button onClick={() => handleDelete(item.id)} className="delete-btn">
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default GroceryTab;
