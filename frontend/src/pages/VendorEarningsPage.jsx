

import "./VendorEarningsPage.css";

const VendorEarningsPage = () => {
  // later this data will come from backend
  const earnings = {
    today: 2400,
    weekly: 15800,
    monthly: 62000,
    pending: 1800
  };

  return (
    <div className="vendor-earnings-page">
      <h2>My Earnings</h2>

      <div className="vendor-earnings-grid">
        <div className="vendor-earnings-card">
          <h4>Today</h4>
          <p>₹ {earnings.today}</p>
        </div>

        <div className="vendor-earnings-card">
          <h4>This Week</h4>
          <p>₹ {earnings.weekly}</p>
        </div>

        <div className="vendor-earnings-card">
          <h4>This Month</h4>
          <p>₹ {earnings.monthly}</p>
        </div>

        <div className="vendor-earnings-card pending">
          <h4>Pending Amount</h4>
          <p>₹ {earnings.pending}</p>
        </div>
      </div>
    </div>
  );
};

export default VendorEarningsPage;
