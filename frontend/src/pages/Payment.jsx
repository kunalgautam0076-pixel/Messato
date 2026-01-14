import "./Payment.css";

const Payment = () => {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  if (cart.length === 0) {
    return <h2 style={{ padding: 20 }}>No items to pay for</h2>;
  }

  const total = cart.reduce(
    (sum, item) => sum + (item.price || 0),
    0
  );

  const placeOrder = () => {
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    localStorage.setItem(
      "orders",
      JSON.stringify([...orders, ...cart])
    );
    localStorage.removeItem("cart");
    alert("✅ Order placed successfully!");
  };

  return (
    <div className="payment-page">
      <h2>Payment Method</h2>

      <div className="total-amount">
  <span>Total Amount</span>
  <span>₹{total}</span>


        <label>
          <input type="radio" name="pay" defaultChecked />
          Cash on Delivery
        </label>

        <label>
          <input type="radio" name="pay" />
          UPI / Card (Coming Soon)
        </label>

        <button onClick={placeOrder}>Pay & Place Order</button>
      </div>
    </div>
    
  );
};

export default Payment;
