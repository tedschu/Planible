import React from "react";
import {
  Page,
  Text,
  View,
  Image,
  Document,
  StyleSheet,
  Link,
  Font,
} from "@react-pdf/renderer";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Register Fonts
Font.register({
  family: "Sugo",
  src: "./fonts/Sugo-Pro-Display-Regular.ttf",
});

Font.register({
  family: "Poppins",
  src: "./fonts/Poppins-Regular.ttf",
});

const colors = {
  brandSlate: "#2d4049",
  brandGold: "#d4b24f",
  oceanBlue: "#4a90e2",
  forestGreen: "#5a7c47",
  mossGreen: "#a8c686",
  backCream: "#f7f4ef",
  textDarkNavy: "#1a252b",
};

// STYLES FOR COMPONENT
const styles = StyleSheet.create({
  page: {
    flexDirection: "column",
    backgroundColor: colors.backCream,
    padding: 15,
    fontFamily: "Poppins",
    border: `5px solid ${colors.brandGold}`,
  },
  section: {
    margin: 4,
    padding: 3,
    textAlign: "center",
  },
  sectionInfo: {
    margin: 5,
    padding: 15,
    textAlign: "center",
    border: `1px solid ${colors.mossGreen}`,
    borderRadius: 10,
  },
  title: {
    fontFamily: "Sugo",
    fontSize: 24,
    color: colors.textDarkNavy,
    marginTop: 15,
  },
  paragraph: {
    fontSize: 11,
  },
  logo: {
    width: 80,
    alignSelf: "center",
  },
  image: {
    width: 250,
    alignSelf: "center",
  },
  subHeader: {
    fontSize: 15,
    textAlign: "center",
    color: colors.oceanBlue,
    marginBottom: 2,
  },
  subHeaderItinerary: {
    fontSize: 14,
    textAlign: "center",
    color: colors.oceanBlue,
    marginBottom: 10,
    marginTop: 15,
  },
  subHeaderGreen: {
    fontSize: 15,
    textAlign: "center",
    color: colors.forestGreen,
    marginBottom: 2,
  },
  subTitleItinerary: {
    fontSize: 18,
    textAlign: "center",
    color: colors.brandSlate,
    marginBottom: 2,
  },
  listContent: {
    fontSize: 11,
    textAlign: "left",
    marginBottom: 7,
  },
  mapLink: {
    color: colors.oceanBlue,
    fontSize: 10,
    textDecoration: "underline",
  },
});

const PlanPDFDownloadUnknown = ({ plan_data, imgURL }) => {
  console.log("Here is imgURL:", imgURL);
  return React.createElement(
    Document,
    null,
    // PAGE 1
    React.createElement(
      Page,
      { size: "A4", style: styles.page },
      React.createElement(Image, {
        style: styles.logo,
        src: path.join(__dirname, "../assets/logos/planible_logo_dark.png"),
      }),
      React.createElement(
        View,
        { style: styles.section },
        React.createElement(Text, { style: styles.title }, plan_data?.location)
      ),
      React.createElement(
        View,
        { style: styles.section },
        React.createElement(
          Text,
          { style: styles.paragraph },
          plan_data?.overview
        )
      ),
      React.createElement(Image, {
        style: styles.image,
        src: imgURL,
      }),
      // WHERE TO STAY
      React.createElement(
        View,
        { style: styles.section },
        React.createElement(
          Text,
          { style: styles.subHeader },
          "Where to stay:"
        ),
        ...(plan_data?.places_to_stay?.map((place, index) =>
          React.createElement(
            Text,
            { key: index, style: styles.listContent },
            `• ${place?.name} in ${place?.location}: ${place?.why_recommended} ${place?.price_range}`,
            place?.google_maps_link &&
              React.createElement(
                Link,
                { src: place?.google_maps_link, style: styles.mapLink },
                " (map)"
              )
          )
        ) || [])
      )
    ),

    // PAGE 2: PLACES TO EAT
    React.createElement(
      Page,
      { size: "A4", style: styles.page },
      React.createElement(
        View,
        { style: styles.section },
        React.createElement(
          Text,
          { style: styles.subHeader },
          "Places to eat:"
        ),
        ...(plan_data?.restaurants?.map((place, index) =>
          React.createElement(
            Text,
            { key: index, style: styles.listContent },
            `• ${place?.restaurant_name}(${place?.restaurant_type}): ${place?.description} `,
            place?.google_maps_link &&
              React.createElement(
                Link,
                { src: place?.google_maps_link, style: styles.mapLink },
                " (map)"
              )
          )
        ) || [])
      )
    ),

    // PAGE 3: THINGS TO DO
    React.createElement(
      Page,
      { size: "A4", style: styles.page },
      React.createElement(
        View,
        { style: styles.section },
        React.createElement(
          Text,
          { style: styles.subHeader },
          "Things to do while you're there:"
        ),
        ...(plan_data?.things_to_do?.map((place, index) =>
          React.createElement(
            Text,
            { key: index, style: styles.listContent },
            `• ${place?.destination_name}: ${place?.description}`,
            place?.google_maps_link &&
              React.createElement(
                Link,
                { src: place?.google_maps_link, style: styles.mapLink },
                " (map)"
              )
          )
        ) || [])
      )
    ),

    // PAGE 4: TRIP INFO
    React.createElement(
      Page,
      { size: "A4", style: styles.page },
      React.createElement(
        View,
        { style: styles.sectionInfo },
        React.createElement(
          Text,
          { style: styles.subHeaderGreen },
          "Important info for your trip:"
        ),
        React.createElement(
          Text,
          { style: styles.listContent },
          `• Best time to go: ${plan_data?.time_to_go}`
        ),
        React.createElement(
          Text,
          { style: styles.listContent },
          `• What to pack: ${plan_data?.what_to_pack}`
        ),
        React.createElement(
          Text,
          { style: styles.listContent },
          `• Other tips: ${plan_data?.helpful_tips}`
        )
      )
    ),

    // PAGE 5: ITINERARY
    React.createElement(
      Page,
      { size: "A4", style: styles.page },
      React.createElement(
        View,
        { style: styles.section },
        React.createElement(
          Text,
          { style: styles.subTitleItinerary },
          "Your itinerary:"
        ),
        ...(plan_data?.itinerary?.map((day, index) =>
          React.createElement(
            View,
            { key: `${day.day_num} - ${index}` },
            React.createElement(
              Text,
              { style: styles.subHeaderItinerary },
              `Day ${day?.day_num}: ${day?.summary}`
            ),
            React.createElement(
              Text,
              { style: styles.listContent },
              `• Morning: ${day?.morning}`
            ),
            React.createElement(
              Text,
              { style: styles.listContent },
              `• Afternoon: ${day?.afternoon}`
            ),
            React.createElement(
              Text,
              { style: styles.listContent },
              `• Evening: ${day?.evening}`
            )
          )
        ) || [])
      )
    )
  );
};

export default PlanPDFDownloadUnknown;
