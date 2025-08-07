import { PlanKnown } from "../../../types/types";
import marrakesh from "../../../assets/images/destinations/marrakesh_no_title.jpg";
import LockOutlineIcon from "@mui/icons-material/LockOutline";

type ResultsProps = {
  plan: PlanKnown;
  hasResponse: boolean;
  setShowFullResults: React.Dispatch<React.SetStateAction<boolean>>;
};

function Results_Pre_Known({
  plan,
  hasResponse,
  setShowFullResults,
}: ResultsProps) {
  const tempFullResults = () => {
    setShowFullResults(true);
  };

  return (
    <>
      <div className="resultContentContainer" id="destination">
        <div className="resultsFullContentContainer">
          <h1>{plan?.plan_data.destination.location}</h1>
          <p className="resultsFullDescription">
            {plan?.plan_data.destination.overview}
          </p>
          {/* <img src={marrakesh} className="imgBlurBackground" /> */}
          <div className="imgBlurBackground">
            <div className="resultsUpgradeContentContainer">
              <h3 style={{ margin: "10px 0 0 0", fontWeight: "normal" }}>
                This is a preview of your destination
              </h3>
              <h2 style={{ margin: "10px 0 15px 0" }}>
                Save hours of research: unlock your complete guide and
                itinerary!
              </h2>

              <li>
                Customizable plans - save, edit, and share with travel
                companions
              </li>
              <li>15+ must-visit attractions and hidden gems</li>
              <li>
                Insider tips and timing suggestions - beat the crowds, save
                money
              </li>

              <h3>
                Get your complete {plan?.plan_data.destination.location} guide
                for $9!
              </h3>
              <button
                style={{
                  backgroundColor: "var(--coral)",
                  color: "white",
                  margin: "10px 0px",
                }}
                onClick={() => tempFullResults()}
              >
                Show full (paid) results
              </button>
              {hasResponse && (
                <button
                  style={{
                    backgroundColor: "var(--ocean-blue)",
                    color: "white",
                    margin: "10px 0px",
                  }}
                  onClick={() => tempFullResults()}
                >
                  Show full (paid) results
                </button>
              )}
            </div>
          </div>
          <div className="planContentBlock">
            <h2>Where to stay:</h2>

            {plan?.plan_data.destination.places_to_stay.map((place, index) => {
              return (
                <>
                  <li
                    key={`${place.name} - ${index}`}
                    className={`${index >= 1 ? "textBlur" : ""}`}
                  >
                    <span style={{ fontWeight: "bold" }}>{place.name}</span> in{" "}
                    {place.location}: {place.why_recommended}{" "}
                    {place.price_range}.
                  </li>
                </>
              );
            })}
          </div>

          <div className="planContentBlock">
            <h2>Places to eat:</h2>

            {plan?.plan_data.destination.restaurants.map((place, index) => {
              return (
                <>
                  <li
                    key={`${place.restaurant_name} - ${index}`}
                    className={`${index >= 1 ? "textBlur" : ""}`}
                  >
                    <span style={{ fontWeight: "bold" }}>
                      {place.restaurant_name}
                    </span>{" "}
                    ({place.restaurant_type}): {place.description}
                  </li>
                </>
              );
            })}
          </div>

          <div className="planContentBlock">
            <h2>Here are some things to do while you're there:</h2>
            {plan?.plan_data.destination.things_to_do.map(
              (destination, index) => {
                return (
                  <>
                    <li
                      key={`${destination.destination_name} - ${index}`}
                      className={`${index >= 2 ? "textBlur" : ""}`}
                    >
                      <span style={{ fontWeight: "bold" }}>
                        {destination.destination_name}
                      </span>
                      : {destination.description}
                    </li>
                  </>
                );
              }
            )}
          </div>

          <div className="resultsInfoBox">
            <h2 style={{ textAlign: "center", fontWeight: "normal" }}>
              Important info for your trip:
            </h2>
            <div className="resultsInfoBoxText">
              <div className="resultsInfoBoxText-header">Best time to go:</div>
              <div className="resultsInfoBoxText-p textBlur">
                {plan?.plan_data.destination.time_to_go}
              </div>
            </div>
            <div className="resultsInfoBoxText">
              <div className="resultsInfoBoxText-header">Estimated cost:</div>
              <div className="resultsInfoBoxText-p textBlur">
                {plan?.plan_data.destination.estimated_cost}
              </div>
            </div>
            {plan?.plan_data?.destination?.what_to_pack && (
              <>
                <div className="resultsInfoBoxText">
                  <div className="resultsInfoBoxText-header">What to pack:</div>
                  <div className="resultsInfoBoxText-p textBlur">
                    {plan?.plan_data.destination?.what_to_pack}
                  </div>
                </div>
              </>
            )}
            <div className="resultsInfoBoxText">
              <div className="resultsInfoBoxText-header">Other tips:</div>
              <div className="resultsInfoBoxText-p">
                {plan?.plan_data.destination.helpful_tips}
              </div>
            </div>
          </div>
          <div
            className="resultsItineraryContainer"
            style={{ marginBottom: "0" }}
          >
            <h2>Your itinerary:</h2>
            {plan.plan_data.destination.itinerary.map((day, index) => {
              return (
                <>
                  <div
                    key={index}
                    className={`${
                      index >= 1
                        ? "itineraryDayContainer textBlur"
                        : "itineraryDayContainer"
                    }`}
                  >
                    <div className="itineraryDayHeader">
                      <h3
                        style={{
                          margin: "10px 0 5px 0",
                          color: "var(--ocean-blue)",
                          fontSize: "22px",
                        }}
                      >{`Day ${day.day_num}: ${day.summary}`}</h3>
                    </div>
                    <div className="itineraryDayListContainer">
                      <div className="itineraryDayListItemContainer">
                        <div className="itineraryListItemTime">
                          <h4 className="resultsItineraryH4">Morning</h4>
                          <p>{day.morning?.time || "N/A"}</p>
                        </div>
                        <div className="lineDivider"></div>
                        <div className="itineraryListItemContent">
                          <li>
                            {" "}
                            Activities: {day.morning?.activities || "None"}
                          </li>
                          <li>Dining: {day.morning?.dining || "None"}</li>
                        </div>
                      </div>
                      <div className="itineraryDayListItemContainer">
                        <div className="itineraryListItemTime">
                          <h4 className="resultsItineraryH4">Afternoon</h4>
                          <p>{day.afternoon?.time || "N/A"}</p>
                        </div>
                        <div className="lineDivider"></div>
                        <div className="itineraryListItemContent">
                          <li>
                            Activities: {day.afternoon?.activities || "None"}
                          </li>
                          <li>Dining: {day.afternoon?.dining || "None"}</li>
                        </div>
                      </div>
                      <div className="itineraryDayListItemContainer">
                        <div className="itineraryListItemTime">
                          <h4 className="resultsItineraryH4">Evening</h4>
                          <p>{day.evening?.time || "N/A"}</p>
                        </div>
                        <div className="lineDivider"></div>
                        <div className="itineraryListItemContent">
                          <li>
                            Activities: {day.evening?.activities || "None"}
                          </li>
                          <li>Dining: {day.evening?.dining || "None"}</li>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              );
            })}
          </div>

          <div
            className="resultsUpgradeContentContainer"
            style={{ margin: "0 0 25px 0" }}
          >
            {/* <h3 style={{ margin: "10px 0 0 0", fontWeight: "normal" }}>
              This is a preview of your destination
            </h3>
            <h2 style={{ margin: "10px 0 15px 0" }}>
              Save hours of research: unlock your complete guide and itinerary!
            </h2>

            <li>
              Customizable plans - save, edit, and share with travel companions
            </li>
            <li>15+ must-visit attractions and hidden gems</li>
            <li>
              Insider tips and timing suggestions - beat the crowds, save money
            </li> */}

            <h3>
              Get your complete {plan?.plan_data.destination.location} guide for
              $9!
            </h3>
            <button
              style={{
                backgroundColor: "var(--coral)",
                color: "white",
                margin: "10px 0px",
              }}
              onClick={() => tempFullResults()}
            >
              Show full (paid) results
            </button>
            {hasResponse && (
              <button
                style={{
                  backgroundColor: "var(--ocean-blue)",
                  color: "white",
                  margin: "10px 0px",
                }}
                onClick={() => tempFullResults()}
              >
                Show full (paid) results
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default Results_Pre_Known;
