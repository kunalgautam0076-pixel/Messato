// import { useNavigate } from "react-router-dom";
import "./Landing.css";
import Navbar from "../components/navbar"
import foodVideo from "../assets/3578-172488167_small.mp4"
import SearchBar from "../components/searchBar"

const Landing = () => {
  // const navigate = useNavigate();

  return (
    <>
    <Navbar/>
    <SearchBar/>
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


     </div>
    <div className="scroll-down">Scroll down ⌄</div>

    </section>
    </>
  );
};

export default Landing;
