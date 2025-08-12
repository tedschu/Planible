import { useEffect, useRef, useState } from "react";
import { Plan } from "../types/types";
import Header from "../components/Header";
import ResultsLoadingState from "../components/ResultsLoadingState";
import Results_Pre_Known from "../components/destinationKnownPath/results/Results_Pre_Known";
import Results_Full_Known from "../components/destinationKnownPath/results/Results_Full_Known";
import { useAuth } from "../contexts/AuthContext";
import { useQuestionsResponses } from "../contexts/QuestionsResponsesContext";
import { useAppContext } from "../contexts/AppContext";
import { useNavigate } from "react-router-dom";

// Define clear app states
type AppState = "LOADING" | "SUCCESS" | "ERROR" | "FULL_RESULTS" | "REFRESH";

function ResultsDestinationKnown() {
  const { userInfo } = useAuth();
  const { userResponses, questionPromptsKnown } = useQuestionsResponses();
  const { plan, setPlan } = useAppContext();

  // Single state to rule them all
  const [appState, setAppState] = useState<AppState>("LOADING");
  const [error, setError] = useState<string>("");
  const [planId, setPlanId] = useState<number>();

  const apiRetriesRef = useRef(0);
  const maxRetries = 3;

  const navigate = useNavigate();

  // On page load, validate responses and start API call
  useEffect(() => {
    if (appState !== "LOADING") return;

    const hasValidResponses = () => {
      for (let i = 1; i <= 8; i++) {
        if (
          userResponses[`response${i}` as keyof typeof userResponses] === ""
        ) {
          return false;
        }
      }
      return true;
    };

    if (hasValidResponses()) {
      getTripResults();
    } else {
      setError(
        "Your session has expired. Please go back and create another plan to generate travel recommendations."
      );
      setAppState("REFRESH");
    }
  }, []);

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
            question1: questionPromptsKnown?.question1,
            response1: userResponses.response1,
            question2: questionPromptsKnown?.question2,
            response2: userResponses.response2,
            question3: questionPromptsKnown?.question3,
            response3: userResponses.response3,
            question4: questionPromptsKnown?.question4,
            response4: userResponses.response4,
            question5: questionPromptsKnown?.question5,
            response5: userResponses.response5,
            question6: questionPromptsKnown?.question6,
            response6: userResponses.response6,
            question7: questionPromptsKnown?.question7,
            response7: userResponses.response7,
            question8: questionPromptsKnown?.question8,
            response8: userResponses.response8,
            firstName: userInfo?.firstName,
          }),
        }
      );

      if (!response.ok) {
        // Handle retryable errors
        if (response.status === 529 || response.status === 500) {
          if (apiRetriesRef.current < maxRetries) {
            console.log(
              `API overloaded, retrying... (${
                apiRetriesRef.current + 1
              }/${maxRetries})`
            );
            apiRetriesRef.current += 1;
            setTimeout(getTripResults, 4000);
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
      console.log("API Response:", textData);

      // Validate response structure
      if (!textData?.destination) {
        throw new Error("Invalid response from recommendation service");
      }

      // Success! Update plan and move to success state
      setPlan({
        plan_data: textData,
        plan_type: "DESTINATION_KNOWN",
        photos_first_destination: [],
        photos_second_destination: [],
        was_modified_first_destination: false,
      });

      // Save plan to database
      const planData = await postPlanAndFormData(textData);
      if (planData) {
        setPlanId(planData.planId);

        // Start background processes
        startBackgroundProcesses(planData, textData);

        setAppState("SUCCESS");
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

  const startBackgroundProcesses = async (planData: any, textData: any) => {
    try {
      // Get first image (check for cached image availability here if needed)
      getFirstImage(planData.planId, planData.userId, textData);

      /*
      fetch("/api/process-remaining-calls", {
        method: "POST",
        credentials: "include",
        keepalive: true,
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          planId: planData.planId,
          userId: planData.userId,
          userResponses: userResponses,
          questionPromptsKnown: questionPromptsKnown,
          firstDestination: textData.destination.location,
          firstName: userInfo?.firstName,
        }),
      });
      */
    } catch (error) {
      console.error("Background process error:", error);
      // Don't fail the main flow for background processes
    }
  };

  const getFirstImage = async (
    planId: number,
    userId: number,
    destinationData: any
  ) => {
    try {
      const response = await fetch("/api/gptAPI/image", {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          location: destinationData.destination.location,
          overview: destinationData.destination.overview,
          userId: userId,
          planId: planId,
        }),
      });

      const imgData = await response.json();

      if (imgData.success && imgData.imageUrl) {
        // Update database
        const postImage = await fetch("/api/plans/update-first-image", {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            planId: planId,
            imageUrl: imgData.imageUrl,
          }),
        });

        if (!postImage.ok) {
          throw new Error(`HTTP error status: ${postImage.status}`);
        }

        // Update local state
        setPlan((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            photos_first_destination: [
              ...(prev.photos_first_destination || []),
              imgData.imageUrl,
            ],
          };
        });

        // Cache image
        const trimmedDestination = normalizeDestination(
          destinationData.destination.location
        );
        const postImageToCache = await fetch("/api/plans/post-cached-image", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify({
            destination_key: trimmedDestination,
            image_url: imgData.imageUrl,
            user_id: userId,
            plan_id: planId,
          }),
        });

        if (!postImageToCache.ok) {
          throw new Error(`HTTP error status: ${postImageToCache.status}`);
        }

        const postImageToCacheData = await postImageToCache.json();
        console.log("Image cached:", postImageToCacheData);
      }
    } catch (error) {
      console.error("Error getting first image:", error);
      // Don't fail main flow for image issues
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
          question1: questionPromptsKnown?.question1,
          response1: userResponses.response1,
          question2: questionPromptsKnown?.question2,
          response2: userResponses.response2,
          question3: questionPromptsKnown?.question3,
          response3: userResponses.response3,
          question4: questionPromptsKnown?.question4,
          response4: userResponses.response4,
          question5: questionPromptsKnown?.question5,
          response5: userResponses.response5,
          question6: questionPromptsKnown?.question6,
          response6: userResponses.response6,
          question7: questionPromptsKnown?.question7,
          response7: userResponses.response7,
          question8: questionPromptsKnown?.question8,
          response8: userResponses.response8,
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
    };
  };

  function normalizeDestination(destination: string) {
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

  const handleShowFullResults = () => {
    setAppState("FULL_RESULTS");
  };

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

      case "REFRESH":
        return (
          <div className="error-container">
            <p>{error}</p>
            <button onClick={() => navigate("/path")} className="button login">
              Try Again
            </button>
          </div>
        );

      case "SUCCESS":
        return plan ? (
          <Results_Pre_Known
            plan={plan as any}
            setShowFullResults={handleShowFullResults}
            hasResponse={true}
          />
        ) : null;

      case "FULL_RESULTS":
        return plan ? (
          <Results_Full_Known plan={plan as any} planID={planId ?? 0} />
        ) : null;

      default:
        return <ResultsLoadingState />;
    }
  };

  console.log(appState);

  return (
    <div className="resultPageContainer">
      <div className="backgroundImage"></div>
      <Header
        variant={
          appState === "LOADING" ||
          appState === "REFRESH" ||
          appState === "ERROR"
            ? "header-fixed"
            : "header-relative"
        }
      />
      {renderContent()}
    </div>
  );
}

export default ResultsDestinationKnown;
