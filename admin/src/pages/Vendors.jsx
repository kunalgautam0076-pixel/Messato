import { useEffect, useState } from "react";
import API from "../services/api";
import "./Vendors.css";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { FiList, FiEye } from "react-icons/fi";
import { useNavigate } from "react-router-dom";











const downloadVendorPDF = async (vendor) => {
  try {
    const doc = new jsPDF("p", "mm", "a4");
    let y = 20;

    /* ======================
       PROFILE HEADER CARD
    ====================== */


    

    // Card background
// ===== PROFILE IMAGE (FIXED & GUARANTEED) =====
let imageLoaded = false;

if (vendor.profile_image) {
  try {
    const imgUrl = fileUrl(vendor.profile_image);

    const response = await fetch(imgUrl, { mode: "cors" });
    const blob = await response.blob();

    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

    const format = base64.includes("png") ? "PNG" : "JPEG";

    doc.addImage(base64, format, 18, 18, 34, 34);
    imageLoaded = true;
  } catch (err) {
    console.warn("Image failed, fallback avatar");
  }
}

if (!imageLoaded) {
  doc.setFillColor(200, 215, 255);
  doc.circle(35, 35, 17, "F");
  doc.setFontSize(20);
  doc.setTextColor(30, 64, 175);
  doc.text(
    (vendor.shop_name || "V")[0].toUpperCase(),
    31,
    41
  );
}


    // Text info
    doc.setFontSize(18);
    doc.setTextColor(17, 24, 39);
    doc.text(vendor.shop_name || "Vendor Name", 55, 25);

    doc.setFontSize(12);
    doc.setTextColor(90);
    doc.text(`Owner: ${vendor.owner_name || "-"}`, 55, 32);

    // Status
    doc.setTextColor(0);
    doc.text(`Status: ${vendor.status || "-"}`, 55, 39);

    y = 60;

    /* ======================
       BASIC DETAILS
    ====================== */
    autoTable(doc, {
      startY: y,
      head: [["Field", "Value"]],
      body: [
        ["Email", vendor.email || "-"],
        ["Phone", vendor.phone || "-"],
        ["Experience", vendor.experience || "-"],
        ["Description", vendor.description || "-"],
        ["Location", vendor.location || "-"],
        ["Town", vendor.town || "-"],
        ["Service Radius", `${vendor.service_radius || "-"} km`],
      ],
    });

    y = doc.lastAutoTable.finalY + 8;

    /* ======================
       FOOD & MEALS
    ====================== */
    autoTable(doc, {
      startY: y,
      head: [["Category", "Details"]],
      body: [
        ["Cuisine", vendor.cuisine || "-"],
        ["Onion / Garlic", vendor.onion_garlic || "-"],
        ["Operating Days", vendor.operating_days || "-"],
        ["Breakfast", vendor.breakfast ? "Yes" : "No"],
        ["Lunch", vendor.lunch ? "Yes" : "No"],
        ["Dinner", vendor.dinner ? "Yes" : "No"],
      ],
    });

    y = doc.lastAutoTable.finalY + 8;

    /* ======================
       BANK DETAILS
    ====================== */
    autoTable(doc, {
      startY: y,
      head: [["Bank Field", "Value"]],
      body: [
        ["Account Holder", vendor.account_holder || "-"],
        ["Bank Name", vendor.bank_name || "-"],
        ["Account Number", vendor.account_number || "-"],
        ["IFSC", vendor.ifsc_code || "-"],
        ["Branch", vendor.branch_name || "-"],
      ],
    });

    /* ======================
       SAVE
    ====================== */
    doc.save(`${vendor.shop_name || "vendor"}_profile.pdf`);
  } catch (err) {
    console.error("PDF FAILED:", err);
    alert("PDF download failed");
  }
};





const Vendors = () => {
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  // 🔹 suspend reason states
  const [showReason, setShowReason] = useState(false);
  const [reason, setReason] = useState("");
  const [previewDoc, setPreviewDoc] = useState(null);

  const [previewName, setPreviewName] = useState("");
  const [zoom, setZoom] = useState(1);

  const [menus, setMenus] = useState([]);
  const [showMenus, setShowMenus] = useState(false);


const navigate = useNavigate();




  const updatePrice = (id, value) => {
  setMenus(prev =>
    prev.map(m =>
      m.id === id ? { ...m, price: value } : m
    )
  );
};

const savePrice = async (menuId) => {
  const menu = menus.find(m => m.id === menuId);

  await API.put(`/admin/menus/${menuId}/price`, {
    price: menu.price,
  });

  alert("Price updated");
};



const downloadFile = async (url) => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();

    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = blobUrl;
    link.download = url.split("/").pop() || "document";
    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  } catch (err) {
    alert("Download failed");
    console.error(err);
  }
};


const isPdf = (url) => {
  return url?.toLowerCase().endsWith(".pdf");
};

const openPreview = (url, name) => {
  setPreviewDoc(url);
  setPreviewName(name);
  setZoom(1); // reset zoom every time
};



const openMenus = (vendor) => {
  if (!vendor?.id) {
    alert("Vendor ID missing");
    return;
  }

  navigate(`/admin/vendors/${vendor.id}/menus`);
};




  // ✅ ADD: helper for files (DOCUMENT IMAGES FIX)
  // ✅ FILE URL RESOLVER (Cloudinary + Local support)
const fileUrl = (path) => {
  if (!path) return null;

  // Already full URL (Cloudinary, S3, etc.)
  if (
    path.startsWith("http://") ||
    path.startsWith("https://")
  ) {
    return path;
  }

  // Local upload (backend static folder)
  return `http://localhost:5000/${path}`;
};


  /* =========================
     FETCH VENDORS
  ========================= */
  const fetchVendors = async () => {
    try {
      const res = await API.get("/admin/vendors", {
        params: { q: search },
      });

      // ✅ normalize id (VERY IMPORTANT)
      const safeData = res.data.map((v) => ({
        ...v,
        id: v.id ?? v.vendor_id,
      }));

      setVendors(safeData);
    } catch (err) {
      console.error("Vendor fetch failed", err);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, [search]);

  /* =========================
     OPEN DETAILS
  ========================= */
  const openDetails = async (vendor) => {
    if (!vendor?.id) {
      alert("Vendor ID missing. Please refresh.");
      return;
    }

    try {
      const res = await API.get(`/admin/vendors/${vendor.id}`);

      // ✅ normalize id AGAIN for safety
      setSelected({
        ...res.data,
        id: res.data.vendor_id ?? vendor.id,
      });
    } catch (err) {
      console.error("Vendor detail error", err);
    }
  };

  
  /* =========================
     APPROVE VENDOR
  ========================= */
  const approveVendor = async () => {
    if (!selected?.id) {
      alert("Vendor ID missing. Please refresh.");
      return;
    }

    try {
      await API.put(`/admin/vendors/${selected.id}/status`, {
        status: "approved",
      });

      setSelected(null);
      fetchVendors();
    } catch (err) {
      console.error("Approve failed", err);
    }
  };

  /* =========================
     REJECT / SUSPEND VENDOR
  ========================= */
  const confirmSuspend = async () => {
    if (!selected?.id) {
      alert("Vendor ID missing. Please refresh.");
      return;
    }

    if (!reason.trim()) {
      alert("Please enter suspend reason");
      return;
    }

    try {
      await API.put(`/admin/vendors/${selected.id}/status`, {
        status: "rejected",
        reason: reason,
      });

      setShowReason(false);
      setReason("");
      setSelected(null);
      fetchVendors();
    } catch (err) {
      console.error("Reject failed", err);
    }
  };
  const getImageUrl = (path) => {
  if (!path) return null;

  // Cloudinary or external URL
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  // Local upload
  return `http://localhost:5000/${path}`;
};





  return (
    <div className="vendors-page">
      <h2>Vendor Management</h2>
      <p className="subtitle">
        Manage and monitor mess partners on the platform
      </p>

      <input
        className="search"
        placeholder="Search vendors by name, owner or city..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="vendor-list">
        {vendors.map((v) => (
  <div className="vendor-card hover-card" key={v.id}>

    <div className="vc-name">
      <strong>{v.shop_name}</strong>
      <span>{v.owner_name}</span>
    </div>

    <div className="vc-col">
      <span className="label">Status</span>
      <span className={`value ${v.status}`}>{v.status}</span>
    </div>

    <div className="vc-col">
      <span className="label">Contact</span>
      <span className="value">{v.phone}</span>
    </div>

    <div className="vc-col">
      <span className="label">Location</span>
      <span className="value">{v.location || "-"}</span>
    </div>

    <div className="vc-col">
      <span className="label">Menus</span>
      <span className="value">{v.menu_count || 0}</span>
    </div>

    {/* ✅ ACTIONS */}
    <div className="vc-action row-actions">
 <button
  type="button"
  className="action-link"
  onClick={() => openMenus(v)}
>
  <FiList />
  <span>Menus</span>
</button>


  <button className="action-link" onClick={() => openDetails(v)}>
    <FiEye />
    <span>Details</span>
  </button>
</div>



  </div>
))}

      </div>


      {/* ================= DRAWER ================= */}
      {selected && (
        <div className="drawer-overlay" onClick={() => setSelected(null)}>
          <div className="drawer" onClick={(e) => e.stopPropagation()}>
            <h3>Vendor Details</h3>

            {/* BASIC INFO */}
           <div className="vd-header">
  <div className="avatar">
    {selected.profile_image ? (
      <img
        src={fileUrl(selected.profile_image)}
        alt={selected.shop_name}
      />
    ) : (
      <span>{selected.shop_name?.[0]}</span>
    )}
  </div>

  <div className="vd-basic">
    <div className="vd-title-row">
      <strong>{selected.shop_name}</strong>

      {/* STATUS BADGE */}
      <span className={`status-badge ${selected.status}`}>
        {selected.status}
      </span>
    </div>

    <p>{selected.owner_name}</p>
  </div>
</div>

            <p><b>Email:</b> {selected.email || "-"}</p>
            <p><b>Phone:</b> {selected.phone || "-"}</p>
            <p><b>Experience:</b> {selected.experience || "-"}</p>
            <p><b>Description:</b> {selected.description || "-"}</p>

            {/* SERVICE AREA */}
            <hr />
            <h4>Service Area</h4>
            <p><b>Location:</b> {selected.location || "-"}</p>
            <p><b>Town:</b> {selected.town || "-"}</p>
            <p><b>Radius:</b> {selected.service_radius || "-"} km</p>

            {/* FOOD TYPE */}
            <hr />
            <h4>Food Preferences</h4>
            <ul className="food-tags">
              {selected.pure_veg && <li>🌱 Pure Veg</li>}
              {selected.jain_food && <li>🥗 Jain</li>}
              {selected.satvik && <li>🧘 Satvik</li>}
              {selected.special_diet && <li>💪 Special Diet</li>}
            </ul>
            <p><b>Cuisine:</b> {selected.cuisine || "-"}</p>
            <p><b>Onion / Garlic:</b> {selected.onion_garlic || "-"}</p>
            <p><b>Operating Days:</b> {selected.operating_days || "-"}</p>

            {/* MEALS */}
            <hr />
            <h4>Meals Availability</h4>
            <p>Breakfast: {selected.breakfast ? "Yes" : "No"}</p>
            <p>Lunch: {selected.lunch ? "Yes" : "No"}</p>
            <p>Dinner: {selected.dinner ? "Yes" : "No"}</p>

 {/* DOCUMENTS */}
{/* DOCUMENTS */}
{/* DOCUMENTS */}
<hr />
<h4>Documents</h4>

<div className="documents-box">
  <div className="doc-list">

    {selected.profile_image && (
      <div className="doc-row">
        <span>Profile Image</span>
        <button
          onClick={() =>
            openPreview(
              fileUrl(selected.profile_image),
              "Profile Image"
            )
          }
        >
          View Document
        </button>
      </div>
    )}

    {selected.fssai_certificate && (
      <div className="doc-row">
        <span>FSSAI Certificate</span>
        <button
          onClick={() =>
            openPreview(
              fileUrl(selected.fssai_certificate),
              "FSSAI Certificate"
            )
          }
        >
          View Document
        </button>
      </div>
    )}

    {selected.gst_certificate && (
      <div className="doc-row">
        <span>GST Certificate</span>
        <button
          onClick={() =>
            openPreview(
              fileUrl(selected.gst_certificate),
              "GST Certificate"
            )
          }
        >
          View Document
        </button>
      </div>
    )}

    {selected.shop_act_license && (
      <div className="doc-row">
        <span>Shop Act License</span>
        <button
          onClick={() =>
            openPreview(
              fileUrl(selected.shop_act_license),
              "Shop Act License"
            )
          }
        >
          View Document
        </button>
      </div>
    )}

  </div>
</div>


{/* ============ DOCUMENT PREVIEW MODAL ============ */}
{/* ============ DOCUMENT PREVIEW MODAL ============ */}


{showMenus && (
  <div className="drawer-overlay">
    <div className="drawer">
      <h3>Vendor Menus</h3>

      {menus.map(menu => (
        <div key={menu.id} className="menu-card">
          <h4>{menu.name}</h4>
          <p>Category: {menu.category}</p>
          <p>Type: {menu.food_type}</p>

          <input
            type="number"
            value={menu.price}
            onChange={(e) =>
              updatePrice(menu.id, e.target.value)
            }
          />

          <button onClick={() => savePrice(menu.id)}>
            Save Price
          </button>
        </div>
      ))}

      <button onClick={() => setShowMenus(false)}>
        Close
      </button>
    </div>
  </div>
)}



{/* ============ DOCUMENT PREVIEW MODAL ============ */}
{previewDoc && (
  <div
    className="preview-overlay"
    onClick={() => setPreviewDoc(null)}
  >
    <div
      className="preview-modal"
      onClick={(e) => e.stopPropagation()}
    >
      {/* HEADER */}
      <div className="preview-header">
        <button
          className="preview-download"
          onClick={() => downloadFile(previewDoc)}
        >
          ⬇ Download
        </button>

        <div className="preview-title">
          {previewName}
        </div>

        <button
          className="preview-close"
          onClick={() => setPreviewDoc(null)}
        >
          ✕
        </button>
      </div>

      {/* ZOOM CONTROLS (IMAGES ONLY) */}
      {!isPdf(previewDoc) && (
        <div className="zoom-controls">
          <button onClick={() => setZoom(z => Math.min(z + 0.2, 3))}>➕</button>
          <button onClick={() => setZoom(z => Math.max(z - 0.2, 0.5))}>➖</button>
          <button onClick={() => setZoom(1)}>Reset</button>
        </div>
      )}

      {/* CONTENT */}
      <div className="preview-content">
        {isPdf(previewDoc) ? (
          <iframe src={previewDoc} title={previewName} />
        ) : (
          <img
            src={previewDoc}
            alt={previewName}
            style={{ transform: `scale(${zoom})` }}
          />
        )}
      </div>
    </div>
  </div>

  
)}

            {/* BANK DETAILS */}
            <hr />
            <h4>Bank Details</h4>
            <p><b>Account Holder:</b> {selected.account_holder || "-"}</p>
            <p><b>Bank:</b> {selected.bank_name || "-"}</p>
            <p><b>Account No:</b> {selected.account_number || "-"}</p>
            <p><b>IFSC:</b> {selected.ifsc_code || "-"}</p>
            <p><b>Branch:</b> {selected.branch_name || "-"}</p>

            {/* REJECT REASON */}
            {selected.status === "rejected" && selected.reject_reason && (
              <div className="reject-reason">
                <b>Suspend Reason</b>
                <p>{selected.reject_reason}</p>
              </div>
            )}

            {/* ACTION BUTTONS */}
            {selected.status !== "approved" && (
              <button className="approve-btn" onClick={approveVendor}>
                Approve Vendor
              </button>
            )}

            {selected.status !== "rejected" && (
              <button
                className="danger"
                onClick={() => {
                  setReason("");
                  setShowReason(true);
                }}
              >
                Suspend Vendor
              </button>
            )}

            <button
  className="approve-btn"
  onClick={() => downloadVendorPDF(selected)}
>
  ⬇ Download Vendor Profile (PDF)
</button>


            <button className="close" onClick={() => setSelected(null)}>
              Close
            </button>

            
          </div>
        </div>
      )}

      {/* ============ SUSPEND MODAL ============ */}
      {showReason && (
        <div className="drawer-overlay">
          <div className="reason-modal">
            <h4>Suspend Vendor</h4>

            <textarea
              placeholder="Enter suspend reason..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />

            <div className="reason-actions">
              <button className="close" onClick={() => setShowReason(false)}>
                Cancel
              </button>

              <button className="danger" onClick={confirmSuspend}>
                Confirm Suspend
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};




export default Vendors;
