import { PlanKnown } from "../types/types";
import CancelIcon from "@mui/icons-material/Cancel";

import { useAppContext } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";
import StripeImg from "../assets/stripe-secure-logo.webp";

interface PurchasePlanProps {
  setIsPurchaseModalOpen: (open: boolean) => void;
}

function PurchasePlan({ setIsPurchaseModalOpen }: PurchasePlanProps) {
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
        <CancelIcon
          className="purchaseCancel"
          sx={{ fill: "white" }}
          onClick={() => setIsPurchaseModalOpen(false)}
        />
        <h1 style={{ margin: "5px" }}>Get your personalized travel plan</h1>
        <p style={{ margin: "2px" }}>
          Choose the option that works best for you
        </p>
        <div className="purchasePlanCompareContainer">
          <div className="purchasePlanCompare">
            <h2 className="purchasePlanTitle">Single Plan</h2>
            <h1>$9</h1>
            <p className="purchasePlanGrayText">Per plan</p>

            <p className="purchaseText" style={{ margin: "8px 0 0 0" }}>
              Perfect for trying out Planible or planning your next adventure
            </p>
            <ul className="purchasePlanFeatures">
              <li>1 personalized travel plan</li>
              <li>Pay when you plan</li>
            </ul>
            <button
              className="purchasePlanButton"
              onClick={() => openCheckoutModal()}
            >
              Get this plan
            </button>
          </div>
          <div
            className="purchasePlanCompare featured"
            style={{ border: "1px solid #50e3c2" }}
          >
            <div className="purchase10Chip">Best value</div>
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
            </ul>
            <button
              className="purchasePlanButton"
              onClick={() => openCheckoutModal()}
            >
              Get 10 Plans{" "}
            </button>
          </div>
          <div
            className="purchasePlanCompare"
            style={{ border: "1px solid #ff8c42" }}
          >
            <div className="purchase20Chip">Maximum savings</div>

            <h2 className="purchasePlanTitle">20-Plan Pack</h2>
            <h1>$59</h1>
            <p className="purchasePlanGrayText">One-time payment</p>
            <div className="purchasePlanPriceHighlight">
              <p className="originalPrice">$180</p>
              <p className="newPrice">Save $121 (67% off)</p>
            </div>
            <p className="purchaseText">
              For frequent travelers, families, or those planning multiple trips
            </p>
            <ul className="purchasePlanFeatures">
              <li>20 custom travel plans</li>
              <li>Only $2.95 per plan</li>
            </ul>
            <button
              className="purchasePlanButton"
              onClick={() => openCheckoutModal()}
            >
              Get 20 Plans{" "}
            </button>
          </div>
        </div>
        <div className="purchaseFooter">
          Secure payments with{" "}
          <img src={StripeImg} className="purchaseStripeLogo" alt="" />
        </div>
      </div>
    </div>
  );
}

export default PurchasePlan;
