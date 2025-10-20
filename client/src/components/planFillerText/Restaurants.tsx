import restaurant_1 from "../../assets/images/previewItineraries/restaurants_1.webp";
import restaurant_2 from "../../assets/images/previewItineraries/restaurants_2.webp";
import restaurant_3 from "../../assets/images/previewItineraries/restaurants_3.webp";
import restaurant_4 from "../../assets/images/previewItineraries/restaurants_4.webp";
import { Plan, PlanKnown } from "../../types/types";

type ResultsProps = {
  plan: Plan | PlanKnown;
};

function Restaurants({ plan }: ResultsProps) {
  return (
    <>
      <div className="planListContainer">
        {plan?.plan_data?.destination?.restaurants[0]?.images &&
          plan?.plan_data?.destination?.restaurants[0]?.images.length > 0 && (
            <div className="planListImageContainer">
              <img
                src={restaurant_1}
                alt=""
                className="planListImage imageLarge textBlur"
              />
            </div>
          )}
        <li key="example - 2" className="textBlur">
          <span style={{ fontWeight: "bold" }}>
            Example restaurant (Seafood):
          </span>{" "}
          Upgrade to see your full results. It's known for its fresh oysters and
          delicious tuna dip, and the bar area is a great place for a solo happy
          hour, especially if the weather allows for the side doors to be open.
        </li>
      </div>
      <div className="planListContainer">
        {plan?.plan_data?.destination?.restaurants[0]?.images &&
          plan?.plan_data?.destination?.restaurants[0]?.images.length > 0 && (
            <div className="planListImageContainer">
              <img
                src={restaurant_2}
                alt=""
                className="planListImage imageLarge textBlur"
              />
            </div>
          )}
        <li key="example - 3" className="textBlur">
          <span style={{ fontWeight: "bold" }}>
            Example restaurant (Seafood):
          </span>{" "}
          Upgrade to see your full results. It's known for its fresh oysters and
          delicious tuna dip, and the bar area is a great place for a solo happy
          hour, especially if the weather allows for the side doors to be open.
          More text here.
        </li>
      </div>
      <div className="planListContainer">
        {plan?.plan_data?.destination?.restaurants[0]?.images &&
          plan?.plan_data?.destination?.restaurants[0]?.images.length > 0 && (
            <div className="planListImageContainer">
              <img
                src={restaurant_3}
                alt=""
                className="planListImage imageLarge textBlur"
              />
            </div>
          )}
        <li key="example - 4" className="textBlur">
          <span style={{ fontWeight: "bold" }}>
            Example upscale restaurant (Seafood):
          </span>{" "}
          Upgrade to see your full results. It's known for its fresh oysters and
          delicious tuna dip, and the bar area is a great place for a solo happy
          hour, especially if the weather allows for the side doors.
        </li>
      </div>
      <div className="planListContainer">
        {plan?.plan_data?.destination?.restaurants[0]?.images &&
          plan?.plan_data?.destination?.restaurants[0]?.images.length > 0 && (
            <div className="planListImageContainer">
              <img
                src={restaurant_4}
                alt=""
                className="planListImage imageLarge textBlur"
              />
            </div>
          )}
        <li key="example - 5" className="textBlur">
          <span style={{ fontWeight: "bold" }}>Example restaurant:</span>{" "}
          Upgrade to see your full results. It's known for its fresh oysters and
          delicious tuna dip, and the bar area is a great place for a solo happy
          hour, especially if the weather allows for the side doors to be open.
          More text here as well.
        </li>
      </div>
    </>
  );
}

export default Restaurants;
