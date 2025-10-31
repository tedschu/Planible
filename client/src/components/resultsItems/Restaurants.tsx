import { Plan, PlanKnown } from "../../types/types";
import { IconButton } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { useAppContext } from "../../contexts/AppContext";

type ResultsProps = {
  plan: Plan | PlanKnown;
  setIsImageModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

function Restaurants({ plan, setIsImageModalOpen }: ResultsProps) {
  const { setCurrentThumbnailArray } = useAppContext();

  const openImageModal = (currentArray: string[]) => {
    setCurrentThumbnailArray(currentArray);
    setIsImageModalOpen(true);
  };

  return (
    <>
      {plan?.plan_data?.destination?.restaurants?.map((place, index) => {
        return (
          <div className="planListContainer" key={index}>
            {/* Only render the image container / images if there are images in the array (accounting for legacy plans) */}
            {plan?.plan_data?.destination?.restaurants?.[index]?.images &&
              plan?.plan_data?.destination?.restaurants?.[index]?.images
                .length > 0 && (
                <div
                  className="planListImageContainer"
                  onClick={() =>
                    openImageModal(
                      plan?.plan_data?.destination?.restaurants?.[index]
                        ?.images ?? []
                    )
                  }
                >
                  <img
                    src={
                      plan?.plan_data.destination?.restaurants?.[index]
                        ?.images?.[0]
                    }
                    alt=""
                    className="planListImage imageLarge"
                  />
                  {plan?.plan_data.destination?.restaurants?.[index]
                    ?.images?.[1] && (
                    <div className="planListThumbnailContainer">
                      <img
                        src={
                          plan?.plan_data.destination?.restaurants?.[index]
                            ?.images?.[1]
                        }
                        alt=""
                        className="thumbnail"
                      />
                      {/* <img
                      src={
                        plan?.plan_data.destination?.restaurants?.[index]
                          ?.images?.[2]
                      }
                      alt=""
                      className="thumbnail thumbnail2"
                    /> */}
                    </div>
                  )}
                </div>
              )}
            <li key={`${place.restaurant_name} - ${index}`}>
              <span style={{ fontWeight: "bold" }}>
                {place.restaurant_name}
              </span>{" "}
              ({place.restaurant_type}) in {place.location}: {place.description}{" "}
              {place.google_maps_link ? (
                <IconButton
                  component="a"
                  href={place.google_maps_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${place.restaurant_name} on Google Maps`}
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
              ) : (
                <IconButton
                  component="a"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    place.restaurant_name ?? ""
                  )}%20${encodeURIComponent(place.location ?? "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${place.restaurant_name} on Google Maps`}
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
      })}
    </>
  );
}

export default Restaurants;
