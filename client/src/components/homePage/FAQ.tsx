import { useState } from "react";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";

function FAQ() {
  // Controls the open/close conditionals for the FAQ boxes
  const [isOpen, setIsOpen] = useState([
    false,
    false,
    false,
    false,
    false,
    false,
    false,
  ]);

  const handleClick = (index: number) => {
    setIsOpen((prev) => prev.map((value, i) => (i === index ? !value : value)));
  };

  return (
    <div className="homeFeaturesContainer">
      <h4 className="homeChipWhite" style={{ margin: "0 0 40px 0" }}>
        FAQ
      </h4>

      <div className="faqRowContainer">
        <div className="faqQuestionBox" onClick={() => handleClick(0)}>
          <h3>
            What if I don't like the destination that Planible chose for me?
          </h3>
          {isOpen[0] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </div>
        {isOpen[0] && (
          <div className="faqAnswerBox">
            <p>No problem! Here are your options:</p>

            <ul>
              <li>
                <span style={{ fontWeight: "bold" }}>Best approach:</span>{" "}
                Create a new plan and add the suggested destination to the
                'places to avoid' field. This gives our AI the clearest signal
                about your preferences and typically produces better results.
              </li>
              <li>
                <span style={{ fontWeight: "bold" }}>Alternative:</span> Use one
                of your plan edits to request a different destination, though
                this works best for small tweaks rather than completely new
                locations.
              </li>
              <li>
                <span style={{ fontWeight: "bold" }}>Remember:</span> Planible
                suggests destinations based on your questionnaire answers, so
                the more specific you are about preferences, activities, and
                places to avoid, the better we can match you with your ideal
                spot.
              </li>
              <li>
                Questions or want to discuss what went wrong? We're here to
                help: support@planible.co
              </li>
            </ul>
          </div>
        )}
      </div>

      <div className="faqRowContainer">
        <div className="faqQuestionBox" onClick={() => handleClick(1)}>
          <h3>Why do you charge for plans?</h3>
          {isOpen[1] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </div>
        {isOpen[1] && (
          <div className="faqAnswerBox">
            <p>
              We believe the best travel recommendations come from a service
              that's aligned with your interests, not advertisers' interests.
              Here's what our pricing model means for you:
            </p>
            <ul>
              <li>No ads cluttering your experience</li>
              <li>No data selling - your privacy is protected</li>
              <li>
                Unbiased recommendations - we're not paid to promote specific
                hotels, restaurants, or destinations
              </li>
            </ul>
            <p>
              When you pay for the service, you're the customer. When it's free,
              you're often the product. We chose to build a service where your
              trust and satisfaction come first.
            </p>
          </div>
        )}
      </div>

      <div className="faqRowContainer">
        <div className="faqQuestionBox" onClick={() => handleClick(2)}>
          <h3>Why do you use AI?</h3>
          {isOpen[2] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </div>
        {isOpen[2] && (
          <div className="faqAnswerBox">
            <p>
              AI truly excels at sifting through massive amounts of information
              and finding patterns that might otherwise be missed. When you
              think about deciding where to travel, that's often exactly the
              problem - the world is vast, there are so many wonderful places to
              explore, and open-ended searches ("beach vacation all-inclusive")
              can lead you down paths that seem endless.
            </p>
            <p>
              Our goal is to help make it easier, and more fun, to find places
              to go and things to do that are really well-suited to you...and
              maybe even a bit serendipitous. Our AI doesn't just match obvious
              preferences - it finds unexpected connections. Maybe you love jazz
              and coastal walks, and it suggests New Orleans' lesser-known
              lakefront trails. That's the 'I never would have thought to go
              there' moment we're creating, and what makes this special.
            </p>
            <p>
              Planible works alongside your other planning methods - think of it
              as adding an incredibly well-traveled advisor to your research
              process, one who knows about hidden gems you may never find
              otherwise.
            </p>
          </div>
        )}
      </div>

      <div className="faqRowContainer">
        <div className="faqQuestionBox" onClick={() => handleClick(3)}>
          <h3>
            I've seen AI make up (hallucinate) some things when using it before.
            Will I see that here?{" "}
          </h3>
          {isOpen[3] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </div>
        {isOpen[3] && (
          <div className="faqAnswerBox">
            <p>
              This is a very important question, because (in our opinion) there
              should always be some degree of verification of AI-generated
              results. Here's how we approach this:
            </p>
            <ul>
              <li>
                We've specifically designed Planible to address this exact
                problem. Unlike general AI chatbots that can sometimes
                hallucinate details, we've chosen AI models that are best suited
                for a given task, based on our testing. With the recommendations
                we build for you, it was important to "ground" AI-generated
                results with real-world information (like restaurant reviews,
                hotel locations, etc.), which we do.{" "}
              </li>
              <li>
                Every recommendation includes direct links to verified sources
                such as Google Maps, so you can always verify what we're telling
                you.
              </li>
              <li>
                All of this being said, we're a young company, and we may make
                the occasional mistake. If we do, please let us know and we'll
                make it right for you: support@planible.co.
              </li>
            </ul>
          </div>
        )}
      </div>

      <div className="faqRowContainer">
        <div className="faqQuestionBox" onClick={() => handleClick(4)}>
          <h3>I have a subscription to ChatGPT. Why should I use this?</h3>
          {isOpen[4] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </div>
        {isOpen[4] && (
          <div className="faqAnswerBox">
            <p>Totally fair question. Here's our pitch to you:</p>
            <ul>
              <li>
                We created Planible to save you time, and to deliver the
                absolute best results. Instead of spending your evening asking
                follow-up questions, researching each recommendation separately,
                and cross-referencing reviews, you get a complete, actionable
                plan that you can share with others and download, in minutes.
              </li>
              <li>
                Planible isn't built on a single model, but several, which we've
                extensively tested both for quality and accuracy. We use the
                best AI model + code to generate each task - one excels at
                understanding and uncovering your preferences, another at
                creating images, another at creating itineraries, another at
                comparing different plans. You get the best of each without the
                hassle.
              </li>

              <li>
                Unlike general AI chatbots, Planible is purpose-built for travel
                planning with access to real-world data across multiple sources.
                This means reliable results for hotels, restaurants, and
                activities - not the hallucinations you might get from general
                models (see our other FAQ on this).
              </li>
            </ul>
          </div>
        )}
      </div>

      <div className="faqRowContainer">
        <div className="faqQuestionBox" onClick={() => handleClick(5)}>
          <h3>Why can't I edit my plan?</h3>
          {isOpen[5] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </div>
        {isOpen[5] && (
          <div className="faqAnswerBox">
            <p>
              Once you've purchased at least one plan, you can edit it up to 2
              times to fine-tune your trip. We've found that most travelers get
              their ideal plan within 1-2 iterations, and this approach helps us
              maintain quality while keeping costs reasonable.
            </p>
            <p>
              If you haven't purchased a plan yet, or if you are viewing a plan
              that's been shared with you, editing won't be available.
            </p>
            <p>
              Need more changes? You can always create a fresh plan with updated
              preferences, or contact us at support@planible.co if you have a
              special situation.
            </p>
          </div>
        )}
      </div>

      <div className="faqRowContainer">
        <div className="faqQuestionBox" onClick={() => handleClick(6)}>
          <h3>It'd be really cool if this also allowed me to...</h3>
          {isOpen[6] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </div>
        {isOpen[6] && (
          <div className="faqAnswerBox">
            <p>
              We'd love to hear your thoughts on how we can make this as useful
              as possible. Please share with us at feedback@planible.co.
            </p>
          </div>
        )}
      </div>

      {/* I have a subscription to ChatGPT. Why should I use this? 
        I've seen AI make up (hallucinate) some things. Will I see that here? 
            No, but support and we'll make it right
        What if I don't like the destination that Planible chose for me? 
            Edit, or Redo (or support)
        Do you offer subscriptions rather than charging per plan? (feedback)
        It'd be really cool if Planible also did...
            Feedback email
        Why can't I edit this plan? 
            One edit per creator. Invitees can't edit (create your own) */}
    </div>
  );
}

export default FAQ;
