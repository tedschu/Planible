import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import FanOutImages from "../components/homePage/FanOutImages";
import ScrollRevealSteps from "../components/homePage/ScrollRevealSteps";
import Footer from "../components/Footer";
import CookiePopup from "../components/CookiePopup";
import TravelExploreIcon from "@mui/icons-material/TravelExplore";
import FeaturesExplainer from "../components/homePage/FeaturesExplainer";
import Testimonials from "../components/homePage/Testimonials";
import FAQ from "../components/homePage/FAQ";
import planibleLogo from "../assets/logos/planible_logo_dark_small.webp";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import hero1 from "../assets/images/homePage/hero-1-2.webp";
import hero2 from "../assets/images/homePage/hero-2.webp";
import hero3 from "../assets/images/homePage/hero-3.webp";
// import paperAirplane from "../assets/logos/airplane.webp";
// import airplaneTrail from "../assets/images/homePage/airplane_trail.webp";
import { useQuestionsResponses } from "../contexts/QuestionsResponsesContext";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

function Home() {
  const { isLoggedIn, setUserInfo } = useAuth();
  const [showCookieBanner, setShowCookieBanner] = useState(false);
  const {
    setUnknownDestinationData,
    setKnownDestinationData,
    knownDestinationData,
    unknownDestinationData,
    setCurrentStep,
  } = useQuestionsResponses();
  const [departure, setDeparture] = useState("");
  const [showNavButtons, setShowNavButtons] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (isLoggedIn) {
      getUserData();
    }

    // Check if user has already seen banner or opted out
    const hasSeenBanner = document.cookie.includes("cookie_banner_seen=true");
    const hasOptedOut = document.cookie.includes("analytics_consent=false");

    // Show banner only if they haven't seen it AND haven't opted out
    if (!hasSeenBanner && !hasOptedOut) {
      setShowCookieBanner(true);
    }
  }, []);

  useEffect(() => {
    setTimeout(() => {
      const heroImg = document.querySelector(".heroImg");
      if (heroImg) {
        heroImg.classList.add("animate");
      }
    }, 50);

    setTimeout(() => {
      const heroImg2 = document.querySelector(".heroImg2");
      if (heroImg2) {
        heroImg2.classList.add("animate");
      }
    }, 150);

    setTimeout(() => {
      const heroImg3 = document.querySelector(".heroImg3");
      if (heroImg3) {
        heroImg3.classList.add("animate");
      }
    }, 200);

    setTimeout(() => {
      const paperAirplane = document.querySelector(".airplaneTrail");
      if (paperAirplane) {
        paperAirplane.classList.add("animate");
      }
    }, 500);
  }, []);

  const setFormValues = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target;
    // const key = name as keyof typeof knownDestinationData;
    // const tempObj = { ...knownDestinationData, [key]: value };
    // setKnownDestinationData(tempObj);
    setDeparture(value);
    if (value.length > 1) {
      setShowNavButtons(true);
    } else {
      setShowNavButtons(false);
    }
  };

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
        setUserInfo(data);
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

  const handleKnownClick = () => {
    const tempObj = { ...knownDestinationData, departingFrom: departure };
    setKnownDestinationData(tempObj);
    setCurrentStep(1);
    navigate("/build-plan");
  };

  const handleUnknownClick = () => {
    const tempObj = { ...unknownDestinationData, departingFrom: departure };
    setUnknownDestinationData(tempObj);
    setCurrentStep(1);
    navigate("/find-destination");
  };

  return (
    <>
      <div className="homeContainer">
        {/* Wrapper container for hero banner divs */}
        <div className="homeHeroHeaderContainer">
          <div></div>
          <img src={planibleLogo} alt="" />

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              padding: "0 15px 0 0 ",
            }}
          >
            {isLoggedIn ? (
              <Link to={"/me"}>
                <PersonOutlineIcon
                  style={{
                    fontSize: "27px",
                    // fill: "rgba(255, 255, 255, 0.8)",
                    fill: "var(--text-dark-navy)",
                  }}
                />
              </Link>
            ) : (
              // <Link to={"/login"}>
              //   <LoginIcon
              //     style={{
              //       // fill: "rgba(255, 255, 255, 0.8)",
              //       fontSize: "27px",
              //       fill: "var(--text-dark-navy)",
              //     }}
              //   />
              // </Link>
              <p
                onClick={() => navigate("/login")}
                style={{ margin: "0", paddingTop: "7px", cursor: "pointer" }}
              >
                Sign in
              </p>
            )}
          </div>
        </div>
        <div className="homeHeroContainer">
          <div className="homeHeroTextContainer">
            {/* <h1>Plan Smarter. Travel Better.</h1> */}
            <h1>
              Travel plans that <span className="headerEmphasis">get</span> you
            </h1>

            {/* <h2>
              Answer 5 questions and get a complete travel plan that saves you
              hours of research in minutes.
            </h2> */}
            <h2>
              Discover AI-powered recommendations for destinations and
              experiences, matched to how you travel...in minutes.
            </h2>

            <div className="heroFormContainer">
              <p
                style={{
                  margin: "0",
                  color: "gray",
                  fontSize: "16px",
                }}
              >
                Let's get started...
              </p>
              <label htmlFor="departure" className="heroQuestionLabel">
                Where are you traveling from?
              </label>
              <input
                name="departure"
                value={departure}
                onChange={setFormValues}
                className="heroQuestionInput"
                placeholder="Enter your departure city..."
              ></input>

              <div
                className={`heroNavButtonContainer ${
                  showNavButtons ? "navVisible" : ""
                }`}
              >
                <div
                  className="homeHeroSelector heroFirst"
                  onClick={handleKnownClick}
                >
                  <div>
                    <h2 className="homeHeroSelectorTitle">
                      I know where I'm going
                    </h2>
                    <p className="homeHeroSelectorSubtitle">
                      I need a plan for while I'm there
                    </p>
                  </div>
                  <ArrowForwardIcon sx={{ fill: "white" }} />
                </div>
                <div
                  className="homeHeroSelector heroSecond"
                  onClick={handleUnknownClick}
                >
                  <div>
                    <h2 className="homeHeroSelectorTitle">
                      I need destination ideas
                    </h2>
                    <p className="homeHeroSelectorSubtitle">
                      Help me find places to explore
                    </p>
                  </div>
                  <ArrowForwardIcon sx={{ fill: "white" }} />
                </div>
              </div>
            </div>
            <div className="homeExplainerContainer">
              <div>First plan free</div>
              <div>Just 5 questions</div>
              <div>Share & revise your plan</div>
            </div>
          </div>

          <div className="homeHeroImgContainer">
            <img src={hero1} alt="" className="heroImg" />
            <img src={hero2} alt="" className="heroImg2" />
            <img src={hero3} alt="" className="heroImg3" />
          </div>

          {/* <img
            src={paperAirplane}
            className="paperAirplane"
            alt="paper airplane"
          /> */}
        </div>
        <div className="homeDivider"></div>
        {/* <div className="divider"> t</div>

        {/* BOTTOM HALF / CONTENT SECTION */}
        <div className="homeBottomContainer">
          <div className="homeBottomContentContainer">
            <div className="homeBottomTextContainer">
              <TravelExploreIcon
                style={{ fill: "var(--brand-slate-light)", fontSize: "35px" }}
              />
              <h1>Skip the endless research with a personalized travel plan</h1>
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
              className="getStartedBottom"
            >
              Start your plan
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
