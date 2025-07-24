import { Link } from "react-router-dom";

function Footer() {
  return (
    <>
      <div className="footerContainer">
        <p>About (coming soon)</p>

        <Link to={"/feedback"}>
          <p>Feedback</p>
        </Link>
        <p>Privacy & Terms of Use (coming soon)</p>
      </div>
    </>
  );
}

export default Footer;
