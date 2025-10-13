import itineraryImageTop from "../../assets/images/homePage/itinerary-top.webp";
import itineraryImageCompare from "../../assets/images/homePage/itinerary-compare.webp";
import itineraryImageExample from "../../assets/images/homePage/itinerary-example.webp";
import itineraryImageDining from "../../assets/images/homePage/itinerary-dining.webp";
import itineraryImageDiningOverlay from "../../assets/images/homePage/itinerary-dining2.webp";
import CardTravelIcon from "@mui/icons-material/CardTravel";
import EventIcon from "@mui/icons-material/Event";
import TranslateIcon from "@mui/icons-material/Translate";
import PaidIcon from "@mui/icons-material/Paid";

function FeaturesExplainer() {
  return (
    <div className="homeFeaturesContainer">
      <h4 className="homeChipWhite">FEATURES</h4>
      <h3>Designed and curated so you can get going</h3>
      {/* <p>
        When you're starting out your travel planning, details matter. From the
        itineraries to suggested places, experiences, and accommodations, to the
        advice on timing and budget, we've built plans that help you have the
        best experience.
      </p> */}

      <p>
        From the itineraries to suggested places, experiences, and
        accommodations, to the advice on timing and budget, we've built plans
        that help you have the best traveling experience. Once built, you can{" "}
        <span style={{ fontWeight: "bold" }}>
          revise, download, and invite others
        </span>{" "}
        to your plans.
      </p>
      <div className="homeFeaturesImageContainer">
        <img
          src={itineraryImageTop}
          alt=""
          style={{
            borderRadius: "15px",
            maxWidth: "750px",
            width: "90%",
            margin: "30px 0",
          }}
        />
        {/* <img
          src={itineraryImageCompare}
          alt=""
          className="homeFeaturesImgCompare"
        />

        <img
          src={itineraryImageExample}
          alt=""
          className="homeFeaturesImgExample"
        /> */}
      </div>
      <div className="homeFeaturesBlockContainer">
        <div className="homeFeaturesBlock">
          <div className="homeFeaturesBlockImg">
            <img
              src={itineraryImageExample}
              alt=""
              style={{ width: "100%", borderRadius: "5px" }}
            />
          </div>
          <h3>Itineraries</h3>
          <p>
            Get detailed plans for each day of your trip, coordinated to make
            the best use of your time, with nearby restaurants and attractions.
          </p>
        </div>
        <div className="homeFeaturesBlock">
          <div className="homeFeaturesBlockImg" style={{ padding: "25px" }}>
            <img
              src={itineraryImageDining}
              alt=""
              style={{ width: "98%", borderRadius: "10px" }}
            />
            <img
              src={itineraryImageDiningOverlay}
              alt="map of recommendations"
              className="imgDiningOverlay"
            />
          </div>
          <h3>Recommendations</h3>
          <p>
            See the restaurants, experiences, accommodations and more that best
            fit you and your preferences, with links to Google Maps.
          </p>
        </div>
      </div>
      <div className="homeFeaturesBlockContainer">
        <div className="homeFeaturesBlock">
          <div className="homeFeaturesBlockImg">
            <img
              src={itineraryImageCompare}
              alt=""
              style={{ width: "100%", borderRadius: "5px" }}
            />
          </div>
          <h3>Comparisons</h3>
          <p>
            If you're using Planible to help figure out where to go, we show you
            two destinations, and give you detailed comparisons based on your
            preferences.
          </p>
        </div>
        <div className="homeFeaturesBlock">
          <div className="homeFeaturesBlockIcons">
            <div className="homeFeaturesBlockRow">
              <CardTravelIcon style={{ fontSize: "82px" }} />
              <EventIcon style={{ fontSize: "82px" }} />
            </div>
            <div className="homeFeaturesBlockRow">
              <TranslateIcon style={{ fontSize: "82px" }} />
              <PaidIcon style={{ fontSize: "82px" }} />
            </div>
            {/* import CardTravelIcon from "@mui/icons-material/CardTravel";
import EventIcon from "@mui/icons-material/Event";
import TranslateIcon from "@mui/icons-material/Translate";
import PaidIcon from "@mui/icons-material/Paid"; */}
          </div>
          <h3>Local tips & context</h3>
          <p>
            We help you to feel equipped to go to your destination by giving you
            insights on when to go, what to bring, local norms and customs, and
            more.
          </p>
        </div>
      </div>
    </div>
  );
}

export default FeaturesExplainer;
