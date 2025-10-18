import { PlanKnown, DestinationKnown } from "../../../types/types";
import PeopleIcon from "@mui/icons-material/People";
import ModeEditIcon from "@mui/icons-material/ModeEdit";
import { useAppContext } from "../../../contexts/AppContext";
import { useAuth } from "../../../contexts/AuthContext";
import SharePlan from "../../SharePlan";
import { useEffect, useState } from "react";
// import { Link } from "react-router-dom";
import EditPlan from "../../EditPlan";
import DownloadIcon from "@mui/icons-material/Download";

import { IconButton } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import PlanEditTooltip from "../../PlanEditTooltip";
import { Skeleton } from "@mui/material";

type ResultsProps = {
  plan: PlanKnown;
  planID: number;
};

function Results_Full_Known({ plan, planID }: ResultsProps) {
  const {
    isShareModalOpen,
    setIsShareModalOpen,
    setPlanShareData,
    setPlan,
    isEditModalOpen,
    setIsEditModalOpen,
    setRevisedPlan,
  } = useAppContext();
  const { userInfo } = useAuth();
  // Determines if share and edit buttons are shown
  const [showShareButton, setShowShareButton] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  const openSharePlan = (id: number, destination: string, imageUrl: string) => {
    // Update planID state value
    // Open modal with SharePlan component

    setPlanShareData((prevState) => ({
      ...prevState,
      planID: id,
      destination: destination,
      second_destination: "",
      imageUrl: imageUrl,
    }));
    setIsShareModalOpen(true);
  };

  const openEditModal = (
    id: number,
    planData: DestinationKnown,
    modified_count: number
  ) => {
    setRevisedPlan((prevState) => ({
      ...prevState,
      plan_id: id,
      plan_data: planData,
      plan_type: "DESTINATION_KNOWN",
      plan_key: "destination",
      user_feedback: "",
      modified_count: modified_count,
    }));

    setIsEditModalOpen(true);
  };

  // If the user did not create the plan, do not show the share button
  useEffect(() => {
    // Ensure we have the necessary data before making a comparison
    if (!plan?.user_id) return;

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

  // useEffect to trigger re-render when image is updated in Plan state
  useEffect(() => {
    console.log(
      "In useEffect, here is photos_first_dest:",
      plan.photos_first_destination
    );

    // If image already exists in array by the time the page renders, do not make further calls and exit function
    if (plan?.photos_first_destination.length > 0) {
      console.log(
        "Image is already in the array - no polling / further calls are needed..."
      );
      setIsImageLoading(false);
      return;
    }

    // If image doesn't exist in Plan state yet, render loading state
    if (!plan?.photos_first_destination.length) setIsImageLoading(true);

    const fetchPlanData = async () => {
      try {
        console.log("Fetching plan data...");
        const response = await fetch(`/api/plans/${planID}`, {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
        });

        const data = await response.json();
        console.log("Here is data: ", data);

        if (data?.plan?.photos_first_destination?.length > 0) {
          console.log("Image loaded successfully...");
          setPlan(data.plan);
          setIsImageLoading(false);
          clearInterval(interval);
          return;
        }
      } catch (error) {
        console.error("Error fetching plan data during polling:", error);
      }
    };

    //Fetch immediately on mount
    console.log("Calling fetchPlanData on mount...");
    fetchPlanData();

    // If it hits here, image doesn't exist yet, so we start "polling" or re-calling every 15 seconds...
    const interval = setInterval(fetchPlanData, 15000);

    // Stop polling after 2 minutes
    const timeout = setTimeout(() => {
      console.log("polling timeout / 2 minutes");
      setIsImageLoading(false);
      clearInterval(interval);
    }, 120000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [planID, plan?.photos_first_destination.length]);

  console.log("Here is showShareButton: ", showShareButton);
  console.log("Here is userInfo.id: ", userInfo.id);
  console.log("here is plan.user_id:", plan.user_id);
  console.log("here is plan:", plan);

  const downloadPDF = async () => {
    try {
      setIsDownloading(true);

      const response = await fetch("/api/pdf/generate-pdf-known", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ plan: plan }),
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
      <div className="resultContentContainer" id="destination">
        {isShareModalOpen && <SharePlan />}
        {isEditModalOpen && <EditPlan />}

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
                onClick={downloadPDF}
                className="icons"
                disabled={isDownloading}
              >
                <DownloadIcon sx={{ fontSize: "extra large" }} />
              </button>
            )}
          </div>

          <p className="resultsFullDescription">
            {plan?.plan_data?.destination?.overview}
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
              src={plan?.photos_first_destination[0]}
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
                    {place.location} : {place.why_recommended}{" "}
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
                  {/* Backwards compatibility for google_maps_link included in AI response (newer plans build this here to conserve API response processing) */}
                  {place.google_maps_link ? (
                    <IconButton
                      component="a"
                      href={place.google_maps_link} //https://www.google.com/maps/search/?api=1&query={name}%20{location}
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
                  <li
                    key={`${destination.destination_name} - ${index}`}
                    // style={index > 2 ? { filter: "blur(4px)" } : {}} // BLUR OUT
                  >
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
                        )}%20${encodeURIComponent(destination.location ?? "")}`}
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
                          sx={{ fill: "var(--ocean-blue)", fontSize: "medium" }}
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
                    {plan?.plan_data?.destination?.what_to_pack}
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
            <h2>Your itinerary:</h2>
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
                        <li>Activities: {day.evening?.activities || "None"}</li>
                        <li>Dining: {day.evening?.dining || "None"}</li>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="iconsContainerBottom">
            {showShareButton && (
              <>
                <button
                  type="button"
                  className="icons"
                  onClick={() =>
                    openSharePlan(
                      planID,
                      plan.plan_data.destination.location,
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
                        plan.modified_first_destination_count ?? 0
                      )
                    }
                  >
                    <ModeEditIcon sx={{ fontSize: "extra large" }} />
                  </button>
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
                onClick={downloadPDF}
                className="icons"
                disabled={isDownloading}
              >
                <DownloadIcon sx={{ fontSize: "extra large" }} />
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default Results_Full_Known;
