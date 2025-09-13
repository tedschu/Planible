import { PlanKnown } from "../../../types/types";
import { useNavigate } from "react-router-dom";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

type ResultsProps = {
  plan: PlanKnown;
  hasResponse: boolean;
  openCheckoutModal: () => void;
  // setShowFullResults: React.Dispatch<React.SetStateAction<boolean>>;
};

function Results_Pre_Known({
  plan,
  hasResponse,
  openCheckoutModal,
}: // setShowFullResults,
ResultsProps) {
  const navigate = useNavigate();

  const tempFullResults = () => {
    navigate(`/plans/${plan.plan_id}`);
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

          {/* PLAN PURCHASE CONTAINER */}
          <div className="resultsUpgradeContentContainer">
            <div className="upgradeContainerHeader">
              <p style={{ fontSize: "18px", color: "white", margin: "0" }}>
                Save hours of research:
              </p>
              <h3
                style={{
                  color: "white",
                  fontSize: "30px",
                  margin: "0 0 15px 0",
                }}
              >
                Unlock your complete travel guide
              </h3>
              <p
                style={{
                  color: "white",
                  fontSize: "14px",
                  border: "1px solid rgba(255, 255, 255, 0.6)",
                  background: "#7bb3f3ff",
                  borderRadius: "12px",
                  padding: "3px 10px",
                  fontWeight: "normal",
                }}
              >
                Preview mode
              </p>
            </div>
            <div
              style={{
                margin: "10px 0 5px 0",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                padding: "10px",
              }}
            >
              {/* <p style={{ fontSize: "18px", color: "gray" }}>
                Save hours of research:
              </p>
              <h2 style={{ margin: "0px 0 15px 0", fontSize: "22px" }}>
                Unlock your complete travel guide
              </h2> */}
              <div className="previewListContainer">
                <CheckCircleIcon
                  style={{ fill: "green", marginRight: "10px" }}
                />
                <p>
                  Customizable plans - save, edit, and share with travel
                  companions
                </p>
              </div>
              <div className="previewListContainer">
                <CheckCircleIcon
                  style={{ fill: "green", marginRight: "10px" }}
                />
                <p>
                  15+ personalized accommodations, experiences, and eateries{" "}
                </p>
              </div>
              <div className="previewListContainer">
                <CheckCircleIcon
                  style={{ fill: "green", marginRight: "10px" }}
                />
                <p>
                  Insider tips and timing suggestions: beat the crowds & save
                  money
                </p>
              </div>

              <div className="priceBox">
                <h2>$9</h2>
                <p>One-time purchase * instant access</p>
              </div>

              {hasResponse && (
                <button
                  className="priceBoxButton"
                  onClick={() => openCheckoutModal()}
                >
                  Get my complete travel guide
                </button>
              )}
            </div>
          </div>

          <div className="planContentBlock">
            <h2>Where to stay:</h2>

            {plan?.plan_data.destination.places_to_stay.map((place, index) => {
              return (
                <>
                  {index < 1 ? (
                    <li
                      key={`${place.name} - ${index}`}
                      // className={`${index >= 1 ? "textBlur" : ""}`}
                    >
                      <span style={{ fontWeight: "bold" }}>{place.name}</span>{" "}
                      in {place.location}: {place.why_recommended}{" "}
                      {place.price_range}.
                    </li>
                  ) : (
                    <li key={`fake - ${index}`} className="textBlur">
                      <span style={{ fontWeight: "bold" }}>Example hotel</span>:
                      Upgrade to see full results. A historic boutique hotel
                      near Bourbon Street, the Inn on St Ann offers quirky rooms
                      with original features and a charming central courtyard
                      for your morning coffee. It's a well-priced and
                      atmospheric stay right in the thick of it all. $100 - $200
                      per night.
                    </li>
                  )}
                </>
              );
            })}
          </div>

          <div className="planContentBlock">
            <h2>Places to eat:</h2>

            {plan?.plan_data.destination.restaurants.map((place, index) => {
              return (
                <>
                  {index < 1 ? (
                    <li key={`${place.restaurant_name} - ${index}`}>
                      <span style={{ fontWeight: "bold" }}>
                        {place.restaurant_name}
                      </span>{" "}
                      ({place.restaurant_type}): {place.description}
                    </li>
                  ) : (
                    <li key={`fake - ${index}`} className="textBlur">
                      <span style={{ fontWeight: "bold" }}>
                        Example restaurant (Seafood):
                      </span>{" "}
                      Upgrade to see your full results. It's known for its fresh
                      oysters and delicious tuna dip, and the bar area is a
                      great place for a solo happy hour, especially if the
                      weather allows for the side doors to be open.
                      {index % 2 === 0 && "More text here."}
                    </li>
                  )}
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
                    {index <= 1 ? (
                      <li key={`${destination.destination_name} - ${index}`}>
                        <span style={{ fontWeight: "bold" }}>
                          {destination.destination_name}
                        </span>
                        : {destination.description}
                      </li>
                    ) : (
                      <li
                        key={`${destination.destination_name} - ${index}`}
                        className="textBlur"
                      >
                        <span style={{ fontWeight: "bold" }}>
                          Here's an example attraction to see:
                        </span>{" "}
                        Upgrade to see your full content. Experience the iconic
                        sounds of jazz while cruising along the Mississippi
                        River. This is a fantastic way to see the city from a
                        different perspective and enjoy some authentic New
                        Orleans music.
                        {index % 2 === 0 && "Add some more text."}
                      </li>
                    )}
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
            {plan?.plan_data?.destination?.itinerary?.map((day, index) => {
              return (
                <>
                  {/* TERNARY TO ONLY SHOW VISIBLE CONTENT FOR FIRST DAY */}
                  {index < 1 ? (
                    <div key={index} className="itineraryDayContainer">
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
                  ) : (
                    // THIS IS THE BLURRED, EXAMPLE CONTENT

                    <div key={index} className="itineraryDayContainer textBlur">
                      <div className="itineraryDayHeader">
                        <h3
                          style={{
                            margin: "10px 0 5px 0",
                            color: "var(--ocean-blue)",
                            fontSize: "22px",
                          }}
                        >
                          {" "}
                          Day 1: This sample content, but upgrade your plan and
                          purchase the full Planible plan to see more{" "}
                          {index % 2 === 0 && ", and more text here."}
                        </h3>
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
                              Activities: This is sample content. Embark on the
                              highly recommended Chicago Architecture Center
                              River Cruise aboard Chicago's First Lady. This
                              90-minute tour will be a highlight, offering
                              unparalleled views and expert commentary on the
                              city's buildings.
                            </li>
                            <li>
                              Dining: Sample content. Enjoy breakfast at your
                              hotel or a nearby cafe like Goddess and the Baker
                              for a quick and delicious start to your day.
                            </li>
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
                              {" "}
                              Activities: This is sample content. Embark on the
                              highly recommended Chicago Architecture Center
                              River Cruise aboard Chicago's First Lady. This
                              90-minute tour will be a highlight, offering
                              unparalleled views and expert commentary on the
                              city's buildings.
                            </li>
                            <li>
                              Dining: Sample content. Enjoy breakfast at your
                              hotel or a nearby cafe like Goddess and the Baker
                              for a quick and delicious start to your day.
                            </li>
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
                              {" "}
                              Activities: This is sample content. Embark on the
                              highly recommended Chicago Architecture Center
                              River Cruise aboard Chicago's First Lady. This
                              90-minute tour will be a highlight, offering
                              unparalleled views and expert commentary on the
                              city's buildings.
                            </li>
                            <li>
                              Dining: Sample content. Enjoy breakfast at your
                              hotel or a nearby cafe like Goddess and the Baker
                              for a quick and delicious start to your day.
                            </li>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              );
            })}
          </div>

          <div
            className="resultsUpgradeContentContainer"
            style={{
              margin: "0 0 25px 0",
              padding: "0 0 10px 0",
              background:
                "linear-gradient(135deg, #dfecfb 0%, #edf4fa 50%, #dfecfb 100%)",
            }}
          >
            <h3 style={{ margin: "15px 0 10px 0", padding: "0 15px" }}>
              Get your full {plan?.plan_data.destination.location} guide for $9!
            </h3>

            {hasResponse && (
              <button
                className="priceBoxButton"
                onClick={() => tempFullResults()}
              >
                Get my complete travel guide
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default Results_Pre_Known;
