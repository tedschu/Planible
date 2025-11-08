import CancelIcon from "@mui/icons-material/Cancel";

declare function gtag(...args: any[]): void;

declare global {
  interface Window {
    initializeClarity?: () => void;
  }
}

type CookieType = {
  setShowCookieBanner: React.Dispatch<React.SetStateAction<boolean>>;
};

function CookiePopup({ setShowCookieBanner }: CookieType) {
  const handleAccept = () => {
    document.cookie =
      "cookie_banner_seen=true; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/";
    // Set the cookie
    document.cookie =
      "analytics_consent=true; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; SameSite=Strict";

    // Tell Google Analytics the user has consented
    gtag("consent", "update", {
      analytics_storage: "granted",
    });

    localStorage.setItem("cookieChoice", "accept");

    if (window.initializeClarity) {
      window.initializeClarity();
    }

    setShowCookieBanner(false);
  };

  const handleLearnMore = () => {
    document.cookie =
      "cookie_banner_seen=true; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/";
    setShowCookieBanner(false);
  };

  const handleOptOut = () => {
    document.cookie =
      "cookie_banner_seen=true; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/";
    // Sets teh consent cookie
    document.cookie =
      "analytics_consent=false; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/; SameSite=Strict";

    // Tells Google Analytics the user has declined
    gtag("consent", "update", {
      analytics_storage: "denied",
    });

    localStorage.setItem("cookieChoice", "block");

    setShowCookieBanner(false);
  };

  const handleDismiss = () => {
    document.cookie =
      "cookie_banner_seen=true; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/";

    localStorage.setItem("cookieChoice", "accept");

    if (window.initializeClarity) {
      window.initializeClarity();
    }

    setShowCookieBanner(false);
  };

  return (
    <div className="cookieBannerContainer">
      <div onClick={handleDismiss}>
        <CancelIcon
          className="cancelIcon"
          sx={{ fill: "gray", width: "20px" }}
        />
      </div>
      <h2 style={{ margin: "2px" }}>Cookie settings</h2>
      <p style={{ fontSize: "12px" }}>
        We use cookies to improve your experience on Planible.{" "}
        <a
          href="/privacy"
          onClick={handleLearnMore}
          style={{ fontSize: "12px" }}
        >
          Learn more.
        </a>
      </p>

      <div className="cookiesButtonContainer">
        <button type="button" onClick={handleAccept} className="cookieButton">
          Accept
        </button>
        <a href="/opt-out" onClick={handleOptOut} style={{ fontSize: "12px" }}>
          Opt out
        </a>
      </div>
    </div>
  );
}

export default CookiePopup;
