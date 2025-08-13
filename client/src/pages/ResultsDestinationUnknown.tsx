import { useEffect, useRef, useState } from "react";
import { Plan } from "../types/types";
import Header from "../components/Header";
import ResultsLoadingState from "../components/ResultsLoadingState";
import Results_Pre_Unknown from "../components/destinationUnknownPath/results/Results_Pre_Unknown";
import Results_Full_Unknown from "../components/destinationUnknownPath/results/Results_Full_Unknown";
import { useAuth } from "../contexts/AuthContext";
import { useQuestionsResponses } from "../contexts/QuestionsResponsesContext";
import { useAppContext } from "../contexts/AppContext";
import { useNavigate } from "react-router-dom";

// ENUM for appState to manage the four states for this page
type AppState = "LOADING" | "SUCCESS" | "ERROR" | "FULL_RESULTS" | "REFRESH";

function ResultsDestinationUnknown() {
  const { userInfo } = useAuth();
  const { userResponses, questionPromptsUnknown } = useQuestionsResponses();
  const { plan, setPlan } = useAppContext();

  // State tracking whether first API call is complete
  // const [hasResponse, setHasResponse] = useState(false);

  // const [showFullResults, setShowFullResults] = useState(false);
  // const [isGeminiLoading, setIsGeminiLoading] = useState(false);
  const [appState, setAppState] = useState<AppState>("LOADING");
  const [error, setError] = useState<string>("");

  // Stores planID from the DB route response, to pass to Results_Full component (enables sharing functionality)
  const [planId, setPlanId] = useState<number>();

  // useRef is appropriate for this since it doesn't require a re-render
  // and is just counting api calls.
  const apiRetriesRef = useRef(0);
  const maxRetries = 3;

  const navigate = useNavigate();

  // On page load, calls getTripResults() IF all userResponse fields are populated
  useEffect(() => {
    if (appState !== "LOADING") return;

    const hasValidResponses = () => {
      // Check first name, and then loop through userResponses object to ensure all keys have values (e.g. not "")
      for (let i = 1; i <= 10; i++) {
        if (userResponses[`response${i}` as keyof typeof userResponses] === "")
          return false;
      }
      return true;
    };

    if (hasValidResponses() === true) {
      getTripResults();
    } else {
      setError(
        "Your session has expired. Please go back and create another plan to generate travel recommendations."
      );
      setAppState("ERROR");
    }
  }, []);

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
            question1: questionPromptsUnknown?.question1,
            response1: userResponses.response1,
            question2: questionPromptsUnknown?.question2,
            response2: userResponses.response2,
            question3: questionPromptsUnknown?.question3,
            response3: userResponses.response3,
            question4: questionPromptsUnknown?.question4,
            response4: userResponses.response4,
            question5: questionPromptsUnknown?.question5,
            response5: userResponses.response5,
            question6: questionPromptsUnknown?.question6,
            response6: userResponses.response6,
            question7: questionPromptsUnknown?.question7,
            response7: userResponses.response7,
            question8: questionPromptsUnknown?.question8,
            response8: userResponses.response8,
            question9: questionPromptsUnknown?.question9,
            response9: userResponses.response9,
            question10: questionPromptsUnknown?.question10,
            response10: userResponses.response10,
            firstName: userInfo?.firstName,
          }),
        }
      );

      console.log("Here's the Gemini response: ", response);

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
      console.log("API response:", textData);

      // Validates the response structure (e.g. should have destination object)
      if (!textData?.destination) {
        throw new Error("Invalid response from recommendation service");
      }

      // Save plan to database
      const planData = await postPlanAndFormData(textData);

      if (planData) {
        setPlanId(planData.planId);

        // API call is successful, so store results into state:
        setPlan({
          plan_data: textData,
          plan_type: "DESTINATION_UNKNOWN",
          photos_first_destination: [],
          photos_second_destination: [],
          user_id: planData.userId,
        });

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

  // TODO: UPDATE TO MOVE FIRSTIMAGE CALL INTO THIS:
  const startBackgroundProcesses = async (planData: any, textData: any) => {
    try {
      // Get first image
      getFirstImage(planData.planId, planData.userId, textData);

      // Start server-side processing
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
          questionPromptsUnknown: questionPromptsUnknown,
          firstDestination: textData.destination.location,
          firstName: userInfo?.firstName,
        }),
      });
    } catch (error) {
      console.error("Background process error:", error);
      // Don't fail the main flow for background processes
    }
  };

  // Calls OpenAI API, passing location and overview info from Gemini response, userId, planId
  // Returns a postcard-style image for the location
  const getFirstImage = async (
    planId: number,
    userId: number,
    destinationData: any
  ) => {
    try {
      const images = await fetch("/api/gptAPI/image", {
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

      console.log("Here is images (raw response):", images);

      const imgData = await images.json();

      console.log("HEre is imgData:", imgData);

      // PUT the image G cloud image URL into the plan object in DB
      if (imgData.success && imgData.imageUrl) {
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

        const postImageData = await postImage.json();

        console.log(
          "Here is the data for image 1 from the put route:",
          postImageData
        );

        // UPdate local state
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

        // Cache the image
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

        const postImageToCacheData = await postImageToCache.json();

        console.log(postImageToCacheData);
      }
    } catch (error) {
      console.error("Error getting the first image:", error);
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
            question1: questionPromptsUnknown?.question1,
            response1: userResponses.response1,
            question2: questionPromptsUnknown?.question2,
            response2: userResponses.response2,
            question3: questionPromptsUnknown?.question3,
            response3: userResponses.response3,
            question4: questionPromptsUnknown?.question4,
            response4: userResponses.response4,
            question5: questionPromptsUnknown?.question5,
            response5: userResponses.response5,
            question6: questionPromptsUnknown?.question6,
            response6: userResponses.response6,
            question7: questionPromptsUnknown?.question7,
            response7: userResponses.response7,
            question8: questionPromptsUnknown?.question8,
            response8: userResponses.response8,
            question9: questionPromptsUnknown?.question9,
            response9: userResponses.response9,
            question10: questionPromptsUnknown?.question10,
            response10: userResponses.response10,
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
    } catch (error) {
      console.error("Error posting the plan data:", error);
    }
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
          <Results_Pre_Unknown
            plan={plan}
            setShowFullResults={handleShowFullResults}
            hasResponse={true}
          />
        ) : null;

      case "FULL_RESULTS":
        return plan ? (
          <Results_Full_Unknown plan={plan} planID={planId ?? 0} />
        ) : null;

      default:
        return <ResultsLoadingState />;
    }
  };

  console.log(appState);

  return (
    <>
      <div className="resultPageContainer">
        <div className="backgroundImage"></div>
        <Header
          variant={
            appState === "LOADING" ||
            appState === "ERROR" ||
            appState === "REFRESH"
              ? "header-fixed"
              : "header-relative"
          }
        />

        {renderContent()}
      </div>
    </>
  );
}

export default ResultsDestinationUnknown;
