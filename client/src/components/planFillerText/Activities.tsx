import activities_1 from "../../assets/images/previewItineraries/activities_1.webp";
import activities_2 from "../../assets/images/previewItineraries/activities_2.webp";
import activities_3 from "../../assets/images/previewItineraries/activities_3.webp";
import activities_4 from "../../assets/images/previewItineraries/activities_4.webp";
import activities_5 from "../../assets/images/previewItineraries/activities_5.webp";
import { Plan, PlanKnown } from "../../types/types";

type ResultsProps = {
  plan: Plan | PlanKnown;
};

function Activities({ plan }: ResultsProps) {
  return (
    <>
      <div className="planListContainer">
        {plan?.plan_data?.destination?.things_to_do[0]?.images &&
          plan?.plan_data?.destination?.things_to_do[0]?.images.length > 0 && (
            <div className="planListImageContainer">
              <img
                src={activities_1}
                alt=""
                className="planListImage imageLarge textBlur"
              />
            </div>
          )}
        <li key="example - 3" className="textBlur">
          <span style={{ fontWeight: "bold" }}>
            Here's an example attraction to see:
          </span>{" "}
          Upgrade to see your full content. Experience the iconic sounds of jazz
          while cruising along the Mississippi River. This is a fantastic way to
          see the city from a different perspective and enjoy some authentic New
          Orleans music.
        </li>
      </div>
      <div className="planListContainer">
        {plan?.plan_data?.destination?.things_to_do[0]?.images &&
          plan?.plan_data?.destination?.things_to_do[0]?.images.length > 0 && (
            <div className="planListImageContainer">
              <img
                src={activities_2}
                alt=""
                className="planListImage imageLarge textBlur"
              />
            </div>
          )}
        <li key="example - 4" className="textBlur">
          <span style={{ fontWeight: "bold" }}>
            Here's an example attraction:
          </span>{" "}
          Upgrade to see your full content. Experience the iconic sounds of jazz
          while cruising along the Mississippi River. This is a fantastic way to
          see the city from a different perspective and enjoy some authentic New
          Orleans music. More text here.
        </li>
      </div>
      <div className="planListContainer">
        {plan?.plan_data?.destination?.things_to_do[0]?.images &&
          plan?.plan_data?.destination?.things_to_do[0]?.images.length > 0 && (
            <div className="planListImageContainer">
              <img
                src={activities_3}
                alt=""
                className="planListImage imageLarge textBlur"
              />
            </div>
          )}
        <li key="example - 5" className="textBlur">
          <span style={{ fontWeight: "bold" }}>
            Here's an example attraction that you need to see:
          </span>{" "}
          Upgrade to see your full content. Experience the iconic sounds of jazz
          while cruising along the Mississippi River. This is a fantastic way to
          see the city from a different perspective.
        </li>
      </div>
      <div className="planListContainer">
        {plan?.plan_data?.destination?.things_to_do[0]?.images &&
          plan?.plan_data?.destination?.things_to_do[0]?.images.length > 0 && (
            <div className="planListImageContainer">
              <img
                src={activities_4}
                alt=""
                className="planListImage imageLarge textBlur"
              />
            </div>
          )}
        <li key="example - 6" className="textBlur">
          <span style={{ fontWeight: "bold" }}>
            Here's an example attraction:
          </span>{" "}
          Upgrade to see your full content. Experience the iconic sounds of jazz
          while cruising along the Mississippi River. This is a fantastic way to
          see the city from a different perspective and enjoy some authentic New
          Orleans music.
        </li>
      </div>
      <div className="planListContainer">
        {plan?.plan_data?.destination?.things_to_do[0]?.images &&
          plan?.plan_data?.destination?.things_to_do[0]?.images.length > 0 && (
            <div className="planListImageContainer">
              <img
                src={activities_5}
                alt=""
                className="planListImage imageLarge textBlur"
              />
            </div>
          )}
        <li key="example - 7" className="textBlur">
          <span style={{ fontWeight: "bold" }}>
            Here's an example attraction to see:
          </span>{" "}
          Upgrade to see your full content. Experience the iconic sounds of jazz
          while cruising along the Mississippi River. This is a fantastic way to
          see the city from a different perspective and enjoy some authentic New
          Orleans music. More text here as well.
        </li>
      </div>
    </>
  );
}

export default Activities;
