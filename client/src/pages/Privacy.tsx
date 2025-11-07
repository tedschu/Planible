import Header from "../components/Header";
import { Link } from "react-router-dom";

function Privacy() {
  return (
    <>
      <div className="privacyTermsContainer">
        {/* <div className="backgroundImage"> </div> */}
        <Header variant="header-relative" shade="light" />

        <div className="privacyTermsContentContainer">
          <h1 className="privacyHeader" style={{ fontWeight: "normal" }}>
            Planible Privacy Policy
          </h1>
          <p>Last updated: August, 2025</p>
          <p>
            Far West LLC ("Company", "we", "our", or "us") respects your privacy
            and is committed to protecting it through our compliance with this
            policy. This policy describes how we collect, process, retain, and
            disclose personal data about you when providing services to you
            through our website and related services which follow this policy
            (our "Services") and our practices for using, maintaining,
            protecting, and disclosing that information. By interacting with our
            Services or providing us with your information, you agree to the
            collection, use, and sharing of your information as described in
            this privacy policy.
          </p>
          <p>
            Please review this entire privacy policy in detail. However, simply
            put, our goals are to protect your data and ensure that the site is
            used responsibly. We believe that we only collect the minimum data
            required to allow Planible to reach its full potential. We do not
            currently have advertising on our site or partnerships with other
            entities, although this may change in the future as we explore ways
            to make Planible work better for you. We will NOT share or sell your
            data to third-parties without your consent.
          </p>
          <p>This policy applies only to information we collect:</p>
          <ul>
            <li>Through the Services.</li>
            <li>
              In communications, including email, text, chat, and other
              electronic messages, between you and the Services.
            </li>
            <li>
              When you interact with our advertising on third-party websites and
              services, if those applications or advertising include links to
              this policy.
            </li>
          </ul>

          <p>It does not apply to information collected by:</p>
          <ul>
            <li>
              Us through any other means, including offline, on any other
              website operated by Company, or any third party that does not link
              to this policy
            </li>
            <li>
              Any third party, including through any application or content
              (including advertising) that may link to or be accessible from or
              through the Services.
            </li>
          </ul>
          <p>
            We may provide additional or different privacy policies that are
            specific to certain features, services, or activities.{" "}
          </p>
          <h2>Children's and Minors' Data</h2>
          <p>
            Our Services are not intended for, and we do not knowingly collect
            any personal data from, children under the age of 13. If we learn we
            have collected or received personal data from a child under 13 years
            old without verification of parental consent, we will delete that
            information.
          </p>
          <h2>The Personal Data That We Collect and Process</h2>
          <p>
            "Personal data" is information that identifies, relates to, or
            describes, directly or indirectly, you as an individual, such as
            your name, email address, telephone number, home address, or payment
            information (for example, account information such as name, postal
            address, email address, and credit card number).
          </p>
          <p>
            The types and categories of personal data we collect or process may
            include:
          </p>
          <ul>
            <li>
              Account and contact information, including name, postal address,
              email address, phone number, username, Google User ID, profile
              picture, language preference, location, or other contact
              information you provide to us.
            </li>
            <li>
              Payment information, including credit or debit card billing
              information and unique identifiers used by third-party payments
              processors in connection with the Services.
            </li>
            <li>
              Account history, including information about your subscription,
              shared content, account, or purchases.
            </li>
            <li>
              Demographic information, including your race, ethnicity,
              nationality, age, gender, income level, family or marital status,
              or dietary restrictions, if you have provided such information
              incidental to your use of the Serivces.
            </li>
            <li>
              Location information, including general geographic location such
              as country, state or province, or city.
            </li>
            <li>
              Content and information you provide as part of your profile or
              through the use of the Services, including demographic
              information, location information, travel destinations and
              searches, the names of your travel companions, the email addresses
              of the people you share travel plans with.
            </li>
          </ul>
          <p>
            If you are a California resident, pursuant to the CCPA, the table
            below outlines the categories of personal information we may
            collect.
          </p>
          <div className="privacyTermsTableContainer">
            <div className="privacyTermsTableRow">
              <div
                className="privacyTermsContentBox pttitle"
                style={{ fontWeight: "bold" }}
              >
                Category
              </div>
              <div
                className="privacyTermsContentBox ptmid"
                style={{ fontWeight: "bold" }}
              >
                Examples
              </div>
              <div
                className="privacyTermsContentBox ptright"
                style={{ fontWeight: "bold" }}
              >
                Collected
              </div>
            </div>
            <div className="privacyTermsTableRow">
              <div className="privacyTermsContentBox pttitle">
                A. Identifiers.
              </div>
              <div className="privacyTermsContentBox ptmid">
                A real name, alias, postal address, unique personal identifier,
                online identifier, Internet Protocol address, email address,
                account name, Social Security number, driver's license number,
                passport number, or other similar identifiers.
              </div>
              <div className="privacyTermsContentBox ptright">Yes</div>
            </div>
            <div className="privacyTermsTableRow">
              <div className="privacyTermsContentBox pttitle">
                B. Personal information categories listed in the California
                Customer Records statute (Cal. Civ. Code § 1798.80(e)).
              </div>
              <div className="privacyTermsContentBox ptmid">
                A real name, alias, postal address, unique personal identifier,
                online identifier, Internet Protocol address, email address,
                account name, Social Security number, driver's license number,
                passport number, or other similar identifiers.
              </div>
              <div className="privacyTermsContentBox ptright">Yes</div>
            </div>
            <div className="privacyTermsTableRow">
              <div className="privacyTermsContentBox pttitle">
                C. Protected classification characteristics under California or
                federal law.
              </div>
              <div className="privacyTermsContentBox ptmid">
                Age (40 years or older), race, color, ancestry, national origin,
                citizenship, religion or creed, marital status, medical
                condition, physical or mental disability, sex (including gender,
                gender identity, gender expression, pregnancy or childbirth and
                related medical conditions), sexual orientation, reproductive
                health decisionmaking, military and veteran status, or genetic
                information (including familial genetic information).
              </div>
              <div className="privacyTermsContentBox ptright">Yes</div>
            </div>
            <div className="privacyTermsTableRow">
              <div className="privacyTermsContentBox pttitle">
                D. Commercial information.
              </div>
              <div className="privacyTermsContentBox ptmid">
                Records of personal property, products, or services purchased,
                obtained, or considered, or other purchasing or consuming
                histories or tendencies.
              </div>
              <div className="privacyTermsContentBox ptright">Yes</div>
            </div>
            <div className="privacyTermsTableRow">
              <div className="privacyTermsContentBox pttitle">
                E. Biometric information.
              </div>
              <div className="privacyTermsContentBox ptmid">
                Genetic, physiological, behavioral, and biological
                characteristics, or activity patterns used to extract a template
                or other identifier or identifying information, such as
                fingerprints, faceprints, and voiceprints, iris or retina scans,
                keystroke, gait, or other physical patterns, and sleep, health,
                or exercise data.
              </div>
              <div className="privacyTermsContentBox ptright">No</div>
            </div>
            <div className="privacyTermsTableRow">
              <div className="privacyTermsContentBox pttitle">
                F. Internet or other similar network activity.{" "}
              </div>
              <div className="privacyTermsContentBox ptmid">
                Activity on our websites, mobile apps, or other digital systems,
                such as internet browsing history, search history, system usage,
                electronic communications with us, postings on our social media
                sites.
              </div>
              <div className="privacyTermsContentBox ptright">Yes</div>
            </div>
            <div className="privacyTermsTableRow">
              <div className="privacyTermsContentBox pttitle">
                G. Geolocation data.
              </div>
              <div className="privacyTermsContentBox ptmid">
                Physical location or movements, such as the time and physical
                location related to use of our internet website.
              </div>
              <div className="privacyTermsContentBox ptright">Yes</div>
            </div>
            <div className="privacyTermsTableRow">
              <div className="privacyTermsContentBox pttitle">
                H. Sensory data.
              </div>
              <div className="privacyTermsContentBox ptmid">
                Audio, electronic, visual, thermal, olfactory, or similar
                information, including customer service call monitoring .{" "}
              </div>
              <div className="privacyTermsContentBox ptright">No</div>
            </div>
            <div className="privacyTermsTableRow">
              <div className="privacyTermsContentBox pttitle">
                I. Professional or employment-related information.
              </div>
              <div className="privacyTermsContentBox ptmid">
                Current or past job history or performance evaluations.
              </div>
              <div className="privacyTermsContentBox ptright">No</div>
            </div>
            <div className="privacyTermsTableRow">
              <div className="privacyTermsContentBox pttitle">
                J. Non-public education information (per the Family Educational
                Rights and Privacy Act (20 U.S.C. Section 1232g, 34 C.F.R. Part
                99)) ("FERPA Information").
              </div>
              <div className="privacyTermsContentBox ptmid">
                Education records directly related to a student maintained by an
                educational institution or party acting on its behalf, such as
                grades, transcripts, class lists, student schedules, student
                identification codes, student financial information, or student
                disciplinary records.
              </div>
              <div className="privacyTermsContentBox ptright">No</div>
            </div>
            <div className="privacyTermsTableRow">
              <div className="privacyTermsContentBox pttitle">
                K. Inferences drawn from other personal information.
              </div>
              <div className="privacyTermsContentBox ptmid">
                Profile reflecting a person's preferences, characteristics,
                psychological trends, predispositions, behavior, attitudes,
                intelligence, abilities, and aptitudes.
              </div>
              <div className="privacyTermsContentBox ptright">Yes</div>
            </div>
            <div className="privacyTermsTableRow">
              <div className="privacyTermsContentBox pttitle">
                L. Sensitive personal information..
              </div>
              <div className="privacyTermsContentBox ptmid">
                Personal information that reveals a consumer's:
                <ul>
                  <li>
                    social security, driver's license, state identification
                    card, or passport number
                  </li>
                  <li>
                    account log-in, financial account, debit card, or credit
                    card number in combination with any required security or
                    access code, password, or credentials allowing access to an
                    account
                  </li>
                  <li>precise geolocation</li>
                  <li>racial or ethnic origin</li>
                  <li>citizenship or immigration status</li>
                  <li>religious or philosophical beliefs</li>
                  <li>union membership</li>
                  <li>
                    mail, email, or text message content, unless the business is
                    the intended recipient of the communication
                  </li>
                  <li>genetic data</li>
                  <li>neural data</li>
                </ul>
                Additionally, the processing of biometric information for the
                purpose of uniquely identifying a consumer, and personal
                information collected and analyzed concerning a consumer's
                health, sex life, or sexual orientation.
              </div>
              <div className="privacyTermsContentBox ptright">Yes</div>
            </div>
          </div>
          {/* END OF TABLE CONTAINER */}
          <p>
            Some of the information identified above, including precise
            geolocation information, and payment and demographic information may
            be considered sensitive data under certain laws. If required under
            applicable law, we will collect and process sensitive personal data
            only with your consent. However, if you choose not to provide or
            allow us to collect some information, we may not be able to provide
            you with all features, services, or information.
          </p>
          <p>We also collect:</p>
          <ul>
            <li>
              Statistics or aggregated information. Statistical or aggregated
              data does not directly identify a specific person, but we may
              derive non-personal statistical or aggregated data from personal
              data. For example, we may aggregate personal data to calculate the
              percentage of users accessing a specific Services feature.
            </li>
            <li>
              Technical information. Technical information includes information
              about your internet connection and usage details about your
              interactions with the Services, such as clickstream information
              to, through, and from our Services (including date and time), page
              response times, download errors, length of your visits to certain
              pages, page interaction information (such as scrolling, clicks,
              and mouse-overs), or methods used to browse away from a page.
            </li>
          </ul>
          <p>
            If we combine or connect non-personal statistical or technical data
            with personal data so that it directly or indirectly identifies an
            individual, we treat the combined information as personal
            information.
          </p>

          <h2>How We Collect Your Personal and Other Data</h2>
          <p>
            You Provide Information to Us: We collect information about you when
            you interact with our Services, such as when you create or update an
            account, pay for a subscription, or create, upload, or post content
            to the Services, including media, such as photos.
          </p>
          <p>
            Automatically Through Our Services: As you navigate through and
            interact with our Services, we may use automatic data collection
            technologies to collect information that may include personal data.
            Information collected automatically may include usage details, IP
            addresses, operating system, and browser type, and information
            collected through cookies and other website analytics technologies.{" "}
            Using automatic collection technologies helps us to improve our
            Services and to deliver a better and more personalized experience.
          </p>
          <p>
            The technologies we use for this automatic data collection may
            include cookies. A cookie is a small file placed on your device when
            you interact with the Services. You may refuse to accept or disable
            cookies by activating the appropriate setting on your browser or
            device. However, if you select this setting, you may be unable to
            access certain features of the Services.
          </p>
          <p>
            To the extent any of these automated technologies are considered a
            personal data sale, targeted advertising, or profiling, under
            applicable laws, depending on where you live, you may opt out from
            use of these automated technologies for such uses by visiting{" "}
            <a href="/opt-out">planible.co/opt-out</a>.
          </p>
          <p>
            When you interact with the Services, there are third parties that
            may use automatic collection technologies to collect information
            about your or your device. These third parties may include:
          </p>
          <ul>
            <li>Advertisers, ad networks, and ad servers.</li>
            <li>Analytics companies.</li>
            <li>Your device manufacturer.</li>
            <li>Your internet or mobile service provider.</li>
          </ul>
          <p>
            These third parties may use tracking technologies to collect
            information about you when you use the Services. The information
            they collect may be associated with your personal data or they may
            collect information, including personal data, about your online
            activities over time and across different websites, apps, platforms,
            and other online services. We do not control these third parties'
            tracking technologies or how they may be used. If you have any
            questions about an advertisement or other targeted content, you
            should contact the responsible provider directly.
          </p>
          <p>
            From Business Partners and Service Providers: We may receive
            personal data about you from other sources and combine that with
            information we collect directly from you. For example, we may obtain
            information about you from service providers that we engage to
            perform services on our behalf, such as payment processors, and
            analytics, security and anti-fraud services.
          </p>
          {/* REMOVE AFTER TESTING: NOVEMBER 2025 */}
          <p>
            We partner with Microsoft Clarity and Microsoft Advertising to
            capture how you use and interact with our website through behavioral
            metrics, heatmaps, and session replay to improve and market our
            products/services. Website usage data is captured using first and
            third-party cookies and other tracking technologies to determine the
            popularity of products/services and online activity. Additionally,
            we use this information for site optimization, fraud/security
            purposes, and advertising. For more information about how Microsoft
            collects and uses your data, visit the{" "}
            <Link to="https://www.microsoft.com/en-us/privacy/privacystatement">
              Microsoft Privacy Statement.
            </Link>
          </p>
          <h2>How We Use Your Information</h2>
          <p>
            We use information that we collect about you or that you provide to
            us, including any personal data, to:
          </p>
          <ul>
            <li>
              Provide you with high-quality, fully customized Services and any
              content, features, information, products, or services that we make
              available through the Services. This includes processing your data
              through an Anthropic, Google Gemini, and/or OpenAI application
              programming interface (API) to provide you with unique, tailored
              Services. You may access their privacy policies here:{" "}
              <a href="https://www.anthropic.com/legal/privacy">Anthropic</a>,{" "}
              <a href="https://openai.com/en-GB/policies/row-privacy-policy/">
                OpenAI
              </a>
              , and{" "}
              <a href="https://support.google.com/gemini/answer/13594961?hl=en">
                Google Gemini
              </a>
              .
            </li>
            <li>Fulfill and manage subscriptions and other purchases.</li>
            <li>
              Provide you with notices about your account and subscriptions.
            </li>
            <li>
              Improve our Services, including by analyzing your information and
              creating aggregated data derived from your information) to
              develop, maintain, analyze, improve, optimize, measure, and report
              on our Services and their features and how users interact with
              them.
            </li>
            <li>
              {" "}
              Promote our Services, business, and offerings by publishing
              advertising on our own Services and by placing ads on third
              parties' services.
            </li>
            <li>
              Carry out our obligations and enforce our rights arising from any
              contracts entered into between you and us, including for billing
              and collection.
            </li>
            <li>
              Notify you when Services updates are available and about changes
              to any products or services we offer or provide though them.
            </li>
            <li>
              In any other way we may describe when you provide the information.
            </li>
            <li>For any other purpose with your consent.</li>
          </ul>
          <p>
            The usage information we collect, whether connected to your personal
            data or not, helps us improve our Services and deliver a better and
            more personalized experience by enabling us to:
          </p>
          <ul>
            <li>Estimate our audience sizes and usage patterns.</li>
            <li>
              Store information about your preferences, allowing us to customize
              the Services according to your individual needs and interests.
            </li>
            <li>Speed up your searches.</li>
            <li>Recognize you when you return to our Services.</li>
          </ul>
          <p>
            We may also use your information to contact you about goods and
            services that may be of interest to you. If you do not want us to
            use your information in this way, please adjust your user
            preferences in your account profile. We use location information we
            collect to provide you with more relevant travel information, such
            as more accurate price estimates.
          </p>
          <h2>Who We Disclose Your Information To</h2>
          <p>
            We may disclose aggregated information about our users, and
            information that does not identify any individual, without
            restriction.
          </p>
          <p>
            We may also disclose personal data that we collect or you provide as
            described in this privacy policy:
          </p>
          <ul>
            <li>To our subsidiaries and affiliates.</li>
            <li>
              To contractors, service providers, and other third parties we use
              to support our organization and who are bound by contractual
              obligations to keep personal data confidential and use it only for
              the purposes for which we disclose it to them.
            </li>
            <li>
              This includes an Anthropic API that we use to augment our
              Services. You may access their{" "}
              <a href="https://www.anthropic.com/legal/privacy">
                Privacy Policy
              </a>
              .
            </li>
            <li>
              To a buyer or other successor in the event of a merger,
              divestiture, restructuring, reorganization, dissolution, or other
              sale or transfer of some or all of Far West LLC's assets, whether
              as a going concern or as part of bankruptcy, liquidation, or
              similar proceeding, in which personal data held by Far West LLC is
              among the assets transferred.
            </li>
            <li>
              To fulfill the purpose for which you provide it. For example, if
              you give us an email address to use the "email to a friend"
              feature of our Services, we will transmit the contents of that
              email and your email address to the recipients.
            </li>
            <li>
              For any other purpose disclosed by us when you provide the
              information.
            </li>
            <li>With your consent.</li>
          </ul>
          <p>We may also disclose your personal data:</p>
          <ul>
            <li>
              To comply with any court order, law, or legal process, including
              to respond to any government or regulatory request.
            </li>
            <li>
              To enforce or apply our <a href="/terms">Terms of Use</a> and
              other agreements, including for billing purposes.
            </li>
            <li>
              If we reasonably believe disclosure is necessary or appropriate to
              protect the rights, property, or safety of our organization, our
              users, or others. This may include exchanging information with
              other companies and organizations for the purposes of fraud
              protection and credit risk reduction.
            </li>
          </ul>
          <h2>Your Rights and Choices About Your Information</h2>
          <p>
            This section describes mechanisms you can use to control certain
            uses and disclosures of your information and rights you may have
            under state law, depending on where you live.
          </p>
          <p>Account data and personal information:</p>
          <ul>
            <li>
              You may delete your account at any time by accessing your profile
              settings. Doing so will also permanently delete all data you have
              shared.
            </li>
            <li>
              You may add or remove people you would like to share your account
              with at any time. Doing so will permanently delete all data you
              have shared about the removed person.
            </li>
          </ul>
          <p>
            Advertising, marketing, cookies, and other tracking technologies
            choices:
          </p>
          <ul>
            <li>
              Cookies and Other Tracking Technologies: You can set your browser
              to refuse all or some browser cookies or other tracking technology
              files, or to alert you when these files are being sent. You can
              choose whether or not to allow the Services to collect information
              through other tracking technologies by opting out of data
              collection through your profile preferences. If you disable or
              refuse cookies or similar tracking files, some Services features
              may be inaccessible or not function properly.
            </li>
            <li>
              Promotions by the Company: If you do not wish us to use your
              information to promote our own or third parties' products or
              services, you can opt out through your profile preferences.
            </li>
          </ul>
          <h2>Your State Privacy Rights</h2>
          <p>
            Depending on your state of residency, you may have certain rights
            related to your personal data, including:
          </p>
          <ul>
            <li>
              Access and Data Portability. You may confirm whether we process
              your personal data and access a copy of the personal data we
              process. To the extent commercially feasible and required by state
              law, depending on your state, data will be provided in a portable
              format. Depending on your state, you may have the right to receive
              additional information and it will be included in the response to
              your access request.
            </li>
            <li>
              Correction. You may request that we correct inaccuracies in your
              personal data that we maintain, taking into account the
              information's nature and processing purpose.
            </li>
            <li>
              Deletion. You may request that we delete personal data about you
              that we maintain, subject to certain exception under applicable
              law.
            </li>
            <li>
              Opt Out of Using Personal Data for Targeted Advertising,
              Profiling, and Sales. You may request that we do not use your
              personal data for these purposes.
            </li>
          </ul>
          <p>
            The exact scope of these rights vary by state. There are also
            several exceptions where we may not have an obligation to fulfill
            your request. To exercise any of these rights, please notify us at:
            support@planible.co.
          </p>
          <p>
            Some browsers and browser extensions support the Global Privacy
            Control (“GPC”) that can send a signal to process your request to
            opt out from certain types of data processing, including data
            "sales" as defined under certain laws. When we detect such a signal,
            we will make reasonable efforts to respect your choices indicated by
            a GPC setting as required by applicable law.
          </p>
          <p>
            If you are a California resident, the CCPA grants you the following
            rights regarding your personal information:
          </p>
          <h3>Right to Know and Data Portability Requests</h3>
          <p>
            You have the right to request that we disclose certain information
            to you about our collection and use of your personal information
            (the "right to know"), including the specific pieces of personal
            information we have collected about you (a "data portability
            request"). Our response will cover the 12-month period preceding the
            request. You may make exercise your right to know twice within any
            12-month period. Once we receive your request and confirm your
            identity, we will disclose to you:
          </p>
          <ul>
            <li>
              The categories of personal information we collected about you and
              sources from which we collected your personal information.
            </li>
            <li>
              The business or commercial purpose for collecting your personal
              information and, if applicable, selling or sharing your personal
              information.
            </li>
            <li>
              If applicable, the categories of persons, including third parties,
              to whom we disclosed your personal information, including separate
              disclosures identifying the categories of your personal
              information that we disclosed for a business purpose to each
              category of persons and sold or shared to each category of third
              parties.
            </li>
            <li>
              When your right to know submission includes a data portability
              request, a copy of your personal information subject to any
              permitted redactions.
            </li>
          </ul>
          <h3>Right to Delete and Right to Correct</h3>
          <p>
            You have the right to request that we delete any of your personal
            information that we collected from you and retained, subject to
            certain exceptions and limitations (the "right to delete"). Once we
            receive your request and confirm your identity, we will delete your
            personal information from our systems unless an exception allows us
            to retain it. We will also notify our service providers to take
            appropriate action.
          </p>
          <p>
            You also have the right to request correction of personal
            information we maintain about you that you believe is inaccurate
            (the "right to correct"). We may require you to provide
            documentation, if needed, to confirm your identity and support your
            claim that the information is inaccurate. Unless an exception
            applies, we will correct personal information that our review
            determines is inaccurate and notify our service providers to take
            appropriate action.
          </p>
          <h3>
            Right to Limit Sensitive Personal Information Use and Disclosure to
            Permitted SPI Purposes
          </h3>
          <p>
            You have a right to ask businesses that use or disclose your
            sensitive personal information to limit those actions to just the
            CCPA's Permitted SPI Purposes (the "right to limit"). As we do not
            use or disclose sensitive personal information beyond the CCPA's
            Permitted SPI Purposes, we do not currently provide this consumer
            right.
          </p>
          <h3>
            Personal Information Sales or Sharing Opt-Out and Opt-In Rights
          </h3>
          <p>
            You have the right to request that businesses stop selling or
            sharing your personal information at any time (the "right to
            opt-out"), including through a user-enabled opt-out preference
            signal. Similarly, the CCPA prohibits businesses from selling or
            sharing the personal information of consumers it actually knows are
            under 16 years old without first obtaining consent from consumers
            who are between 13 and 15 years old or the consumer's parent or
            guardian for consumers under age 13 (the "right to opt-in"). We
            cannot sell or share your personal information after we receive your
            request to opt-out unless you later consent to the sale or sharing
            of your personal information.
          </p>
          <h3>Right to Non-Discrimination</h3>
          <p>
            You have the right not to be discriminated or retaliated against for
            exercising any of your privacy rights under the CCPA.
          </p>
          <h2>How We Protect Your Personal Data</h2>
          <p>
            We use commercially reasonable administrative, physical, and
            technical measures designed to protect your personal data from
            accidental loss or destruction and from unauthorized access, use,
            alteration, and disclosure. However, no website, mobile application,
            system, electronic storage, or online service is completely secure,
            and we cannot guarantee the security of your personal data
            transmitted to, through, using, or in connection with the Services.
            In particular, messages and other content sent to or from the
            Services may not be secure, and you should carefully decide what
            information you send to us via such communications channels. Any
            transmission of personal data is at your own risk.
          </p>
          <p>
            The safety and security of your information also depends on you. You
            are responsible for taking steps to protect your personal data,
            including your account for use of the Service against unauthorized
            use, disclosure, and access.
          </p>
          <h2>How We Retain Your Personal Data</h2>
          <p>
            We keep the categories of personal data described in this policy
            only for as long as necessary to fulfill the purposes described or
            for as otherwise legally permitted or required, such as maintaining
            the Services, operating our organization, complying with our legal
            obligations, resolving disputes, and for safety, security, and fraud
            prevention. This means that we consider our legal and business
            obligations, potential risks of harm, and nature of the information
            when deciding how long to retain personal data. At the end of the
            retention period, personal data will be deleted, destroyed, or
            deidentified.
          </p>
          <h2>Changes to Our Privacy Policy</h2>
          <p>
            We may update this policy from time to time, and we will provide
            notice of any such changes to the policy as required by law. The
            date the privacy policy was last updated is identified at the top of
            the page. We will notify you of material changes to this policy. We
            may email or otherwise communicate reminders about this policy, but
            you should check our Services periodically to see the current policy
            and any changes we have made to it.
          </p>
          <h2>Contact Information</h2>
          <p>
            To exercise your rights or ask questions or comment about this
            privacy policy or our privacy practices, contact us at:
            support@planible.co.
          </p>
        </div>
      </div>
    </>
  );
}

export default Privacy;
