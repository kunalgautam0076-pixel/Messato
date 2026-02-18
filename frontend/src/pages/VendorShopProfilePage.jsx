import { useState } from "react";
import { useEffect } from "react";


import "./VendorShopProfilePage.css";
import API from "../utils/api";  // adjust path if needed

const steps = [
    //   "Vendor Profile",
    "Service Area",
    "Food Type",
    "FSSAI & Legal Documents",
    "Bank Details Setup"
];


const validateField = (name, value) => {
  let error = "";

  if (name === "shopName" && !value.trim()) {
    error = "Shop name is required";
  }

  if (name === "email") {
    if (!value.trim()) error = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(value))
      error = "Enter valid email address";
  }

  if (name === "mobile") {
    if (!value.trim()) error = "Mobile number is required";
    else if (!/^[6-9]\d{9}$/.test(value))
      error = "Enter valid 10-digit mobile number";
  }

  if (name === "accountNumber" && value && value.length < 8) {
    error = "Account number seems too short";
  }

  return error;
};


const onChange = (e) => {
  const { name, type, value, checked, files } = e.target;

  if (type === "file") {
    setForm({ ...form, [name]: files[0] });
    setUploadStatus({ ...uploadStatus, [name]: "success" });
  } else {
    const newValue = type === "checkbox" ? checked : value;

    setForm({
      ...form,
      [name]: newValue
    });

    // 🔥 real-time validation

    const error = validateField(name, newValue);
    setErrors(prev => ({
      ...prev,
      [name]: error
    }));
  }
};



const validateStep = () => {
  let newErrors = {};

  if (step === 0) {
    ["shopName", "email", "mobile"].forEach(field => {
      const error = validateField(field, form[field]);
      if (error) newErrors[field] = error;
    });
  }

  if (step === 3 && !form.fssaiCert) {
    newErrors.fssaiCert = "FSSAI certificate is required";
  }

  setErrors(newErrors);

  return Object.keys(newErrors).length === 0;
};

const UploadBox = ({ label, name, required, form, onChange, uploadStatus }) => {
    const file = form[name];

    return (
        <div className="upload-wrapper">
            <div className={`upload-box ${uploadStatus[name] ? "uploaded" : ""}`}>
                <span className="upload-text">
                    {file ? file.name : label}
                    {required && <span className="req">*</span>}
                </span>

                <span className="upload-action">
                    {file ? "Change" : "Upload file"}
                </span>

                <input type="file" name={name} onChange={onChange} />
            </div>

            {uploadStatus[name] && (
                <>
                    <div className="upload-success">
                        ✔ Document uploaded successfully
                    </div>
                    <div
                        className="view-doc"
                        onClick={() => window.open(URL.createObjectURL(file))}
                    >
                        View document
                    </div>
                </>
            )}
        </div>
    );
};


const VendorProfilePage = () => {
    const [step, setStep] = useState(0);
    const [popup, setPopup] = useState(false);
    // const [editMode, setEditMode] = useState(false);
    const [uploadStatus, setUploadStatus] = useState({});
    const [errors, setErrors] = useState({});

    // 
    const [location, setLocation] = useState("");
    const [town, setTown] = useState("");
    const [radius, setRadius] = useState("");
    const [loadingLocation, setLoadingLocation] = useState(false);

    const getLiveLocation = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported");
            return;
        }

        setLoadingLocation(true);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;

                // Reverse geocoding (FREE OpenStreetMap)
                const res = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
                );
                const data = await res.json();

                setLocation(data.display_name);
                setLoadingLocation(false);
            },
            () => {
                alert("Unable to fetch location");
                setLoadingLocation(false);
            }
        );
    };


    // 


    const [form, setForm] = useState({
        shopName: "",
        ownerName: "",
        email: "",
        mobile: "",
        experience: "",
        description: "",
        profileImage: null,

        town: "",
        radius: "",
        addressDoc: null,
        ownerId: null,

        pureVeg: false,
        jainFood: false,
        satvik: false,
        specialDiet: false,
        cuisine: "",
        onionGarlic: "",
        operatingDays: "",

        fssaiNumber: "",
        fssaiCert: null,
        gstCert: null,
        shopAct: null,

        accountHolder: "",
        bankName: "",
        accountNumber: "",
        ifsc: "",
        branch: ""
    });

    const onChange = (e) => {
        const { name, type, value, checked, files } = e.target;

        if (type === "file") {
            setForm({ ...form, [name]: files[0] });
            setUploadStatus({ ...uploadStatus, [name]: "success" });
        } else {
            setForm({
                ...form,
                [name]: type === "checkbox" ? checked : value
            });
        }
    };

    const validateStep = () => {
        let e = {};
        if (step === 0) {
            if (!form.shopName) e.shopName = true;
            if (!form.email) e.email = true;
            if (!form.mobile) e.mobile = true;
        }
        if (step === 3 && !form.fssaiCert) {
            e.fssaiCert = true;
        }
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const next = () => {
        if (!validateStep()) return;
        setStep(step + 1);
    };

    const back = () => setStep(step - 1);

const submitProfile = async () => {
  try {
    const token = localStorage.getItem("vendorToken");

    if (!token) {
      alert("Please login again");
      return;
    }

    const formData = new FormData();

    Object.keys(form).forEach((key) => {
      if (form[key] !== null && form[key] !== "") {
        formData.append(key, form[key]);
      }
    });

    formData.append("location", location || "");
    formData.append("town", town || "");
    formData.append("radius", radius || "");

    const res = await API.post("/vendor/profile", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    console.log("PROFILE SAVE RESPONSE:", res.data);

    // 🔥 UPDATE LOCAL STORAGE STATUS
    const vendor = JSON.parse(localStorage.getItem("vendor"));

    localStorage.setItem(
      "vendor",
      JSON.stringify({
        ...vendor,
        status: "pending"
      })
    );

    // 🔥 REDIRECT TO DASHBOARD ROOT
    window.location.href = "/vendor-dashboard";

  } catch (err) {
    console.error("PROFILE SAVE ERROR:", err.response?.data || err.message);
   alert(err.response?.data?.message || "Profile save failed");

  }
};


useEffect(() => {
  const loadProfile = async () => {
    try {
      const res = await API.get("/vendor/profile");

      if (res.data) {
        setForm({
          shopName: res.data.shop_name || "",
          ownerName: res.data.owner_name || "",
          email: res.data.email || "",
          mobile: res.data.mobile || "",
          experience: res.data.experience || "",
          description: res.data.description || "",

          pureVeg: !!res.data.pure_veg,
          jainFood: !!res.data.jain_food,
          satvik: !!res.data.satvik,
          specialDiet: !!res.data.special_diet,

          cuisine: res.data.cuisine || "",
          onionGarlic: res.data.onion_garlic || "",
          operatingDays: res.data.operating_days || "",

          fssaiNumber: res.data.fssai_number || "",

          accountHolder: res.data.account_holder || "",
          bankName: res.data.bank_name || "",
          accountNumber: res.data.account_number || "",
          ifsc: res.data.ifsc_code || "",
          branch: res.data.branch_name || "",
        });

        setTown(res.data.town || "");
        setRadius(res.data.service_radius || "");
        setLocation(res.data.location || "");
      }
    } catch (err) {
      console.log("Profile load failed");
    }
  };

  loadProfile();
}, []);






    
    return (
        <div className="vendor-profile-bg">
            <div className="vendor-profile-card">

            
                {/* HEADER */}
                <div className="profile-header">
                    <h4 className="step-indicator">
    Step {step + 1} of {steps.length} — {steps[step]}
</h4>
                    <h3 className="profile-title">Vendor Profile</h3>
                    <button className="back-btn right" onClick={back}>‹</button>
                </div>

                {/* STEP CONTENT BELOW */}
                {/* {step === 0 && ( ... )} */}



                {/* STEP 1 */}
                {step === 0 && (
                    <>
                        <input
  className={`form-input ${errors.shopName ? "error" : ""}`}
  name="shopName"
  value={form.shopName}
  placeholder="Mess / Kitchen Name*"
  onChange={onChange}
/>
{errors.shopName && <div className="error-text">{errors.shopName}</div>}

                        <input name="ownerName" placeholder="Owner / Manager Name" onChange={onChange} />
                        <input className={`form-input ${errors.email ? "error" : ""}`} name="email" placeholder="Email id*" onChange={onChange} />
                        <input className={`form-input ${errors.mobile ? "error" : ""}`} name="mobile" placeholder="Mobile Number*" onChange={onChange} />
                        <input name="experience" placeholder="Years of Experience (optional)" onChange={onChange} />
                        <textarea name="description" placeholder="Mess Description (short)*" onChange={onChange} />
                        <UploadBox
    label="Profile Image / Logo"
    name="profileImage"
    form={form}
    onChange={onChange}
    uploadStatus={uploadStatus}
/>

                    </>
                )}

                {/* STEP 2 */}
                {/* {step === 1 && (
          

                {/* STEP 2 — SERVICE AREA */}
                {step === 1 && (
                    <div className="service-area">

                        {/* Page Title */}
                        <p className="page-subtitle">Service Area</p>

                        <h2 className="service-title">Select Your Delivery Town</h2>
                        <p className="service-desc">
                            Find Nearby Mess & Home Kitchen <br />
                            within 1 – 2 km
                        </p>

                        {/* Current Location */}
                        <div className="current-location">
                            {/* <span>Hinjewadi, Pune -110045</span> */}

                            <div className="location-icons">
                                <button title="Detect location" onClick={getLiveLocation}>
    {loadingLocation ? "..." : "📍"}
</button>

                                <button title="Edit location">✎</button>
                            </div>
                        </div>

                        {/* Choose Town */}

                        <label className="section-label">CHOOSE YOUR TOWN</label>
                        <select
                            className="select-input"
                            value={town}
                            onChange={(e) => setTown(e.target.value)}
                        >
                            <option value="">Choose Town</option>
                            <option value="Pune">Pune</option>
                            <option value="Mumbai">Mumbai</option>
                            <option value="Nagpur">Nagpur</option>
                            <option value="Bangalore">Bangalore</option>
                        </select>

                        <select
                            className="select-input"
                            value={radius}
                            onChange={(e) => setRadius(e.target.value)}
                        >
                            <option value="">Service Radius</option>
                            <option value="1">1 km</option>
                            <option value="2">2 km</option>
                            <option value="3">3 km</option>
                            <option value="5">5 km</option>
                        </select>



                        {/* Documents Required */}
                        
                        <div className="documents-required">
                            <p className="documents-title">DOCUMENTS REQUIRED (ANY ONE)</p>

                            <label className="radio-item">
                                <input type="radio" name="docType" value="electricity" />
                                <span className="radio-text">ELECTRICITY BILL</span>
                            </label>

                            <label className="radio-item">
                                <input type="radio" name="docType" value="rent" />
                                <span className="radio-text">RENT AGREEMENT</span>
                            </label>

                            <label className="radio-item">
                                <input type="radio" name="docType" value="shopact" />
                                <span className="radio-text">SHOP ACT CERTIFICATE</span>
                            </label>
                        </div>



{/* ytuytuuhjjbjb */}





{/* gvhgvhv */}


                        {/* Upload Inputs */}
                       <UploadBox
    label="Documents"
    name="addressDoc"
    form={form}
    onChange={onChange}
    uploadStatus={uploadStatus}
/>

<UploadBox
    label="Owner ID Proof (Aadhaar / PAN)"
    name="ownerId"
    form={form}
    onChange={onChange}
    uploadStatus={uploadStatus}
/>

<UploadBox
    label="FSSAI Certificate"
    name="fssaiCert"
    required
    form={form}
    onChange={onChange}
    uploadStatus={uploadStatus}
/>

<UploadBox
    label="GST Certificate (if applicable)"
    name="gstCert"
    form={form}
    onChange={onChange}
    uploadStatus={uploadStatus}
/>

<UploadBox
    label="Shop Act License (optional)"
    name="shopAct"
    form={form}
    onChange={onChange}
    uploadStatus={uploadStatus}
/>


                        <UploadBox
    label="Owner ID Proof (Aadhaar / PAN)"
    name="ownerId"
    form={form}
    onChange={onChange}
    uploadStatus={uploadStatus}
/>

                    </div>
                )}


                {/* STEP 3 */}
                       {/* STEP 3 — FOOD TYPE */}
{step === 2 && (
    <div className="food-type-section">

        <div className="food-type-box">
            <p className="food-type-title">Food Type (Multi-select)</p>

            <label className="check-item">
                <input type="checkbox" name="pureVeg" onChange={onChange} />
                <span>PURE VEG</span>
            </label>

            <label className="check-item">
                <input type="checkbox" name="jainFood" onChange={onChange} />
                <span>JAIN FOOD</span>
            </label>

            <label className="check-item">
                <input type="checkbox" name="satvik" onChange={onChange} />
                <span>SATVIK</span>
            </label>

            <label className="check-item">
                <input type="checkbox" name="specialDiet" onChange={onChange} />
                <span>SPECIAL DIET (DIABETIC / LOW OIL / HIGH PROTEIN)</span>
            </label>
        </div>

        <div className="dropdown-input">
            <select name="cuisine" onChange={onChange}>
                <option value="">Cuisine Type</option>
                <option value="North Indian">North Indian</option>
                <option value="South Indian">South Indian</option>
                <option value="Maharashtrian">Maharashtrian</option>
                <option value="Punjabi">Punjabi</option>
                <option value="Gujarati">Gujarati</option>
            </select>
        </div>

        <div className="dropdown-input">
            <select name="onionGarlic" onChange={onChange}>
                <option value="">Uses Onion & Garlic? (Yes / No)</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
            </select>
        </div>

        <div className="dropdown-input">
            <select name="operatingDays" onChange={onChange}>
                <option value="">Operating Days</option>
                <option value="Everyday">Everyday</option>
                <option value="Monday - Friday">Monday – Friday</option>
                <option value="6 Days">6 Days</option>
                <option value="Weekends Only">Weekends Only</option>
            </select>
        </div>

    </div>
)}


{/*                 */}
                {/* STEP 4 */}
                {step === 3 && (
                    <>
                        <input name="fssaiNumber" placeholder="FSSAI Registration Number" onChange={onChange} />
                        <UploadBox
    label="FSSAI Certificate"
    name="fssaiCert"
    required
    form={form}
    onChange={onChange}
    uploadStatus={uploadStatus}
/>
                        <UploadBox
    label="GST Certificate (if applicable)"
    name="gstCert"
    form={form}
    onChange={onChange}
    uploadStatus={uploadStatus}
/>
                        <UploadBox
    label="Shop Act License (optional)"
    name="shopAct"
    form={form}
    onChange={onChange}
    uploadStatus={uploadStatus}
/>
                    </>
                )}

                {/* STEP 5 */}
               
                   {/* STEP 5 — BANK DETAILS */}
{step === 4 && (
    <>
        <input
            name="accountHolder"
            placeholder="Account Holder Name"
            value={form.accountHolder}
            onChange={onChange}
        />

        <input
            name="bankName"
            placeholder="Bank Name"
            value={form.bankName}
            onChange={onChange}
        />

        <input
            name="accountNumber"
            placeholder="Account Number"
            value={form.accountNumber}
            onChange={onChange}
        />

        <input
            name="ifsc"
            placeholder="IFSC Code"
            value={form.ifsc}
            onChange={onChange}
        />

        <input
            name="branch"
            placeholder="Branch Name"
            value={form.branch}
            onChange={onChange}
        />
    </>
)}
                {/* BUTTON */}
                {step < 4 ? (
                    <button className="main-btn" onClick={next}>
                        {step === 1 ? "CONTINUE" : "NEXT"}
                    </button>
                ) : (
                    <button className="main-btn" onClick={submitProfile}>DONE</button>
                )}
            </div>


            {/* POPUP */}
            {popup && (
                <div className="popup">
                    <div className="popup-card">
                        <h3>Profile Completed Successfully 🎉</h3>
                        <p>All required details and documents have been uploaded.</p>
                        <button onClick={() => setPopup(false)}>OK</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VendorProfilePage;