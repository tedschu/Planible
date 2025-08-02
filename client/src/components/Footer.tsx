import { Link } from "react-router-dom";

function Footer() {
  return (
    <>
      <div className="footerContainer">
        <p>About (coming soon)</p>

        <a href="mailto:feedback@dandylion.ai?subject=Dandylion.ai Feedback">
          Feedback
        </a>
        <Link to={"/privacy"}>
          <p>Privacy</p>
        </Link>
        <Link to={"/terms"}>
          <p>Terms of use</p>
        </Link>
      </div>
    </>
  );
}

export default Footer;
