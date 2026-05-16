import { useEffect, useMemo, useState } from "react";
import { Check, CreditCard, Pizza, RefreshCw, ShoppingBag, Sparkles } from "lucide-react";
import { api } from "../api/client.js";

const steps = [
  ["base", "Choose a base"],
  ["sauce", "Choose a sauce"],
  ["cheese", "Choose cheese"],
  ["veggie", "Add veggies"],
  ["meat", "Add meat"]
];

export default function UserDashboard() {
  const [varieties, setVarieties] = useState({});
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState({ veggie: [], meat: [] });
  const [message, setMessage] = useState("");
  const [paying, setPaying] = useState(false);
  const [testPayment, setTestPayment] = useState(null);
  const selectedIds = useMemo(() => Object.values(selected).flat().filter(Boolean), [selected]);
  const selectedCount = selectedIds.length;

  useEffect(() => {
    load();
    const interval = setInterval(loadOrders, 8000);
    return () => clearInterval(interval);
  }, []);

  async function load() {
    try {
      const [inventoryData, orderData] = await Promise.all([api("/inventory/available"), api("/orders/mine")]);
      setVarieties(inventoryData.varieties);
      setOrders(orderData.orders);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function loadOrders() {
    const data = await api("/orders/mine");
    setOrders(data.orders);
  }

  function choose(category, id) {
    if (category === "veggie" || category === "meat") {
      setSelected((current) => ({
        ...current,
        [category]: current[category].includes(id)
          ? current[category].filter((itemId) => itemId !== id)
          : [...current[category], id]
      }));
      return;
    }
    setSelected((current) => ({ ...current, [category]: id }));
  }

  async function checkout() {
    setMessage("");
    if (!selected.base || !selected.sauce || !selected.cheese) {
      setMessage("Pick a base, sauce and cheese before payment.");
      return;
    }

    setPaying(true);
    setMessage("Opening payment...");
    try {
      const paymentOrder = await api("/payments/create-order", {
        method: "POST",
        body: JSON.stringify({ itemIds: selectedIds })
      });

      if (paymentOrder.mock || !window.Razorpay) {
        setTestPayment(paymentOrder.order);
        setMessage("Razorpay test keys are missing. Use dummy Success to confirm.");
        return;
      }

      const checkout = new window.Razorpay({
        key: paymentOrder.keyId,
        amount: paymentOrder.order.amount,
        currency: "INR",
        name: "Pizza Craft",
        description: "Custom pizza",
        order_id: paymentOrder.order.id,
        handler: async (response) => {
          setPaying(true);
          await confirmOrder({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature
          });
          setPaying(false);
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
            setMessage("Payment was closed before completion.");
          }
        },
        theme: { color: "#c9452c" }
      });
      checkout.open();
    } catch (error) {
      setMessage(error.message);
      setPaying(false);
    }
  }

  async function confirmOrder(payment) {
    const verify = await api("/payments/verify", { method: "POST", body: JSON.stringify(payment) });
    if (!verify.verified) throw new Error("Payment verification failed");
    await api("/orders", { method: "POST", body: JSON.stringify({ itemIds: selectedIds, payment }) });
    setSelected({ veggie: [], meat: [] });
    setMessage("Payment successful. Order placed and confirmed.");
    await load();
  }

  async function confirmTestPayment() {
    if (!testPayment) return;
    setPaying(true);
    setMessage("Confirming test payment...");
    try {
      const paymentOrder = await api("/payments/create-order", {
        method: "POST",
        body: JSON.stringify({ itemIds: selectedIds })
      });
      await confirmOrder({
        razorpayOrderId: paymentOrder.order.id,
        razorpayPaymentId: "mock_payment_success",
        mockSuccess: true
      });
      setTestPayment(null);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setPaying(false);
    }
  }

  return (
    <main className="dashboard-grid">
      <section className="panel wide">
        <div className="section-title">
          <div><ShoppingBag size={20} /></div>
          <div>
            <h2>Build your pizza</h2>
            <p>Choose your crust, sauce, cheese and toppings.</p>
          </div>
          <span className="counter-chip"><Sparkles size={14} /> {selectedCount} selected</span>
        </div>
        {steps.map(([category, title]) => (
          <div className="builder-step" key={category}>
            <h3>{title}</h3>
            <div className="option-grid">
              {(varieties[category] || []).map((item) => {
                const active = Array.isArray(selected[category]) ? selected[category].includes(item._id) : selected[category] === item._id;
                return (
                  <button key={item._id} className={`option-card ${active ? "selected" : ""}`} onClick={() => choose(category, item._id)}>
                    <img src={item.imageUrl || "/pizza-placeholder.svg"} alt={item.name} onError={(event) => { event.currentTarget.src = "/pizza-placeholder.svg"; }} />
                    <span>{item.name}</span>
                    <small>{item.stock} left</small>
                    {active && <Check size={16} />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <button className="primary checkout" type="button" onClick={checkout} disabled={paying}>
          <CreditCard size={18} /> {paying ? "Processing..." : "Pay and place order"}
        </button>
        {message && <p className="message">{message}</p>}
      </section>
      {testPayment && (
        <div className="payment-modal" role="dialog" aria-modal="true">
          <div className="payment-box">
            <div className="section-title">
              <div><CreditCard size={20} /></div>
              <div>
                <h2>Test Payment</h2>
                <p>Razorpay test keys are not set, so use dummy success.</p>
              </div>
            </div>
            <strong>Amount: Rs. {testPayment.amount / 100}</strong>
            <div className="payment-actions">
              <button className="link-button" type="button" onClick={() => setTestPayment(null)}>Cancel</button>
              <button className="primary" type="button" onClick={confirmTestPayment} disabled={paying}>
                <CreditCard size={18} /> {paying ? "Processing..." : "Success"}
              </button>
            </div>
          </div>
        </div>
      )}
      <section className="panel">
        <div className="section-title">
          <div><RefreshCw size={20} /></div>
          <div>
            <h2>Your orders</h2>
            <p>Status refreshes automatically.</p>
          </div>
        </div>
        <div className="order-list">
          {orders.map((order) => (
            <article className="order-card" key={order._id}>
              <div className="order-head">
                <strong><Pizza size={16} /> Rs. {order.amount}</strong>
                <span className="status">{order.status}</span>
              </div>
              <small>{order.items.map((item) => item.name).join(", ")}</small>
            </article>
          ))}
          {!orders.length && <p className="muted">No orders yet.</p>}
        </div>
      </section>
    </main>
  );
}
