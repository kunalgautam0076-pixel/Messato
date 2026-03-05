import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./AdminEarnings.css";

import {
FaMoneyBillWave,
FaPercent,
FaWallet,
FaChartLine,
FaCrown,
FaStore,
FaBoxOpen
} from "react-icons/fa";

export default function AdminEarnings() {

const [filter,setFilter] = useState("all");
const navigate = useNavigate();

const [data,setData] = useState(null);
const [page,setPage] = useState(1);

const rowsPerPage = 5;

const load = async () => {
try{
const res = await api.get(`/admin/earnings?filter=${filter}`);
setData(res.data);
}catch(err){
console.error("Earnings fetch error",err);
}
};

useEffect(()=>{
setPage(1);
load();
},[filter]);

if(!data) return <div className="loading">Loading Dashboard...</div>;

const s = data.summary;

const start = (page - 1) * rowsPerPage;
const end = start + rowsPerPage;

const paginatedData = data.vendorRevenue?.slice(start,end);

const totalPages = Math.ceil(data.vendorRevenue?.length / rowsPerPage);

return(

<div className="earnings-page">

<h1 className="dashboard-title">Admin Analytics</h1>
<p className="dashboard-subtitle">
Overview of your platform performance
</p>

{/* FILTER */}

<div className="date-filters">

<button
className={filter === "all" ? "active" : ""}
onClick={()=>setFilter("all")}
>
All Time
</button>

<button
className={filter === "today" ? "active" : ""}
onClick={()=>setFilter("today")}
>
Today
</button>

<button
className={filter === "month" ? "active" : ""}
onClick={()=>setFilter("month")}
>
This Month
</button>

</div>


{/* OVERVIEW */}

<div className="overview-grid">

<div className="overview-card">

<div className="icon-box revenue">
<FaMoneyBillWave/>
</div>

<div>
<h4>Total Revenue</h4>
<p>₹{Number(s.totalRevenue).toLocaleString("en-IN")}</p>
</div>

</div>



<div className="overview-card">

<div className="icon-box orders">
<FaBoxOpen/>
</div>

<div>
<h4>Total Orders</h4>
<p>{s.totalOrders}</p>
</div>

</div>



<div className="overview-card">

<div className="icon-box gst">
<FaPercent/>
</div>

<div>
<h4>Total GST</h4>
<p>₹{Number(s.totalGST).toLocaleString("en-IN")}</p>
</div>

</div>



<div className="overview-card">

<div className="icon-box vendor">
<FaWallet/>
</div>

<div>
<h4>Vendor Earnings</h4>
<p>₹{Number(s.vendorEarnings || 0).toLocaleString("en-IN")}</p>
</div>

</div>



<div className="overview-card">

<div className="icon-box admin">
<FaChartLine/>
</div>

<div>
<h4>Admin Commission</h4>
<p>₹{Number(s.adminProfit).toLocaleString("en-IN")}</p>
</div>

</div>

</div>



{/* TOP VENDORS */}

<div className="table-section">

<div className="table-card">

<h2><FaCrown/> Top Vendors</h2>

<table>

<thead>
<tr>
<th>Rank</th>
<th>Vendor</th>
<th>Orders</th>
<th>Revenue</th>
</tr>
</thead>

<tbody>

{data.vendorRanking?.map((v,i)=>(
<tr key={i}>
<td className="rank">#{i+1}</td>
<td><FaStore/> {v.shop_name}</td>
<td>{v.orders}</td>
<td className="money">
₹{Number(v.revenue).toLocaleString("en-IN")}
</td>
</tr>
))}

</tbody>

</table>

</div>

</div>



{/* VENDOR REVENUE */}

<div className="table-section">

<div className="table-card">

<h2>Vendor Revenue Breakdown</h2>

<table>

<thead>
<tr>
<th>Vendor</th>
<th>Orders</th>
<th>Total Revenue</th>
<th>Vendor Earnings</th>
<th>Admin Commission</th>
<th>Payment</th>
<th>Status</th>
</tr>
</thead>

<tbody>

{paginatedData && paginatedData.length > 0 ? (

paginatedData.map(v => (

<tr
key={v.vendor_id}
className="clickable-row"
onClick={()=>navigate(`/admin/vendor/${v.vendor_id}/orders`)}
>

<td>{v.shop_name}</td>

<td>{v.total_orders}</td>

<td className="money">
₹{Number(v.revenue).toLocaleString("en-IN")}
</td>

<td className="money">
₹{Number(v.vendor_earnings).toLocaleString("en-IN")}
</td>

<td className="money">
₹{Number(v.admin_commission).toLocaleString("en-IN")}
</td>

<td>
{v.payment_method === "COD" ? (
<span className="cod">COD</span>
) : (
<span className="online">Online</span>
)}
</td>

<td>
{v.payment_status === "Paid" ? (
<span className="paid">Paid</span>
) : (
<span className="pending">Pending</span>
)}
</td>

</tr>

))

) : (

<tr>
<td colSpan="7" className="no-data">
No orders found
</td>
</tr>

)}

</tbody>

</table>



{/* PAGINATION */}

<div className="pagination">

<button
disabled={page === 1}
onClick={() => setPage(page - 1)}
>
Prev
</button>

<span>
Page {page} of {totalPages}
</span>

<button
disabled={page === totalPages}
onClick={() => setPage(page + 1)}
>
Next
</button>

</div>

</div>

</div>

</div>

);
}