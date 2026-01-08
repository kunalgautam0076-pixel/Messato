import { useNavigate } from "react-router-dom";
import "./Landing.css";
import Navbar from "../components/navbar"
import foodVideo from "../assets/3578-172488167_small.mp4"

const Landing = () => {
  const navigate = useNavigate();

  return (
    <>
    <Navbar/>
    <section className="video-hero">
      
      {/* Background Video */}
      <video
        className="bg-video"
        src={foodVideo}
        autoPlay
        loop
        muted
        playsInline
      />
      <div className="overlay"></div>
      <div className="hero-content">
        <h1>Messato</h1>
        <h2>India’s trusted home-style tiffin service</h2>
        <p>Fresh • Hygienic • Homemade food near you</p>


      <div className="role-box">
        <div className="card" onClick={() => navigate("/user-auth")}>
          👤
          <h3>Continue as User</h3>
          <p>Order fresh homemade food</p>
        </div>

        <div className="card" onClick={() => navigate("/vendor-auth")}>
          🏪
          <h3>Continue as Vendor</h3>
          <p>Sell your tiffin service</p>
        </div>
      </div>
    </div>
    <div className="scroll-down">Scroll down ⌄</div>

    </section>
    </>
  );
};

export default Landing;
