import { useEffect,useState } from "react";
import { FaMoneyBillWave,FaBox,FaPercent,FaStore,FaChartLine} from "react-icons/fa";
import { useParams } from "react-router-dom";   
import api from "../services/api";
import "./AdminVendorOrders.css";

export default function AdminVendorOrders(){

const { vendorId } = useParams();

const [data,setData] = useState(null);

/* ================= PAGINATION STATE ================= */

const [page,setPage] = useState(1);
const rowsPerPage =10;

useEffect(()=>{
load();
},[]);

const load = async () => {

const res = await api.get(`/admin/earnings/vendor/${vendorId}/orders`);

setData(res.data);

};

if(!data) return <div className="loading">Loading...</div>;

const s = data.summary;


/* ================= PAGINATION LOGIC ================= */

const start = (page - 1) * rowsPerPage;
const end = start + rowsPerPage;

const paginatedOrders = data.orders.slice(start,end);

const totalPages = Math.ceil(data.orders.length / rowsPerPage);


return(

<div className="vendor-orders-page">

<h1 className="vendor-title">
{data.vendorName}'s Orders
</h1>

{/* ================= SUMMARY ================= */}

<div className="vendor-summary">

<div className="summary-card revenue">
<div className="icon-box">
💰
</div>

<div className="card-info">
<span>Total Revenue</span>
<h3>₹{(s.revenue || 0).toLocaleString("en-IN")}</h3>
</div>
</div>


<div className="summary-card orders">
<div className="icon-box">
📦
</div>

<div className="card-info">
<span>Total Orders</span>
<h3>{s.totalOrders}</h3>
</div>
</div>


<div className="summary-card gst">
<div className="icon-box">
%
</div>

<div className="card-info">
<span>Total GST</span>
<h3>₹{(s.gst || 0).toLocaleString("en-IN")}</h3>
</div>
</div>


<div className="summary-card vendor">
<div className="icon-box">
🏪
</div>

<div className="card-info">
<span>Vendor Earnings</span>
<h3>₹{(s.vendorEarn || 0).toLocaleString("en-IN")}</h3>
</div>
</div>


<div className="summary-card admin">
<div className="icon-box">
📈
</div>

<div className="card-info">
<span>Admin Commission</span>
<h3>₹{(s.adminComm || 0).toLocaleString("en-IN")}</h3>
</div>
</div>

</div>


{/* ================= ORDERS TABLE ================= */}

<div className="orders-table-card">

<table>

<thead>

<tr>
<th>Order ID</th>
<th>Customer</th>
<th>Total</th>
<th>GST</th>
<th>Vendor Earn</th>
<th>Admin Commission</th>
<th>Payment</th>
<th>Status</th>
<th>Date</th>
</tr>

</thead>

<tbody>

{paginatedOrders.map(o => (

<tr key={o.order_id}>

<td>#{o.order_id}</td>

<td>{o.customer_name}</td>

<td className="money">
₹{Number(o.total_amount).toLocaleString("en-IN")}
</td>

<td>₹{o.gst_amount}</td>

<td>₹{o.vendor_earning}</td>

<td>₹{o.admin_commission}</td>

<td>
<span className={
o.payment_method === "COD"
? "cod"
: "online"
}>
{o.payment_method}
</span>
</td>

<td>
<span className={
o.payment_status === "Paid"
? "paid"
: "pending"
}>
{o.payment_status}
</span>
</td>

<td>
{new Date(o.created_at).toLocaleDateString()}
</td>

</tr>

))}

</tbody>

</table>


{/* ================= PAGINATION ================= */}

<div className="pagination">

<button
disabled={page === 1}
onClick={()=>setPage(page - 1)}
>
Prev
</button>

<span>
Page {page} of {totalPages}
</span>

<button
disabled={page === totalPages}
onClick={()=>setPage(page + 1)}
>
Next
</button>

</div>


</div>

</div>

);

}