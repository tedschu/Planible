import itineraryExample from "../../assets/images/homePage/user-itinerary.webp";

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
            "I struggled for weeks to decide on a trip, until I found this. Now
            we're going somewhere that I'd never even considered before...and
            now I have a plan. We're excited to go in a few months!"
          </h3>
          <p style={{ color: "var(--brand-slate)", textAlign: "left" }}>
            James N.
          </p>
          <a href="" style={{ color: "var(--ocean-blue)", textAlign: "left" }}>
            See his plan (coming soon)
          </a>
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
