import { Plan } from "../../../types/types";
import spain from "../../../assets/images/destinations/spain_no_title.png";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import StripeCheckout from "../../StripeCheckout";
import { useAppContext } from "../../../contexts/AppContext";
import Accommodations from "../../planFillerText/Accommodations";
import Restaurants from "../../planFillerText/Restaurants";
import Activities from "../../planFillerText/Activities";
import Itinerary_Unknown from "../../planFillerText/Itinerary_Unknown";
import StripeImg from "../../../assets/stripe-secure-logo.webp";
import { useState, useEffect } from "react";
import { Skeleton } from "@mui/material";
import { IconButton } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PlanImageCarousel from "../../PlanImageCarousel";

type ResultsProps = {
  plan: Plan;
  hasResponse: boolean;
  // openCheckoutModal: () => void;
  // setShowFullResults: React.Dispatch<React.SetStateAction<boolean>>;
};

function Results_Pre_Unknown({
  plan,
  hasResponse,
}: // openCheckoutModal,
// setShowFullResults,
ResultsProps) {
  const {
    showCheckoutModal,
    setShowCheckoutModal,
    // currentThumbnailArray,
    setCurrentThumbnailArray,
  } = useAppContext();
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  const openCheckoutModal = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setShowCheckoutModal(true);
  };

  useEffect(() => {
    console.log(
      "This is the useEffect in Results Pre, checking to see if it fires when thumbnails update..."
    );
    if (plan.photos_first_destination.length > 0) {
      setIsImageLoading(false);
    }
  }, [plan]);

  // useEffect(() => {
  //   console.log(
  //     "Re-rendering based on thumbnail state update: ",
  //     plan?.plan_data?.destination?.things_to_do[0]?.images
  //   );
  // }, [
  //   plan?.plan_data?.destination?.places_to_stay,
  //   plan?.plan_data?.destination?.things_to_do,
  //   plan?.plan_data?.destination?.restaurants,
  // ]);

  const openImageModal = (currentArray: string[]) => {
    setCurrentThumbnailArray(currentArray);
    setIsImageModalOpen(true);
  };

  console.log(showCheckoutModal);
  console.log(isImageModalOpen);
  console.log(plan);

  return (
    <>
      {console.log(
        "HEre's plan.plan_id: ",
        plan.plan_id,
        "...and the typeof: ",
        typeof plan.plan_id
      )}
      {showCheckoutModal && typeof plan.plan_id === "number" && (
        <StripeCheckout
          plan_id={plan.plan_id}
          closeCheckoutModal={() => setShowCheckoutModal(false)}
        />
      )}
      <div className="resultContentContainer">
        {isImageModalOpen && (
          <PlanImageCarousel setIsImageModalOpen={setIsImageModalOpen} />
        )}
        <div className="resultsFullContentContainer">
          <h1>{plan?.plan_data.destination.location}</h1>
          <p className="resultsFullDescription">
            {plan?.plan_data.destination.overview}
          </p>
          {isImageLoading ? (
            <div className="imageLoadingContainer">
              <Skeleton
                variant="rounded"
                width={250}
                height={20}
                sx={{ bgcolor: "lightgray" }}
              />
              <p style={{ color: "gray" }}>
                Generating your destination image...
              </p>
            </div>
          ) : (
            <img
              src={plan?.photos_first_destination[0]}
              alt=""
              className="locationImage"
            />
          )}
          {/* <div className="imgBlurBackground"> */}
          <div className="resultsUpgradeContentContainer">
            <div className="upgradeContainerHeader">
              <h3 style={{ color: "white", fontSize: "22px", margin: "5px 0" }}>
                Unlock your personalized travel guide for{" "}
                {plan?.plan_data.destination.location} + bonus destination
              </h3>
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
              <div className="previewListBox">
                <div className="previewListContainer">
                  <CheckCircleIcon
                    style={{ fill: "green", marginRight: "10px" }}
                  />
                  <p>
                    <span style={{ fontWeight: "bold" }}>
                      Complete {plan.plan_data.destination.itinerary.length}-day
                      itinerary
                    </span>{" "}
                    - built around your preferences and timeline
                  </p>
                </div>
                <div className="previewListContainer">
                  <CheckCircleIcon
                    style={{ fill: "green", marginRight: "10px" }}
                  />
                  <p>
                    <span style={{ fontWeight: "bold" }}>
                      15+ curated recommendations
                    </span>{" "}
                    - the best options for your interests, not generic tourist
                    traps{" "}
                  </p>
                </div>
                <div className="previewListContainer">
                  <CheckCircleIcon
                    style={{ fill: "green", marginRight: "10px" }}
                  />
                  <p>
                    <span style={{ fontWeight: "bold" }}>Save 10+ hours</span>{" "}
                    of scrolling through blogs, Reddit threads, and searches
                  </p>
                </div>
                <div className="previewListContainer">
                  <CheckCircleIcon
                    style={{ fill: "green", marginRight: "10px" }}
                  />
                  <p>
                    <span style={{ fontWeight: "bold" }}>
                      Fully customizable
                    </span>{" "}
                    - adjust recommendations, invite others, and download PDF
                  </p>
                </div>
              </div>

              {/* <p
                style={{
                  fontSize: "16px",
                  color: "var(--ocean-blue)",
                  margin: "20px 0",
                }}
              >
                Join 70+ travelers who've planned smarter with Planible since we
                launched!
              </p> */}

              {hasResponse && (
                <button
                  className="priceBoxButton"
                  onClick={() => openCheckoutModal()}
                >
                  <div></div>
                  <div className="priceBoxButtonCenter">
                    Buy with
                    <img
                      src={StripeImg}
                      alt="secure checkout with Stripe"
                      className="stripeLogo"
                    />
                  </div>
                  <p className="priceBoxButtonRight">$9</p>
                </button>
              )}
            </div>
          </div>
          {/* </div> */}

          <div className="planContentBlock">
            <h2>Where to stay:</h2>

            <div className="planListContainer">
              {plan?.plan_data?.destination?.places_to_stay[0]?.images &&
                plan?.plan_data?.destination?.places_to_stay[0].images.length >
                  0 && (
                  <div
                    className="planListImageContainer"
                    onClick={() =>
                      openImageModal(
                        plan?.plan_data?.destination?.places_to_stay?.[0]
                          ?.images ?? []
                      )
                    }
                  >
                    <img
                      src={
                        plan?.plan_data.destination?.places_to_stay?.[0]
                          ?.images?.[0]
                      }
                      alt=""
                      className="planListImage imageLarge"
                    />
                    {plan?.plan_data.destination?.places_to_stay?.[0]
                      ?.images?.[1] && (
                      <div className="planListThumbnailContainer">
                        <img
                          src={
                            plan?.plan_data.destination?.places_to_stay?.[0]
                              ?.images?.[1]
                          }
                          alt=""
                          className="thumbnail"
                        />
                        {/* <img
                        src={
                          plan?.plan_data.destination?.places_to_stay?.[0]
                            ?.images?.[2]
                        }
                        alt=""
                        className="thumbnail thumbnail2"
                      /> */}
                      </div>
                    )}
                  </div>
                )}
              <li
                key={`${plan?.plan_data?.destination?.places_to_stay[0]?.name}`}
              >
                <span style={{ fontWeight: "bold" }}>
                  {plan?.plan_data?.destination?.places_to_stay[0]?.name}
                </span>{" "}
                in {plan?.plan_data?.destination?.places_to_stay[0]?.location}:{" "}
                {
                  plan?.plan_data?.destination?.places_to_stay[0]
                    ?.why_recommended
                }{" "}
                {plan?.plan_data?.destination?.places_to_stay[0]?.price_range}.{" "}
                {plan?.plan_data?.destination?.places_to_stay[0]
                  ?.google_maps_link ? (
                  <IconButton
                    component="a"
                    href={
                      plan.plan_data.destination.places_to_stay[0]
                        .google_maps_link
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${plan.plan_data.destination.places_to_stay[0].name} on Google Maps`}
                    size="small"
                    sx={{
                      padding: "0px",
                    }}
                  >
                    <OpenInNewIcon
                      className="mapIcon"
                      sx={{
                        fill: "var(--ocean-blue)",
                        fontSize: "medium",
                      }}
                    />
                  </IconButton>
                ) : (
                  <IconButton
                    component="a"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      plan.plan_data.destination.places_to_stay[0].name ?? ""
                    )}%20${encodeURIComponent(
                      plan.plan_data.destination.places_to_stay[0].location ??
                        ""
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${plan.plan_data.destination.places_to_stay[0].name} on Google Maps`}
                    size="small"
                    sx={{
                      padding: "0px",
                    }}
                  >
                    <OpenInNewIcon
                      className="mapIcon"
                      sx={{
                        fill: "var(--ocean-blue)",
                        fontSize: "medium",
                      }}
                    />
                  </IconButton>
                )}
              </li>
            </div>
            <Accommodations plan={plan} />
          </div>

          <div className="planContentBlock">
            <h2>Places to eat:</h2>

            <div className="planListContainer">
              {plan?.plan_data?.destination?.restaurants[0]?.images &&
                plan?.plan_data?.destination?.restaurants[0]?.images.length >
                  0 && (
                  <div
                    className="planListImageContainer"
                    onClick={() =>
                      openImageModal(
                        plan?.plan_data?.destination?.restaurants?.[0]
                          ?.images ?? []
                      )
                    }
                  >
                    <img
                      src={
                        plan?.plan_data.destination?.restaurants?.[0]
                          ?.images?.[0]
                      }
                      alt=""
                      className="planListImage imageLarge"
                    />
                    {plan?.plan_data.destination?.restaurants?.[0]
                      ?.images?.[1] && (
                      <div className="planListThumbnailContainer">
                        <img
                          src={
                            plan?.plan_data.destination?.restaurants?.[0]
                              ?.images?.[1]
                          }
                          alt=""
                          className="thumbnail"
                        />
                        {/* <img
                        src={
                          plan?.plan_data.destination?.restaurants?.[0]
                            ?.images?.[2]
                        }
                        alt=""
                        className="thumbnail thumbnail2"
                      /> */}
                      </div>
                    )}
                  </div>
                )}
              <li
                key={`${plan?.plan_data?.destination?.restaurants[0]?.restaurant_name}`}
              >
                <span style={{ fontWeight: "bold" }}>
                  {
                    plan?.plan_data?.destination?.restaurants[0]
                      ?.restaurant_name
                  }
                </span>{" "}
                ({plan?.plan_data?.destination?.restaurants[0]?.restaurant_type}
                ): {
                  plan?.plan_data?.destination?.restaurants[0]?.description
                }{" "}
                {plan.plan_data.destination.restaurants[0].google_maps_link ? (
                  <IconButton
                    component="a"
                    href={
                      plan.plan_data.destination.restaurants[0].google_maps_link
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${plan.plan_data.destination.restaurants[0].restaurant_name} on Google Maps`}
                    size="small"
                    sx={{
                      padding: "0px",
                    }}
                  >
                    <OpenInNewIcon
                      className="mapIcon"
                      sx={{
                        fill: "var(--ocean-blue)",
                        fontSize: "medium",
                      }}
                    />
                  </IconButton>
                ) : (
                  <IconButton
                    component="a"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      plan.plan_data.destination.restaurants[0]
                        .restaurant_name ?? ""
                    )}%20${encodeURIComponent(
                      plan.plan_data.destination.restaurants[0].location ?? ""
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${plan.plan_data.destination.restaurants[0].restaurant_name} on Google Maps`}
                    size="small"
                    sx={{
                      padding: "0px",
                    }}
                  >
                    <OpenInNewIcon
                      className="mapIcon"
                      sx={{
                        fill: "var(--ocean-blue)",
                        fontSize: "medium",
                      }}
                    />
                  </IconButton>
                )}
              </li>
            </div>

            <Restaurants plan={plan} />
          </div>

          <div className="planContentBlock">
            <h2>Things to do while you're there:</h2>

            <div className="planListContainer">
              {plan?.plan_data?.destination?.things_to_do[0]?.images &&
                plan?.plan_data?.destination?.things_to_do[0]?.images.length >
                  0 && (
                  <div
                    className="planListImageContainer"
                    onClick={() =>
                      openImageModal(
                        plan?.plan_data?.destination?.things_to_do?.[0]
                          ?.images ?? []
                      )
                    }
                  >
                    <img
                      src={
                        plan?.plan_data.destination?.things_to_do?.[0]
                          ?.images?.[0]
                      }
                      alt=""
                      className="planListImage imageLarge"
                    />
                    {plan?.plan_data.destination?.things_to_do?.[0]
                      ?.images?.[1] && (
                      <div className="planListThumbnailContainer">
                        <img
                          src={
                            plan?.plan_data.destination?.things_to_do?.[0]
                              ?.images?.[1]
                          }
                          alt=""
                          className="thumbnail"
                        />
                        {/* <img
                        src={
                          plan?.plan_data.destination?.things_to_do?.[0]
                            ?.images?.[2]
                        }
                        alt=""
                        className="thumbnail thumbnail2"
                      /> */}
                      </div>
                    )}
                  </div>
                )}
              <li
                key={`${plan.plan_data.destination.things_to_do[0].destination_name}`}
              >
                <span style={{ fontWeight: "bold" }}>
                  {plan.plan_data.destination.things_to_do[0].destination_name}
                </span>
                : {plan.plan_data.destination.things_to_do[0].description}{" "}
                {plan.plan_data.destination.things_to_do[0].google_maps_link ? (
                  <IconButton
                    component="a"
                    href={
                      plan.plan_data.destination.things_to_do[0]
                        .google_maps_link
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${plan.plan_data.destination.things_to_do[0].destination_name} on Google Maps`}
                    size="small"
                    sx={{
                      padding: "0px",
                    }}
                  >
                    <OpenInNewIcon
                      className="mapIcon"
                      sx={{
                        fill: "var(--ocean-blue)",
                        fontSize: "medium",
                      }}
                    />
                  </IconButton>
                ) : (
                  <IconButton
                    component="a"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      plan.plan_data.destination.things_to_do[0]
                        .destination_name ?? ""
                    )}%20${encodeURIComponent(
                      plan.plan_data.destination.things_to_do[0].location ?? ""
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${plan.plan_data.destination.things_to_do[0].destination_name} on Google Maps`}
                    size="small"
                    sx={{
                      padding: "0px",
                    }}
                  >
                    <OpenInNewIcon
                      className="mapIcon"
                      sx={{
                        fill: "var(--ocean-blue)",
                        fontSize: "medium",
                      }}
                    />
                  </IconButton>
                )}
              </li>
            </div>
            <Activities plan={plan} />
          </div>

          <div className="resultsInfoBox">
            <h2 style={{ textAlign: "center", fontWeight: "normal" }}>
              Important info for your trip:
            </h2>
            <div className="resultsInfoBoxText">
              <div className="resultsInfoBoxText-header">Best time to go:</div>
              <div className="resultsInfoBoxText-p textBlur">
                An example: Your travel dates in September are perfect! It's
                known as 'locals' summer' because the big tourist crowds are
                gone, but you still get fantastic, sunny weather with average
                highs in the mid-70s. The ocean water is at its warmest, which
                is ideal for surfing.
              </div>
            </div>
            <div className="resultsInfoBoxText">
              <div className="resultsInfoBoxText-header">Estimated cost:</div>
              <div className="resultsInfoBoxText-p textBlur">
                An example: For a solo traveler from Chicago for 4 nights, a
                comfortable budget would be $2000-$3500. This should easily
                cover round-trip flights (approx. $300-$500), 4 nights of
                accommodation ($1200-$2000 for a mid-to-upper range hotel), food
                ($400-$600), and activities/lessons ($200-$400). This fits well
                within your $1000-$5000 budget.
              </div>
            </div>

            <div className="resultsInfoBoxText">
              <div className="resultsInfoBoxText-header">What to pack:</div>
              <div className="resultsInfoBoxText-p textBlur">
                an example: Pack layers! Think t-shirts, shorts, and sandals for
                the day, but also bring a sweatshirt or light jacket for cooler
                evenings by the coast. You'll definitely need swimwear, a hat,
                sunglasses, and strong sunscreen. Casual attire is fine for most
                places, even nicer restaurants.
              </div>
            </div>

            <div className="resultsInfoBoxText">
              <div className="resultsInfoBoxText-header">Other tips:</div>
              <div className="resultsInfoBoxText-p">
                {plan?.plan_data.destination.helpful_tips}
              </div>
            </div>
          </div>
          <div className="resultsItineraryContainer">
            <h2>Here's an itinerary made for you:</h2>

            <div className="itineraryDayContainer" key="example - 1">
              <div className="itineraryDayHeader">
                <h3
                  style={{
                    margin: "10px 0 5px 0",
                    color: "var(--ocean-blue)",
                    fontSize: "22px",
                  }}
                >{`Day ${plan?.plan_data.destination.itinerary[0].day_num}: ${plan?.plan_data.destination.itinerary[0].summary}`}</h3>
              </div>
              <div className="itineraryDayListContainer">
                <div className="itineraryDayListItemContainer">
                  <div className="itineraryListItemTime">
                    <h4 className="resultsItineraryH4">Morning</h4>
                  </div>
                  <div className="lineDivider"></div>
                  <div className="itineraryListItemContent">
                    <p className="itinerary-unknown-p-mod">
                      {plan?.plan_data.destination.itinerary[0].morning}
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
                      {plan?.plan_data.destination.itinerary[0].afternoon}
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
                      {plan?.plan_data.destination.itinerary[0].evening}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <Itinerary_Unknown />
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
              Get your complete {plan?.plan_data.destination.location} guide +{" "}
              {plan.plan_data.destination.itinerary.length}-day itinerary as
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
                <div></div>
                <div className="priceBoxButtonCenter">
                  Buy with
                  <img
                    src={StripeImg}
                    alt="secure checkout with Stripe"
                    className="stripeLogo"
                  />
                </div>
                <p className="priceBoxButtonRight">$9</p>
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
