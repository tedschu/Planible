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

import PlanEditTooltip from "../../PlanEditTooltip";
import { Skeleton } from "@mui/material";
import PlanImageCarousel from "../../PlanImageCarousel";
import PlacesToStay from "../../resultsItems/PlacesToStay";
import Restaurants from "../../resultsItems/Restaurants";
import Activities from "../../resultsItems/Activities";
import UpgradePrompt from "../../UpgradePrompt";
import EditFeaturePopup from "../../EditFeaturePopup";
import DateRangeIcon from "@mui/icons-material/DateRange";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import LuggageIcon from "@mui/icons-material/Luggage";
import LightbulbOutlineIcon from "@mui/icons-material/LightbulbOutline";
import PlaceIcon from "@mui/icons-material/Place";
import ItineraryTipPopup from "../../ItineraryTipPopup";
import PlanUpgradeBox from "../../PlanUpgradeBox";

type ResultsProps = {
  plan: PlanKnown;
  planID: number;
};

function Results_Full_Known({ plan, planID }: ResultsProps) {
  const {
    isShareModalOpen,
    setIsShareModalOpen,
    setPlanShareData,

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
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  const [showEditFeatureModal, setShowEditFeatureModal] = useState(false);
  const [showItineraryTip, setShowItineraryTip] = useState(false);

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

  console.log("This is userInfo (for plansPurchasedTotal): ", userInfo);
  console.log("This is showUpgradePrompt: ", showUpgradePrompt);

  // If the user did not create the plan, do not show the share button
  // Also, show banner for upgrade if a first-time visitor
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

    if (!plan.is_paid) {
      setShowUpgradePrompt(true);
    }

    // For logged out users (e.g. for publicly shared plans), do not show share / edit buttons
    if (!userInfo?.id) setShowShareButton(false);
  }, [userInfo?.id, plan?.user_id]);

  // useEffect to update loading state for hero image:
  useEffect(() => {
    if (plan?.photos_first_destination?.length > 0) {
      setIsImageLoading(false);
    } else setIsImageLoading(true);
  }, [plan?.photos_first_destination]);

  console.log(plan.is_paid);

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

  console.log("This is plan: ", plan);
  return (
    <>
      <div className="resultContentContainer" id="destination">
        {isShareModalOpen && <SharePlan />}
        {isEditModalOpen && <EditPlan />}
        {isImageModalOpen && (
          <PlanImageCarousel setIsImageModalOpen={setIsImageModalOpen} />
        )}

        <div className="resultsFullContentContainer">
          <h1>{plan?.plan_data?.destination?.location}</h1>

          <div className="iconsContainer">
            {showEditFeatureModal && (
              <EditFeaturePopup
                setShowEditFeatureModal={setShowEditFeatureModal}
              />
            )}

            {plan.is_paid ? (
              // PLAN IS PAID
              <>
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
                    onClick={downloadPDF}
                    className="icons"
                    disabled={isDownloading}
                  >
                    <DownloadIcon sx={{ fontSize: "extra large" }} />
                  </button>
                )}
              </>
            ) : (
              // PLAN IS NOT PAID
              <>
                <button
                  type="button"
                  className="iconsGray"
                  onClick={() => setShowEditFeatureModal(true)}
                >
                  <PeopleIcon sx={{ fontSize: "extra large", fill: "white" }} />
                </button>
                <button
                  type="button"
                  className="iconsGray"
                  onClick={() => setShowEditFeatureModal(true)}
                >
                  <ModeEditIcon
                    sx={{ fontSize: "extra large", fill: "white" }}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditFeatureModal(true)}
                  className="iconsGray"
                >
                  <DownloadIcon
                    sx={{ fontSize: "extra large", fill: "white" }}
                  />
                </button>

                {showTooltip && (
                  <PlanEditTooltip setShowTooltip={setShowTooltip} />
                )}
              </>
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
                height={55}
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
            <h2 className="resultsSectionHeader">Where to stay:</h2>

            <PlacesToStay
              plan={plan}
              setIsImageModalOpen={setIsImageModalOpen}
            />
          </div>

          <div className="planContentBlock">
            <h2 className="resultsSectionHeader">Places to eat:</h2>

            <Restaurants
              plan={plan}
              setIsImageModalOpen={setIsImageModalOpen}
            />
          </div>

          <div className="planContentBlock">
            <h2 className="resultsSectionHeader">
              Things to do while you're there:
            </h2>
            <Activities setIsImageModalOpen={setIsImageModalOpen} plan={plan} />
          </div>

          <div className="resultsInfoBox">
            <h2 className="resultsSectionHeader">
              Important info for your trip:
            </h2>
            <div className="resultsInfoBoxWrapper">
              <DateRangeIcon
                sx={{
                  backgroundColor: "rgba(230, 230, 230, 1)",
                  padding: "5px",
                  borderRadius: "10px",
                  marginTop: "15px",
                }}
              />
              <div className="resultsInfoBoxText">
                <div className="resultsInfoBoxText-header">Best time to go</div>
                <div className="resultsInfoBoxText-p">
                  {plan?.plan_data?.destination?.time_to_go}
                </div>
              </div>
            </div>
            <div className="resultsInfoBoxWrapper">
              <AttachMoneyIcon
                sx={{
                  backgroundColor: "rgba(230, 230, 230, 1)",
                  padding: "5px",
                  borderRadius: "10px",
                  marginTop: "15px",
                }}
              />
              <div className="resultsInfoBoxText">
                <div className="resultsInfoBoxText-header">Estimated cost</div>
                <div className="resultsInfoBoxText-p">
                  {plan?.plan_data?.destination?.estimated_cost}
                </div>
              </div>
            </div>

            {plan?.plan_data?.destination?.what_to_pack && (
              <div className="resultsInfoBoxWrapper">
                <LuggageIcon
                  sx={{
                    backgroundColor: "rgba(230, 230, 230, 1)",
                    padding: "5px",
                    borderRadius: "10px",
                    marginTop: "15px",
                  }}
                />
                <div className="resultsInfoBoxText">
                  <div className="resultsInfoBoxText-header">What to pack</div>
                  <div className="resultsInfoBoxText-p">
                    {plan?.plan_data.destination?.what_to_pack}
                  </div>
                </div>
              </div>
            )}

            <div className="resultsInfoBoxWrapper infoBoxBottom">
              <PlaceIcon
                sx={{
                  backgroundColor: "rgba(230, 230, 230, 1)",
                  padding: "5px",
                  borderRadius: "10px",
                  marginTop: "15px",
                }}
              />
              <div className="resultsInfoBoxText">
                <div className="resultsInfoBoxText-header">Other tips</div>
                <div className="resultsInfoBoxText-p">
                  {plan?.plan_data?.destination?.helpful_tips}
                </div>
              </div>
            </div>
          </div>

          <div className="resultsItineraryContainer">
            <div className="itineraryHeaderContainer">
              <h2 className="resultsSectionHeader">Your itinerary</h2>
              <div
                className="itineraryTip"
                onClick={() => setShowItineraryTip(true)}
              >
                <LightbulbOutlineIcon
                  sx={{
                    fill: "rgba(131, 111, 0, 1)",
                    width: "16px",
                    height: "16px",

                    // background: "gold",
                  }}
                />
                <p
                  style={{
                    margin: "0",
                    color: "rgba(131, 111, 0, 1)",
                    fontSize: "12px",
                  }}
                >
                  Tip
                </p>
                {showItineraryTip && (
                  <ItineraryTipPopup
                    setShowItineraryTip={setShowItineraryTip}
                  />
                )}
              </div>
            </div>

            {/* Itinerary */}
            {plan?.plan_data?.destination?.itinerary?.map((day, index) => {
              // If the plan isn't paid yet, only show the first day (index) of the itinerary (return null for rest)
              if (!plan.is_paid && index > 0) {
                return null;
              }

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

          {!plan.is_paid && <PlanUpgradeBox plan={plan} planID={planID} />}

          {plan.is_paid && (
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
                  {(plan.modified_first_destination_count ?? 0) < 2 &&
                    userInfo.plansPurchasedTotal > 0 && (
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
                  onClick={downloadPDF}
                  className="icons"
                  disabled={isDownloading}
                >
                  <DownloadIcon sx={{ fontSize: "extra large" }} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {showUpgradePrompt && (
        <UpgradePrompt setShowUpgradePrompt={setShowUpgradePrompt} />
      )}
    </>
  );
}

export default Results_Full_Known;
