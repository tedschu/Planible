export type UserResponses = {
  response1: string;
  response2: string;
  response3: string;
  response4: string;
  response5: string;
  response6: string;
  response7: string;
  response8: string;
  response9: string;
  response10: string;
};

export type UserInfo = {
  firstName: string;
  email: string;
  password?: string;
  id: number | null;
  purchaserType: PurchaserType;
  freePlansGenerated: number;
  plansPurchasedTotal: number;
  plansRemainingCurrent: number;
  subscriptionExpiresAt: string | null;
};

export type PurchaserType =
  | "none"
  | "pay_per_plan"
  | "pack_10"
  | "pack_20"
  | "pack_3"
  | "pack_5";

// To distinguish between the different Stripe products when loading its component
export type ProductType =
  | "pay_per_plan"
  | "pack_10"
  | "pack_20"
  | "pack_3"
  | "pack_5";

// Post-purchase eturn values
// to_plan when the user was on a plan page and purchased (e.g. first time user)
// to_results_loading when a user was on the last form page and was prompted to buy (e.g. return user, not subscriber)
// to_path_selector when a user navigates to /pricing page and buys a plan / package - sends them to /path page
export type RedirectValue =
  | "to_plan"
  | "to_results_loading"
  | "to_path_selector";

export type RedirectData = {
  knownDestinationData?: KnownDestinationDataTypes;
  unknownDestinationData?: UnknownDestinationDataTypes;
  redirectValue: RedirectValue | null;
  planType: PlanType | null;
};

export type QuestionPromptsUnknown = {
  question1: string;
  question2: string;
  question3: string;
  question4: string;
  question5: string;
  question6: string;
  question7: string;
  question8: string;
  question9: string;
  question10: string;
};

export type QuestionPromptsKnown = {
  question1: string;
  question2: string;
  question3: string;
  question4: string;
  question5: string;
  question6: string;
  question7: string;
  question8: string;
};

export type Attraction = {
  destination_name: string;
  description: string;
  google_maps_link?: string;
  location?: string;
  images?: string[];
};

export type PlaceToStay = {
  name?: string;
  why_recommended?: string;
  price_range?: string;
  location?: string;
  type?: string;
  google_maps_link?: string;
  images?: string[];
};

export type Restaurants = {
  description: string;
  restaurant_name: string;
  restaurant_type: string;
  google_maps_link?: string;
  location?: string;
  images?: string[];
};

export type Destination = {
  location: string;
  overview: string;
  places_to_stay: PlaceToStay[];
  things_to_do: Attraction[];
  time_to_go: string;
  estimated_cost: string;
  helpful_tips: string;
  what_to_pack: string;
  itinerary: Itinerary[];
  restaurants: Restaurants[];
};

export type Plan = {
  plan_data: {
    destination: Destination;
    second_destination: Destination;
  };
  plan_type: PlanType;
  photos_first_destination: string[];
  photos_second_destination: string[];
  user_id?: number;
  modified_first_destination_count?: number;
  modified_second_destination_count?: number;
  plan_id?: number;
  comparison_data_unknown?: ComparisonData;
  is_paid?: boolean;
  last_viewed?: string;
};

export type ComparisonData = {
  cost: ComparisonCost;
  travel_distance: TravelDistance;
  other_tips: string;
  travel_timing: string;
  cultural_highlights: string;
  experience_highlights: string;
  budget_highlights: string;
};

export type ComparisonCost = {
  firstDestination: string;
  secondDestination: string;
};

export type TravelDistance = {
  firstDestination: string;
  secondDestination: string;
};

export type Itinerary = {
  day_num: number;
  summary: string;
  morning: string;
  afternoon: string;
  evening: string;
};

export type PlanType = "DESTINATION_KNOWN" | "DESTINATION_UNKNOWN";
export type PlanKey = "destination" | "second_destination";

export type PlanShareData = {
  planID: number | null;
  destination: string;
  second_destination?: string;
  imageUrl: string;
};

// For Known data structures:
export type PlanKnown = {
  plan_data: {
    destination: DestinationKnown;
    second_destination?: null;
  };
  plan_type: PlanType;
  photos_first_destination: string[];
  photos_second_destination: string[];
  user_id?: number;
  modified_first_destination_count?: number;
  modified_second_destination_count?: number;
  plan_id?: number;
  is_paid?: boolean;
};

export type DestinationKnown = {
  location: string;
  overview: string;
  places_to_stay: PlaceToStay[];
  things_to_do: Attraction[];
  time_to_go: string;
  estimated_cost: string;
  helpful_tips: string;
  what_to_pack: string;
  itinerary: ItineraryKnown[];
  restaurants: Restaurants[];
};

export type ItineraryKnown = {
  day_num: number;
  summary: string;
  morning: ItineraryKnownDays;
  afternoon: ItineraryKnownDays;
  evening: ItineraryKnownDays;
};

export type ItineraryKnownDays = {
  activities: string;
  dining: string;
  time: string;
};

export type RevisedPlan = {
  plan_id: number | null;
  plan_data: Destination | DestinationKnown;
  user_feedback: string;
  plan_type: PlanType;
  plan_key: PlanKey;
  modified_count: number;
};

// Union type for API responses that could be either "known" or "unknown"
export type PlanResponse = PlanKnown | Plan;

// UPDATED KNOWN DESTINATION CONTEXT OBJECT TYPES (FOR STORING USER RESPONSES)
export type KnownDestinationDataTypes = {
  destination: string;
  departingFrom: string;
  datesTraveling: string;
  otherTravelers: string;
  plansSoFar: string;
  budgetRange: number[];
  experiencePriorities: string[];
  dayStructurePreferences: string[];
  tripStylePace: string;
  dietaryRestrictions?: string;
  placesToAvoid?: string;
  accommodationPreferences?: string[];
  transportationPreferences?: string[];
  accessibilityNeeds?: boolean;
  exploreSurroundingAreas?: boolean;
  preferredHotelBrands?: string;
};

// Used to store the API-generated chips that the user selects from, and stores in KnownDestinationDataTyeps
export type KnownDestinationDynamicQuestionTypes = {
  dayStructurePreferencesChips: string[];
  experiencePrioritiesChips: string[];
  destination: string;
  dayStructurePreferencesQuestion: string;
  accommodationPreferencesChips: string[];
  transportationPreferencesChips: string[];
};

// UPDATED UNKNOWN DESTINATION CONTEXT OBJECT TYPES (FOR STORING USER RESPONSES)
export type UnknownDestinationDataTypes = {
  travelMotivation: string;
  travelTimeline: string; // When are you looking to travel??
  travelLengthDays: number;
  otherTravelers: string;
  departingFrom: string;
  destinationPreferences: string[]; // climate / environment chips
  experiencePreferences: string[]; // Activity / experience chips
  budgetRange?: number[];
  maxTravelDistance?: number; // Max distance willing to travel
  dietaryRestrictions?: string;
  accessibilityNeeds?: boolean;
  placesToAvoid?: string;
  budgetPriorities?: string[];
  accommodationPreferences?: string[];
  transportationPreferences?: string[];
  preferredAirlines?: string;
  preferredHotelBrands?: string;
};

// Used to store the API-generated chips that the user selects from, and stores in UnknownDestinationDataTyeps
export type UnknownDestinationDynamicQuestionTypes = {
  destinationPreferencesChips: string[];
  experiencePreferencesChips: string[];
  accommodationPreferencesChips: string[];
  experiencePreferenceQuestion: string;
  destinationPreferenceQuestion: string;
  budgetPrioritiesChips: string[];
  transportationPreferencesChips: string[];
};

export type AppState =
  | "LOADING"
  | "ERROR"
  | "SUCCESS_PREPAID"
  | "SUCCESS_FULL_RESULTS"
  | "REDIRECT";
