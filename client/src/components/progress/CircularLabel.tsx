import * as React from "react";
import CircularProgress, {
  CircularProgressProps,
} from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { useQuestionsResponses } from "../../contexts/QuestionsResponsesContext";

function CircularLabel(props: CircularProgressProps & { value: number }) {
  return (
    <Box sx={{ position: "relative", display: "inline-flex" }}>
      <CircularProgress
        variant="determinate"
        {...props}
        sx={{
          color: "#d4b24f",
          "& .MuiCircularProgress-circle": {
            stroke: "#d4b24f",
          },
          "& .MuiCircularProgress-colorPrimary": {
            color: "#d4b24f",
          },
        }}
        // sx={{ color: "#d4b24f" }}
      />
      <Box
        sx={{
          top: 0,
          left: 0,
          bottom: 0,
          right: 0,
          position: "absolute",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography
          variant="caption"
          component="div"
          sx={{ color: "#d4b24f" }}
        >{`${Math.round(props.value)}%`}</Typography>
      </Box>
    </Box>
  );
}

export default function CircularWithValueLabel({
  totalQuestions,
}: {
  totalQuestions: number;
}) {
  const { currentStep } = useQuestionsResponses();

  const convertNum = (currentStep / totalQuestions) * 100;

  return <CircularLabel value={convertNum} />;
}
