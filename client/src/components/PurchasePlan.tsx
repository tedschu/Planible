import { PlanKnown } from "../types/types";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { useAppContext } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";
import StripeImg from "../assets/stripe-secure-logo.webp";

function PurchasePlan() {
  const { showCheckoutModal, setShowCheckoutModal, setCurrentThumbnailArray } =
    useAppContext();

  const openCheckoutModal = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setShowCheckoutModal(true);
  };

  return (
    <div className="purchaseOverlay">
      {/* PLAN PURCHASE CONTAINER */}
      <div className="purchaseContentContainer">
        <h1 style={{ margin: "5px" }}>Get your personalized travel plan</h1>
        <p style={{ margin: "2px" }}>
          Choose the option that works best for you
        </p>
        <div className="purchasePlanCompareContainer">
          <div className="purchasePlanCompare">
            <h2 className="purchasePlanTitle">10-Plan Pack</h2>
            <h1>$39</h1>
            <p className="purchasePlanGrayText">One-time payment</p>
            <div className="purchasePlanPriceHighlight">
              <p className="originalPrice">$90</p>
              <p className="newPrice">Save $51 (57% off)</p>
            </div>
            <p className="purchaseText">
              Ideal for exploring multiple destinations throughout the year
            </p>
            <ul className="purchasePlanFeatures">
              <li>10 custom travel plans</li>
              <li>Only $3.90 per plan</li>
              <li>Use anytime you want</li>
              <li>Good for one year</li>
            </ul>
            <button
              className="purchasePlanButton"
              onClick={() => openCheckoutModal()}
            >
              Get 10 Plans - Save 57%
            </button>
          </div>
          <div className="purchasePlanCompare">
            <h2 className="purchasePlanTitle">20-Plan Pack</h2>
            <h1>$59</h1>
            <p className="purchasePlanGrayText">One-time payment</p>
            <div className="purchasePlanPriceHighlight">
              <p className="originalPrice">$180</p>
              <p className="newPrice">Save $121 (67% off)</p>
            </div>
            <p className="purchaseText">
              Best for frequent travelers, families, or those planning multiple
              trips
            </p>
            <ul className="purchasePlanFeatures">
              <li>20 custom travel plans</li>
              <li>Only $2.95 per plan</li>
              <li>Share plans with family & friends</li>
              <li>Good for one year</li>
            </ul>
            <button
              className="purchasePlanButton"
              onClick={() => openCheckoutModal()}
            >
              Get 20 Plans - Save 67%
            </button>
          </div>
          <div className="purchasePlanCompare">
            <h2 className="purchasePlanTitle">Single Plan</h2>
            <h1>$9</h1>
            <p className="purchasePlanGrayText">Per plan</p>

            <p className="purchaseText" style={{ margin: "8px 0 0 0" }}>
              Perfect for trying out Planible or planning your next adventure
            </p>
            <ul className="purchasePlanFeatures">
              <li>1 personalized travel plan</li>
              <li>Only $3.90 per plan</li>
              <li>Use anytime you want</li>
              <li>Good for one year</li>
            </ul>
            <button
              className="purchasePlanButton"
              onClick={() => openCheckoutModal()}
            >
              Get this plan
            </button>
          </div>
        </div>

        <button className="priceBoxButton" onClick={() => openCheckoutModal()}>
          <div></div>
          <div className="priceBoxButtonCenter">
            Buy with
            <img
              src={StripeImg}
              alt="secure checkout with Stripe"
              className="stripeLogo"
            />
          </div>
          <p className="priceBoxButtonRight">$9</p>
        </button>
      </div>
    </div>
  );
}

export default PurchasePlan;
