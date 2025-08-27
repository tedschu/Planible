import CancelIcon from "@mui/icons-material/Cancel";

type CookieType = {
  setShowCookieBanner: React.Dispatch<React.SetStateAction<boolean>>;
};

function CookiePopup({ setShowCookieBanner }: CookieType) {
  const handleAccept = () => {
    document.cookie =
      "cookie_banner_seen=true; expires=Fri, 31 Dec 9999 23:59:59 GMT; path=/";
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
    setShowCookieBanner(false);
  };

  return (
    <div className="cookieBannerContainer">
      <div onClick={handleAccept}>
        <CancelIcon
          className="cancelIcon"
          sx={{ fill: "gray", width: "20px" }}
        />
      </div>
      <h2 style={{ margin: "2px" }}>Cookie settings</h2>
      <p style={{ fontSize: "12px" }}>
        We use cookies to improve your experience on Dandylion.ai.{" "}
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
