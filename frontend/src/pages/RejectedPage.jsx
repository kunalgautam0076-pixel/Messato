import { Link } from "react-router-dom";

const RejectedPage = ({ reason }) => {
  return (
    <div className="status-page rejected">
      <h2>❌ Profile Rejected</h2>
      <p><strong>Reason:</strong> {reason}</p>

      <Link to="/vendor-dashboard/shop-profile">
        <button className="reapply-btn">Fix & Reapply</button>
      </Link>
    </div>
  );
};

export default RejectedPage;
