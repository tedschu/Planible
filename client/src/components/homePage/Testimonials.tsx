import itineraryExample from "../../assets/images/homePage/user-itinerary.webp";
import { Link } from "react-router-dom";
import caitlin from "../../assets/images/homePage/caitlin.webp";

function Testimonials() {
  return (
    <>
      <hr
        style={{
          width: "70%",
          height: "1px",
          backgroundColor: "var(--brand-gold)",
        }}
      />
      <div className="homeTestimonialsContainer">
        <div className="homeTestimonialsTextContainer">
          <h4 className="homeChip" style={{ width: "150px" }}>
            WHAT USERS THINK
          </h4>
          <h3>
            "Dandylion is my new favorite travel site. The interface is
            incredibly easy to use, and has so many thoughtful details built
            into the experience. It asks about things most travel tools
            overlook—like dietary restrictions and accessibility needs—so I feel
            like my trip is actually tailored to me, not just a generic
            itinerary.
            <br /> <br />
            {/* "The plans it generates are comprehensive yet flexible, offering a
            wide variety of options that I can easily customize on the go.  */}
            It’s like having a personalized travel guide in my pocket, one that
            thinks ahead about the details that actually matter to you and your
            family. For anyone who wants stress-free travel planning with a
            personal touch, I’d highly recommend it."
          </h3>
          <div style={{ width: "100%", display: "flex" }}>
            <img
              src={caitlin}
              style={{
                width: "60px",
                height: "60px",
                borderRadius: "50%",
                marginRight: "15px",
                boxShadow: "1px 2px 8px lightgray",
                objectPosition: "center top",
                objectFit: "cover",
                padding: "7px",
                backgroundColor: "white",
              }}
              alt="testimonial_caitlin"
            />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <p style={{ color: "var(--brand-slate)", textAlign: "left" }}>
                Caitlin M.
              </p>

              <Link
                to={"/example-plan-1"}
                style={{ color: "var(--ocean-blue)", textAlign: "left" }}
              >
                See her plans for Lisbon + New Orleans
              </Link>
            </div>
          </div>
        </div>
        <div className="homeTestimonialsImageContainer">
          <img
            src={itineraryExample}
            alt=""
            style={{
              width: "100%",
              borderRadius: "12px",
              boxShadow: "3px 3px 3px lightgray",
            }}
          />
        </div>
      </div>
    </>
  );
}

export default Testimonials;
