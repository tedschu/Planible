import { useEffect, useRef, useState } from "react";
import { Plan } from "../types/types";
import Header from "../components/Header";
import RedirectState from "../components/RedirectState";
import ResultsLoadingState from "../components/ResultsLoadingState";
import Results_Pre_Known from "../components/destinationKnownPath/results/Results_Pre_Known";
// import Results_Full_Known from "../components/destinationKnownPath/results/Results_Full_Known";
import { useAuth } from "../contexts/AuthContext";
import { useQuestionsResponses } from "../contexts/QuestionsResponsesContext";
import { useAppContext } from "../contexts/AppContext";
import { useNavigate } from "react-router-dom";
import Results_Full_Known from "../components/destinationKnownPath/results/Results_Full_Known";

function ResultsDestinationKnown() {
  const { userInfo, setUserInfo } = useAuth();
  const { knownDestinationData } = useQuestionsResponses();
  const { plan, setPlan, appState, setAppState, showCheckoutModal } =
    useAppContext();

  const [error, setError] = useState<string>("");
  // const [planId, setPlanId] = useState<number>();
  const navigate = useNavigate();

  const apiRetriesRef = useRef(0);
  const maxRetries = 3;

  // On page load, validate responses and start API call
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

    console.log("This is knownDestinationData:", knownDestinationData);
    console.log("This is appState:", appState);

    const hasValidResponses = () => {
      if (
        knownDestinationData.destination === "" ||
        knownDestinationData.departingFrom === "" ||
        knownDestinationData.plansSoFar === ""
      ) {
        return false;
      } else return true;
    };

    if (hasValidResponses()) {
      getTripResults();
    } else {
      console.log("hasValidResponses was false....");
      setError(
        "Your session has expired. Please go back and create another plan to generate travel recommendations.",
      );
      setAppState("ERROR");
      // console.log("setting appState to refresh");
      // setAppState("REFRESH");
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

  const getTripResults = async () => {
    try {
      setAppState("LOADING");
      setError("");

      console.log("Starting API call for:", userInfo.firstName);

      const response = await fetch(
        "/api/geminiAPI/recommendation-known-gemini",
        {
          method: "POST",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            ...knownDestinationData,
            firstName: userInfo?.firstName,
          }),
        },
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
              }/${maxRetries})`,
            );
            apiRetriesRef.current += 1;
            setTimeout(getTripResults, 5000);
            return;
          } else {
            throw new Error(
              "Service temporarily unavailable. Please try again later.",
            );
          }
        } else {
          const errorText = await response.text();
          console.error("API Error:", errorText);
          throw new Error("Failed to get recommendation. Please try again.");
        }
      }

      const textData = await response.json();
      console.log("API Response:", textData);

      // Validate response structure
      if (!textData?.destination) {
        throw new Error("Invalid response from recommendation service");
      }

      // Save plan to database
      const planData = await postPlanAndFormData(textData);
      if (planData) {
        // setPlanId(planData.planId);

        // Success: Update plan and move to success state
        setPlan({
          plan_data: textData,
          plan_type: "DESTINATION_KNOWN",
          photos_first_destination: [],
          photos_second_destination: [],
          modified_first_destination_count: 0,
          user_id: planData.userId,
          plan_id: planData.planId,
          is_paid: planData.is_paid,
        });

        console.log("Here is plan");

        // Render initial results while images / email confirmation are sent:
        setAppState("SUCCESS_FULL_RESULTS");

        // STEP 2: Gets hero image and thumbnails
        // These both need to fire simultaneously, but following functions need to await them
        // Therefore, I wrapped them both in an await promise.all call
        const [imageURL, thumbnailData] = await Promise.all([
          getFirstImage(planData, textData),
          getFirstThumbnails(planData, textData),
        ]);

        console.log("Promise.all completed...");

        // Clears the known / unknownDestinationData (user's responses) from localStorage once the plan is created and data is saved to DB
        localStorage.removeItem("pendingPlanData");

        // Updates plan counts in User table
        await updatePlanCounts(planData.planId);

        // STEP 3: Send confirmation email with trip plan to user
        await sendConfirmationEmail(planData, textData, imageURL);

        console.log("here's thumbnailData: ", thumbnailData);
        console.log("All calls have completed...navigating to PlanDetail...");

        // Once the plan is completed and state updated, send the user to their full (paid / free) plan page (planible.co/plans/123):
        navigate(`/plans/${planData.planId}`);
      } else {
        throw new Error("Failed to save plan");
      }
    } catch (error) {
      console.error("Error in getTripResults:", error);
      setError(
        error instanceof Error ? error.message : "An unexpected error occurred",
      );
      setAppState("ERROR");
    }
  };

  // Updates plan count data in the User table (e.g. free_plans_generated OR decrements plans_remaining_current)
  // Also updates plan status is_paid to 'true' IF the user has available credits
  const updatePlanCounts = async (plan_id: number) => {
    try {
      console.log("Updating plan counts in the User table...");

      const response = await fetch("/api/users/update-plan-count", {
        method: "PATCH",
        credentials: "include",
        keepalive: true,
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          plan_id: plan_id,
        }),
      });

      if (!response.ok) {
        console.error("API error: ", response.status);
        return null;
      }

      const planCountsResponse = await response.json();
      console.log(planCountsResponse);

      if (planCountsResponse.success) {
        console.log(
          "Updated plan counts successfully. ",
          planCountsResponse.message,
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
        "photos_first_destination",
      );

      let imageURL;

      // If a cached image is found, update state for re-render in preview
      if (hasCachedImage) {
        console.log("Cached image found...");
        imageURL = await getImageURL(planData.planId);
      } else {
        // If no cached image is found...
        console.log(
          "No cached image found. Calling server-side getFirstImage...",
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

      // console.log("Returning null in thumbnails for testing...");
      // return null;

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
        },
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

  const sendConfirmationEmail = async (
    planData: any,
    textData: any,
    imageURL: string,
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
  // If found, adds to plan and saves to DB (skipping getFirstImage OpenAI call), returns TRUE
  const checkForCachedImage = async (
    planId: any,
    destination: string,
    photos_param: string,
  ) => {
    try {
      console.log(
        "Looking for cached image. This is planID, destination, and photos_param:",
        planId,
        destination,
        photos_param,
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
        },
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
    const response = await fetch("/api/users/plan", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify({
        plan_data: textData,
        plan_type: "DESTINATION_KNOWN",
        form_data: {
          ...knownDestinationData,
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
  };

  function normalizeDestination(destination: string) {
    console.log(
      "Inside normalizeDestination...here's destination:",
      destination,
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

  console.log(appState);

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
          <Results_Pre_Known
            plan={plan as any}
            // setShowFullResults={handleShowFullResults}
            hasResponse={true}
          />
        ) : null;

      case "SUCCESS_FULL_RESULTS":
        return plan ? (
          <Results_Full_Known plan={plan as any} planID={plan.plan_id ?? 0} />
        ) : null;

      default:
        return <ResultsLoadingState />;
    }
  };

  console.log(showCheckoutModal);

  return (
    <div className="resultPageContainer">
      <div className="backgroundImageFixed"></div>
      <Header
        variant={
          appState === "LOADING" ||
          appState === "REDIRECT" ||
          appState === "ERROR"
            ? "header-fixed"
            : "header-relative"
        }
        shade="light"
      />
      {renderContent()}
    </div>
  );
}

export default ResultsDestinationKnown;
