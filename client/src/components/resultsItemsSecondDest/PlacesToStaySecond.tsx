import { Plan, Destination, PlanKey } from "../../types/types";
import { IconButton } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { useAppContext } from "../../contexts/AppContext";

type ResultsProps = {
  plan: Plan;
  setIsImageModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

function PlacesToStaySecond({ plan, setIsImageModalOpen }: ResultsProps) {
  const { setCurrentThumbnailArray } = useAppContext();

  const openImageModal = (currentArray: string[]) => {
    setCurrentThumbnailArray(currentArray);
    setIsImageModalOpen(true);
  };

  return (
    <>
      {plan?.plan_data?.second_destination?.places_to_stay?.map(
        (place, index) => {
          return (
            <div className="planListContainer" key={index}>
              {/* Only render the image container / images if there are images in the array (accounting for legacy plans) */}
              {plan?.plan_data?.second_destination?.places_to_stay?.[index]
                ?.images &&
                plan?.plan_data?.second_destination?.places_to_stay?.[index]
                  ?.images.length > 0 && (
                  <div
                    className="planListImageContainer"
                    onClick={() =>
                      openImageModal(
                        plan?.plan_data?.second_destination?.places_to_stay?.[
                          index
                        ]?.images ?? []
                      )
                    }
                  >
                    <img
                      src={
                        plan?.plan_data.second_destination?.places_to_stay?.[
                          index
                        ]?.images?.[0]
                      }
                      alt=""
                      className="planListImage imageLarge"
                    />
                    <div className="planListThumbnailContainer">
                      <img
                        src={
                          plan?.plan_data.second_destination?.places_to_stay?.[
                            index
                          ]?.images?.[1]
                        }
                        alt=""
                        className="thumbnail"
                      />
                      <img
                        src={
                          plan?.plan_data.second_destination?.places_to_stay?.[
                            index
                          ]?.images?.[2]
                        }
                        alt=""
                        className="thumbnail thumbnail2"
                      />
                    </div>
                  </div>
                )}
              <li key={`${place.name} - ${index}`}>
                <span style={{ fontWeight: "bold" }}>{place.name}</span> in{" "}
                {place.location}: {place.why_recommended} {place.price_range}.{" "}
                {place.google_maps_link ? (
                  <IconButton
                    component="a"
                    href={place.google_maps_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${place.name} on Google Maps`}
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
                      place.name ?? ""
                    )}%20${encodeURIComponent(place.location ?? "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${place.name} on Google Maps`}
                    size="small"
                    sx={{
                      padding: "0px",
                    }}
                  >
                    <OpenInNewIcon
                      className="mapIcon"
                      sx={{ fill: "var(--ocean-blue)", fontSize: "medium" }}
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

export default PlacesToStaySecond;
