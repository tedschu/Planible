// import { useAppContext } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";
import StripeImg from "../assets/stripe-secure-logo.webp";
import { useNavigate } from "react-router-dom";

import { Link } from "react-router-dom";

function PurchasePlan() {
  const navigate = useNavigate();
  // const { plan } = useAppContext();
  const { userInfo, isLoggedIn } = useAuth();

  function handleSelectPlan(
    productType: "pay_per_plan" | "pack_10" | "pack_20" | "pack_3" | "pack_5"
  ) {
    if (productType === "pay_per_plan")
      navigate(`/checkout?product=${productType}`);
    if (productType === "pack_3") navigate(`/checkout?product=${productType}`);
    if (productType === "pack_5") navigate(`/checkout?product=${productType}`);
  }

  // IF a user comes to /Pricing directly or from home page, there will be no data to pass to Stripe
  // THis way, a user will be redirected to /Path after they purchase a plan or pack
  // useEffect(() => {
  //   // if (!checkoutData.stripeReturnVal) {
  //   //   setCheckoutData({
  //   //     planId: null,
  //   //     stripeReturnVal: "to_path_selector",
  //   //     planType: null,
  //   //   });
  //   // }
  // }, []);

  // console.log("knownDestinationdata: ", knownDestinationData);
  // console.log(userInfo);

  return (
    <>
      {/* PLAN PURCHASE CONTAINER */}
      <div className="purchaseContentContainer">
        {/* <CancelIcon
          className="purchaseCancel"
          sx={{ fill: "white" }}
          onClick={() => setIsPurchaseModalOpen(false)}
        /> */}
        {userInfo.plansRemainingCurrent > 0 && (
          <div className="purchasePlanReminder">
            <p style={{ fontWeight: "bold", fontSize: "18px" }}>
              Welcome back, {userInfo.firstName}.
            </p>
            <p>
              You currently have {userInfo.plansRemainingCurrent}{" "}
              {userInfo.plansRemainingCurrent === 1 ? "plan" : "plans"}{" "}
              remaining. See details{" "}
              <Link style={{ color: "white" }} to={"/account"}>
                here
              </Link>
              .
            </p>
          </div>
        )}
        {userInfo.plansRemainingCurrent === 0 &&
          isLoggedIn &&
          userInfo.plansPurchasedTotal > 0 && (
            <div className="purchasePlanReminder">
              <p style={{ fontWeight: "bold", fontSize: "18px" }}>
                Welcome back, {userInfo.firstName}.
              </p>
              <p>
                You're out of plan credits. Choose a package below to continue
                planning your adventures.
              </p>
            </div>
          )}
        {userInfo.freePlansGenerated === 1 &&
          isLoggedIn &&
          userInfo.plansPurchasedTotal === 0 && (
            <div className="purchasePlanReminder">
              <p style={{ fontSize: "18px" }}>
                Hey there, {userInfo.firstName}.
              </p>
              <p style={{ fontWeight: "bold" }}>
                You've created your first plan! Choose a package below to unlock
                the full itinerary, premium features, and create more plans.
              </p>
            </div>
          )}
        <h1>Get your personalized travel plan</h1>
        <p>In each plan:</p>

        <div className="purchaseFeaturesContainer">
          <div className="purchaseFeaturesPairContainer">
            <div className="purchaseFeaturesBox">
              <div>
                <span style={{ fontWeight: "bold", color: "white" }}>
                  Complete daily itineraries
                </span>{" "}
                built around your preferences and timeline
              </div>
            </div>
            <div className="purchaseFeaturesBox">
              <div>
                <span style={{ fontWeight: "bold", color: "white" }}>
                  15+ curated restaurants, places to stay & activities
                </span>{" "}
                based on your interests
              </div>
            </div>
          </div>
          <div className="purchaseFeaturesPairContainer">
            <div className="purchaseFeaturesBox">
              <div>
                <span style={{ fontWeight: "bold", color: "white" }}>
                  Save 10+ hours
                </span>{" "}
                of scrolling through blogs, Reddit threads, and searches
              </div>
            </div>
            <div className="purchaseFeaturesBox">
              <div>
                <span style={{ fontWeight: "bold", color: "white" }}>
                  Fully customizable
                </span>{" "}
                - adjust your plan, invite others, and download PDF
              </div>
            </div>
          </div>
        </div>

        <div className="purchasePlanCompareContainer">
          <div className="purchasePlanCompare">
            <h2 className="purchasePlanTitle">Single Plan</h2>
            <h1>$9</h1>
            <p className="purchasePlanGrayText">Per plan</p>

            <p className="purchaseText" style={{ margin: "8px 0 0 0" }}>
              Perfect for trying out Planible or planning your next adventure
            </p>
            <ul className="purchasePlanFeatures">
              <li>
                {" "}
                {userInfo.freePlansGenerated === 1 &&
                userInfo.plansPurchasedTotal === 0
                  ? "Unlock your plan + create 1 more"
                  : "1 personalized travel plan"}
              </li>
              <li>Pay when you plan</li>
            </ul>

            {userInfo.email ? (
              <button
                className="purchasePlanButton"
                onClick={() => handleSelectPlan("pay_per_plan")}
              >
                Get 1 plan
              </button>
            ) : (
              <button
                className="purchaseLoginButton"
                onClick={() => navigate("/login")}
              >
                Log in / register to buy
              </button>
            )}
          </div>
          <div className="purchasePlanCompare featured">
            <div className="purchase10Chip">Best value</div>
            <h2 className="purchasePlanTitle">3-Plan Pack</h2>
            <h1>$18</h1>
            <p className="purchasePlanGrayText">One-time payment</p>
            <div className="purchasePlanPriceHighlight">
              <p className="originalPrice">$27</p>
              <p className="newPrice">Save $9 (33% off)</p>
            </div>
            <p className="purchaseText">
              Ideal for exploring multiple destinations throughout the year
            </p>
            <ul className="purchasePlanFeatures">
              <li>
                {userInfo.freePlansGenerated === 1 &&
                userInfo.plansPurchasedTotal === 0
                  ? "Unlock your plan + create 3 more"
                  : "3 custom travel plans"}
              </li>
              <li>Only $6 per plan</li>
            </ul>
            {userInfo.email ? (
              <button
                className="purchasePlanButton"
                onClick={() => handleSelectPlan("pack_3")}
              >
                Get 3 Plans
              </button>
            ) : (
              <button
                className="purchaseLoginButton"
                onClick={() => navigate("/login")}
              >
                Log in / register to buy
              </button>
            )}
          </div>
          <div className="purchasePlanCompare">
            <div className="purchase20Chip">Maximum savings</div>

            <h2 className="purchasePlanTitle">5-Plan Pack</h2>
            <h1>$25</h1>
            <p className="purchasePlanGrayText">One-time payment</p>
            <div className="purchasePlanPriceHighlight">
              <p className="originalPrice">$45</p>
              <p className="newPrice">Save $20 (42% off)</p>
            </div>
            <p className="purchaseText">
              For frequent travelers, families, or those planning multiple trips
            </p>
            <ul className="purchasePlanFeatures">
              <li>
                {userInfo.freePlansGenerated === 1 &&
                userInfo.plansPurchasedTotal === 0
                  ? "Unlock your plan + create 5 more"
                  : "5 custom travel plans"}
              </li>
              <li>Only $5 per plan</li>
            </ul>
            {userInfo.email ? (
              <button
                className="purchasePlanButton"
                onClick={() => handleSelectPlan("pack_5")}
              >
                Get 5 Plans
              </button>
            ) : (
              <button
                className="purchaseLoginButton"
                onClick={() => navigate("/login")}
              >
                Log in / register to buy
              </button>
            )}
          </div>
        </div>
        <div className="purchaseFooter">
          Secure payments with{" "}
          <img src={StripeImg} className="purchaseStripeLogo" alt="" />
        </div>
      </div>
    </>
  );
}

export default PurchasePlan;
