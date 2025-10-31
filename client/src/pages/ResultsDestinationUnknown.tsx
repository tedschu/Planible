import { useEffect, useRef, useState } from "react";
import { Plan } from "../types/types";
import Header from "../components/Header";
import ResultsLoadingState from "../components/ResultsLoadingState";
import Results_Pre_Unknown from "../components/destinationUnknownPath/results/Results_Pre_Unknown";
// import Results_Full_Unknown from "../components/destinationUnknownPath/results/Results_Full_Unknown";
import { useAuth } from "../contexts/AuthContext";
import { useQuestionsResponses } from "../contexts/QuestionsResponsesContext";
import { useAppContext } from "../contexts/AppContext";
import RedirectState from "../components/RedirectState";
import { useNavigate } from "react-router-dom";
import Results_Full_Unknown from "../components/destinationUnknownPath/results/Results_Full_Unknown";

function ResultsDestinationUnknown() {
  const { userInfo, setUserInfo } = useAuth();
  const { unknownDestinationData } = useQuestionsResponses();
  const { plan, setPlan, appState, setAppState, showCheckoutModal } =
    useAppContext();
  const navigate = useNavigate();

  // State tracking whether first API call is complete
  // const [hasResponse, setHasResponse] = useState(false);

  // const [showFullResults, setShowFullResults] = useState(false);
  // const [isGeminiLoading, setIsGeminiLoading] = useState(false);
  const [error, setError] = useState<string>("");

  // useRef is appropriate for this since it doesn't require a re-render
  // and is just counting api calls.
  const apiRetriesRef = useRef(0);
  const maxRetries = 3;

  // On page load, calls getTripResults() IF all userResponse fields are populated
  useEffect(() => {
    if (appState !== "LOADING") return;

    // Check credits first
    if (
      userInfo.plansRemainingCurrent <= 0 &&
      userInfo.freePlansGenerated > 0
    ) {
      navigate("/pricing");
      return;
    }

    console.log("Here is appState:", appState);
    console.log("Here is unknownDestinationData:", unknownDestinationData);

    const hasValidResponses = () => {
      if (
        unknownDestinationData.travelMotivation === "" ||
        unknownDestinationData.departingFrom === "" ||
        unknownDestinationData.travelTimeline === ""
      ) {
        return false;
      } else return true;
    };

    if (hasValidResponses() === true) {
      getTripResults();
    } else {
      console.log("hasValidRespones is false...");
      setError(
        "Your session has expired. Please go back and create another plan to generate travel recommendations."
      );
      setAppState("ERROR");
    }
  }, []);

  // When the checkout modal is visible, this locks scrolling (applies overflow: hidden) on body
  useEffect(() => {
    if (showCheckoutModal) {
      document.body.classList.add("removeScroll");
      document.documentElement.classList.add("removeScroll");
    } else {
      document.body.classList.remove("removeScroll");
      document.documentElement.classList.remove("removeScroll");
    }

    // Cleanup on unmount
    return () => {
      document.body.classList.remove("removeScroll");
      document.documentElement.classList.remove("removeScroll");
    };
  }, [showCheckoutModal]);

  // Gets trip recommendation for first destination, and then call to server to complete
  // image and second_destination calls (to save load time + ensure calls complete even if user navs away)
  const getTripResults = async () => {
    setAppState("LOADING");
    setError("");

    console.log("Starting API call for:", userInfo.firstName);

    try {
      // Calls Gemini API, passing questions and user responses (and user's first name)
      // Returns primary and secondary recommendation objects
      // const response = await fetch("/api/anthropicAPI/recommendation", {

      const response = await fetch(
        // "/api/anthropicAPI/recommendation-unknown-first",
        "/api/geminiAPI/recommendation-unknown-first-gemini",

        {
          method: "POST",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            ...unknownDestinationData,
            firstName: userInfo?.firstName,
          }),
        }
      );

      console.log("Here's the Gemini response: ", response);

      if (!response.ok) {
        // Handle retryable errors
        if (
          response.status === 529 ||
          response.status === 500 ||
          response.status === 503
        ) {
          if (apiRetriesRef.current < maxRetries) {
            console.log(
              `API overloaded, retrying... (${
                apiRetriesRef.current + 1
              }/${maxRetries})`
            );
            apiRetriesRef.current += 1;
            setTimeout(getTripResults, 5000);
            return;
          } else {
            throw new Error(
              "Service temporarily unavailable. Please try again later."
            );
          }
        } else {
          const errorText = await response.text();
          console.error("API Error:", errorText);
          throw new Error("Failed to get recommendation. Please try again.");
        }
      }

      const textData = await response.json();
      console.log("API response:", textData);

      // Validates the response structure (e.g. should have destination object)
      if (!textData?.destination) {
        throw new Error("Invalid response from recommendation service");
      }

      // Save plan to database
      const planData = await postPlanAndFormData(textData);

      if (planData) {
        // setPlanId(planData.planId);

        // API call is successful, so store results into state:
        setPlan({
          plan_data: textData,
          plan_type: "DESTINATION_UNKNOWN",
          photos_first_destination: [],
          photos_second_destination: [],
          modified_first_destination_count: 0,
          user_id: planData.userId,
          plan_id: planData.planId,
          is_paid: planData.is_paid,
        });

        // Render initial results while images / email confirmation are sent:
        setAppState("SUCCESS_FULL_RESULTS");

        // Clears the known / unknownDestinationData (user's responses) from localStorage once the plan is created and data is saved to DB
        localStorage.removeItem("pendingPlanData");

        // 1. Update plan counts in DB
        // 2. Check for cached image and return / update state immediately if found. If not, call API for image and DON'T AWAIT return (update state at end of img function)
        // 3 & 4. Call for process-remaining-calls AND thumbnails (first) in parallel
        // 5. When ALL functions have returned and completed, send confirmation email

        // STEP 1: Calls to get first hero image, thumbnails, and call server-side second_dest
        const [imageURL, thumbnailData, secondDestData] = await Promise.all([
          getFirstImage(planData, textData),
          getFirstThumbnails(planData, textData),
          getSecondDestination(planData, textData),
        ]);

        console.log("This is secondDestData: ", secondDestData);
        console.log("Here's thumbnailData: ", thumbnailData);

        // STEP 2: Updates plan count data in the User table (e.g. free_plans_generated OR decrements plans_remaining_current)
        if (secondDestData?.success) {
          await updatePlanCounts();
          // STEP 3: Send confirmation email with trip plan to user
          await sendConfirmationEmail(planData, textData, imageURL);
        } else {
          console.error(
            "Second destination had an error - did not charge customer (decrement plan count) or send confirmation email"
          );
        }

        // Once the plan is completed and state updated, send the user to their full (paid / free) plan page (planible.co/plans/123):
        navigate(`/plans/${planData.planId}`);
      } else {
        throw new Error("Failed to save plan");
      }
    } catch (error) {
      console.error("Error in getTripResults:", error);
      setError(
        error instanceof Error ? error.message : "An unexpected error occurred"
      );
      setAppState("ERROR");
    }
  };

  // STEP 1: Updates plan count data in the User table (e.g. free_plans_generated OR decrements plans_remaining_current)
  const updatePlanCounts = async () => {
    try {
      console.log("Updating plan counts in the User table...");

      const response = await fetch("/api/users/update-plan-count", {
        method: "PATCH",
        credentials: "include",
        keepalive: true,
        headers: {
          "Content-type": "application/json",
        },
      });

      if (!response.ok) {
        console.error("API error: ", response.status);
        return null;
      }

      const planCountsResponse = await response.json();

      if (planCountsResponse.success) {
        console.log(
          "Updated plan counts successfully. ",
          planCountsResponse.message
        );

        console.log("Updating userInfo after updating plan counts...");
        setUserInfo({
          firstName: planCountsResponse.data.first_name,
          email: planCountsResponse.data.email,
          id: planCountsResponse.data.id,
          plansPurchasedTotal: planCountsResponse.data.plans_purchased_total,
          plansRemainingCurrent:
            planCountsResponse.data.plans_remaining_current,
          purchaserType: planCountsResponse.data.purchaser_type,
          subscriptionExpiresAt:
            planCountsResponse.data.subscription_expires_at,
          freePlansGenerated: planCountsResponse.data.free_plans_generated,
        });
      }
    } catch (error) {
      console.error("Error updating plan counts: ", error);
      return null;
    }
  };

  // STEP 2(A): Get hero image from cache OR by calling OpenAI
  const getFirstImage = async (planData: any, textData: any) => {
    try {
      console.log("Calling getFirstImage...");
      // Get first image from cache if it exists
      const hasCachedImage = await checkForCachedImage(
        planData.planId,
        textData.destination.location,
        "photos_first_destination"
      );

      let imageURL;

      // If a cached image is found, update state for re-render in preview
      if (hasCachedImage) {
        console.log("Cached image found...");
        imageURL = await getImageURL(planData.planId);
      } else {
        // If no cached image is found...
        console.log(
          "No cached image found. Calling server-side getFirstImage..."
        );

        // Calls for first destination image...
        const response = await fetch("/api/process-remaining-calls-known", {
          method: "POST",
          keepalive: true,
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            planId: planData.planId,
            userId: planData.userId,
            destinationData: textData,
          }),
        });

        if (!response.ok) {
          console.error("API error: ", response.status);
          return null;
        }

        const data = await response.json();

        imageURL = data.imageUrl;
      }

      // Functional update to Plan state when imageURL returns, whether cached or newly generated
      setPlan((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          photos_first_destination: [imageURL],
        };
      });

      return imageURL;
    } catch (error) {
      console.error("Error processing first Image...");
      return null;
    }
  };

  const getFirstThumbnails = async (planData: any, textData: any) => {
    try {
      console.log("Calling getFirstThumbnails...");
      const response = await fetch(
        "/api/google-places-api/get-thumbnail-images",
        {
          method: "POST",
          keepalive: true,
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            destination: textData.destination,
            planId: planData.planId,
            destination_type: "destination",
          }),
        }
      );

      if (!response.ok) {
        console.error("API error: ", response.status);
        return null;
      }

      const data = await response.json();

      // Update Plan state with thumbnail images
      if (data.success) {
        setPlan({ ...data.plan });
      }

      return data;
    } catch (error) {
      console.error("Error processing firstThumbnails...", error);
      return null;
    }
  };

  const getSecondDestination = async (planData: any, textData: any) => {
    try {
      console.log("Calling getSecondDestination...");
      const response = await fetch("/api/process-remaining-calls", {
        method: "POST",
        credentials: "include",
        keepalive: true,
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          planId: planData.planId,
          userId: planData.userId,
          tripData: unknownDestinationData,
          firstDestination: textData.destination.location,
          firstName: userInfo?.firstName,
          firstDestinationOverview: textData.destination.overview,
        }),
      });

      if (!response.ok) {
        console.error("API error: ", response.status);
        return null;
      }

      const data = await response.json();

      return data;
    } catch (error) {
      console.error("Error processing secondDestination data...", error);
      return null;
    }
  };

  const sendConfirmationEmail = async (
    planData: any,
    textData: any,
    imageURL: string
  ) => {
    try {
      const response = await fetch("/api/emails/send-purchase-confirmation", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          email: userInfo.email,
          planId: planData.planId,
          imgUrl: imageURL,
          destination: textData.destination.location,
        }),
      });

      if (!response.ok) {
        console.error("API error: ", response.status);
        return null;
      }

      const data = await response.json();

      return data;
    } catch (error) {
      console.error("Error sending confirmation email: ", error);
    }
  };

  // Looks for cached image based on destination name.
  // If found, adds to plan and saves to state (skipping getFirstImage OpenAI call)
  const checkForCachedImage = async (
    planId: any,
    destination: string,
    photos_param: string
  ) => {
    try {
      console.log(
        "Looking for cached image. This is planID, destination, and photos_param:",
        planId,
        destination,
        photos_param
      );

      const destinationNormalized = normalizeDestination(destination);

      const response = await fetch("/api/plans/check-cached-image", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          destination: destinationNormalized,
          plan_id: planId,
          photos_param: photos_param,
        }),
      });

      if (!response.ok) {
        return false;
      }

      const hasCachedImage = await response.json();
      console.log("hasCachedImage is returning:", hasCachedImage);
      return hasCachedImage;
    } catch (error) {
      console.error("Error finding cached image: ", error);
      return false;
    }
  };

  // Gets the URL of a cached image
  const getImageURL = async (plan_id: number) => {
    try {
      const response = await fetch(
        `/api/plans/return-plan-image-url/${plan_id}`,
        {
          method: "GET",
          headers: {
            "Content-type": "application/json",
          },
          credentials: "include",
        }
      );

      if (!response.ok) console.log("Error returning image URL");

      const data = await response.json();

      console.log(data);

      return data.imageURL;
    } catch (error) {
      console.error("Error finding URL: ", error);
    }
  };

  const postPlanAndFormData = async (textData: Plan) => {
    try {
      const response = await fetch("/api/users/plan", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          plan_data: textData,
          plan_type: "DESTINATION_UNKNOWN",
          form_data: {
            ...unknownDestinationData,
            firstName: userInfo?.firstName,
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save plan to database");
      }

      const data = await response.json();

      return {
        planId: parseInt(data.plan.id),
        userId: parseInt(data.plan.user_id),
        is_paid: data.plan.is_paid,
      };
    } catch (error) {
      console.error("Error posting the plan data:", error);
    }
  };

  function normalizeDestination(destination: string) {
    console.log(
      "Inside normalizeDestination...here's destination:",
      destination
    );

    return destination
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "_")
      .replace(/_+/g, "_")
      .trim();
  }

  const handleRetry = () => {
    apiRetriesRef.current = 0;
    setError("");
    setAppState("LOADING");
    getTripResults();
  };

  // const handleShowFullResults = () => {
  //   setAppState("FULL_RESULTS");
  // };

  // Render based on single state
  const renderContent = () => {
    switch (appState) {
      case "LOADING":
        return <ResultsLoadingState />;

      case "ERROR":
        return (
          <div className="error-container">
            <h2>Something went wrong</h2>
            <p>{error}</p>
            <button onClick={handleRetry} className="button login">
              Try Again
            </button>
          </div>
        );

      case "REDIRECT":
        return <RedirectState />;

      case "SUCCESS_PREPAID":
        return plan ? (
          <Results_Pre_Unknown
            plan={plan}
            // setShowFullResults={handleShowFullResults}
            hasResponse={true}
          />
        ) : null;

      case "SUCCESS_FULL_RESULTS":
        return plan ? (
          <Results_Full_Unknown plan={plan as any} planID={plan.plan_id ?? 0} />
        ) : null;

      default:
        return <ResultsLoadingState />;
    }
  };

  return (
    <>
      <div className="resultPageContainer">
        <div className="backgroundImageFixed"></div>
        <Header
          variant={
            appState === "LOADING" ||
            appState === "ERROR" ||
            appState === "REDIRECT"
              ? "header-fixed"
              : "header-relative"
          }
          shade="light"
        />

        {renderContent()}
      </div>
    </>
  );
}

export default ResultsDestinationUnknown;
