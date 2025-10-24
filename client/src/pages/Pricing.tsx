import PurchasePlan from "../components/PurchasePlan";
import Header from "../components/Header";

function Pricing() {
  return (
    <div className="pricingContainer">
      <Header variant="header-fixed" shade="light" />
      <PurchasePlan />;
    </div>
  );
}

export default Pricing;
