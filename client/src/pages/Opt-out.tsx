import { useState } from "react";
import Header from "../components/Header";
import { useAppContext } from "../contexts/AppContext";

declare function gtag(...args: any[]): void;

function OptOut() {
  const { setOptedOut } = useAppContext();

  const [userAlert, setUserAlert] = useState("");

  const handleClick = () => {
    // Sets teh consent cookie
    document.cookie =
      "analytics_consent=false; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; SameSite=Strict";

    // Tells Google Analytics the user has declined
    gtag("consent", "update", {
      analytics_storage: "denied",
    });
    setOptedOut(true);
    setUserAlert("You have opted out of analytics tracking.");
  };

  return (
    <div className="optOutContainer">
      <Header variant="header-fixed" shade="light" />
      <div className="optOutContentContainer">
        <p>
          You are choosing to opt out of analytics cookies and tracking on
          Planible.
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
