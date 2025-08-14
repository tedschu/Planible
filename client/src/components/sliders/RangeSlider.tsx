import Box from "@mui/material/Box";
import Slider from "@mui/material/Slider";
import Typography from "@mui/material/Typography";
import { useQuestionsResponses } from "../../contexts/QuestionsResponsesContext";
import React from "react";

// Custom value formatter for currency
function formatCurrency(value: number) {
  if (value >= 10000) {
    return "$10,000+";
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

// Marks for the slider
const marks = [
  { value: 0, label: "$0" },
  { value: 2500, label: "$2.5K" },
  { value: 5000, label: "$5K" },
  { value: 7500, label: "$7.5K" },
  { value: 10000, label: "$10K+" },
];

type RangeSliderProps = {
  onKeyDown?: (event: React.KeyboardEvent) => void;
};

export default function BudgetSlider({ onKeyDown }: RangeSliderProps) {
  const { knownDestinationData, setKnownDestinationData } =
    useQuestionsResponses();
  // const [value, setValue] = React.useState<number[]>([1000, 5000]);

  // @ts-ignore
  const handleChange = (event: Event, newValue: number | number[]) => {
    // setValue(newValue as number[]);

    setKnownDestinationData((prev) => ({
      ...prev,
      budgetRange: newValue as number[],
    }));
  };

  // Custom value label format
  const valueLabelFormat = (value: number) => {
    return formatCurrency(value);
  };

  return (
    <Box className="budgetSliderWidth" onKeyDown={onKeyDown}>
      <Typography variant="h6" gutterBottom>
        Budget Range
      </Typography>
      <Box sx={{ mx: 2 }}>
        <Slider
          getAriaLabel={() => "Budget range"}
          value={knownDestinationData.budgetRange}
          onChange={handleChange}
          valueLabelDisplay="auto"
          valueLabelFormat={valueLabelFormat}
          min={0}
          max={10000}
          step={250}
          marks={marks}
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
              color: "#a8c686",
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
              fontSize: "0.9rem",
              "&::before": {
                borderTopColor: "#4a90e2",
              },
            },
            "& .MuiSlider-mark": {
              color: "#a6d5ea",
            },
          }}
        />
      </Box>
    </Box>
  );
}
