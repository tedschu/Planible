// import { Link } from "react-router-dom";

function Footer() {
  return (
    <>
      <div className="footerContainer">
        <a href={"/about"} className="footerLinks">
          About
        </a>

        <a
          href="mailto:feedback@dandylion.ai?subject=Dandylion.ai Feedback"
          className="footerLinks"
        >
          Feedback
        </a>
        <a href={"/privacy"} className="footerLinks">
          Privacy
        </a>
        <a href={"/terms"} className="footerLinks">
          Terms of use
        </a>
      </div>
    </>
  );
}

export default Footer;
