import hotels1 from "../../assets/images/previewItineraries/hotel_1.webp";
import hotels2 from "../../assets/images/previewItineraries/hotel_2.webp";
import { Plan, PlanKnown } from "../../types/types";

type ResultsProps = {
  plan: Plan | PlanKnown;
};

function Accommodations({ plan }: ResultsProps) {
  return (
    <>
      <div className="planListContainer">
        {plan?.plan_data?.destination?.places_to_stay[0]?.images &&
          plan?.plan_data?.destination?.places_to_stay[0]?.images.length >
            0 && (
            <div className="planListImageContainer">
              <img
                src={hotels1}
                alt=""
                className="planListImage imageLarge textBlur"
              />
            </div>
          )}
        <li key="example - 2" className="textBlur">
          <span style={{ fontWeight: "bold" }}>Example hotel</span>: Upgrade to
          see full results. A historic boutique hotel near Bourbon Street, the
          Inn on St Ann offers quirky rooms with original features and a
          charming central courtyard for your morning coffee. It's a well-priced
          and atmospheric stay right in the thick of it all. $100 - $200 per
          night.
        </li>
      </div>
      <div className="planListContainer">
        {plan?.plan_data?.destination?.places_to_stay[0]?.images &&
          plan?.plan_data?.destination?.places_to_stay[0]?.images.length >
            0 && (
            <div className="planListImageContainer">
              <img
                src={hotels2}
                alt=""
                className="planListImage imageLarge textBlur"
              />
            </div>
          )}

        <li key="example - 3" className="textBlur">
          <span style={{ fontWeight: "bold" }}>Example boutique hotel</span>:
          Upgrade to see full results. A historic boutique hotel near Bourbon
          Street, the Inn on St Ann offers quirky rooms with original features
          and a charming central courtyard for your morning coffee. It's a
          well-priced and atmospheric stay right in the thick of it all.
        </li>
      </div>
    </>
  );
}

export default Accommodations;
