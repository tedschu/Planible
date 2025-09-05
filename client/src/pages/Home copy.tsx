import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import backgroundVillage from "../assets/images/background-village_small.webp";
import FanOutImages from "../components/homePage/FanOutImages";
import ScrollRevealSteps from "../components/homePage/ScrollRevealSteps";
import Footer from "../components/Footer";
import logo_light from "../assets/logo_white_font_small.png";
import CookiePopup from "../components/CookiePopup";
// import logo_dark from "../assets/logo_dark_font_small.png";
import TravelExploreIcon from "@mui/icons-material/TravelExplore";
import FeaturesExplainer from "../components/homePage/FeaturesExplainer";
import Testimonials from "../components/homePage/Testimonials";
import FAQ from "../components/homePage/FAQ";
// import michigan from "../assets/home_michigan.webp";
// import beachSunset from "../assets/images/homePage/sunset.webp";
import hawaii from "../assets/images/homePage/hawaii.webp";

function Home() {
  // const storedToken = localStorage.getItem("token");

  const { isLoggedIn, setUserInfo } = useAuth();
  const [showAlert] = useState(false);
  const [showCookieBanner, setShowCookieBanner] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (isLoggedIn) {
      getUserData();
    }

    // Check if user has already seen banner or opted out
    const hasSeenBanner = document.cookie.includes("cookie_banner_seen=true");
    const hasOptedOut = document.cookie.includes("analytics_optout=true");

    // Show banner only if they haven't seen it AND haven't opted out
    if (!hasSeenBanner && !hasOptedOut) {
      setShowCookieBanner(true);
    }
  }, []);

  const getUserData = async () => {
    try {
      const response = await fetch("/api/users/me", {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
          // Authorization: `Bearer ${storedToken}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setUserInfo({
          firstName: data.firstName,
          email: data.email,
          id: data.id,
        });
      }

      if (!response.ok) {
        console.log(data);
      }
    } catch (error) {
      console.error("error fetching user data:", error);
    }
  };

  const heroImage = document.querySelector(".heroImage");
  window.addEventListener("scroll", () => {
    const scrolled = window.pageYOffset;
    const zoomFactor = Math.min(1 + scrolled * 0.0002, 1.5);
    if (heroImage && heroImage instanceof HTMLElement) {
      heroImage.style.transform = `scale(${zoomFactor})`;
    }
  });

  return (
    <>
      <div className="homeContainer">
        <div className="homeHeroContainer">
          {/* <img src={backgroundVillage} alt="hero" className="heroImage" /> */}
          {/* <img src={hawaii} alt="hero" className="heroImage" /> */}

          <div className="homeHeroHeaderContainer">
            <div></div>
            {/* <h1 style={{ fontWeight: "bold", fontSize: "25px" }}>
              dandylion.ai
            </h1> */}
            <img src={logo_light} alt="" />
            {isLoggedIn ? (
              <button
                className="homeHeaderButton"
                onClick={() => navigate("/me")}
              >
                My plans
              </button>
            ) : (
              <button
                className="homeHeaderButton"
                onClick={() => navigate("/login")}
              >
                Log in
              </button>
            )}
          </div>

          <div className="homeHeroContentContainer">
            {/* <h2 className="heroText">
              Travel planning
              <br />
              that is
              <span className="heroBold"> so you</span>.
            </h2> */}

            <h1>Discover your next adventure in minutes </h1>
            <div className="homeHeroWrapper">
              <h2
                style={{
                  fontSize: "25px",
                  margin: "5px",
                  color: "white",
                  fontWeight: "normal",
                }}
              >
                Get a day-by-day itinerary built around your interests, budget,
                and travel style.
              </h2>
            </div>

            <div className="buttonContainer">
              <div className="formContainer">
                <button
                  className="getStarted"
                  onClick={() => navigate("/path")}
                >
                  Get started
                </button>
              </div>
            </div>
            {showAlert && (
              <div className="alert">
                <h3>Make sure you've added your name and email.</h3>
              </div>
            )}
          </div>
        </div>
        {/* <div className="divider"> t</div>

        {/* BOTTOM HALF / CONTENT SECTION */}
        <div className="homeBottomContainer">
          <div className="homeBottomContentContainer">
            <div className="homeBottomTextContainer">
              <TravelExploreIcon
                style={{ fill: "var(--brand-slate-light)", fontSize: "35px" }}
              />
              <h1>
                Skip the endless research with a personalized travel plan.
              </h1>
              <p>
                Most travelers spend{" "}
                <span style={{ fontStyle: "italic" }}>20+ hours</span> planning
                a single trip. Kind of takes the fun out of it, right? Whether
                you're stuck choosing a destination or know where you're going
                but need help with the details, we create a curated plan built
                around your travel style.
              </p>
              <br />
              <FanOutImages />
            </div>
            <FeaturesExplainer />

            <ScrollRevealSteps />

            <Testimonials />

            <FAQ />

            {/* <div className="homeBottomExampleContainer">
              <div className="homeBottomExampleContentContainer"></div>
            </div> */}

            <button
              onClick={() => navigate("/path")}
              className="next"
              style={{ margin: "20px 0" }}
            >
              Ready to get started?
            </button>
          </div>
          {/* todo: add conditional render for cookieBanner */}
          {showCookieBanner && (
            <CookiePopup setShowCookieBanner={setShowCookieBanner} />
          )}
          <Footer />
        </div>
      </div>
    </>
  );
}

export default Home;
