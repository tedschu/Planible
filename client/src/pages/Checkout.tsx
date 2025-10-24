import { useSearchParams } from "react-router-dom";
import Header from "../components/Header";
import StripeCheckout from "../components/StripeCheckout";
import { useAppContext } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { nav } from "motion/react-client";
import { ProductType } from "../types/types";

function Checkout() {
  //   const { plan, checkoutData } = useAppContext();
  const { userInfo } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // productType is: "pay_per_plan", "pack_10", or "pack_20" (same as PurchaserType in types.ts)
  // Used to point to the correct route / load the right product in the Stripe checkout
  const productType = searchParams.get("product");

  if (!productType) {
    alert("No product selected. Please select a plan.");
    navigate("/pricing");
    return null;
  }

  return (
    <div className="checkoutContainer">
      <Header variant="header-fixed" shade="light" />
      <StripeCheckout productType={productType as ProductType} />
    </div>
  );
}

export default Checkout;
