import { useState } from "react";
import Header from "../components/Header";
import { useAppContext } from "../contexts/AppContext";

function OptOut() {
  const { setOptedOut } = useAppContext();

  const [userAlert, setUserAlert] = useState("");

  const handleClick = () => {
    document.cookie =
      "analytics_optout=true; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; SameSite=Strict";
    setOptedOut(true);
    setUserAlert("You have opted out of analytics tracking.");
  };

  return (
    <div className="optOutContainer">
      <Header variant="header-fixed" shade="dark" />
      <div className="optOutContentContainer">
        <p>
          You are choosing to opt out of analytics cookies and tracking on
          Dandylion.ai.
        </p>
        <ul>
          <p>What this means:</p>
          <li>We will not track your browsing behavior on our site</li>
          <li>We will not collect analytics data about your visits</li>
          <li>
            Essential cookies (like login sessions) will still work normally
          </li>
          <li>
            Your vacation recommendation experience will remain fully functional
          </li>
        </ul>
        <button
          type="button"
          onClick={() => handleClick()}
          style={{ color: "gray" }}
        >
          Opt out
        </button>
        {userAlert !== "" && (
          <div style={{ color: "lightgreen", marginTop: "10px" }}>
            {userAlert}
          </div>
        )}
      </div>
    </div>
  );
}

export default OptOut;
