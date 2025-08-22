import { Title } from "@mui/icons-material";
import ReactPDF from "@react-pdf/renderer";
import {
  Page,
  Text,
  View,
  Image,
  Document,
  StyleSheet,
  PDFViewer,
  Link,
} from "@react-pdf/renderer";
import { Font } from "@react-pdf/renderer";
import { Plan, PlanKnown } from "../types/types";

type PDFTypes = {
  plan: PlanKnown;
};

// Register Google Fonts
Font.register({
  family: "Parkinsans",
  src: "/fonts/Parkinsans-VariableFont_wght.ttf",
});

Font.register({
  family: "Pacifico",
  src: "/fonts/Pacifico-Regular.ttf",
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
    fontFamily: "Parkinsans",
    border: `5px solid ${colors.brandGold}`,
  },
  section: {
    margin: 5,
    padding: 5,
    textAlign: "center",
  },
  title: {
    fontFamily: "Pacifico",
    fontSize: 24,
    color: colors.textDarkNavy,
  },
  paragraph: {
    fontSize: 12,
  },
  image: {
    width: 300,
    height: 300,
  },
  subHeader: {
    fontSize: 15,
    textAlign: "center",
    color: colors.oceanBlue,
  },
  listContent: {
    fontSize: 11,
    textAlign: "left",
    marginBottom: 5,
  },
  mapLink: {
    color: colors.oceanBlue,
    fontSize: 10,
    textDecoration: "underline",
  },
});

// Create Document Component

const PlanPDFDownload = ({ plan }: PDFTypes) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.section}>
        <Text style={styles.title}>
          {plan?.plan_data?.destination?.location}
        </Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.paragraph}>
          {plan?.plan_data?.destination?.overview}
        </Text>
      </View>
      {/* WHERE TO STAY */}
      <View style={styles.section}>
        <Text style={styles.subHeader}>Where to stay:</Text>
        {plan.plan_data.destination.places_to_stay.map((place, index) => (
          <Text key={index} style={styles.listContent}>
            • {place.name} in {place.location}: {place.why_recommended}{" "}
            {place.price_range}
            {place.google_maps_link && (
              <Link src={place.google_maps_link} style={styles.mapLink}>
                {" (map)"}
              </Link>
            )}
          </Text>
        ))}
      </View>
      {/* PLACES TO EAT */}
      <View style={styles.section}>
        <Text style={styles.subHeader}>Places to eat:</Text>
        {plan.plan_data.destination.restaurants.map((place, index) => (
          <Text key={index} style={styles.listContent}>
            • {place.restaurant_name}({place.restaurant_type}):{" "}
            {place.description}{" "}
            {place.google_maps_link && (
              <Link src={place.google_maps_link} style={styles.mapLink}>
                {" (map)"}
              </Link>
            )}
          </Text>
        ))}
      </View>
    </Page>
  </Document>
);

export default PlanPDFDownload;
