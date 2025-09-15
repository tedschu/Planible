import { Plan } from "../../../types/types";
import spain from "../../../assets/images/destinations/spain_no_title.png";
import { useNavigate } from "react-router-dom";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

type ResultsProps = {
  plan: Plan;
  hasResponse: boolean;
  openCheckoutModal: () => void;
  // setShowFullResults: React.Dispatch<React.SetStateAction<boolean>>;
};

function Results_Pre_Unknown({
  plan,
  hasResponse,
  openCheckoutModal,
}: // setShowFullResults,
ResultsProps) {
  const navigate = useNavigate();

  const tempFullResults = () => {
    // setShowFullResults(true);
    navigate(`/plans/${plan.plan_id}`);
  };

  console.log(plan);

  return (
    <>
      <div className="resultContentContainer">
        <div className="resultsFullContentContainer">
          <h1>{plan?.plan_data.destination.location}</h1>
          <p className="resultsFullDescription">
            {plan?.plan_data.destination.overview}
          </p>
          {/* <div className="imgBlurBackground"> */}
          <div className="resultsUpgradeContentContainer">
            <div className="upgradeContainerHeader">
              <h3 style={{ color: "white", fontSize: "22px", margin: "5px 0" }}>
                {plan?.plan_data.destination.location} + bonus destination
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
                margin: "5px 0",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                padding: "10px",
              }}
            >
              <p style={{ fontSize: "18px", color: "gray" }}>
                Save hours of research:
              </p>
              <h2 style={{ margin: "0px 0 15px 0", fontSize: "22px" }}>
                Unlock your complete travel guide
              </h2>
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
          {/* </div> */}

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
                  <div className="resultsInfoBoxText-p">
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
          <div className="resultsItineraryContainer">
            <h2>Here's an itinerary made for you:</h2>
            {plan.plan_data.destination.itinerary.map((day, index) => {
              return (
                <>
                  {/* TERNARY TO ONLY SHOW VISIBLE CONTENT FOR FIRST DAY */}
                  {index < 1 ? (
                    <div className="itineraryDayContainer" key={index}>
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
                          </div>
                          <div className="lineDivider"></div>
                          <div className="itineraryListItemContent">
                            <p className="itinerary-unknown-p-mod">
                              {day?.morning}
                            </p>
                          </div>
                        </div>
                        <div className="itineraryDayListItemContainer">
                          <div className="itineraryListItemTime">
                            <h4 className="resultsItineraryH4">Afternoon</h4>
                          </div>
                          <div className="lineDivider"></div>
                          <div className="itineraryListItemContent">
                            <p className="itinerary-unknown-p-mod">
                              {day?.afternoon}
                            </p>
                          </div>
                        </div>
                        <div className="itineraryDayListItemContainer">
                          <div className="itineraryListItemTime">
                            <h4 className="resultsItineraryH4">Evening</h4>
                          </div>
                          <div className="lineDivider"></div>
                          <div className="itineraryListItemContent">
                            <p className="itinerary-unknown-p-mod">
                              {day?.evening}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    // THIS IS THE BLURRED, EXAMPLE CONTENT
                    <div className="itineraryDayContainer textBlur" key={index}>
                      <div className="itineraryDayHeader">
                        <h3
                          style={{
                            margin: "10px 0 5px 0",
                            color: "var(--ocean-blue)",
                            fontSize: "22px",
                          }}
                        >
                          Day 1: This sample content, but upgrade your plan and
                          purchase the full Planible plan to see more{" "}
                          {index % 2 === 0 && ", and more text here."}
                        </h3>
                      </div>
                      <div className="itineraryDayListContainer">
                        <div className="itineraryDayListItemContainer">
                          <div className="itineraryListItemTime">
                            <h4 className="resultsItineraryH4">Morning</h4>
                          </div>
                          <div className="lineDivider"></div>
                          <div className="itineraryListItemContent">
                            <p className="itinerary-unknown-p-mod">
                              Arrive in New Orleans and check into your chosen
                              hotel in the French Quarter, like Hotel Le Marais.
                              After settling in, head straight to Café du Monde
                              for an iconic New Orleans breakfast of beignets
                              and café au lait. Don't worry about the powdered
                              sugar, it's part of the experience! Afterwards,
                              take a leisurely stroll through Jackson Square,
                              admiring St. Louis Cathedral and watching the
                              street performers.
                            </p>
                          </div>
                        </div>
                        <div className="itineraryDayListItemContainer">
                          <div className="itineraryListItemTime">
                            <h4 className="resultsItineraryH4">Afternoon</h4>
                          </div>
                          <div className="lineDivider"></div>
                          <div className="itineraryListItemContent">
                            <p className="itinerary-unknown-p-mod">
                              Embark on a French Quarter Food Tour. This is
                              perfect for your love of ethnic food and will
                              introduce you to the city's unique culinary
                              landscape, sampling dishes like gumbo,
                              muffulettas, and pralines while learning about
                              their history. Many tours start in the afternoon,
                              allowing for a delicious and informative
                              experience. Alternatively, explore the art
                              galleries and antique shops on Royal Street.
                            </p>
                          </div>
                        </div>
                        <div className="itineraryDayListItemContainer">
                          <div className="itineraryListItemTime">
                            <h4 className="resultsItineraryH4">Evening</h4>
                          </div>
                          <div className="lineDivider"></div>
                          <div className="itineraryListItemContent">
                            <p className="itinerary-unknown-p-mod">
                              Enjoy a fantastic solo dining experience at
                              Sylvain in the French Quarter. Arrive before 7 PM
                              to grab a seat at the bar and enjoy their
                              excellent food and wine list in a cozy, dimly lit
                              setting. After dinner, take a leisurely walk down
                              Bourbon Street to experience the lively nightlife,
                              or head to Frenchmen Street for live jazz and
                              blues, a favorite among locals.
                            </p>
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
              Get your complete {plan?.plan_data.destination.location} guide as
              well as{" "}
              <span style={{ textDecoration: "underline" }}>
                {" "}
                a second destination
              </span>{" "}
              below for $9!
            </h3>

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
      </div>

      {/* PLAN COMPARISON BOX */}

      <div className="comparisonContentContainer">
        <h2
          className="comparisonTitle"
          style={{ fontSize: "18px", textAlign: "center" }}
        >
          Destination comparison
        </h2>
        <div className="comparisonContentRow" style={{ margin: "0" }}>
          <div className="comparisonContentBoxTitle"></div>
          <div
            className="comparisonContentDestinationContainer"
            // style={{
            //   background: "rgb(212, 178, 79, 0.3)",
            //   borderRadius: "10px 10px 0 0",
            // }}
          >
            <div className="comparisonContentBoxDestination titleBox">
              {plan?.plan_data?.destination?.location}
            </div>
            <div className="comparisonContentBoxDestination titleBox textBlur">
              Second Place, Country
            </div>
          </div>
        </div>
        <div className="comparisonContentRow">
          <div className="comparisonContentBoxTitle"></div>
          {/* <div
              className="comparisonDivider"
              style={{ borderBottom: "1px solid white", width: "100%" }}
            ></div> */}
        </div>
        <div className="comparisonContentRow">
          <div className="comparisonContentBoxTitle">Cost:</div>
          <div className="comparisonContentDestinationContainer">
            <div className="comparisonContentBoxDestination textBlur">
              $1,200 to $1,5000
            </div>
            <div className="comparisonContentBoxDestination textBlur">
              {" "}
              $1,200 to $1,5000
            </div>
          </div>
        </div>
        <div className="comparisonContentRow">
          <div className="comparisonContentBoxTitle">Distance:</div>
          <div className="comparisonContentDestinationContainer">
            <div className="comparisonContentBoxDestination textBlur">
              Flight of ~1,750 miles (approx. 4 hours flight time).
            </div>
            <div className="comparisonContentBoxDestination textBlur">
              Flight of ~1,750 miles (approx. 4 hours flight time).
            </div>
          </div>
        </div>
        <div className="comparisonContentRow">
          <div className="comparisonContentBoxTitle">Timing:</div>
          <div className="comparisonContentDestinationWide textBlur">
            This is placeholder text: Both San Diego and Huntington Beach are
            ideal for sunny and warm weather during your 'next weekend' travel
            dates (late August/early September). August is peak season for both,
            meaning warmer ocean temperatures and clear skies, but also larger
            crowds and higher prices.
          </div>
        </div>
        <div className="comparisonContentRow">
          <div className="comparisonContentBoxTitle">Budget fit:</div>
          <div className="comparisonContentDestinationWide textBlur">
            This is placeholder text: Both destinations fall within your
            $1,000-$3,000 budget for 3 days for two people, with Huntington
            Beach being slightly more budget-friendly. San Diego's costs can
            lean higher, especially for accommodation and dining, but can be
            managed with careful choices, while Huntington Beach offers a more
            comfortable fit within your budget range.
          </div>
        </div>
        <div className="comparisonContentRow">
          <div className="comparisonContentBoxTitle">Other:</div>
          <div className="comparisonContentDestinationWide textBlur">
            This is placeholder text: San Diego offers a wider variety of
            neighborhoods to explore, from the lively beach scene of Pacific
            Beach to the historic Gaslamp Quarter, and suggests using rideshares
            extensively for getting around. Huntington Beach, while more focused
            on its surf culture, also recommends rideshares or bikes for local
            transit, and highlights the popularity and potential difficulty of
            securing beach fire pits.
          </div>
        </div>
      </div>

      <div
        className="resultContentContainer fade"
        style={{ marginBottom: "0" }}
      >
        {/* <h2 style={{ color: "var(--action-coral)", fontSize: "16px" }}>
              Here's another recommendation (it's good to have options, right?)
            </h2> */}
        <div className="resultsFullContentContainer">
          <h1 className="textBlur">Example, Anotherplace</h1>
          <p className="resultsFullDescription textBlur">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
            eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim
            ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
            aliquip ex ea commodo consequat. Duis aute irure dolor in
            reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla
            pariatur. Excepteur sint occaecat cupidatat non proident, sunt in
            culpa qui officia deserunt mollit anim id est laborum.
          </p>
          <img
            src={spain}
            alt=""
            className="imgBlur"
            style={{ width: "500px", margin: "30px 0 20px 0" }}
          />
        </div>
      </div>
    </>
  );
}

export default Results_Pre_Unknown;
