import { PlanKnown } from "../types/types";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { useAppContext } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";
import StripeImg from "../../../assets/stripe-secure-logo.webp";

function PurchasePlan() {
  const { showCheckoutModal, setShowCheckoutModal, setCurrentThumbnailArray } =
    useAppContext();

  const openCheckoutModal = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setShowCheckoutModal(true);
  };

  return (
    <div className="purchaseOverlay">
      <div className="purchaseContentContainer">
        {/* PLAN PURCHASE CONTAINER */}
        <div className="resultsUpgradeContentContainer">
          <div className="upgradeContainerHeader">
            <p style={{ fontSize: "16px", color: "white", margin: "0" }}>
              Save hours of research:
            </p>
            <h3
              style={{
                color: "white",
                fontSize: "20px",
                margin: "0",
              }}
            >
              Header
            </h3>
          </div>
          <div
            style={{
              margin: "10px 0 5px 0",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              padding: "10px",
            }}
          >
            {/* <p style={{ fontSize: "18px", color: "gray" }}>
                Save hours of research:
              </p>
              <h2 style={{ margin: "0px 0 15px 0", fontSize: "22px" }}>
                Unlock your complete travel guide
              </h2> */}
            <div className="previewListBox">
              <div className="previewListContainer">
                <CheckCircleIcon
                  style={{ fill: "green", marginRight: "10px" }}
                />
                <p>
                  <span style={{ fontWeight: "bold" }}>
                    Complete daily itineraries
                  </span>{" "}
                  - built around your preferences and timeline
                </p>
              </div>
              <div className="previewListContainer">
                <CheckCircleIcon
                  style={{ fill: "green", marginRight: "10px" }}
                />
                <p>
                  <span style={{ fontWeight: "bold" }}>
                    15+ curated recommendations
                  </span>{" "}
                  - the best options for your interests, not generic tourist
                  traps{" "}
                </p>
              </div>
              <div className="previewListContainer">
                <CheckCircleIcon
                  style={{ fill: "green", marginRight: "10px" }}
                />
                <p>
                  <span style={{ fontWeight: "bold" }}>Save hours</span> of
                  scrolling through blogs, Reddit threads, and searches
                </p>
              </div>
              <div className="previewListContainer">
                <CheckCircleIcon
                  style={{ fill: "green", marginRight: "10px" }}
                />
                <p>
                  <span style={{ fontWeight: "bold" }}>Fully customizable</span>{" "}
                  - adjust recommendations, invite others, and download PDF
                </p>
              </div>
            </div>

            {/* <p
                style={{
                  fontSize: "16px",
                  color: "var(--ocean-blue)",
                  margin: "20px 0",
                }}
              >
                Join 70+ travelers who've planned smarter with Planible since we
                launched!
              </p> */}

            <button
              className="priceBoxButton"
              onClick={() => openCheckoutModal()}
            >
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
      </div>
    </div>
  );
}

export default PurchasePlan;
