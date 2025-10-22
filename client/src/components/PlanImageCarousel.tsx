import CancelIcon from "@mui/icons-material/Cancel";
import { useState } from "react";
import ArrowCircleRightIcon from "@mui/icons-material/ArrowCircleRight";
import ArrowCircleLeftIcon from "@mui/icons-material/ArrowCircleLeft";
import { useAppContext } from "../contexts/AppContext";

type ImageModalType = {
  setIsImageModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

function PlanImageCarousel({ setIsImageModalOpen }: ImageModalType) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { currentThumbnailArray } = useAppContext();

  // Load the index of teh array as the primary picture, onclick
  // State to capture currentImage (index)
  // Arrows / thumbnail clciks will change state (index)

  const flipImageForward = () => {
    setCurrentImageIndex((prev) =>
      prev + 1 > currentThumbnailArray.length - 1 ? 0 : prev + 1
    );
  };

  const flipImageBackward = () => {
    setCurrentImageIndex((prev) =>
      prev - 1 < 0 ? currentThumbnailArray.length - 1 : prev - 1
    );
  };

  return (
    <div className="planImageCarouselOverlay">
      <div className="planImageCarouselContentContainer">
        <CancelIcon
          sx={{
            position: "absolute",
            top: "-6px",
            left: "-6px",
            fontSize: "22px",
            fill: "white",
            background: "rgba(255, 255, 255, 0.15)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            borderRadius: "50%",
          }}
          onClick={() => setIsImageModalOpen(false)}
        />
        <div className="planImageHeroContainer">
          <img
            src={currentThumbnailArray[currentImageIndex]}
            alt="recommendation image"
            className="planImageHeroImage"
          />
          {currentThumbnailArray.length > 1 && (
            <>
              <ArrowCircleLeftIcon
                sx={{
                  fill: "#eaeaeaff",
                  fontSize: "45px",
                  position: "absolute",
                  left: "-5px",
                  background: "rgba(255, 255, 255, 0.15)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  borderRadius: "50%",
                }}
                onClick={flipImageBackward}
              />
              <ArrowCircleRightIcon
                sx={{
                  fill: "#eaeaeaff",
                  fontSize: "45px",
                  position: "absolute",
                  right: "-10px",
                  background: "rgba(255, 255, 255, 0.15)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  borderRadius: "50%",
                }}
                onClick={flipImageForward}
              />
            </>
          )}
        </div>

        <div className="planImageThumbnailContainer">
          {/* Only takes the first 3 images in the array (fourth is extra if needed, e.g. if there's a weird image that needs to be replaced) */}
          {currentThumbnailArray.map((image, index) => {
            return (
              <img
                src={image}
                className={
                  index === currentImageIndex
                    ? "planImageThumbnailImage imageSelected"
                    : "planImageThumbnailImage"
                }
                onClick={() => setCurrentImageIndex(index)}
                key={index}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default PlanImageCarousel;
