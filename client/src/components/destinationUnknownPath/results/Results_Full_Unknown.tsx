import { Plan, Destination, PlanKey } from "../../../types/types";
import PeopleIcon from "@mui/icons-material/People";
import ModeEditIcon from "@mui/icons-material/ModeEdit";
import { useAppContext } from "../../../contexts/AppContext";
import SharePlan from "../../SharePlan";
import { useEffect, useState } from "react";
// import { Link } from "react-router-dom";
import EditPlan from "../../EditPlan";
import { useAuth } from "../../../contexts/AuthContext";
import DownloadIcon from "@mui/icons-material/Download";
import { Skeleton } from "@mui/material";
import PlanEditTooltip from "../../PlanEditTooltip";
import PlanImageCarousel from "../../PlanImageCarousel";
import PlacesToStay from "../../resultsItems/PlacesToStay";
import Restaurants from "../../resultsItems/Restaurants";
import Activities from "../../resultsItems/Activities";
import PlacesToStaySecond from "../../resultsItemsSecondDest/PlacesToStaySecond";
import RestaurantsSecond from "../../resultsItemsSecondDest/RestaurantsSecond";
import ActivitiesSecond from "../../resultsItemsSecondDest/ActivitiesSecond";
import UpgradePrompt from "../../UpgradePrompt";
import EditFeaturePopup from "../../EditFeaturePopup";
import DateRangeIcon from "@mui/icons-material/DateRange";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import LuggageIcon from "@mui/icons-material/Luggage";
import LightbulbOutlineIcon from "@mui/icons-material/LightbulbOutline";
import PlaceIcon from "@mui/icons-material/Place";
import ItineraryTipPopup from "../../ItineraryTipPopup";
import PlanUpgradeBox from "../../PlanUpgradeBox";
import PlanUpgradeBoxUnknown from "../../PlanUpgradeBoxUnknown";

type ResultsProps = {
  plan: Plan;
  planID: number;
};

function Results_Full_Unknown({ plan, planID }: ResultsProps) {
  const {
    isShareModalOpen,
    setIsShareModalOpen,
    setPlanShareData,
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
  // @ts-ignore
  const [isComparisonLoading, setIsComparisonLoading] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  const [showEditFeatureModal, setShowEditFeatureModal] = useState(false);
  const [showItineraryTip, setShowItineraryTip] = useState(false);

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
    console.log("In useEffect inside FullUnknonwn: ", userInfo);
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

    if (userInfo.plansPurchasedTotal === 0) {
      setShowUpgradePrompt(true);
    }

    // For logged out users (e.g. for publicly shared plans), do not show share / edit buttons
    if (!userInfo?.id) setShowShareButton(false);
  }, [userInfo?.id, plan?.user_id]);

  // useEffect to update loading states:
  useEffect(() => {
    if (plan?.photos_first_destination?.length > 0) {
      setIsImageLoading(false);
    } else setIsImageLoading(true);

    if (plan?.photos_second_destination?.length > 0) {
      setIsSecondImageLoading(false);
    } else setIsSecondImageLoading(true);

    if (plan?.plan_data?.second_destination?.location) {
      setIsSecondPlanLoading(false);
    } else setIsSecondPlanLoading(true);

    if (plan?.comparison_data_unknown) {
      setIsComparisonLoading(false);
    } else setIsComparisonLoading(true);
  }, [
    plan?.photos_first_destination,
    plan?.photos_second_destination,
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

  const handleSelectorClick = (val: number) => {
    if (val === 2) {
      const element = document.getElementById("second-destination");
      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }
  };

  return (
    <>
      {isImageModalOpen && (
        <PlanImageCarousel setIsImageModalOpen={setIsImageModalOpen} />
      )}
      {showUpgradePrompt && (
        <UpgradePrompt setShowUpgradePrompt={setShowUpgradePrompt} />
      )}

      {/* DESTINATION SELECTOR AT THE TOP OF THE PAGE */}
      <div className="multiDestContentContainer">
        {/* <h2>Your destinations</h2> */}
        <div className="multiDestSelectContainer">
          <div
            className="multiDestSelector multiSelected"
            onClick={() => handleSelectorClick(1)}
          >
            <p className="multiDestLocation">
              {plan?.plan_data?.destination?.location}
            </p>
          </div>
          <div
            className="multiDestSelector multiUnselected"
            onClick={() => handleSelectorClick(2)}
          >
            <p className="multiDestLocation">
              {isSecondPlanLoading ? (
                <span className="multiPulse">
                  Loading second destination...
                </span>
              ) : (
                plan?.plan_data?.second_destination?.location
              )}
            </p>
          </div>
        </div>
      </div>

      {/* FIRST DESTINATION */}
      <div className="resultContentContainer">
        {isShareModalOpen && <SharePlan />}
        {isEditModalOpen && <EditPlan />}
        {/* {isImageModalOpen && (
          <PlanImageCarousel setIsImageModalOpen={setIsImageModalOpen} />
        )} */}

        <div className="resultsFullContentContainer">
          <h1 id="first-destination">
            {plan?.plan_data?.destination?.location}
          </h1>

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
                          plan.plan_data.second_destination.location,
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
                              "destination",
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
            {plan?.plan_data.destination?.overview}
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
              src={plan.photos_first_destination[0]}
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
            {plan?.plan_data?.destination?.itinerary?.map((day, index) => {
              // If this is an unpaid (ex. free) plan, only render the first day in the itinerary
              if (!plan.is_paid && index > 0) return null;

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

          {/* Plan upgrade box (shown for unpaid plans) */}
          {!plan.is_paid && <PlanUpgradeBox plan={plan} planID={planID} />}
        </div>
      </div>

      {/* PLAN COMPARISON BOX */}
      {plan?.comparison_data_unknown && (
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
          <div className="resultContentContainer" id="second-destination">
            {isShareModalOpen && <SharePlan />}{" "}
            {isEditModalOpen && <EditPlan />}
            {/* <h2 style={{ color: "var(--action-coral)", fontSize: "16px" }}>
              Here's another recommendation (it's good to have options, right?)
            </h2> */}
            <div className="resultsFullContentContainer">
              <h1>{plan?.plan_data?.second_destination?.location}</h1>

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
                              plan.plan_data.second_destination.location,
                              plan.photos_second_destination[0]
                            )
                          }
                        >
                          <PeopleIcon sx={{ fontSize: "extra large" }} />
                        </button>
                        {(plan.modified_second_destination_count ?? 0) < 2 &&
                          userInfo.plansPurchasedTotal > 0 && (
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
                  </>
                ) : (
                  // PLAN IS NOT PAID
                  <>
                    <button
                      type="button"
                      className="iconsGray"
                      onClick={() => setShowEditFeatureModal(true)}
                    >
                      <PeopleIcon
                        sx={{ fontSize: "extra large", fill: "white" }}
                      />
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
                {plan?.plan_data?.second_destination?.overview}
              </p>
              {isSecondImageLoading ? (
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
                  src={plan.photos_second_destination[0]}
                  alt=""
                  className="locationImage"
                />
              )}

              {/* ONLY RENDER THIS CONTENT IF THE PLAN IS PAID (plan.is_paid) */}
              {plan.is_paid ? (
                <>
                  <div className="planContentBlock">
                    <h2 className="resultsSectionHeader">Where to stay:</h2>
                    <PlacesToStaySecond
                      plan={plan}
                      setIsImageModalOpen={setIsImageModalOpen}
                    />
                  </div>
                  <div className="planContentBlock">
                    <h2 className="resultsSectionHeader">Places to eat:</h2>

                    <RestaurantsSecond
                      plan={plan}
                      setIsImageModalOpen={setIsImageModalOpen}
                    />
                  </div>

                  <div className="planContentBlock">
                    <h2 className="resultsSectionHeader">
                      Things to do while you're there:
                    </h2>

                    <ActivitiesSecond
                      plan={plan}
                      setIsImageModalOpen={setIsImageModalOpen}
                    />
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
                        <div className="resultsInfoBoxText-header">
                          Best time to go
                        </div>
                        <div className="resultsInfoBoxText-p">
                          {plan?.plan_data?.second_destination?.time_to_go}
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
                        <div className="resultsInfoBoxText-header">
                          Estimated cost
                        </div>
                        <div className="resultsInfoBoxText-p">
                          {plan?.plan_data?.second_destination?.estimated_cost}
                        </div>
                      </div>
                    </div>

                    {plan?.plan_data?.second_destination?.what_to_pack && (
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
                          <div className="resultsInfoBoxText-header">
                            What to pack
                          </div>
                          <div className="resultsInfoBoxText-p">
                            {plan?.plan_data.second_destination?.what_to_pack}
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
                        <div className="resultsInfoBoxText-header">
                          Other tips
                        </div>
                        <div className="resultsInfoBoxText-p">
                          {plan?.plan_data?.second_destination?.helpful_tips}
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
                                  <h4 className="resultsItineraryH4">
                                    Morning
                                  </h4>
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
                                  <h4 className="resultsItineraryH4">
                                    Afternoon
                                  </h4>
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
                                  <h4 className="resultsItineraryH4">
                                    Evening
                                  </h4>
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
                </>
              ) : (
                <PlanUpgradeBoxUnknown plan={plan} planID={planID} />
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default Results_Full_Unknown;
