import { useEffect, useState } from "react";
import { AlertTriangle, Boxes, ClipboardList, PackageCheck, Save, Plus, Trash2, Search, TrendingUp, DollarSign, Users } from "lucide-react";
import { api } from "../api/client.js";

const statuses = ["Order received", "In the kitchen", "Sent to delivery"];

export default function AdminDashboard() {
  const [inventory, setInventory] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState("inventory");
  const [searchTerm, setSearchTerm] = useState("");
  const [showNewItem, setShowNewItem] = useState(false);
  const [newItem, setNewItem] = useState({ name: "", category: "", stock: 0, threshold: 5 });
  const [loading, setLoading] = useState(true);
  const lowStockCount = inventory.filter((item) => item.stock <= item.threshold).length;
  const totalRevenue = orders.reduce((sum, order) => sum + (order.amount || 0), 0);
  const completedOrders = orders.filter((order) => order.status === "Sent to delivery").length;

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      setLoading(true);
      const [inventoryData, orderData, usersData] = await Promise.all([
        api("/inventory"),
        api("/orders"),
        api("/users").catch(() => ({ users: [] }))
      ]);
      setInventory(inventoryData.items || []);
      setOrders(orderData.orders || []);
      setUsers(usersData.users || []);
    } catch (error) {
      setMessage(`Error loading data: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }

  async function updateInventory(id, changes) {
    const item = inventory.find((entry) => entry._id === id);
    const data = await api(`/inventory/${id}`, { method: "PUT", body: JSON.stringify({ ...item, ...changes }) });
    setInventory((current) => current.map((entry) => (entry._id === id ? data.item : entry)));
    setMessage("Inventory updated.");
  }

  async function deleteInventoryItem(id) {
    if (confirm("Are you sure you want to delete this item?")) {
      try {
        await api(`/inventory/${id}`, { method: "DELETE" });
        setInventory((current) => current.filter((entry) => entry._id !== id));
        setMessage("Inventory item deleted.");
      } catch (error) {
        setMessage(`Error: ${error.message}`);
      }
    }
  }

  async function addInventoryItem() {
    if (!newItem.name || !newItem.category) {
      setMessage("Please fill in all fields");
      return;
    }
    try {
      const data = await api("/inventory", { method: "POST", body: JSON.stringify(newItem) });
      setInventory((current) => [...current, data.item]);
      setNewItem({ name: "", category: "", stock: 0, threshold: 5 });
      setShowNewItem(false);
      setMessage("New item added to inventory.");
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    }
  }

  async function updateStatus(id, status) {
    const data = await api(`/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
    setOrders((current) => current.map((order) => (order._id === id ? data.order : order)));
  }

  async function deleteUser(id) {
    if (confirm("Are you sure you want to delete this user?")) {
      try {
        await api(`/users/${id}`, { method: "DELETE" }).catch(() => null);
        setUsers((current) => current.filter((user) => user._id !== id));
        setMessage("User deleted.");
      } catch (error) {
        setMessage(`Error: ${error.message}`);
      }
    }
  }

  const filteredInventory = inventory.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredOrders = orders.filter((order) =>
    order.user?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="dashboard-grid admin fade-in">
      {/* Stats Section */}
      <div className="stats-grid" style={{ gridColumn: "1 / -1" }}>
        {loading ? (
          <>
            <div className="loading-card">
              <div className="skeleton"></div>
              <div className="skeleton large"></div>
              <div className="skeleton"></div>
            </div>
            <div className="loading-card">
              <div className="skeleton"></div>
              <div className="skeleton large"></div>
              <div className="skeleton"></div>
            </div>
            <div className="loading-card">
              <div className="skeleton"></div>
              <div className="skeleton large"></div>
              <div className="skeleton"></div>
            </div>
            <div className="loading-card">
              <div className="skeleton"></div>
              <div className="skeleton large"></div>
              <div className="skeleton"></div>
            </div>
          </>
        ) : (
          <>
            <div className="stat-card">
              <div className="stat-card-header">
                <DollarSign size={18} />
                <span>Total Revenue</span>
              </div>
              <div className="stat-card-value">${totalRevenue.toFixed(2)}</div>
              <div className="stat-card-label">From {orders.length} orders</div>
            </div>
            <div className="stat-card success">
              <div className="stat-card-header">
                <ClipboardList size={18} />
                <span>Completed Orders</span>
              </div>
              <div className="stat-card-value">{completedOrders}</div>
              <div className="stat-card-label">{orders.length - completedOrders} in progress</div>
            </div>
            <div className="stat-card warning">
              <div className="stat-card-header">
                <Users size={18} />
                <span>Active Users</span>
              </div>
              <div className="stat-card-value">{users.length}</div>
              <div className="stat-card-label">Registered accounts</div>
            </div>
            <div className={`stat-card ${lowStockCount > 0 ? "danger" : "success"}`}>
              <div className="stat-card-header">
                <AlertTriangle size={18} />
                <span>Low Stock Items</span>
              </div>
              <div className="stat-card-value">{lowStockCount}</div>
              <div className="stat-card-label">Items below threshold</div>
            </div>
          </>
        )}
      </div>

      {/* Main Content */}
      <section className="panel wide">
        <div className="section-title">
          <div><Boxes size={20} /></div>
          <div>
            <h2>Inventory Management</h2>
            <p>Update ingredient stock and manage items.</p>
          </div>
          <button className="btn-primary" onClick={() => setShowNewItem(!showNewItem)} style={{ padding: "8px 12px", fontSize: "13px" }}>
            <Plus size={16} /> Add Item
          </button>
        </div>

        {showNewItem && (
          <div className="builder-step">
            <h3>Add New Inventory Item</h3>
            <div className="add-item-form">
              <label>Item Name<input value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} placeholder="e.g., Mozzarella Cheese" /></label>
              <label>Category<input value={newItem.category} onChange={(e) => setNewItem({ ...newItem, category: e.target.value })} placeholder="e.g., Dairy, Vegetables" /></label>
              <div className="form-row">
                <label>Initial Stock<input type="number" min="0" value={newItem.stock} onChange={(e) => setNewItem({ ...newItem, stock: Number(e.target.value) })} /></label>
                <label>Alert Threshold<input type="number" min="0" value={newItem.threshold} onChange={(e) => setNewItem({ ...newItem, threshold: Number(e.target.value) })} /></label>
              </div>
              <div className="form-actions">
                <button className="btn-primary" onClick={addInventoryItem}>Save Item</button>
                <button className="btn-secondary" onClick={() => setShowNewItem(false)}>Cancel</button>
              </div>
            </div>
          </div>
        )}

        <div className="search-input-wrapper">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search inventory..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="inventory-table">
          <div className="table-row header"><span>Item</span><span>Category</span><span>Stock</span><span>Threshold</span><span></span></div>
          {filteredInventory.map((item) => (
            <div className={`table-row ${item.stock <= item.threshold ? "low" : ""}`} key={item._id}>
              <span>{item.name}</span>
              <span>{item.category}</span>
              <input type="number" min="0" value={item.stock} onChange={(e) => setInventory((rows) => rows.map((row) => row._id === item._id ? { ...row, stock: Number(e.target.value) } : row))} />
              <input type="number" min="0" value={item.threshold} onChange={(e) => setInventory((rows) => rows.map((row) => row._id === item._id ? { ...row, threshold: Number(e.target.value) } : row))} />
              <div className="table-actions">
                <button className="btn-icon" title="Save" onClick={() => updateInventory(item._id, {})}><Save size={16} /></button>
                <button className="btn-icon btn-danger" title="Delete" onClick={() => deleteInventoryItem(item._id)}><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
          {filteredInventory.length === 0 && <p className="no-items">No items found.</p>}
        </div>
        {message && <p className="message">{message}</p>}
      </section>

      <section className="panel">
        <div className="section-title">
          <div><ClipboardList size={20} /></div>
          <div>
            <h2>Orders</h2>
            <p>Track and update order status.</p>
          </div>
        </div>
        <div className="search-input-wrapper">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="order-list">
          {filteredOrders.map((order) => (
            <article className="order-card" key={order._id}>
              <div className="order-head">
                <strong>{order.user?.name || "Customer"}</strong>
                <span className="status">{order.status}</span>
              </div>
              <small>{order.items.map((item) => item.name).join(", ")}</small>
              <small style={{ color: "#10b981", fontWeight: "600" }}>Total: ${order.amount?.toFixed(2) || "0.00"}</small>
              <select value={order.status} onChange={(e) => updateStatus(order._id, e.target.value)} className="status-select">
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </article>
          ))}
          {filteredOrders.length === 0 && <p className="muted">No orders found.</p>}
        </div>
      </section>

      {/* Users Management */}
      {users.length > 0 && (
        <section className="panel" style={{ gridColumn: "1 / -1" }}>
          <div className="section-title">
            <div><Users size={20} /></div>
            <div>
              <h2>User Management</h2>
              <p>View and manage registered users.</p>
            </div>
          </div>
          <div className="order-list">
            {users.map((user) => (
              <article className="order-card" key={user._id}>
                <div className="order-head">
                  <strong>{user.name}</strong>
                  <span className="counter-chip">{user.role.toUpperCase()}</span>
                </div>
                <small>{user.email}</small>
                <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
                  <span className={`status ${user.isVerified ? "completed" : "pending"}`}>
                    {user.isVerified ? "✓ Verified" : "⏳ Pending"}
                  </span>
                  {user.role !== "admin" && (
                    <button className="btn-secondary" onClick={() => deleteUser(user._id)} style={{ fontSize: "12px", padding: "6px 10px" }}>Delete</button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
