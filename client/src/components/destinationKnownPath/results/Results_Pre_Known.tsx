import { PlanKnown } from "../../../types/types";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import StripeCheckout from "../../StripeCheckout";
import { useAppContext } from "../../../contexts/AppContext";
import Accommodations from "../../planFillerText/Accommodations";
import Restaurants from "../../planFillerText/Restaurants";
import Activities from "../../planFillerText/Activities";
import Itinerary from "../../planFillerText/Itinerary";
import StripeImg from "../../../assets/stripe-secure-logo.webp";
import { Skeleton } from "@mui/material";
import { useEffect, useState } from "react";
import { IconButton } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PlanImageCarousel from "../../PlanImageCarousel";

type ResultsProps = {
  plan: PlanKnown;
  hasResponse: boolean;
  // openCheckoutModal: () => void;
  // setShowFullResults: React.Dispatch<React.SetStateAction<boolean>>;
};

function Results_Pre_Known({
  plan,
  hasResponse,
}: // openCheckoutModal,
// setShowFullResults,
ResultsProps) {
  const { showCheckoutModal, setShowCheckoutModal, setCurrentThumbnailArray } =
    useAppContext();
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  const openCheckoutModal = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setShowCheckoutModal(true);
  };

  useEffect(() => {
    if (plan.photos_first_destination.length > 0) {
      setIsImageLoading(false);
    }
  }, [plan]);

  const openImageModal = (currentArray: string[]) => {
    setCurrentThumbnailArray(currentArray);
    setIsImageModalOpen(true);
  };

  return (
    <>
      {showCheckoutModal && typeof plan.plan_id === "number" && (
        <StripeCheckout
          plan_id={plan.plan_id}
          closeCheckoutModal={() => setShowCheckoutModal(false)}
          stripeReturnValue={"to_plan"}
          planType={"DESTINATION_KNOWN"}
        />
      )}
      <div className="resultContentContainer" id="destination">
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
          {/* <img src={marrakesh} className="imgBlurBackground" /> */}

          {/* PLAN PURCHASE CONTAINER */}
          <div className="resultsUpgradeContentContainer">
            <div className="upgradeContainerHeader">
              <p style={{ fontSize: "16px", color: "white", margin: "0" }}>
                Save hours of research:
              </p>
              <h3
                style={{
                  color: "white",
                  fontSize: "20px",
                  margin: "0",
                }}
              >
                Unlock your personalized {plan.plan_data.destination.location}{" "}
                travel guide
              </h3>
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
                    <span style={{ fontWeight: "bold" }}>Save hours</span> of
                    scrolling through blogs, Reddit threads, and searches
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
                <>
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
                </>
              )}
            </div>
          </div>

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
                {plan?.plan_data?.destination?.helpful_tips}
              </div>
            </div>
          </div>
          <div
            className="resultsItineraryContainer"
            style={{ marginBottom: "0" }}
          >
            <h2>Your itinerary:</h2>
            <div key="example - 1" className="itineraryDayContainer">
              <div className="itineraryDayHeader">
                <h3
                  style={{
                    margin: "10px 0 5px 0",
                    color: "var(--ocean-blue)",
                    fontSize: "22px",
                  }}
                >{`Day ${plan?.plan_data?.destination?.itinerary[0]?.day_num}: ${plan?.plan_data?.destination?.itinerary[0]?.summary}`}</h3>
              </div>
              <div className="itineraryDayListContainer">
                <div className="itineraryDayListItemContainer">
                  <div className="itineraryListItemTime">
                    <h4 className="resultsItineraryH4">Morning</h4>
                    <p>
                      {plan?.plan_data?.destination?.itinerary[0]?.morning
                        ?.time || "N/A"}
                    </p>
                  </div>
                  <div className="lineDivider"></div>
                  <div className="itineraryListItemContent">
                    <li>
                      {" "}
                      Activities:{" "}
                      {plan?.plan_data?.destination?.itinerary[0]?.morning
                        ?.activities || "None"}
                    </li>
                    <li>
                      Dining:{" "}
                      {plan?.plan_data?.destination?.itinerary[0]?.morning
                        ?.dining || "None"}
                    </li>
                  </div>
                </div>
                <div className="itineraryDayListItemContainer">
                  <div className="itineraryListItemTime">
                    <h4 className="resultsItineraryH4">Afternoon</h4>
                    <p>
                      {plan?.plan_data?.destination?.itinerary[0]?.afternoon
                        ?.time || "N/A"}
                    </p>
                  </div>
                  <div className="lineDivider"></div>
                  <div className="itineraryListItemContent">
                    <li>
                      Activities:{" "}
                      {plan?.plan_data?.destination?.itinerary[0]?.afternoon
                        ?.activities || "None"}
                    </li>
                    <li>
                      Dining:{" "}
                      {plan?.plan_data?.destination?.itinerary[0]?.afternoon
                        ?.dining || "None"}
                    </li>
                  </div>
                </div>
                <div className="itineraryDayListItemContainer">
                  <div className="itineraryListItemTime">
                    <h4 className="resultsItineraryH4">Evening</h4>
                    <p>
                      {plan?.plan_data?.destination?.itinerary[0]?.evening
                        ?.time || "N/A"}
                    </p>
                  </div>
                  <div className="lineDivider"></div>
                  <div className="itineraryListItemContent">
                    <li>
                      Activities:{" "}
                      {plan?.plan_data?.destination?.itinerary[0]?.evening
                        ?.activities || "None"}
                    </li>
                    <li>
                      Dining:{" "}
                      {plan?.plan_data?.destination?.itinerary[0]?.evening
                        ?.dining || "None"}
                    </li>
                  </div>
                </div>
              </div>
            </div>
            <Itinerary />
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
              Get your full {plan?.plan_data.destination.location} guide &{" "}
              {plan.plan_data.destination.itinerary.length}-day itinerary for
              $9!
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
    </>
  );
}

export default Results_Pre_Known;
