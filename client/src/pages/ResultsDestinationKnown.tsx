import { useEffect, useRef, useState } from "react";
import { Plan } from "../types/types";
import Header from "../components/Header";
import ResultsLoadingState from "../components/ResultsLoadingState";
import Results_Pre_Known from "../components/destinationKnownPath/results/Results_Pre_Known";
import Results_Full_Known from "../components/destinationKnownPath/results/Results_Full_Known";
import { useAuth } from "../contexts/AuthContext";
import { useQuestionsResponses } from "../contexts/QuestionsResponsesContext";
import { useAppContext } from "../contexts/AppContext";

function ResultsDestinationKnown() {
  const { userInfo } = useAuth();
  const { userResponses, questionPromptsKnown } = useQuestionsResponses();
  const { plan, setPlan, showAPIErrorMessage, setShowAPIErrorMessage } =
    useAppContext();

  // State tracking whether first API call is complete
  const [hasResponse, setHasResponse] = useState(false);

  const [showFullResults, setShowFullResults] = useState(false);
  const [isGeminiLoading, setIsGeminiLoading] = useState(false);

  // Stores planID from the DB route response, to pass to Results_Full component (enables sharing functionality)
  const [planId, setPlanId] = useState<number>();

  // useRef is appropriate for this since it doesn't require a re-render
  // and is just counting api calls.
  const apiRetriesRef = useRef(0);

  // On page load, calls getTripResults() IF all userResponse fields are populated
  useEffect(() => {
    if (hasResponse) return;

    const hasValidResponses = () => {
      // Check first name, and then loop through userResponses object to ensure all keys have values (e.g. not "")
      for (let i = 1; i <= 8; i++) {
        if (userResponses[`response${i}` as keyof typeof userResponses] === "")
          return false;
      }
      return true;
    };

    if (hasValidResponses() === true) {
      getTripResults();
    }
  }, []);

  // Gets trip recommendation for first destination, and then call to server to complete
  // image and second_destination calls (to save load time + ensure calls complete even if user navs away)
  const getTripResults = async () => {
    if (isGeminiLoading) return;

    setIsGeminiLoading(true);

    try {
      // Calls Gemini API, passing questions and user responses (and user's first name)
      // Returns primary and secondary recommendation objects
      // The original anthropic call:
      // const response = await fetch("/api/anthropicAPI/recommendation-known", {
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

      console.log("Here's the Gemini response: ", response);

      if (!response.ok) {
        const textResponse = await response.text();
        console.error("server response:", textResponse);

        // Retries the Gemini API every 3 seconds (for 3 tries) if there's a
        // 529 error, meaning the API is currently overloaded
        if (response.status == 529 || response.status == 500) {
          console.log("Error: Gemini API is overloaded");
          setTimeout(retryGeminiAPIOnError, 4000);
          return;
        } else {
          setIsGeminiLoading(false);
          setShowAPIErrorMessage(true);
          throw new Error("failed to get the recommendation");
        }
      }

      const textData = await response.json();
      console.log("Here is textData from Antrhopic call:", textData);

      if (textData) {
        try {
          if (textData.destination) {
            setPlan({
              plan_data: textData,
              plan_type: "DESTINATION_KNOWN",
              photos_first_destination: [],
              photos_second_destination: [],
              was_modified_first_destination: false, // added
            });
            setHasResponse(true);

            const planData = await postPlanAndFormData(textData);

            // TODO: CONDITIONAL TO CHECK FOR CACHED IMAGE AVAIALBILITY
            // IF CACHED IMAGE, POINT TO THAT FUNCTION
            // IF NOT, CALL GETFIRSTIMAGE()
            if (planData) {
              getFirstImage(planData?.planId, planData?.userId, textData);
              console.log(
                "here is what's being passed to getFirstImage: ",
                planData.planId,
                planData.userId,
                textData,
                textData.destination
              );
            }

            // // CALL ROUTE TO COMPLETE SERVER-SIDE DESTINATION / IMAGE CALLS (POST)
            // fetch("/api/process-remaining-calls", {
            //   method: "POST",
            //   keepalive: true,
            //   headers: {
            //     "Content-type": "application/json",
            //     Authorization: `Bearer ${storedToken}`,
            //   },
            //   body: JSON.stringify({
            //     planId: planData?.planId,
            //     userId: planData?.userId,
            //     userResponses: userResponses,
            //     questionPromptsUnknown: questionPromptsUnknown,
            //     firstDestination: textData.destination.location,
            //     firstName: userInfo?.firstName,
            //   }),
            // });
          } else {
            console.log("Invalid response structure", textData);
            throw new Error("invalid recommendation data structure from API");
          }
        } catch (error) {
          console.error("error processing API response:", error);
          throw new Error("Failing to process recommenadtion data");
        } finally {
          setIsGeminiLoading(false);
        }
      } else {
        setIsGeminiLoading(false);
        throw new Error("Empty response from API");
      }
    } catch (error) {
      console.error(error);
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

        if (!postImage.ok) {
          throw new Error(`HTTP error status: ${postImage.status}`);
        }

        const postImageData = await postImage.json();

        console.log(
          "Here is the data for image 1 from the put route:",
          postImageData
        );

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

        console.log(postImageToCacheData);
      }
    } catch (error) {
      console.error("Error getting the first image:", error);
    }
  };

  // Calls Gemini API up to 3 times via getTripResults() if there is a 529 error
  // from Gemini response.
  const retryGeminiAPIOnError = () => {
    let maxRetries = 3;

    console.log("Gemini API error...retrying...");

    if (apiRetriesRef.current < maxRetries) {
      getTripResults();
      apiRetriesRef.current += 1;
    } else {
      setIsGeminiLoading(false);
      setShowAPIErrorMessage(true);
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

      const data = await response.json();

      const plan = {
        planId: parseInt(data.plan.id),
        userId: parseInt(data.plan.user_id),
      };

      setPlanId(plan.planId);
      console.log("Here is data:", data);

      return plan;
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

  return (
    <>
      <div className="resultPageContainer">
        <div className="backgroundImage"></div>
        {hasResponse ? (
          <Header variant="header-relative" />
        ) : (
          <Header variant="header-fixed" />
        )}
        {/* <img className="moon scrollout" src={moon} alt="" /> */}

        {/* Loading state component, including progress bar and image carousel */}
        {hasResponse === false && (
          <ResultsLoadingState
            showAPIErrorMessage={showAPIErrorMessage}
            setShowAPIErrorMessage={setShowAPIErrorMessage}
          />
        )}

        {/* Partial (unpaid) results content */}
        {hasResponse && plan && !showFullResults && (
          <>
            <Results_Pre_Known
              plan={plan as any}
              setShowFullResults={setShowFullResults}
              hasResponse={hasResponse}
            />
          </>
        )}

        {/* Full (paid) results content */}
        {hasResponse && plan && showFullResults && (
          <>
            <Results_Full_Known plan={plan as any} planID={planId ?? 0} />
          </>
        )}
      </div>
    </>
  );
}

export default ResultsDestinationKnown;
