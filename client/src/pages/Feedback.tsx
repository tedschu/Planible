import Header from "../components/Header";
import { useAuth } from "../contexts/AuthContext";

function Feedback() {
  const { userInfo } = useAuth();
  return (
    <>
      <Header variant="header-fixed" shade="dark" />
      <div className="feedbackContainer">
        <div className="backgroundImageDay"></div>
        <div className="feedbackContentContainer">
          <h2 style={{ fontSize: "22px", margin: "15px 0" }}>
            Please share your thoughts on Dandylion.ai
          </h2>
          <p>
            We're a scrappy team dedicated to making trip planning effortless,
            and we'd love to hear how we're doing. Whether it's about the
            itineraries we create, the destinations we suggest, or your overall
            experience with the platform, your thoughts help us get better.
          </p>

          <p>
            Your experience on Dandylion.ai is our top priority, so your
            feedback is incredibly valuable to us.
          </p>

          <form action="" className="feedbackForm">
            <input
              type="email"
              className="feedbackInput"
              placeholder="Your email"
              style={{ maxWidth: "300px" }}
              value={userInfo.email ? userInfo.email : ""}
            />
            <textarea
              className="feedbackInput"
              style={{ minHeight: "150px" }}
              placeholder="Feedback..."
            />

            <button
              style={{
                backgroundColor: "var(--ocean-blue)",
                color: "white",
                padding: "5px 8px",
                fontSize: "16px",
              }}
            >
              Send
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default Feedback;
