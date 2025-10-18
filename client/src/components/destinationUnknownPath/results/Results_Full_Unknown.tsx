import { Plan, Destination, PlanKey } from "../../../types/types";
import PeopleIcon from "@mui/icons-material/People";
import ModeEditIcon from "@mui/icons-material/ModeEdit";
import { useAppContext } from "../../../contexts/AppContext";
import SharePlan from "../../SharePlan";
import { useEffect, useState } from "react";
// import { Link } from "react-router-dom";
import EditPlan from "../../EditPlan";
import { useAuth } from "../../../contexts/AuthContext";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { IconButton } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import { Skeleton } from "@mui/material";
import PlanEditTooltip from "../../PlanEditTooltip";
import PlanImageCarousel from "../../PlanImageCarousel";

type ResultsProps = {
  plan: Plan;
  planID: number;
};

function Results_Full_Unknown({ plan, planID }: ResultsProps) {
  const {
    isShareModalOpen,
    setIsShareModalOpen,
    setPlanShareData,
    setPlan,
    setRevisedPlan,
    isEditModalOpen,
    setIsEditModalOpen,
  } = useAppContext();
  const { userInfo } = useAuth();

  const [showShareButton, setShowShareButton] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [isSecondImageLoading, setIsSecondImageLoading] = useState(false);
  const [isSecondPlanLoading, setIsSecondPlanLoading] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);

  const openSharePlan = (
    id: number,
    destination: string,
    second_destination: string,
    imageUrl: string
  ) => {
    // Update planID state value
    // Open modal with SharePlan component

    setPlanShareData((prevState) => ({
      ...prevState,
      planID: id,
      destination: destination,
      second_destination: second_destination,
      imageUrl: imageUrl,
    }));
    setIsShareModalOpen(true);
  };

  const openEditModal = (
    id: number,
    planData: Destination,
    planKey: string,
    modified_count: number
  ) => {
    setRevisedPlan((prevState) => ({
      ...prevState,
      plan_id: id,
      plan_data: planData,
      plan_type: "DESTINATION_UNKNOWN",
      plan_key: planKey as PlanKey,
      user_feedback: "",
      modified_count: modified_count,
    }));

    setIsEditModalOpen(true);
  };

  // If the user did not create the plan, do not show the share button
  useEffect(() => {
    if (!plan?.user_id) return;

    // Signed-in users: Verify if share /edit buttons should be shown, and if tooltip should be shown
    if (userInfo?.id && plan?.user_id) {
      const isOwner = userInfo.id === plan.user_id;
      setShowShareButton(isOwner);
      const hasSeenTooltip = localStorage.getItem("hasSeenTooltip");
      if (!hasSeenTooltip) {
        setShowTooltip(true);
      }
    }

    // For logged out users (e.g. for publicly shared plans), do not show share / edit buttons
    if (!userInfo?.id) setShowShareButton(false);
  }, [userInfo?.id, plan?.user_id]);

  // useEffect to trigger re-render when second_destination data is updated in Plan state
  useEffect(() => {
    // Early exit if all data is already loaded
    if (
      plan?.photos_second_destination?.length > 0 &&
      plan?.photos_first_destination?.length > 0 &&
      plan?.plan_data?.second_destination?.location &&
      plan?.comparison_data_unknown
    ) {
      console.log("All data already exists. No polling needed.");
      setIsSecondPlanLoading(false);
      setIsImageLoading(false);
      setIsSecondImageLoading(false);
      return;
    }

    // The following are checks to update loading states based on what's currently in the Plan state
    if (!plan?.photos_first_destination?.length) setIsImageLoading(true);
    if (!plan?.plan_data?.second_destination?.location)
      setIsSecondPlanLoading(true);
    if (!plan?.photos_second_destination?.length) setIsSecondImageLoading(true);

    const fetchPlanData = async () => {
      try {
        console.log("Fetching planData...");
        const response = await fetch(`/api/plans/${planID}`, {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
        });

        const data = await response.json();
        console.log("Here is data: ", data);

        // Track whether we should update plan state
        let shouldUpdatePlanState = false;

        // Update state and remove loading state for first image when this data returns
        if (
          data?.plan?.photos_first_destination?.length > 0 &&
          !plan?.photos_first_destination?.length
        ) {
          console.log("First image loaded successfully...");
          shouldUpdatePlanState = true;
          setIsImageLoading(false);
        }

        // Update state and remove loading state for second plan (no image) when this data returns
        if (
          data?.plan?.plan_data?.second_destination.location &&
          !plan?.plan_data?.second_destination?.location
        ) {
          console.log("Second plan loaded successfully...");
          shouldUpdatePlanState = true;
          setIsSecondPlanLoading(false);
        }

        // Update state and remove loading state for comparison data when this data returns
        if (
          data?.plan?.comparison_data_unknown &&
          !plan.comparison_data_unknown
        ) {
          console.log("Comparison loaded successfully...");
          shouldUpdatePlanState = true;
        }

        // Check for second image
        if (
          data?.plan?.photos_second_destination?.length > 0 &&
          !plan?.photos_second_destination?.length
        ) {
          console.log("Second image loaded successfully");
          setIsSecondImageLoading(false);
          shouldUpdatePlanState = true;
        }

        // Update plan state once if any new data came in
        if (shouldUpdatePlanState) {
          setPlan(data.plan);
        }

        // Stop polling when everything is loaded
        if (
          data?.plan?.plan_data?.second_destination?.location &&
          data?.plan?.photos_second_destination?.length > 0 &&
          data?.plan?.photos_first_destination?.length > 0 &&
          data?.plan?.comparison_data_unknown
        ) {
          console.log("All data loaded, stopping poll");
          clearInterval(interval);
        }
      } catch (error) {
        console.error("Error fetching plan data during polling:", error);
      }
    };

    // Call for planData immediately on mount
    console.log("Calling fetchPlanData on mount...");
    fetchPlanData();

    const interval = setInterval(fetchPlanData, 20000);

    // Stop polling after 2 minutes
    const timeout = setTimeout(() => {
      console.log("polling timeout / 2 minutes");
      setIsImageLoading(false);
      setIsSecondImageLoading(false);
      setIsSecondPlanLoading(false);
      clearInterval(interval);
    }, 120000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [
    planID,
    plan?.photos_first_destination?.length,
    plan?.photos_second_destination?.length,
    plan?.plan_data?.second_destination?.location,
    plan?.comparison_data_unknown,
  ]);

  const downloadPDF = async (plan_data: Destination, imgURL: string) => {
    try {
      setIsDownloading(true);

      // TODO: MAKE SURE DESTINATION AND SECOND_DESTINATION ARE PASSED IDENTICALLY
      // PASS EVERYTHING INSIDE "DESTINATION / SECOND DESTINATION"
      const response = await fetch("/api/pdf/generate-pdf-unknown", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ plan_data: plan_data, imgURL: imgURL }),
      });

      if (!response.ok) {
        throw new Error("PDF generation failed");
      }

      // Create download
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Planible-travel-plan.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("PDF download failed:", error);
      // You might want to show a user-friendly error message
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  console.log(plan);

  return (
    <>
      <div className="resultContentContainer">
        {isShareModalOpen && <SharePlan />}
        {isEditModalOpen && <EditPlan />}
        {isImageModalOpen && (
          <PlanImageCarousel setIsImageModalOpen={setIsImageModalOpen} />
        )}

        <div className="resultsFullContentContainer">
          <h1>{plan?.plan_data?.destination?.location}</h1>

          <div className="iconsContainer">
            {showShareButton && (
              <>
                <button
                  type="button"
                  className="icons"
                  onClick={() =>
                    openSharePlan(
                      planID,
                      plan.plan_data.destination.location,
                      plan.plan_data.second_destination.location,
                      plan.photos_first_destination[0]
                    )
                  }
                >
                  <PeopleIcon sx={{ fontSize: "extra large" }} />
                </button>
                {(plan.modified_first_destination_count ?? 0) < 2 && (
                  <button
                    type="button"
                    className="icons"
                    onClick={() =>
                      openEditModal(
                        planID,
                        plan.plan_data.destination,
                        "destination",
                        plan.modified_first_destination_count ?? 0
                      )
                    }
                  >
                    <ModeEditIcon sx={{ fontSize: "extra large" }} />
                  </button>
                )}
                {showTooltip && (
                  <PlanEditTooltip setShowTooltip={setShowTooltip} />
                )}
              </>
            )}

            {isDownloading ? (
              <button type="button" className="icons" disabled={isDownloading}>
                <DownloadIcon
                  sx={{ fontSize: "extra large", opacity: "0.3" }}
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  downloadPDF(
                    plan.plan_data.destination,
                    plan.photos_first_destination[0]
                  )
                }
                className="icons"
                disabled={isDownloading}
              >
                <DownloadIcon sx={{ fontSize: "extra large" }} />
              </button>
            )}
          </div>

          <p className="resultsFullDescription">
            {plan?.plan_data.destination?.overview}
          </p>
          {isImageLoading ? (
            <div className="imageLoadingContainer">
              <Skeleton
                variant="rounded"
                width={210}
                height={210}
                sx={{ bgcolor: "lightgray" }}
              />
              <p style={{ color: "gray" }}>
                Generating your destination image...
              </p>
            </div>
          ) : (
            <img
              src={plan.photos_first_destination[0]}
              alt=""
              className="locationImage"
            />
          )}

          <div className="planContentBlock">
            <h2>Where to stay:</h2>

            {plan?.plan_data?.destination?.places_to_stay?.map(
              (place, index) => {
                return (
                  <li key={`${place.name} - ${index}`}>
                    <span style={{ fontWeight: "bold" }}>{place.name}</span> in{" "}
                    {place.location}: {place.why_recommended}{" "}
                    {place.price_range}.{" "}
                    {place.google_maps_link ? (
                      <IconButton
                        component="a"
                        href={place.google_maps_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${place.name} on Google Maps`}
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
                          place.name ?? ""
                        )}%20${encodeURIComponent(place.location ?? "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${place.name} on Google Maps`}
                        size="small"
                        sx={{
                          padding: "0px",
                        }}
                      >
                        <OpenInNewIcon
                          className="mapIcon"
                          sx={{ fill: "var(--ocean-blue)", fontSize: "medium" }}
                        />
                      </IconButton>
                    )}
                  </li>
                );
              }
            )}
          </div>

          <div className="planContentBlock">
            <h2>Places to eat:</h2>
            {plan?.plan_data?.destination?.restaurants?.map((place, index) => {
              return (
                <li key={`${place.restaurant_name} - ${index}`}>
                  <span style={{ fontWeight: "bold" }}>
                    {place.restaurant_name}
                  </span>{" "}
                  ({place.restaurant_type}): {place.description}{" "}
                  {place.google_maps_link ? (
                    <IconButton
                      component="a"
                      href={place.google_maps_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${place.restaurant_name} on Google Maps`}
                      size="small"
                      sx={{
                        padding: "0px",
                      }}
                    >
                      <OpenInNewIcon
                        className="mapIcon"
                        sx={{ fill: "var(--ocean-blue)", fontSize: "medium" }}
                      />
                    </IconButton>
                  ) : (
                    <IconButton
                      component="a"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        place.restaurant_name ?? ""
                      )}%20${encodeURIComponent(place.location ?? "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${place.restaurant_name} on Google Maps`}
                      size="small"
                      sx={{
                        padding: "0px",
                      }}
                    >
                      <OpenInNewIcon
                        className="mapIcon"
                        sx={{ fill: "var(--ocean-blue)", fontSize: "medium" }}
                      />
                    </IconButton>
                  )}
                </li>
              );
            })}
          </div>

          <div className="planContentBlock">
            <h2>Things to do while you're there:</h2>
            {plan?.plan_data?.destination?.things_to_do?.map(
              (destination, index) => {
                return (
                  <div className="planListContainer">
                    <div
                      className="planListImageContainer"
                      onClick={() => setIsImageModalOpen(true)}
                    >
                      <img
                        src="https://cdn.choosechicago.com/uploads/2019/10/AIC_Facade-900x600.png"
                        alt=""
                        className="planListImage imageLarge"
                      />
                      <div className="planListThumbnailContainer">
                        <img
                          src="https://www.chicagotribune.com/wp-content/uploads/2025/02/CTC-L-AIC-FRENCH-ART-GIFT-01.jpg?w=1569"
                          alt=""
                          className="thumbnail"
                        />
                        <img
                          src="https://media.cntraveler.com/photos/5a60ad04397fd576a36c52e5/16:9/w_2240,c_limit/Art-Institute-of-Chicago_2018_Ryerson_Library.jpg"
                          alt=""
                          className="thumbnail thumbnail2"
                        />
                      </div>
                    </div>
                    <li key={`${destination.destination_name} - ${index}`}>
                      <span style={{ fontWeight: "bold" }}>
                        {destination.destination_name}
                      </span>
                      : {destination.description}{" "}
                      {destination.google_maps_link ? (
                        <IconButton
                          component="a"
                          href={destination.google_maps_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${destination.destination_name} on Google Maps`}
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
                            destination.destination_name ?? ""
                          )}%20${encodeURIComponent(
                            destination.location ?? ""
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${destination.destination_name} on Google Maps`}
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
              <div className="resultsInfoBoxText-p">
                {plan?.plan_data?.destination?.time_to_go}
              </div>
            </div>
            <div className="resultsInfoBoxText">
              <div className="resultsInfoBoxText-header">Estimated cost:</div>
              <div className="resultsInfoBoxText-p">
                {plan?.plan_data?.destination?.estimated_cost}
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
                {plan?.plan_data?.destination?.helpful_tips}
              </div>
            </div>
          </div>
          <div className="resultsItineraryContainer">
            <h2>Here's an itinerary made for you:</h2>
            {plan?.plan_data?.destination?.itinerary?.map((day, index) => {
              return (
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
              );
            })}
          </div>
        </div>
      </div>

      {/* PLAN COMPARISON BOX */}
      {plan.comparison_data_unknown ? (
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
              <div className="comparisonContentBoxDestination titleBox">
                {plan?.plan_data?.second_destination?.location}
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
              <div className="comparisonContentBoxDestination">
                {plan?.comparison_data_unknown?.cost?.firstDestination}
              </div>
              <div className="comparisonContentBoxDestination">
                {" "}
                {plan?.comparison_data_unknown?.cost?.secondDestination}
              </div>
            </div>
          </div>
          <div className="comparisonContentRow">
            <div className="comparisonContentBoxTitle">Distance:</div>
            <div className="comparisonContentDestinationContainer">
              <div className="comparisonContentBoxDestination">
                {
                  plan?.comparison_data_unknown?.travel_distance
                    ?.firstDestination
                }
              </div>
              <div className="comparisonContentBoxDestination">
                {
                  plan?.comparison_data_unknown?.travel_distance
                    ?.secondDestination
                }
              </div>
            </div>
          </div>
          <div className="comparisonContentRow">
            <div className="comparisonContentBoxTitle">Timing:</div>
            <div className="comparisonContentDestinationWide">
              {plan?.comparison_data_unknown?.travel_timing}
            </div>
          </div>
          <div className="comparisonContentRow">
            <div className="comparisonContentBoxTitle">Budget fit:</div>
            <div className="comparisonContentDestinationWide">
              {plan?.comparison_data_unknown?.budget_highlights}
            </div>
          </div>
          <div className="comparisonContentRow">
            <div className="comparisonContentBoxTitle">Other:</div>
            <div className="comparisonContentDestinationWide">
              {plan?.comparison_data_unknown?.other_tips}
            </div>
          </div>
        </div>
      ) : (
        <div className="imageLoadingContainer">
          <Skeleton
            variant="rounded"
            width={210}
            height={90}
            sx={{ bgcolor: "lightgray" }}
          />
          <p style={{ color: "white" }}>Generating your plan comparison...</p>
        </div>
      )}

      {/* Second destination */}

      {/* Only renders if second_destination has data in object (error handling) */}
      {isSecondPlanLoading ? (
        <div className="secondDestinationLoading">
          <Skeleton
            variant="rounded"
            width={210}
            height={310}
            sx={{ bgcolor: "lightgray" }}
          />
          <p style={{ color: "white" }}>Loading a second destination...</p>
        </div>
      ) : (
        <>
          <div className="resultContentContainer">
            {isShareModalOpen && <SharePlan />}{" "}
            {isEditModalOpen && <EditPlan />}
            {/* <h2 style={{ color: "var(--action-coral)", fontSize: "16px" }}>
              Here's another recommendation (it's good to have options, right?)
            </h2> */}
            <div className="resultsFullContentContainer">
              <h1>{plan?.plan_data?.second_destination?.location}</h1>

              <div className="iconsContainer">
                {showShareButton && (
                  <>
                    <button
                      type="button"
                      className="icons"
                      onClick={() =>
                        openSharePlan(
                          planID,
                          plan.plan_data.destination.location,
                          plan.plan_data.second_destination.location,
                          plan.photos_second_destination[0]
                        )
                      }
                    >
                      <PeopleIcon sx={{ fontSize: "extra large" }} />
                    </button>
                    {(plan.modified_second_destination_count ?? 0) < 2 && (
                      <button
                        type="button"
                        className="icons"
                        onClick={() =>
                          openEditModal(
                            planID,
                            plan.plan_data.second_destination,
                            "second_destination",
                            plan.modified_second_destination_count ?? 0
                          )
                        }
                      >
                        <ModeEditIcon sx={{ fontSize: "extra large" }} />
                      </button>
                    )}
                  </>
                )}

                {isDownloading ? (
                  <button
                    type="button"
                    className="icons"
                    disabled={isDownloading}
                  >
                    <DownloadIcon
                      sx={{ fontSize: "extra large", opacity: "0.3" }}
                    />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      downloadPDF(
                        plan.plan_data.second_destination,
                        plan.photos_second_destination[0]
                      )
                    }
                    className="icons"
                    disabled={isDownloading}
                  >
                    <DownloadIcon sx={{ fontSize: "extra large" }} />
                  </button>
                )}
              </div>

              <p className="resultsFullDescription">
                {plan?.plan_data?.second_destination?.overview}
              </p>
              {isSecondImageLoading ? (
                <div className="imageLoadingContainer">
                  <Skeleton
                    variant="rounded"
                    width={210}
                    height={210}
                    sx={{ bgcolor: "lightgray" }}
                  />
                  <p style={{ color: "gray" }}>
                    Generating your destination image...
                  </p>
                </div>
              ) : (
                <img
                  src={plan.photos_second_destination[0]}
                  alt=""
                  className="locationImage"
                />
              )}

              <div className="planContentBlock">
                <h2>Where to stay:</h2>
                {plan?.plan_data?.second_destination?.places_to_stay?.map(
                  (place, index) => {
                    return (
                      <li key={`${place.name} - ${index}`}>
                        <span style={{ fontWeight: "bold" }}>{place.name}</span>{" "}
                        in {place.location}: {place.why_recommended}{" "}
                        {place.price_range}.{" "}
                        {place.google_maps_link ? (
                          <IconButton
                            component="a"
                            href={place.google_maps_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${place.name} on Google Maps`}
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
                            href={`https://www.google.com/maps/search/?api=1&query=${place.name}%20${place.location}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${place.name} on Google Maps`}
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
                    );
                  }
                )}
              </div>
              <div className="planContentBlock">
                <h2>Places to eat:</h2>
                {plan?.plan_data?.second_destination?.restaurants?.map(
                  (place, index) => {
                    return (
                      <li key={`${place.restaurant_name} - ${index}`}>
                        <span style={{ fontWeight: "bold" }}>
                          {place.restaurant_name}
                        </span>{" "}
                        ({place.restaurant_type}): {place.description}{" "}
                        {place.google_maps_link ? (
                          <IconButton
                            component="a"
                            href={place.google_maps_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${place.restaurant_name} on Google Maps`}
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
                            href={`https://www.google.com/maps/search/?api=1&query=${place.restaurant_name}%20${place.location}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${place.restaurant_name} on Google Maps`}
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
                    );
                  }
                )}
              </div>

              <div className="planContentBlock">
                <h2>Here are some things to do while you're there:</h2>
                {plan?.plan_data?.second_destination?.things_to_do?.map(
                  (destination, index) => {
                    return (
                      <li key={`${destination.destination_name} - ${index}`}>
                        <span style={{ fontWeight: "bold" }}>
                          {destination.destination_name}
                        </span>
                        : {destination.description}{" "}
                        {destination.google_maps_link ? (
                          <IconButton
                            component="a"
                            href={destination.google_maps_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${destination.destination_name} on Google Maps`}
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
                            href={`https://www.google.com/maps/search/?api=1&query=${destination.destination_name}%20${destination.location}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`View ${destination.destination_name} on Google Maps`}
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
                    );
                  }
                )}
              </div>

              <div className="resultsInfoBox">
                <h2 style={{ textAlign: "center", fontWeight: "normal" }}>
                  Important info for your trip:
                </h2>
                <div className="resultsInfoBoxText">
                  <div className="resultsInfoBoxText-header">
                    Best time to go:
                  </div>
                  <div className="resultsInfoBoxText-p">
                    {plan?.plan_data?.second_destination?.time_to_go}
                  </div>
                </div>
                <div className="resultsInfoBoxText">
                  <div className="resultsInfoBoxText-header">
                    Estimated cost:
                  </div>
                  <div className="resultsInfoBoxText-p">
                    {plan?.plan_data?.second_destination?.estimated_cost}
                  </div>
                </div>
                {plan?.plan_data?.second_destination?.what_to_pack && (
                  <>
                    <div className="resultsInfoBoxText">
                      <div className="resultsInfoBoxText-header">
                        What to pack:
                      </div>
                      <div className="resultsInfoBoxText-p">
                        {plan?.plan_data?.second_destination?.what_to_pack}
                      </div>
                    </div>
                  </>
                )}
                <div className="resultsInfoBoxText">
                  <div className="resultsInfoBoxText-header">Other tips:</div>
                  <div className="resultsInfoBoxText-p">
                    {plan?.plan_data?.second_destination?.helpful_tips}
                  </div>
                </div>
              </div>
              <div className="resultsItineraryContainer">
                <h2>Here's an itinerary made for you:</h2>
                {plan?.plan_data?.second_destination?.itinerary?.map(
                  (day, index) => {
                    return (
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
                    );
                  }
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default Results_Full_Unknown;
