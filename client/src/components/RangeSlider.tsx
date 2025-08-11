import * as React from "react";
import Box from "@mui/material/Box";
import Slider from "@mui/material/Slider";
import Typography from "@mui/material/Typography";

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

export default function BudgetSlider() {
  const [value, setValue] = React.useState<number[]>([1000, 5000]);

  const handleChange = (event: Event, newValue: number | number[]) => {
    setValue(newValue as number[]);
  };

  // Custom value label format
  const valueLabelFormat = (value: number) => {
    return formatCurrency(value);
  };

  return (
    <Box sx={{ width: 400, padding: 1 }}>
      <Typography variant="h6" gutterBottom>
        Budget Range
      </Typography>
      <Box sx={{ mx: 2 }}>
        <Slider
          getAriaLabel={() => "Budget range"}
          value={value}
          onChange={handleChange}
          valueLabelDisplay="on"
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
              color: "#d4b24f",
            },
            "& .MuiSlider-rail": {
              color: "#a6d5ea",
            },
            "& .MuiSlider-valueLabel": {
              backgroundColor: "#4a90e2",
              color: "white",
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
