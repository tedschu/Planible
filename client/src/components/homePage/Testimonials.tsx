import itineraryExample from "../../assets/images/homePage/user-itinerary.webp";
import doorCounty from "../../assets/images/homePage/door-county.webp";
import { Link } from "react-router-dom";
import caitlin from "../../assets/images/homePage/caitlin.webp";
import gg from "../../assets/images/homePage/gg.webp";
import { useEffect, useState } from "react";

function Testimonials() {
  const [currentTestimonialIndex, setCurrentTestimonialIndex] = useState(0);

  const testimonials = [
    {
      name: "Caitlin M.",
      quote_first_paragraph:
        "Planible is my new favorite travel site. The interface is incredibly easy to use, and has so many thoughtful details built in. It asks about things most travel tools overlook—like dietary restrictions and accessibility needs—so I feel like my trip is tailored to me.",
      quote_second_paragraph:
        "For anyone who wants stress-free travel planning with a personal touch, I’d highly recommend it.",
      //     quote_second_paragraph:
      // "It’s like having a personalized travel guide in my pocket, one that thinks ahead about the details that actually matter to you and your family. For anyone who wants stress-free travel planning with a personal touch, I’d highly recommend it.",

      link_text: "See her plans for Lisbon + New Orleans",
      plan_img_src: itineraryExample,
      headshot_img_src: caitlin,
      alt_text: "testimonial_Caitlin",
      link: "/example-plan-1",
    },
    {
      name: "G.G. Morris",
      quote_first_paragraph:
        "Love Planible.co! Used it to plan a 'fall color' long weekend road trip and it gave me everything I needed with more information than expected!",
      quote_second_paragraph:
        "Where to go, directions, hotels, restaurants, ativities and a complete itinerary for each day! It is easy to use and saved me hours of planning! Give it a try for your next trip!",
      link_text: "See her plans for Door County, WI",
      plan_img_src: doorCounty,
      headshot_img_src: gg,
      alt_text: "testimonial_G.G.",
      link: "/example-plan-2",
    },
  ];

  useEffect(() => {
    const intervalId = setInterval(updateTestimonialIndex, 15000);

    return () => clearInterval(intervalId);
  }, [testimonials.length]);

  function updateTestimonialIndex() {
    setCurrentTestimonialIndex((prev) => (prev + 1) % testimonials.length);
  }

  return (
    <>
      <hr
        style={{
          width: "60%",
          height: "1px",
          backgroundColor: "lightgray",
        }}
      />
      <div className="homeChipContainer">
        <h4 className="homeChip" style={{ width: "150px" }}>
          WHAT USERS THINK
        </h4>
      </div>

      {/* Testimonial template */}
      <div className="homeTestimonialsContainer" key={currentTestimonialIndex}>
        <div className="homeTestimonialsTextContainer">
          <h3>
            "{testimonials[currentTestimonialIndex].quote_first_paragraph}
          </h3>
          <h3>
            {testimonials[currentTestimonialIndex].quote_second_paragraph}"
          </h3>
          <div style={{ width: "100%", display: "flex", margin: "10px 0" }}>
            <img
              src={testimonials[currentTestimonialIndex].headshot_img_src}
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
              alt={testimonials[currentTestimonialIndex].alt_text}
            />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
              }}
            >
              <p
                style={{
                  color: "var(--brand-slate)",
                  textAlign: "left",
                  margin: "2px",
                }}
              >
                {testimonials[currentTestimonialIndex].name}
              </p>

              <Link
                to={testimonials[currentTestimonialIndex].link ?? "#"}
                style={{ color: "var(--ocean-blue)", textAlign: "left" }}
              >
                {testimonials[currentTestimonialIndex].link_text}
              </Link>
            </div>
          </div>
        </div>
        <div className="homeTestimonialsImageContainer">
          <img
            src={testimonials[currentTestimonialIndex].plan_img_src}
            alt=""
            style={{
              width: "100%",
              borderRadius: "12px",
              boxShadow: "3px 3px 3px lightgray",
            }}
          />
        </div>
      </div>
      <div className="testimonialCounter">
        {testimonials.map((_, index) => {
          return (
            <div
              className={`indicator ${
                index === currentTestimonialIndex && "active"
              }`}
              key={index}
            ></div>
          );
        })}
      </div>
    </>
  );
}

export default Testimonials;
