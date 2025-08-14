import * as React from "react";
import Box from "@mui/material/Box";
import Slider from "@mui/material/Slider";
import { useQuestionsResponses } from "../../contexts/QuestionsResponsesContext";

export default function TimelineSlider() {
  const { unknownDestinationData, setUnknownDestinationData } =
    useQuestionsResponses();

  // @ts-ignore
  const handleChange = (event: Event, newValue: number | number[]) => {
    setUnknownDestinationData((prev) => ({
      ...prev,
      travelLengthDays: newValue as number,
    }));
  };

  return (
    <Box className="timelineSliderWidth">
      <Slider
        value={unknownDestinationData.travelLengthDays}
        onChange={handleChange}
        defaultValue={5}
        aria-label="Small"
        valueLabelDisplay="auto"
        min={1}
        max={15}
        step={1}
        sx={{
          "& .MuiSlider-markLabel": {
            fontFamily: "Parkinsans",
            color: "white",
            fontSize: "0.9rem",
          },
          "& .MuiSlider-thumb": {
            color: "#4a90e2",
          },
          "& .MuiSlider-track": {
            color: "#4a90e2",
          },
          "& .MuiSlider-rail": {
            color: "#a6d5ea",
          },
          "& .MuiSlider-valueLabel .MuiSlider-valueLabelLabel": {
            color: "white !important",
          },
          "& .MuiSlider-valueLabel": {
            backgroundColor: "#4a90e2",
            color: "#ffffff !important",
            fontFamily: "Parkinsans",
            fontSize: "0.8rem",
            "&::before": {
              borderTopColor: "#4a90e2",
            },
          },
          "& .MuiSlider-mark": {
            color: "#a6d5ea",
          },
          "&.MuiSlider-root": {
            padding: "13px 0 10px 0",
          },
        }}
      />
    </Box>
  );
}
