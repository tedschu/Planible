import { div } from "motion/react-client";
import Header from "../components/Header";
import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="pathContainer">
      <Header variant="header-fixed" shade="dark" />

      <div className="pathContentContainer" style={{ padding: "40px 0" }}>
        <h1 style={{ color: "white" }}>
          Oops. Looks like this page doesn't exist.{" "}
        </h1>

        <div
          style={{
            display: "flex",
            width: "100%",
            justifyContent: "center",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <Link to={"/path"}>
            <button className="back">Create a plan</button>
          </Link>
          <Link to={"/"}>
            <button className="back">Go home</button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
