import Header from "../components/Header";
import paperAirplane from "../assets/logos/airplane.webp";
import ted from "../assets/images/aboutPage/ted.webp";
import april from "../assets/images/aboutPage/april.webp";
import Footer from "../components/Footer";
import { useEffect } from "react";

function About() {
  useEffect(() => {
    setTimeout(() => {
      window.scrollTo(0, 0);
    }, 0.1);
  }, []);

  return (
    <div className="aboutContainer">
      <div className="backgroundImageNoVillage"></div>
      <Header variant="header-fixed" shade="light" />

      <div className="aboutTopBlock">
        <div className="homeChipWhite">About us</div>
        <h1
          style={{
            fontSize: "35px",
            fontWeight: "normal",
            color: "var(--ocean-blue)",
            textAlign: "center",
          }}
        >
          We're rethinking how you plan your travel
        </h1>
        <p style={{ maxWidth: "700px", color: "white" }}>
          Personalized destination plans powered by AI. Skip the overwhelming
          research and discover trips you'll really love.
        </p>
      </div>
      <div className="aboutBioBlock">
        <div className="homeChip">Our story</div>

        <div className="aboutTextContainer">
          <div style={{ display: "flex", flexDirection: "column", flex: "3" }}>
            <h1
              style={{
                fontSize: "26px",
                color: "var(--ocean-blue)",
                fontWeight: "normal",
              }}
            >
              It's a great problem to have.
            </h1>
            <p style={{ color: "var(--brand-slate)" }}>
              Travel opens doors to incredible experiences and memories that can
              last a lifetime. But here's the thing - with endless destinations
              and possibilities, figuring out where to go can feel overwhelming.
              Should you chase the northern lights in Iceland or relax on
              Thailand's beaches? Adventure through Patagonia or explore Japan's
              cultural treasures?
            </p>
            <p>
              You've got the time, you've got the budget, and you're ready for
              an amazing trip. What you don't have is hours to spend researching
              every possible destination, reading through countless travel
              blogs, and trying to match your interests with the perfect place.
            </p>
            <p>
              That's where Planible comes in. We believe choosing your next
              adventure should be exciting, not exhausting. Our AI analyzes your
              preferences, travel style, and interests to surface destinations
              you might never have considered - places that could become your
              new go-to spot. Whether you're seeking hidden gems or classic
              destinations with a personal twist, we're here to make that "where
              should I go?" moment feel less like a puzzle and more like the
              start of your next great story.
            </p>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              flex: "1",
            }}
          >
            <img
              src={paperAirplane}
              alt=""
              style={{ width: "80%", maxWidth: "300px" }}
            />
          </div>
        </div>

        <hr
          style={{
            width: "60%",
            border: "1px solid lightgray",
            maxWidth: "500px",
          }}
        />

        <div
          className="homeChip"
          style={{ marginTop: "60px", color: "var(--ocean-blue)" }}
        >
          Meet the co-founders
        </div>

        <div className="aboutUsContainer">
          <div className="aboutUsBio">
            <img
              src={ted}
              alt=""
              style={{ width: "75%", borderRadius: "12px", maxWidth: "340px" }}
            />
            <h2>Ted Schuster</h2>
            <p>
              Ted is a software engineer and product leader who focuses on the
              technical side of Planible, from conception to design to
              implementation and testing. Most recently, he worked in product
              strategy and UX at Google, bringing some of their largest products
              to market.
            </p>
            <p>
              He's excited to bring new experiences to everyone who uses
              Planible, and loves - no, really loves - feedback
              (feedback@planible.co).
            </p>
            <p>
              Favorite place to travel: "Standing on the cliffs off the Hana
              Highway overlooking the ocean on Maui was one of the most
              beautiful places I've seen. If I could do one single thing over
              again, it'd be that."{" "}
            </p>
            <p style={{ color: "var(--ocean-blue)" }}>
              ted@planible.co | linkedin.com/in/ted-schuster
            </p>
          </div>
          <div className="aboutUsBio">
            <img
              src={april}
              alt=""
              style={{ width: "70%", borderRadius: "12px", maxWidth: "320px" }}
            />
            <h2>April Lane Schuster</h2>
            <p>
              April is an entrepreneurship educator, consultant, and co-founder
              of Planible, where she focuses on the business side of the
              venture, shaping the vision, strategy, and user experience to make
              travel planning effortless.
            </p>
            <p>
              Like many travelers, she knows the struggle of too many choices
              and not enough time. That’s why she loves how Planible cuts
              through the clutter and makes planning a breeze.
            </p>
            <p>
              Favorite place to travel: Her favorite place to travel is Italy,
              especially the architecture and culture of Florence and the
              uniqueness of Venice. But her favorite part is always the food -
              she loves nothing more than eating her way across Italy.
            </p>
            <p style={{ color: "var(--ocean-blue)" }}>
              april@planible.co | linkedin.com/in/laneapril
            </p>
          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
}

export default About;
