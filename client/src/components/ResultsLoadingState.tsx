import { useState, useEffect } from "react";
import { Slide } from "@mui/material";
import marrakesh from "../assets/images/destinations/marrakesh.png";
import michigan from "../assets/images/destinations/michigan.png";
import italy from "../assets/images/destinations/italy.png";
import mexico from "../assets/images/destinations/mexico.png";
import kyoto from "../assets/images/destinations/kyoto.png";
import peru from "../assets/images/destinations/peru.png";
import newOrleans from "../assets/images/destinations/new_orleans.png";
import olympic from "../assets/images/destinations/olympic_national_park.png";
import thailand from "../assets/images/destinations/thailand.png";
// import { useNavigate } from "react-router-dom";
// import LinearProgress from "@mui/material/LinearProgress";
// import Box from "@mui/material/Box";
// import { useAppContext } from "../contexts/AppContext";
import { CircularProgress } from "@mui/material";

function ResultsLoadingState() {
  const images = [
    marrakesh,
    michigan,
    italy,
    mexico,
    kyoto,
    peru,
    newOrleans,
    olympic,
    thailand,
  ];

  // const { plan } = useAppContext();
  const [currentIndex, setCurrentIndex] = useState(0);

  // TODO: RE-WRITE TO SIMPLIFY AND ENSURE THAT IMAGES ARE NOT CUT OFF

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [images.length]);

  // const navigate = useNavigate();

  //@ts-ignore
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    setProgress(0);

    const timer = setInterval(() => {
      setProgress((oldProgress) => {
        const increment = 100 / 600; // 60 seconds
        const newProgress = oldProgress + increment;

        if (newProgress >= 100) {
          return 100;
        }

        return newProgress;
      });
    }, 100);

    return () => {
      clearInterval(timer);
    };
  }, []);

  return (
    <>
      <div className="resultLoadingContainer">
        {/* <div className="backgroundImage"></div> */}

        {/* @ts-ignore */}
        {/* <CircularProgress color="#f7bc21" /> */}

        <h2
          style={{
            textAlign: "center",
            fontSize: "18px",
            margin: "10px 0 2px 0",
          }}
        >
          Creating your personalized travel plan
        </h2>
        <p style={{ fontSize: "16px", margin: "5px 0 10px 0" }}>
          This may take up to 1 minute
        </p>
        {/* <Box
          sx={{
            width: "80%",
            margin: "10px 0 25px 0",
            backgroundColor: "#e0e0e0",
            "& .MuiLinearProgress-bar": {
              backgroundColor: "var(--ocean-blue)",
            },
          }}
        >
          <LinearProgress variant="determinate" value={progress} />
        </Box> */}
        <svg width={0} height={0}>
          <defs>
            <linearGradient id="my_gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4a90e2" />
              <stop offset="100%" stopColor="#d4b24f" />
            </linearGradient>
          </defs>
        </svg>
        <CircularProgress
          sx={{
            "svg circle": { stroke: "url(#my_gradient)" },
            margin: "12px 0",
          }}
        />

        <h1
          style={{
            // color: "var(--action-coral)",
            margin: "10px 0 5px 0",
            textAlign: "center",
            fontSize: "18px",
          }}
        >
          While you wait, here are some destinations other travelers have
          explored:
        </h1>

        {/* Image carousel container */}
        <div
          style={{
            position: "relative",
            width: "90%",
            maxWidth: "320px",
            aspectRatio: "3/4",
            overflow: "hidden",
            margin: "20px auto",
          }}
        >
          {images.map((image, index) => (
            <Slide
              key={index}
              direction="left"
              in={index === currentIndex}
              timeout={600}
              mountOnEnter
              unmountOnExit
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                }}
              >
                <img
                  src={image}
                  alt={`Loading image ${index + 1}`}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                  }}
                />
              </div>
            </Slide>
          ))}
        </div>
      </div>
    </>
  );
}

export default ResultsLoadingState;
