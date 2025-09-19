function Itinerary_Unknown() {
  return (
    <>
      <div className="itineraryDayContainer textBlur" key="example - 2">
        <div className="itineraryDayHeader">
          <h3
            style={{
              margin: "10px 0 5px 0",
              color: "var(--ocean-blue)",
              fontSize: "22px",
            }}
          >
            Day 1: This sample content, but upgrade your plan and purchase the
            full Planible plan to see more{" "}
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
                Arrive in New Orleans and check into your chosen hotel in the
                French Quarter, like Hotel Le Marais. After settling in, head
                straight to Café du Monde for an iconic New Orleans breakfast of
                beignets and café au lait. Don't worry about the powdered sugar,
                it's part of the experience! Afterwards, take a leisurely stroll
                through Jackson Square, admiring St. Louis Cathedral and
                watching the street performers.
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
                Embark on a French Quarter Food Tour. This is perfect for your
                love of ethnic food and will introduce you to the city's unique
                culinary landscape, sampling dishes like gumbo, muffulettas, and
                pralines while learning about their history. Many tours start in
                the afternoon, allowing for a delicious and informative
                experience. Alternatively, explore the art galleries and antique
                shops on Royal Street.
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
                Enjoy a fantastic solo dining experience at Sylvain in the
                French Quarter. Arrive before 7 PM to grab a seat at the bar and
                enjoy their excellent food and wine list in a cozy, dimly lit
                setting. After dinner, take a leisurely walk down Bourbon Street
                to experience the lively nightlife, or head to Frenchmen Street
                for live jazz and blues, a favorite among locals.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Itinerary_Unknown;
