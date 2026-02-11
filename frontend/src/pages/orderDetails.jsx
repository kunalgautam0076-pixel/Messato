  import { useParams, useNavigate } from "react-router-dom";
    import { useEffect, useState } from "react";
    import Navbar from "../components/navbar";
    import Footer from "../components/footer";
    import "./OrderDetails.css";

  const OrderDetails = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      const fetchOrderDetails = async () => {
        try {
          const token = localStorage.getItem("token");

          const res = await fetch(
            `http://localhost:5000/api/orders/${orderId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!res.ok) {
            throw new Error("Order not found");
          }

          const data = await res.json();
          setOrder(data);
        } catch (err) {
          console.error(err);
          alert("Unable to load order details");
          navigate("/my-orders");
        } finally {
          setLoading(false);
        }
      };

      fetchOrderDetails();
    }, [orderId, navigate]);

    if (loading) return <p className="center">Loading order details...</p>;
    if (!order) return null;

    return (
      <div>
        <Navbar />

        <div className="order-details-container">
          <h2>📦 Order Details</h2>

          <div className="details-card">
            <p><strong>Order ID:</strong> #{order.id}</p>
            <p><strong>Status:</strong> {order.status}</p>
            <p><strong>Payment:</strong> {order.payment_status}</p>
            <p><strong>Total Amount:</strong> ₹{order.total_amount}</p>
            <p><strong>Meal Time:</strong> {order.meal_time}</p>
            <p><strong>Address:</strong> {order.address}</p>

            <hr />

            <h4>🍱 Items</h4>
            <ul>
              {order.items?.map((item, i) => (
                <li key={i}>
                  {item.name} × {item.quantity}
                </li>
              ))}
            </ul>

            <hr />

            <h4>🧑‍🍳 Vendor</h4>
            <p>{order.vendor_name}</p>
            <p>{order.tiffin_name}</p>

            <button className="back-btn" onClick={() => navigate("/my-orders")}>
            Back to My Orders
            </button>
          </div>
        </div>

        <Footer />
      </div>
    );
  };

  export default OrderDetails;
