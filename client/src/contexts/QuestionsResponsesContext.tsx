import React, { createContext, useContext, useState, ReactNode } from "react";
import {
  UserResponses,
  QuestionPromptsUnknown,
  QuestionPromptsKnown,
  KnownDestinationDataTypes,
  KnownDestinationDynamicQuestionTypes,
  UnknownDestinationDataTypes,
  UnknownDestinationDynamicQuestionTypes,
} from "../types/types";

type QuestionsResponsesContextType = {
  userResponses: UserResponses;
  setUserResponses: React.Dispatch<React.SetStateAction<UserResponses>>;
  questionPromptsUnknown: QuestionPromptsUnknown;
  setQuestionPromptsUnknown: React.Dispatch<
    React.SetStateAction<QuestionPromptsUnknown>
  >;
  questionPromptsKnown: QuestionPromptsKnown;
  setQuestionPromptsKnown: React.Dispatch<
    React.SetStateAction<QuestionPromptsKnown>
  >;
  currentStep: number;
  setCurrentStep: React.Dispatch<React.SetStateAction<number>>;
  knownDestinationData: KnownDestinationDataTypes;
  setKnownDestinationData: React.Dispatch<
    React.SetStateAction<KnownDestinationDataTypes>
  >;
  knownDestinationDynamicQuestions: KnownDestinationDynamicQuestionTypes;
  setKnownDestinationDynamicQuestions: React.Dispatch<
    React.SetStateAction<KnownDestinationDynamicQuestionTypes>
  >;
  unknownDestinationData: UnknownDestinationDataTypes;
  setUnknownDestinationData: React.Dispatch<
    React.SetStateAction<UnknownDestinationDataTypes>
  >;
  unknownDestinationDynamicQuestions: UnknownDestinationDynamicQuestionTypes;
  setUnknownDestinationDynamicQuestions: React.Dispatch<
    React.SetStateAction<UnknownDestinationDynamicQuestionTypes>
  >;
};

const QuestionsResponsesContext = createContext<
  QuestionsResponsesContextType | undefined
>(undefined);

type QuestionsResponsesProviderProps = {
  children: ReactNode;
};

const defaultTripStyleActivities = [
  "Relaxed & Leisurely",
  "Packed & Active",
  "Cultural Immersion",
  "Light Sightseeing",
  "Foodie Focus",
  "Activity Focus",
  "Tourist Hotspots",
  "Hidden Gems",
  "Planned Itinerary",
  "Go With the Flow", // <-- The missing binary opposite!
];

const defaultSpendPriorities = [
  "Luxury Accommodations",
  "Amazing Restaurants",
  "Shopping & Souvenirs",
  "Unique Activities",
  "Rental Cars / Transportation",
  "Tours & Guides",
  "Nightlife & Entertainment",
  "Spa & Wellness",
  "Flights",
  "Cultural Experiences",
  "Adventure Activities",
];

const defaultAccommodationPreferences = [
  "Hotel",
  "Resort",
  "Vacation home",
  "Vacation apartment/condo",
  "Boutique/B&B",
  "Hostel",
  "Camping",
  "Unique stays",
];

const defaultTransportationPreferences = [
  "Walking",
  "Public transit",
  "Rideshare/taxi",
  "Rental car",
  "Biking",
  "Scooter/motorcycle",
  "Tours/shuttles",
  "Boat/ferry",
];

const defaultDestinationPreferences = [
  "Warm & Tropical",
  "Cool & Temperate",
  "Beach & Coastal",
  "Mountains & Nature",
  "Urban & City Life",
  "Rural & Countryside",
  "Popular Destinations",
  "Hidden Gems",
  "Modern & Developed",
  "Traditional & Authentic",
];

const defaultExperiencesPreferences = [
  "Relaxing & Leisurely",
  "Active & Adventurous",
  "Cultural Immersion",
  "Scenic & Natural",
  "Nightlife & Social",
  "Quiet & Intimate",
  "Culinary Adventures",
  "Simple Dining",
  "Historical & Educational",
  "Pure Recreation",
];

export function QuestionsResponsesProvider({
  children,
}: QuestionsResponsesProviderProps) {
  // ===== KNOWN PATH ======
  // Stores user responses to Known path questions
  const [knownDestinationData, setKnownDestinationData] =
    useState<KnownDestinationDataTypes>({
      destination: "",
      departingFrom: "",
      datesTraveling: "",
      otherTravelers: "",
      plansSoFar: "",
      budgetRange: [1000, 5000],
      budgetPriorities: [],
      tripStyleActivities: [],
      tripStylePace: "",
      dietaryRestrictions: "",
      placesToAvoid: "",
      accommodationPreferences: [],
      transportationPreferences: [],
      accessibilityNeeds: false,
      exploreSurroundingAreas: false, // staying mostly in your destination or exploring other areas, day trips, etc.?
      preferredHotelBrands: "",
    });

  // Stores API-generated chips for Known path (user selects from these)
  // User selections from these are stored in knownDestinationData context
  const [
    knownDestinationDynamicQuestions,
    setKnownDestinationDynamicQuestions,
  ] = useState<KnownDestinationDynamicQuestionTypes>({
    tripStyleActivitiesChips: defaultTripStyleActivities,
    destination: "",
    tripStyleQuestion:
      "What's the trip vibe you're going for? (select all that apply)",
    budgetPrioritiesChips: defaultSpendPriorities,
    accommodationPreferencesChips: defaultAccommodationPreferences,
    transportationPreferencesChips: defaultTransportationPreferences,
  });

  // ===== UNKNOWN PATH =====
  // stores responses to Unknown path questions
  const [unknownDestinationData, setUnknownDestinationData] =
    useState<UnknownDestinationDataTypes>({
      travelMotivation: "",
      travelTimeline: "", // When are you looking to travel, and for about how long?
      travelLengthDays: 5, // slider
      otherTravelers: "",
      departingFrom: "",
      destinationPreferences: [], // climate / environment chips
      experiencePreferences: [], // Activity / experience chips
      budgetRange: [1000, 3000],
      maxTravelDistance: undefined, // Max distance willing to travel
      dietaryRestrictions: "",
      accessibilityNeeds: false,
      placesToAvoid: "",
      budgetPriorities: [],
      accommodationPreferences: [],
      transportationPreferences: [],
      preferredAirlines: "",
      preferredHotelBrands: "",
    });

  // Stores API-generated chips for Unknown path (user selects from these)
  // User selections from these are stored in unknownDestinationData context
  const [
    unknownDestinationDynamicQuestions,
    setUnknownDestinationDynamicQuestions,
  ] = useState<UnknownDestinationDynamicQuestionTypes>({
    budgetPrioritiesChips: defaultSpendPriorities,
    destinationPreferencesChips: defaultDestinationPreferences,
    experiencePreferencesChips: defaultExperiencesPreferences,
    accommodationPreferencesChips: defaultAccommodationPreferences,
    transportationPreferencesChips: defaultTransportationPreferences,
    experiencePreferenceQuestion:
      "What types of experiences are you most excited about?",
    destinationPreferenceQuestion:
      "What kind of destination & climate appeals to you?",
  });

  const [userResponses, setUserResponses] = useState({
    response1: "",
    response2: "",
    response3: "",
    response4: "",
    response5: "",
    response6: "",
    response7: "",
    response8: "",
    response9: "",
    response10: "",
  });

  const [questionPromptsUnknown, setQuestionPromptsUnknown] = useState({
    question1:
      "What's drawing you to travel right now - are you looking to celebrate something special, escape from routine, or is there a particular experience that's been calling to you?",
    question2: "Who will be joining you on this trip?",
    question3: "When are you planning to travel and for how long?",
    question4: "What's your budget range for this trip?",
    question5:
      "What aspects of travel do you prioritize spending on (accommodations, food, activities, transportation)?",
    question6: "What climate and season are you hoping for?",
    question7:
      "Are you drawn more to natural landscapes, cultural experiences, or urban environments?",
    question8:
      "What specific activities or experiences are you hoping to have on this trip?",
    question9:
      "Where are you located? This will help with travel logistics and cost estimates.",
    question10:
      "Are there any accessibility needs, dietary restrictions, or travel limitations I should know about?",
  });

  // What's drawing you to travel right now - are you looking to celebrate something special, escape from routine, or is there a particular experience that's been calling to you?
  // Option 2: Dynamic + Targeted Static: Use dynamic questions for the emotional/motivational stuff (which tends to be more unique), then have a curated set of static "logistics" questions that rarely come up naturally - like accessibility needs, dietary restrictions, exact location for cost estimates.

  const [questionPromptsKnown, setQuestionPromptsKnown] = useState({
    question1:
      "Tell us about your trip so far. What's your destination and travel dates? Any big plans you’ve already made, or things you know you’d like to do?.",
    question2:
      "What's your budget range, and what aspects of travel do you prioritize spending on (food, activities, accommodations)?",
    question3: "Are you traveling solo, with a partner, friends, or family?",
    question4:
      "What are you most excited to see or do? This could be specific attractions you've already planned or general interests like food, culture, nightlife, etc.",
    question5:
      "Are you interested in staying mostly in your main destination or exploring surrounding areas and day trips too?",
    question6:
      "What's your preferred pace - packed itineraries and lots of activities, or more leisurely with downtime built in?",
    question7:
      "What are you hoping to get out of this trip personally? For example, relaxation, new perspectives, adventure, cultural immersion, or something else entirely?",
    question8:
      "Last question: Any dietary preferences, restrictions, or food experiences you're particularly excited about?",
  });

  // Used to render step pages based on user's progression
  const [currentStep, setCurrentStep] = useState(1);

  const value = {
    userResponses,
    setUserResponses,
    questionPromptsKnown,
    setQuestionPromptsKnown,
    questionPromptsUnknown,
    setQuestionPromptsUnknown,
    currentStep,
    setCurrentStep,
    knownDestinationData,
    setKnownDestinationData,
    knownDestinationDynamicQuestions,
    setKnownDestinationDynamicQuestions,
    unknownDestinationData,
    setUnknownDestinationData,
    unknownDestinationDynamicQuestions,
    setUnknownDestinationDynamicQuestions,
  };

  return (
    <QuestionsResponsesContext.Provider value={value}>
      {children}
    </QuestionsResponsesContext.Provider>
  );
}

// Custom hook for the auth context
export function useQuestionsResponses() {
  const context = useContext(QuestionsResponsesContext);
  if (context === undefined) {
    throw new Error(
      "userQuestionsResponses must be used with a QuestionsResponsesProvider"
    );
  }
  return context;
}
