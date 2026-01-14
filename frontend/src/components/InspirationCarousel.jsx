import "./InspirationCarousel.css";

const inspirationItems = [
    {
        name:"Regular Veg Tiffin",
        image:
        "https://res.cloudinary.com/dioka4inb/image/upload/v1768240944/Indian_vegetarian_lunch_box_or_tiffin_made_up_of_stainless_steel_for_office_or_workplace_includes_dal_fry_gobi_masala_rice_with_chapati_and_salad___Premium_Photo_rx1aqk.jpg"
    },
    {
        name:"Home-Style Lunch",
        image:"https://res.cloudinary.com/dioka4inb/image/upload/v1768241486/download_2_sr1efa.jpg"
    },
     {
        name:"Simple Dal–Roti",
        image:"https://res.cloudinary.com/dioka4inb/image/upload/v1768242193/download_4_z02ljg.jpg"
    },
     {
        name:"Light Meal Tiffin",
        image:"https://res.cloudinary.com/dioka4inb/image/upload/v1768242115/download_3_j3odxv.jpg"
    },
     {
        name:"Deluxe Veg Tiffin ",
        image:"https://res.cloudinary.com/dioka4inb/image/upload/v1768241977/Good_Quality_Punjabi_Tiffin_Service_in_Surrey_wgq84d.jpg"
    },
     {
        name:"Diet Tiffin",
        image:"https://res.cloudinary.com/dioka4inb/image/upload/v1768241899/diet_xk8bbn.jpg"
    },
     {
        name:"Maharshtrian tiffin",
        image:"https://res.cloudinary.com/dioka4inb/image/upload/v1768241890/maharashtrian_cfwhjh.jpg"
    }

];
const InspirationCarousel = () => {
  return (
    <div className="inspiration-section">
      <h2>Inspiration for your first tiffin order</h2>

      <div className="inspiration-row">
        {inspirationItems.map((item) => (
          <div key={item.name} className="inspiration-item">
            <img src={item.image} alt={item.name} />
            <p>{item.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InspirationCarousel;