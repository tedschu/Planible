// import { Link } from "react-router-dom";
import logo from "../assets/logos/planible_logo_dark.png";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <>
      <div className="footerContainer">
        {/* Horizontal divider */}
        <hr style={{ width: "100%", border: "0.2px solid lightgray" }} />

        {/* Container for branding elements (logo, About, Log In, Get Started links) */}
        <div className="footerTopContainer">
          <img
            src={logo}
            alt="planible logo"
            style={{ width: "140px", paddingBottom: "10px" }}
          />
          <div className="footerTopLinks">
            <Link to={"/about"}>About</Link>
            <Link to={"/login"}>Log In</Link>
          </div>
        </div>

        {/* Container for legal elements (privacy, terms, C) */}
        <div className="footerBottomContainer">
          <div className="footerBottomLinks">
            <a
              href="mailto:feedback@planible.co?subject=Planible Feedback"
              className="footerLinks"
            >
              Feedback
            </a>
            <Link to={"/privacy"}>Privacy</Link>
            <Link to={"/terms"}>Terms of use</Link>
          </div>
          <p>© 2025 Planible™, a Far West LLC company. All rights reserved.</p>
        </div>

        {/* USE LINK NOT A */}
        {/* <a href={"/about"} className="footerLinks">
          About
        </a>

        <a
          href="mailto:feedback@planible.co?subject=Planible Feedback"
          className="footerLinks"
        >
          Feedback
        </a>
        <a href={"/privacy"} className="footerLinks">
          Privacy
        </a>
        <a href={"/terms"} className="footerLinks">
          Terms of use
        </a> */}
      </div>
    </>
  );
}

export default Footer;
