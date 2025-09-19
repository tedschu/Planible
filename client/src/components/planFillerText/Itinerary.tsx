function Itinerary() {
  return (
    <>
      <div key="example - 2" className="itineraryDayContainer">
        <div className="itineraryDayHeader textBlur">
          <h3
            style={{
              margin: "10px 0 5px 0",
              color: "var(--ocean-blue)",
              fontSize: "22px",
            }}
          >
            Day 2: Arrival and Pacific Beach Immersion
          </h3>
        </div>
        <div className="itineraryDayListContainer textBlur">
          <div className="itineraryDayListItemContainer">
            <div className="itineraryListItemTime">
              <h4 className="resultsItineraryH4">Morning</h4>
              <p>9AM - 12PM</p>
            </div>
            <div className="lineDivider"></div>
            <div className="itineraryListItemContent">
              <li>
                {" "}
                Activities: Example: Fly into San Diego International Airport
                (SAN). Pick up your rental car or grab a rideshare to your hotel
                in the Pacific Beach or La Jolla area. Settle in and get your
                bearings.
              </li>
              <li>Dining: Grab a quick and casual bite near your hotel.</li>
            </div>
          </div>
          <div className="itineraryDayListItemContainer">
            <div className="itineraryListItemTime">
              <h4 className="resultsItineraryH4">Afternoon</h4>
              <p>1PM - 5PM</p>
            </div>
            <div className="lineDivider"></div>
            <div className="itineraryListItemContent">
              <li>
                Activities: Example, Head down to the Pacific Beach boardwalk.
                Take a long, leisurely walk to get a feel for the classic San
                Diego beach scene. Watch the surfers, skaters, and soak in the
                sun. This is all about easing into the relaxed pace of your
                trip.
              </li>
              <li>
                Dining: Find a casual beachfront spot for a late lunch or a
                snack. A place like Kono's Cafe is a classic for simple, good
                food with a view.
              </li>
            </div>
          </div>
          <div className="itineraryDayListItemContainer">
            <div className="itineraryListItemTime">
              <h4 className="resultsItineraryH4">Evening</h4>
              <p>5PM+</p>
            </div>
            <div className="lineDivider"></div>
            <div className="itineraryListItemContent">
              <li>
                Activities: Example: Find a good spot on the sand in Pacific
                Beach to watch your first sunset over the ocean. After sunset,
                you can explore the more lively Garnet Avenue or just enjoy the
                ocean breeze.
              </li>
              <li>
                Dining: For dinner, keep it local and delicious. A great option
                is Oscar's Mexican Seafood for some of the best fish tacos
                you'll ever have. It's super casual and a local favorite.
              </li>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Itinerary;
