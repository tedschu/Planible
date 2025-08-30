import itineraryImageTop from "../../assets/images/homePage/itinerary-top.webp";
import itineraryImageCompare from "../../assets/images/homePage/itinerary-compare.webp";
import itineraryImageExample from "../../assets/images/homePage/itinerary-example.webp";
import itineraryImageDining from "../../assets/images/homePage/itinerary-dining.webp";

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
        that help you have the best experience. Once built, you can{" "}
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
            maxWidth: "650px",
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
        <div className="homeFeaturesTextBlock">
          <h3>Itineraries</h3>
          <p>
            Get detailed plans for each day of your trip, coordinated to make
            the best use of your time, with nearby restaurants and attractions.
          </p>
        </div>
        <div className="homeFeaturesTextBlock">
          <h3>Recommendations</h3>
          <p>
            See the restaurants, experiences, accommodations and more that best
            fit you and your preferences, with links to Google Maps.
          </p>
        </div>
      </div>
      <div className="homeFeaturesBlockContainer">
        <div className="homeFeaturesTextBlock">
          <h3>Comparisons</h3>
          <p>
            Get detailed plans for each day of your trip, coordinated to make
            the best use of your time, with nearby restaurants and attractions.
          </p>
        </div>
        <div className="homeFeaturesTextBlock">
          <h3>Local tips & context</h3>
          <p>
            See the restaurants, experiences, accommodations and more that best
            fit you and your preferences, with links to Google Maps.
          </p>
        </div>
      </div>
    </div>
  );
}

export default FeaturesExplainer;
