import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import arrow from "../assets/icons/arrow_forward.png";
import { useQuestionsResponses } from "../contexts/QuestionsResponsesContext";
import { useAuth } from "../contexts/AuthContext";
import MapIcon from "@mui/icons-material/Map";
import DirectionsIcon from "@mui/icons-material/Directions";
// import backgroundVillage from "../assets/images/background-village_small.webp";
import unknownImage from "../assets/images/pathPage/unknown_path.webp";
import knownImage from "../assets/images/pathPage/known_path.webp";

function Path() {
  const { setCurrentStep, setUserResponses } = useQuestionsResponses();
  const { isLoggedIn } = useAuth();

  const navigate = useNavigate();

  const defaultUserResponses = {
    response1: "",
    response2: "",
    response3: "",
    response4: "",
    response5: "",
    response6: "",
    response7: "",
    response8: "",
    response9: "",
    response10: "",
  };

  // Uses setCurrentStep(1) to reset in case the user is creating multiple plans (e.g. will end on 10 for the previous)
  const handleKnownDestinationClick = () => {
    setCurrentStep(1);
    setUserResponses(defaultUserResponses);
    navigate("/build-plan");
  };

  const handleUnknownDestinationClick = () => {
    setCurrentStep(1);
    setUserResponses(defaultUserResponses);

    navigate("/find-destination");
  };

  return (
    <>
      <div className="pathContainer">
        {/* <img src={backgroundVillage} alt="" className="heroImage" /> */}

        <Header variant="header-fixed" shade="dark" />
        <div className="pathContentContainer">
          <div className="pathTopTextBox">
            <h2>How can we help plan your trip?</h2>
            <p>
              Answer a few quick questions and we'll find destinations made for
              you
            </p>
          </div>
          {/* <div
            className="pathSelectorBox"
            onClick={() => handleKnownDestinationClick()}
          >
            <div className="icon-left">
              <MapIcon
                style={{
                  width: "25px",
                  height: "25px",
                  fill: "white",
                  backgroundColor: "var(--ocean-blue)",
                  padding: "5px",
                  borderRadius: "50%",
                  margin: "10px 0",
                }}
              ></MapIcon>
            </div>

            <div className="pathSelectorBoxText">
              <h3>I know my destination</h3>
              <p>I want a plan for while I'm there.</p>
            </div>
            <div className="icon-right">
              <img src={arrow} alt="" className="arrow" />
            </div>
          </div>
          <div
            className="pathSelectorBox"
            onClick={() => handleUnknownDestinationClick()}
          >
            <img
              src={unknownImage}
              alt="unknown path selector"
              className="pathImage"
            />

            <div className="pathSelectorBoxText">
              <h3>I need destination ideas</h3>
              <p>Help me find new places to explore.</p>
            </div>
          </div> */}
          <div className="pathSelectorContainer">
            <div
              className="pathSelectorBox"
              onClick={() => handleUnknownDestinationClick()}
            >
              <img
                src={unknownImage}
                alt="unknown path selector"
                className="pathImage"
              />
              <div className="pathSelectorBoxText">
                <h3>I need destination ideas</h3>
                <p>Help me find new places to explore</p>
              </div>
            </div>

            <div
              className="pathSelectorBox"
              onClick={() => handleKnownDestinationClick()}
            >
              <img
                src={knownImage}
                alt="unknown path selector"
                className="pathImage"
              />
              <div className="pathSelectorBoxText">
                <h3>I know where I'm going</h3>
                <p>I need a plan for while I'm there</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Path;
