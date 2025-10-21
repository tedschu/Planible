import { Plan, Destination, PlanKey } from "../../types/types";
import { IconButton } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { useAppContext } from "../../contexts/AppContext";

type ResultsProps = {
  plan: Plan;
  setIsImageModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

function ActivitiesSecond({ plan, setIsImageModalOpen }: ResultsProps) {
  const { setCurrentThumbnailArray } = useAppContext();

  const openImageModal = (currentArray: string[]) => {
    setCurrentThumbnailArray(currentArray);
    setIsImageModalOpen(true);
  };

  return (
    <>
      {plan?.plan_data?.second_destination?.things_to_do?.map(
        (destination, index) => {
          return (
            <div className="planListContainer" key={index}>
              {/* Only render the image container / images if there are images in the array (accounting for legacy plans) */}
              {plan?.plan_data?.second_destination?.things_to_do?.[index]
                ?.images &&
                plan?.plan_data?.second_destination?.things_to_do?.[index]
                  ?.images.length > 0 && (
                  <div
                    className="planListImageContainer"
                    onClick={() =>
                      openImageModal(
                        plan?.plan_data?.second_destination?.things_to_do?.[
                          index
                        ]?.images ?? []
                      )
                    }
                  >
                    <img
                      src={
                        plan?.plan_data.second_destination?.things_to_do?.[
                          index
                        ]?.images?.[0]
                      }
                      alt=""
                      className="planListImage imageLarge"
                    />
                    <div className="planListThumbnailContainer">
                      <img
                        src={
                          plan?.plan_data.second_destination?.things_to_do?.[
                            index
                          ]?.images?.[1]
                        }
                        alt=""
                        className="thumbnail"
                      />
                      <img
                        src={
                          plan?.plan_data.second_destination?.things_to_do?.[
                            index
                          ]?.images?.[2]
                        }
                        alt=""
                        className="thumbnail thumbnail2"
                      />
                    </div>
                  </div>
                )}
              <li key={`${destination.destination_name} - ${index}`}>
                <span style={{ fontWeight: "bold" }}>
                  {destination.destination_name}
                </span>
                : {destination.description}{" "}
                {destination.google_maps_link ? (
                  <IconButton
                    component="a"
                    href={destination.google_maps_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${destination.destination_name} on Google Maps`}
                    size="small"
                    sx={{
                      padding: "0px",
                    }}
                  >
                    <OpenInNewIcon
                      className="mapIcon"
                      sx={{
                        fill: "var(--ocean-blue)",
                        fontSize: "medium",
                      }}
                    />
                  </IconButton>
                ) : (
                  <IconButton
                    component="a"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      destination.destination_name ?? ""
                    )}%20${encodeURIComponent(destination.location ?? "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${destination.destination_name} on Google Maps`}
                    size="small"
                    sx={{
                      padding: "0px",
                    }}
                  >
                    <OpenInNewIcon
                      className="mapIcon"
                      sx={{
                        fill: "var(--ocean-blue)",
                        fontSize: "medium",
                      }}
                    />
                  </IconButton>
                )}
              </li>
            </div>
          );
        }
      )}
    </>
  );
}

export default ActivitiesSecond;
