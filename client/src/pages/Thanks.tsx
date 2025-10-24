function Thanks() {
  useEffect(() => {
    // async function to load the page based on:
    // (1) if session_id is present (post Stripe purchase), then make sequential calls (await) to load data in proper order
    // (2) if session_id is NOT present (normal plan load), then just call checkPlanIds() to get plan data

    const initializePage = async () => {
      setAppState("REDIRECT");
      const urlParams = new URLSearchParams(window.location.search);
      const sessionId = urlParams.get("session_id");

      // This path is post Stripe purchase (there are Stripe params on URL)
      if (sessionId) {
        try {
          console.log("SessionId is true??..");

          // Calls Stripe function to return status of checkout (returns "complete" or "open")
          const checkoutStatus = await verifyCheckoutSuccess(sessionId);

          // If Stripe checkout didn't complete or errored ("open"), re-open checkout modal
          if (checkoutStatus && checkoutStatus.status === "open") {
            setShowCheckoutModal(true);
            await checkPlanIds();
            // If Stripe DID complete ("complete" status)...
          } else if (checkoutStatus && checkoutStatus.status === "complete") {
            setShowCheckoutModal(false);
            // ...update DB "is_paid" column to "true"
            await updatePlanPurchaseData(planId);
            // ...then get plan data (including updated 'true' value in is_paid)
            const planData = await getPlanDetail();

            // Send confirmation email to customer
            if (
              checkoutStatus.customer_email &&
              planData?.plan?.photos_first_destination?.[0]
            ) {
              sendCustomerConfirmationEmail(
                checkoutStatus.customer_email,
                planId,
                planData.plan.photos_first_destination[0],
                planData.plan.plan_data.destination.location,
                checkoutStatus.cart_amount
              );
            }
          }
        } catch (error) {
          console.error("Error handling checkout:", error);
          setPlanError(true);
        } finally {
          // This removes all params from the URL after the Stripe functions return
          // This way, if a user shares the URL, they won't share with the ?params (thus causing re-send of confirm email)
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );
        }
        // If there is no session_id (normal page load flow, not post-purchase), just check ID and load plan data
      } else {
        const planResult = await checkPlanIds();
        console.log("This is planResult in PlanDetail: ", planResult);

        // If it's been 28+ days since the last plan view, re-call function to update the thumbnails
        const needsRefreshedThumbnails =
          !planResult.plan.last_viewed ||
          Date.now() - new Date(planResult.plan.last_viewed).getTime() >
            28 * 24 * 60 * 60 * 1000;

        if (needsRefreshedThumbnails) {
          (async () => {
            const firstThumbnails = await getThumbnails(
              planResult.plan.plan_data.destination,
              planResult.plan.plan_id,
              "destination"
            );

            // Re-calls function for a second_destination if it is present (for Unknown plans)
            let secondThumbnails = null;
            if (planResult.plan.plan_data.second_destination) {
              secondThumbnails = await getThumbnails(
                planResult.plan.plan_data.destination,
                planResult.plan.plan_id,
                "second_destination"
              );
            }

            const finalPlan = secondThumbnails?.plan || firstThumbnails?.plan;
            console.log("Here is finalPlan: ", finalPlan);
            if (finalPlan) {
              console.log("Updating state after adding thumbnails...``  `");
              setPlan(finalPlan);
            }
          })();
        }
      }
    };

    initializePage();
  }, [plan_id]);

  return <div className="thanksContainer">test</div>;
}

export default Thanks;
