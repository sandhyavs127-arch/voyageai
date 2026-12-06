
import ReviewConfirm from "./ReviewConfirm";
import TravelItinerary from "./TravelItinerary";
import SmartTravelArrangements from "./SmartTravelArrangements";
import Payment from "./Payment";
import { useState, useRef, useEffect } from "react";
import "./Conversation.css";

const API_BASE = "https://voyageai-xoh8.onrender.com";

const initialRequirements = {
  destination: "",
  startingLocation: "",
  travellers: "",
  dates: "",
  duration: "",
  budget: "",
  budgetType: "",
  interests: [],
  travelStyle: "",
  accommodation: ""
};

// Safely convert a budget such as ₹30,000 into 30000.
const getBudgetNumber = (value) => {
  if (typeof value === "number") return value;

  return Number(
    String(value || "").replace(/[^\d.]/g, "")
  ) || 0;
};

const getDateAfterDays = (dateString, days) => {
  const date = new Date(`${dateString}T12:00:00`);

  if (Number.isNaN(date.getTime())) return "";

  date.setDate(date.getDate() + days);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatItinerary = (backendItinerary = []) => {
  return backendItinerary.map((day, index) => ({
    day: day.day || index + 1,
    activities: (day.places_to_visit || []).map((place, i) => ({
      id: `${index}-${i}`,
      time: "",
      icon: "📍",
      name: typeof place === "string" ? place : place.name || "Attraction",
      category: "Attraction",
      description: day.suggested_activities?.[i] || "",
      location: typeof place === "string" ? place : place.name || ""
    })),
    travelTips: day.travel_tips || []
  }));
};

// Format Google Hotels results for SmartTravelArrangements.
const formatHotels = (backendHotels = []) => {
  return backendHotels.map((hotel, index) => {
    const price =
      hotel.rate_per_night?.extracted_lowest ??
      hotel.rate_per_night?.lowest ??
      hotel.price ??
      hotel.total_rate?.extracted_lowest ??
      0;

    const firstImage = Array.isArray(hotel.images)
      ? hotel.images[0]
      : null;

    return {
      id: hotel.property_token || hotel.id || `hotel-${index}`,
      name: hotel.name || hotel.hotel_name || "Hotel",
      type: hotel.type || hotel.hotel_class || "Accommodation",
      description: hotel.description || hotel.address || "",
      address: hotel.address || "",
      rating: hotel.overall_rating || hotel.rating || "",
      image:
        firstImage?.thumbnail ||
        firstImage?.original_image ||
        hotel.thumbnail ||
        "",
      pricePerNight: getBudgetNumber(price)
    };
  });
};

// Format Google Flights results for SmartTravelArrangements.
const formatFlights = (backendFlights = []) => {
  return backendFlights.map((flight, index) => {
    const segments = Array.isArray(flight.flights)
      ? flight.flights
      : [];

    const firstSegment = segments[0] || {};
    const lastSegment = segments[segments.length - 1] || firstSegment;

    const departure =
      firstSegment.departure_airport?.time ||
      firstSegment.departure_airport?.name ||
      "";

    const arrival =
      lastSegment.arrival_airport?.time ||
      lastSegment.arrival_airport?.name ||
      "";

    const flightNumbers = segments
      .map(segment => segment.flight_number)
      .filter(Boolean)
      .join(" / ");

    const durationMinutes =
      flight.total_duration || firstSegment.duration || 0;

    const duration = durationMinutes
      ? `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`
      : "";

    return {
      id: `flight-${index}`,
      airline:
        flight.airline ||
        firstSegment.airline ||
        "Flight",
      flightNumber: flightNumbers,
      departure,
      arrival,
      duration,
      pricePerPerson: getBudgetNumber(flight.price),
      rawData: flight
    };
  });
};

async function postJson(endpoint, body) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail ||
      data.message ||
      `Request failed: ${endpoint}`
    );
  }

  return data;
}

// Extract travel requirements from typed or spoken messages.
function extractRequirements(text, previous) {
  const result = { ...previous };

  const destinationMatch =
    text.match(
      /\b(?:travel|trip|fly|go|visit|head)\s+to\s+([A-Za-z][A-Za-z-]*(?:\s+[A-Za-z][A-Za-z-]*)?)(?=\s+(?:on|for|with|in|from|starting|budget|under|around|by|and)\b|[,.\n]|$)/i
    ) ||
    text.match(
      /\bto\s+(?!travel\b|plan\b|explore\b|know\b)([A-Za-z][A-Za-z-]*(?:\s+[A-Za-z][A-Za-z-]*)?)(?=\s+(?:on|for|with|in|from|starting|budget|under|around|by|and)\b|[,.\n]|$)/i
    );

  if (destinationMatch) {
    result.destination = destinationMatch[1].trim();
  }

  // STARTING CITY
  const startMatch = text.match(
    /\bfrom\s+([A-Za-z][a-zA-Z\s-]*?)(?=\s+to\b|\s+(?:for|with|on|budget|and)\b|[,.\n]|$)/i
  );

  if (startMatch) {
    result.startingLocation = startMatch[1].trim();
  }

  // TRAVELLERS
  const travellersMatch = text.match(
    /\b(\d+)\s*(?:people|persons|travellers|travelers|adults|members)\b/i
  );

  if (travellersMatch) {
    result.travellers = `${travellersMatch[1]} People`;
  }

  // DURATION
  const durationMatch = text.match(
    /\b(\d+)\s*[- ]?\s*(days?|nights?)\b/i
  );

  if (durationMatch) {
    result.duration = `${durationMatch[1]} ${durationMatch[2]}`;
  }

  // BUDGET
  let budgetAmount = null;

  const currencyMatch = text.match(
    /(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d+)?)\s*(k|thousand)?/i
  );

  const budgetPhraseMatch = text.match(
    /\bbudget(?:\s+amount)?(?:\s+of|\s+is|:)?\s*₹?\s*([\d,]+(?:\.\d+)?)\s*(k|thousand)?/i
  );

  const rupeesMatch = text.match(
    /\b([\d,]+(?:\.\d+)?)\s*(k|thousand)?\s*(?:rupees|rs\.?|inr)\b/i
  );

  const shortBudgetMatch = text.match(
    /\b([\d,]+(?:\.\d+)?)\s*(k|thousand)\b/i
  );

  const matchedBudget =
    currencyMatch ||
    budgetPhraseMatch ||
    rupeesMatch ||
    shortBudgetMatch;

  if (matchedBudget) {
    const amountText = matchedBudget[1];
    const multiplier = (matchedBudget[2] || "").toLowerCase();

    budgetAmount = Number(amountText.replace(/,/g, ""));

    if (multiplier === "k" || multiplier === "thousand") {
      budgetAmount *= 1000;
    }

    if (Number.isFinite(budgetAmount) && budgetAmount > 0) {
      result.budget = `₹${budgetAmount.toLocaleString("en-IN")}`;
    }
  }

  // BUDGET TYPE
  if (/\b(per person|each person|per head)\b/i.test(text)) {
    result.budgetType = "Per person";
  } else if (
    /\b(total budget|overall budget|for everyone|entire trip|both travellers|both travelers)\b/i.test(text)
  ) {
    result.budgetType = "Total for everyone";
  }

  // TRAVEL DATES
  const dateMatch = text.match(
    /\b(?:on|from|starting|between)\s+((?:\d{1,2}\s+)?(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+\d{1,2}(?:,?\s+\d{4})?)?)/i
  );

  if (dateMatch) {
    result.dates = dateMatch[1];
  }

  // INTERESTS
  const interestOptions = [
    "beaches",
    "nature",
    "adventure",
    "shopping",
    "history",
    "culture",
    "mountains",
    "wildlife",
    "food",
    "temples",
    "nightlife",
    "photography"
  ];

  const foundInterests = interestOptions.filter(item =>
    text.toLowerCase().includes(item)
  );

  if (foundInterests.length) {
    result.interests = [
      ...new Set([
        ...(result.interests || []),
        ...foundInterests
      ])
    ];
  }

  // TRAVEL STYLE
  const travelStyles = [
    "relaxed",
    "adventure",
    "luxury",
    "budget",
    "family",
    "solo",
    "romantic"
  ];

  const foundStyle = travelStyles.find(item =>
    text.toLowerCase().includes(item)
  );

  if (foundStyle) {
    result.travelStyle =
      foundStyle.charAt(0).toUpperCase() +
      foundStyle.slice(1);
  }

  // ACCOMMODATION
  const accommodationOptions = [
    "hotel",
    "resort",
    "hostel",
    "homestay",
    "villa"
  ];

  const foundAccommodation = accommodationOptions.find(item =>
    text.toLowerCase().includes(item)
  );

  if (foundAccommodation) {
    result.accommodation =
      foundAccommodation.charAt(0).toUpperCase() +
      foundAccommodation.slice(1);
  }

  return result;
}

// Merge fields returned by the backend intent extractor.
// This also allows Tamil speech to be interpreted by Gemini.
function mergeExtractedIntent(data, previous) {
  const result = { ...previous };

  const intent =
    data?.intent ||
    data?.extracted_details ||
    data?.travel_details ||
    data ||
    {};

  if (intent.destination) {
    result.destination = intent.destination;
  }

  if (intent.departure_city || intent.startingLocation || intent.starting_location) {
    result.startingLocation =
      intent.departure_city ||
      intent.startingLocation ||
      intent.starting_location;
  }

  if (intent.travellers || intent.travelers) {
    result.travellers = `${intent.travellers || intent.travelers} People`;
  }

  if (intent.duration_days || intent.duration) {
    result.duration = `${intent.duration_days || intent.duration} days`;
  }

  if (intent.budget_inr || intent.budget) {
    const budget = getBudgetNumber(intent.budget_inr || intent.budget);

    if (budget > 0) {
      result.budget = `₹${budget.toLocaleString("en-IN")}`;
    }
  }

  if (intent.outbound_date || intent.travel_date || intent.dates) {
    result.dates =
      intent.outbound_date ||
      intent.travel_date ||
      intent.dates;
  }

  if (Array.isArray(intent.interests)) {
    result.interests = intent.interests;
  }

  if (intent.travel_style || intent.travelStyle) {
    result.travelStyle =
      intent.travel_style || intent.travelStyle;
  }

  if (intent.accommodation) {
    result.accommodation = intent.accommodation;
  }

  return result;
}

// Find the first missing trip detail.
function getMissingTripField(requirements) {
  const fields = [
    "destination",
    "startingLocation",
    "dates",
    "duration",
    "travellers",
    "budget"
  ];

  return fields.find(key =>
    !String(requirements[key] || "").trim()
  );
}

// Short, professional assistant responses in both languages.
function getVoiceResponse(requirements, language) {
  const missingField = getMissingTripField(requirements);

  const englishQuestions = {
    destination: "Where would you like to travel?",
    startingLocation: "Which city will you be travelling from?",
    dates: "When would you like to travel?",
    duration: "How many days are you planning to travel?",
    travellers: "How many people are travelling?",
    budget: "What is your approximate travel budget?"
  };

  const tamilQuestions = {
    destination: "நீங்கள் எங்கு பயணம் செய்ய விரும்புகிறீர்கள்?",
    startingLocation: "நீங்கள் எந்த ஊரிலிருந்து பயணம் செய்யப் போகிறீர்கள்?",
    dates: "எப்போது பயணம் செய்ய விரும்புகிறீர்கள்?",
    duration: "எத்தனை நாட்கள் பயணம் செய்யப் போகிறீர்கள்?",
    travellers: "எத்தனை பேர் பயணம் செய்கிறீர்கள்?",
    budget: "உங்கள் பயணத்திற்கான பட்ஜெட் எவ்வளவு?"
  };

  if (missingField) {
    return language === "ta-IN"
      ? tamilQuestions[missingField]
      : englishQuestions[missingField];
  }

  return language === "ta-IN"
    ? "அருமை! உங்கள் பயண விவரங்கள் சேமிக்கப்பட்டுவிட்டன. தொடரலாம்."
    : "Perfect! Your trip details are saved. Let's continue.";
}

const categories = [
  {
    title: "Trip Details",
    subtitle: "The basics of your journey",
    icon: "✈",
    fields: [
      ["Destination", "destination"],
      ["Starting Location", "startingLocation"],
      ["Number of Travellers", "travellers"],
      ["Travel Dates", "dates"],
      ["Trip Duration", "duration"]
    ]
  },
  {
    title: "Budget",
    subtitle: "Plan your spending",
    icon: "₹",
    fields: [
      ["Budget Amount", "budget"],
      ["Budget Type", "budgetType"]
    ]
  },
  {
    title: "Travel Experience",
    subtitle: "What kind of trip do you love?",
    icon: "✦",
    fields: [
      ["Interests", "interests"],
      ["Travel Style", "travelStyle"]
    ]
  },
  {
    title: "Accommodation",
    subtitle: "Your preferred stay",
    icon: "⌂",
    fields: [
      ["Accommodation Preference", "accommodation"]
    ]
  }
];

function RequirementCard({
  category,
  requirements,
  isEditing,
  onChange
}) {
  return (
    <section className="requirement-card">
      <div className="category-heading">
        <div className="category-icon">{category.icon}</div>
        <div>
          <h3>{category.title}</h3>
          <p>{category.subtitle}</p>
        </div>
      </div>

      <div className="requirement-grid">
        {category.fields.map(([label, key]) => {
          const rawValue = requirements[key];

          const value = Array.isArray(rawValue)
            ? rawValue.join(", ")
            : rawValue;

          return (
            <div className="requirement-item" key={key}>
              <span className="requirement-label">{label}</span>

              {isEditing ? (
                <input
                  className="requirement-input"
                  type="text"
                  value={value || ""}
                  placeholder={`Enter ${label.toLowerCase()}`}
                  onChange={event =>
                    onChange(key, event.target.value)
                  }
                />
              ) : (
                <span
                  className={`requirement-value ${
                    value ? "captured" : "missing"
                  }`}
                >
                  {value || "Not provided yet"}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Conversation({ onBack }) {
  const [message, setMessage] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("en-IN");

  const recognitionRef = useRef(null);

  const [confirmed, setConfirmed] = useState(false);
  const [showItinerary, setShowItinerary] = useState(false);
  const [showArrangements, setShowArrangements] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [selectedArrangements, setSelectedArrangements] = useState({
    selectedHotel: null,
    selectedFlight: null
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState("");
  const [arrangementError, setArrangementError] = useState("");

  const [generatedItinerary, setGeneratedItinerary] = useState([]);
  const [generatedWeather, setGeneratedWeather] = useState(null);
  const [generatedHotels, setGeneratedHotels] = useState([]);
  const [generatedFlights, setGeneratedFlights] = useState([]);

  const [dashboardRequirements, setDashboardRequirements] =
    useState(initialRequirements);

  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello! Welcome to Voyage AI. Tell me about your dream trip. Where would you like to travel?"
    }
  ]);

  const [requirements, setRequirements] = useState(initialRequirements);
  const [draftRequirements, setDraftRequirements] = useState(initialRequirements);

  // Stop speech and microphone activity.
  const stopVoiceAssistant = () => {
    if (recognitionRef.current) {
      recognitionRef.current.onresult = null;
      recognitionRef.current.onend = null;
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setListening(false);
  };

  // Speak only the short assistant response.
  const speakShortResponse = (text) => {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = selectedLanguage;
    speech.rate = 0.95;
    speech.pitch = 1;

    const voices = window.speechSynthesis.getVoices();

    const matchingVoice = voices.find(voice =>
      voice.lang.toLowerCase() === selectedLanguage.toLowerCase()
    );

    if (matchingVoice) {
      speech.voice = matchingVoice;
    }

    window.speechSynthesis.speak(speech);
  };

  // Stop speech recognition and speech if this component is closed.
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }

      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleLanguageChange = (language) => {
    stopVoiceAssistant();
    setSelectedLanguage(language);
    setVoiceError("");
  };

  const startEditing = () => {
    setDraftRequirements({
      ...requirements,
      interests: [...requirements.interests]
    });

    setIsEditing(true);
    setConfirmed(false);
  };

  const saveRequirements = () => {
    setRequirements({
      ...draftRequirements,
      interests: [...draftRequirements.interests]
    });

    setIsEditing(false);
    setConfirmed(false);
  };

  const cancelEditing = () => {
    setDraftRequirements({
      ...requirements,
      interests: [...requirements.interests]
    });

    setIsEditing(false);
  };

  const updateRequirement = (key, value) => {
    setDraftRequirements(previous => ({
      ...previous,
      [key]:
        key === "interests"
          ? value.split(",").map(item => item.trim()).filter(Boolean)
          : value
    }));
  };

  // Send typed or voice-transcribed messages.
  const sendMessage = async (textOverride, fromVoice = false) => {
    const userMessage = (textOverride ?? message).trim();

    if (!userMessage) return;

    setMessages(previous => [
      ...previous,
      { sender: "user", text: userMessage }
    ]);

    let updatedRequirements = extractRequirements(
      userMessage,
      requirements
    );

    // Use the backend intent extractor for Tamil voice input.
    if (fromVoice && selectedLanguage === "ta-IN") {
      try {
        const intentData = await postJson("/extract-intent", {
          message: userMessage
        });

        updatedRequirements = mergeExtractedIntent(
          intentData,
          updatedRequirements
        );
      } catch (error) {
        console.warn("Tamil intent extraction unavailable:", error);
      }
    }

    setRequirements(updatedRequirements);

    setMessage("");
    setConfirmed(false);
    setShowItinerary(false);
    setShowArrangements(false);
    setShowPayment(false);
    setGenerationError("");

    // Voice users receive a short response, not a long Gemini paragraph.
    if (fromVoice) {
      const shortReply = getVoiceResponse(
        updatedRequirements,
        selectedLanguage
      );

      setMessages(previous => [
        ...previous,
        { sender: "ai", text: shortReply }
      ]);

      speakShortResponse(shortReply);
      return;
    }

    // Keep the existing Gemini chat behaviour for typed messages.
    try {
      const data = await postJson("/gemini-chat", {
        message: userMessage
      });

      const reply =
        data.gemini_response ||
        "I have received your message. Tell me more about your trip.";

      setMessages(previous => [
        ...previous,
        { sender: "ai", text: reply }
      ]);

    } catch (error) {
      console.error("Gemini chat error:", error);

      const fallback =
        "Got it! I have updated your trip requirements. Tell me more about your preferences.";

      setMessages(previous => [
        ...previous,
        { sender: "ai", text: fallback }
      ]);
    }
  };

  // ACTUAL MICROPHONE FUNCTIONALITY
  const handleMicClick = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        "Speech recognition is not supported. Please use Google Chrome or Microsoft Edge."
      );
      return;
    }

    setVoiceError("");
    setMessage("");

    // Stop any previous spoken response before listening again.
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    const recognition = new SpeechRecognition();

    recognition.lang = selectedLanguage;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setListening(true);
      setVoiceError("");
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0].transcript)
        .join(" ")
        .trim();

      setMessage(transcript);

      const lastResult =
        event.results[event.results.length - 1];

      if (lastResult?.isFinal && transcript) {
        recognition.stop();

        sendMessage(transcript, true);
      }
    };

    recognition.onerror = (event) => {
      console.error("Microphone error:", event.error);

      if (event.error === "not-allowed") {
        setVoiceError(
          "Microphone permission denied. Please allow microphone access in your browser settings."
        );
      } else if (event.error === "no-speech") {
        setVoiceError(
          "No speech detected. Please try speaking again."
        );
      } else if (event.error !== "aborted") {
        setVoiceError(
          `Microphone error: ${event.error}. Please try again.`
        );
      }

      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    try {
      recognition.start();
    } catch (error) {
      console.error("Could not start microphone:", error);
      setListening(false);
      setVoiceError(
        "Could not start the microphone. Please try again."
      );
    }
  };

  // GENERATE TRIP
  const generateTrip = async () => {
    if (isGenerating) return;

    const requiredFields = [
      ["destination", "destination"],
      ["startingLocation", "starting location"],
      ["dates", "travel date"],
      ["duration", "trip duration"],
      ["travellers", "number of travellers"]
    ];

    const missing = requiredFields
      .filter(([key]) => !String(requirements[key] || "").trim())
      .map(([, label]) => label);

    if (missing.length > 0) {
      setGenerationError(
        `Please provide: ${missing.join(", ")}. Go back and edit your requirements.`
      );
      return;
    }

    const travellerCount = Number.parseInt(requirements.travellers, 10);
    const durationDays = Number.parseInt(requirements.duration, 10);
    const budgetAmount = getBudgetNumber(requirements.budget);

    if (!Number.isFinite(travellerCount) || travellerCount < 1) {
      setGenerationError("Please enter a valid number of travellers.");
      return;
    }

    if (!Number.isFinite(durationDays) || durationDays < 1) {
      setGenerationError("Please enter a valid trip duration in days.");
      return;
    }

    const tripMessage = `
Plan a trip using these confirmed details:

Destination: ${requirements.destination}
Departure city: ${requirements.startingLocation}
Travel date: ${requirements.dates}
Duration: ${durationDays} days
Number of travellers: ${travellerCount}
Budget in INR: ${budgetAmount || "Not specified"}
Budget type: ${requirements.budgetType || "Not specified"}
Interests: ${
      Array.isArray(requirements.interests)
        ? requirements.interests.join(", ")
        : requirements.interests || "Not specified"
    }
Travel style: ${requirements.travelStyle || "Not specified"}
Accommodation preference: ${requirements.accommodation || "Not specified"}

Use the exact destination and departure city provided above. Do not replace them with other words.
Generate a personalised travel itinerary for these details.
    `.trim();

    setIsGenerating(true);
    setGenerationError("");
    setArrangementError("");

    try {
      // 1. Generate the main trip plan.
      const data = await postJson("/plan-trip", {
        message: tripMessage
      });

      if (data.missing_fields?.length) {
        throw new Error(
          `The backend could not identify: ${data.missing_fields.join(", ")}. Please check your trip details.`
        );
      }

      const details = data.travel_details || {};

      const destination =
        requirements.destination ||
        details.destination ||
        "";

      const departureCity =
        requirements.startingLocation ||
        details.departure_city ||
        "";

      const travellers =
        Number(details.travellers) || travellerCount;

      const days =
        Number(details.duration_days) || durationDays;

      const budget =
        budgetAmount || Number(details.budget_inr) || 0;

      const normalizedRequirements = {
        ...requirements,
        destination,
        startingLocation: departureCity,
        travellers: `${travellers} People`,
        duration: `${days} days`,
        budget: budget || "",
        dates: details.outbound_date || requirements.dates
      };

      setDashboardRequirements(normalizedRequirements);

      // 2. ITINERARY
      let backendItinerary =
        data.travel_plan?.itinerary || [];

      if (!Array.isArray(backendItinerary)) {
        backendItinerary =
          backendItinerary.days ||
          backendItinerary.itinerary ||
          [];
      }

      if (!backendItinerary.length) {
        const itineraryData = await postJson("/itinerary", {
          destination,
          duration_days: days,
          travellers,
          budget_inr: budget || null
        });

        const result = itineraryData.itinerary;

        backendItinerary = Array.isArray(result)
          ? result
          : result?.days || result?.itinerary || [];
      }

      if (!backendItinerary.length) {
        throw new Error("The backend did not return a valid itinerary.");
      }

      setGeneratedItinerary(formatItinerary(backendItinerary));

      // 3. FLIGHTS
      let flightOptions = data.flights?.best_flights || [];

      if (
        !flightOptions.length &&
        details.departure_id &&
        details.arrival_id &&
        details.outbound_date
      ) {
        try {
          const flightData = await postJson("/flights", {
            departure_id: details.departure_id,
            arrival_id: details.arrival_id,
            outbound_date: details.outbound_date,
            adults: travellers,
            return_date: details.return_date || null
          });

          flightOptions = flightData.best_flights || [];
        } catch (error) {
          console.warn("Flight search unavailable:", error);
        }
      }

      const formattedFlights = formatFlights(flightOptions);
      setGeneratedFlights(formattedFlights);

      // 4. WEATHER
      let weatherData = data.weather;

      if (!weatherData?.current_weather) {
        try {
          weatherData = await postJson("/weather", {
            destination
          });
        } catch (error) {
          console.warn("Weather unavailable:", error);
          weatherData = null;
        }
      }

      const currentWeather = weatherData?.current_weather;

      let weather = null;

      if (currentWeather) {
        const temperature = currentWeather.temperature_2m;
        const feelsLike = currentWeather.apparent_temperature;
        const humidity = currentWeather.relative_humidity_2m;
        const wind = currentWeather.wind_speed_10m;

        weather = {
          temperature:
            temperature !== undefined ? `${temperature}°C` : "",
          condition: "Current weather",
          description: [
            feelsLike !== undefined ? `Feels like ${feelsLike}°C` : "",
            humidity !== undefined ? `Humidity ${humidity}%` : "",
            wind !== undefined ? `Wind ${wind} km/h` : ""
          ].filter(Boolean).join(" • "),
          forecast: weatherData?.three_day_forecast || null
        };
      }

      setGeneratedWeather(weather);

      // 5. HOTELS
      const checkInDate =
        details.outbound_date ||
        "";

      const checkOutDate =
        details.return_date ||
        (checkInDate ? getDateAfterDays(checkInDate, days) : "");

      let formattedHotels = [];

      if (checkInDate && checkOutDate) {
        try {
          const hotelData = await postJson("/hotels", {
            destination,
            check_in_date: checkInDate,
            check_out_date: checkOutDate,
            adults: travellers
          });

          formattedHotels = formatHotels(hotelData.hotels || []);
        } catch (error) {
          console.error("Hotel search error:", error);

          setArrangementError(
            `Hotel search could not be completed: ${error.message}`
          );
        }
      } else {
        setArrangementError(
          "Hotel search needs valid check-in and check-out dates."
        );
      }

      setGeneratedHotels(formattedHotels);

      setSelectedArrangements({
        selectedHotel: null,
        selectedFlight: null
      });

      setShowItinerary(true);
      setConfirmed(false);

    } catch (error) {
      console.error("Trip generation error:", error);

      setGenerationError(
        error.message ||
        "Something went wrong while generating your trip. Please try again."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const requiredFields = [
    "destination",
    "startingLocation",
    "travellers",
    "dates",
    "duration",
    "budget"
  ];

  const completedFields = requiredFields.filter(
    key => requirements[key]
  ).length;

  const progress = Math.round(
    (completedFields / requiredFields.length) * 100
  );

  // PAYMENT DASHBOARD
  if (showPayment) {
    return (
      <Payment
        requirements={dashboardRequirements}
        arrangements={selectedArrangements}
        onBack={() => {
          stopVoiceAssistant();
          setShowPayment(false);
          setShowArrangements(true);
        }}
        onPaymentComplete={() => {
          stopVoiceAssistant();
          setShowPayment(false);
        }}
      />
    );
  }

  // TRAVEL ARRANGEMENTS DASHBOARD
  if (showArrangements) {
    return (
      <>
        {arrangementError && (
          <div
            role="alert"
            style={{
              padding: "12px",
              margin: "12px auto",
              maxWidth: "900px",
              color: "#9a3412",
              background: "#fff7ed",
              borderRadius: "8px"
            }}
          >
            {arrangementError}
          </div>
        )}

        <SmartTravelArrangements
          requirements={dashboardRequirements}
          hotels={generatedHotels}
          flights={generatedFlights}
          onBack={() => {
            stopVoiceAssistant();
            setShowArrangements(false);
            setShowItinerary(true);
          }}
          onConfirm={(arrangements) => {
            stopVoiceAssistant();
            setSelectedArrangements(arrangements);
            setShowArrangements(false);
            setShowPayment(true);
          }}
        />
      </>
    );
  }

  // TRAVEL ITINERARY DASHBOARD
  if (showItinerary) {
    return (
      <TravelItinerary
        requirements={dashboardRequirements}
        itinerary={generatedItinerary}
        weather={generatedWeather}
        loading={false}
        error={null}
        onBack={() => {
          stopVoiceAssistant();
          setShowItinerary(false);
          setConfirmed(true);
        }}
        onContinue={() => {
          stopVoiceAssistant();
          setShowItinerary(false);
          setShowArrangements(true);
        }}
      />
    );
  }

  // REVIEW AND CONFIRM SCREEN
  if (confirmed) {
    return (
      <div>
        <ReviewConfirm
          requirements={requirements}
          onBack={() => {
            stopVoiceAssistant();
            setGenerationError("");
            setConfirmed(false);
          }}
          onGenerate={generateTrip}
        />

        {isGenerating && (
          <div
            style={{
              textAlign: "center",
              padding: "16px",
              color: "#555",
              fontWeight: "600"
            }}
          >
            Generating your personalised travel plan... Please wait.
          </div>
        )}

        {generationError && (
          <div
            role="alert"
            style={{
              maxWidth: "800px",
              margin: "16px auto",
              padding: "14px 18px",
              borderRadius: "10px",
              background: "#fff0f0",
              color: "#b42318",
              textAlign: "center"
            }}
          >
            {generationError}
          </div>
        )}
      </div>
    );
  }

  // MAIN CONVERSATION AND REQUIREMENTS SCREEN
  return (
    <div className="conversation-page">
      <header className="conversation-navbar">
        <button
          className="back-button"
          onClick={() => {
            stopVoiceAssistant();
            onBack?.();
          }}
        >
          ← Back
        </button>

        <h2 className="conversation-logo">
          Voyage<span>AI</span>
        </h2>

        <span className="live-status">● LIVE SESSION</span>
      </header>

      <main className="conversation-layout">
        <section className="voice-panel">
          <div className="panel-heading">
            <span className="panel-eyebrow">
              YOUR JOURNEY STARTS HERE
            </span>

            <h2>Let's plan your trip.</h2>

            <p>
              Talk naturally. I'll collect your travel preferences.
            </p>
          </div>

          <div className="chat-messages">
            {messages.map((item, index) => (
              <div
                className={`message ${item.sender}`}
                key={index}
              >
                <span className="message-sender">
                  {item.sender === "ai" ? "VOYAGE AI" : "YOU"}
                </span>

                <p>{item.text}</p>
              </div>
            ))}
          </div>

          <div className="voice-controls">
            {/* Voice language selection */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "8px",
                marginBottom: "12px"
              }}
            >
              <button
                type="button"
                onClick={() => handleLanguageChange("en-IN")}
                aria-pressed={selectedLanguage === "en-IN"}
                style={{
                  padding: "7px 15px",
                  borderRadius: "20px",
                  border: "1px solid #c9a45c",
                  cursor: "pointer",
                  background:
                    selectedLanguage === "en-IN"
                      ? "#c9a45c"
                      : "transparent",
                  color:
                    selectedLanguage === "en-IN"
                      ? "#171717"
                      : "inherit"
                }}
              >
                English
              </button>

              <button
                type="button"
                onClick={() => handleLanguageChange("ta-IN")}
                aria-pressed={selectedLanguage === "ta-IN"}
                style={{
                  padding: "7px 15px",
                  borderRadius: "20px",
                  border: "1px solid #c9a45c",
                  cursor: "pointer",
                  background:
                    selectedLanguage === "ta-IN"
                      ? "#c9a45c"
                      : "transparent",
                  color:
                    selectedLanguage === "ta-IN"
                      ? "#171717"
                      : "inherit"
                }}
              >
                தமிழ்
              </button>
            </div>

            <button
              className={`conversation-mic ${listening ? "active" : ""}`}
              onClick={handleMicClick}
              aria-label={listening ? "Stop microphone" : "Start microphone"}
              type="button"
            >
              <span>🎙</span>
            </button>

            <p>
              {listening
                ? "Listening... Speak now"
                : selectedLanguage === "ta-IN"
                  ? "மைக்ரோஃபோனை அழுத்தி உங்கள் பயண விவரங்களைக் கூறுங்கள்"
                  : "Tap the microphone and tell me about your trip"}
            </p>

            {voiceError && (
              <p
                role="alert"
                className="voice-error"
                style={{ color: "#ff7777" }}
              >
                {voiceError}
              </p>
            )}

            <div className="message-input-area">
              <input
                type="text"
                value={message}
                onChange={event => setMessage(event.target.value)}
                onKeyDown={event => {
                  if (event.key === "Enter") sendMessage();
                }}
                placeholder="Type your travel preferences..."
              />

              <button
                onClick={() => sendMessage()}
                aria-label="Send message"
                type="button"
              >
                ➤
              </button>
            </div>
          </div>
        </section>

        <section className="requirements-panel">
          <div className="requirements-header">
            <div>
              <span className="panel-eyebrow">
                YOUR PERSONAL TRAVEL PROFILE
              </span>

              <h1>Trip Requirements</h1>

              <p>
                Every detail of your journey, organised in one place.
              </p>
            </div>

            <div className="progress-circle">
              <strong>{progress}%</strong>
              <span>Complete</span>
            </div>
          </div>

          <div className="requirements-actions">
            {!isEditing ? (
              <button
                className="edit-button"
                onClick={startEditing}
              >
                ✎ Edit Requirements
              </button>
            ) : (
              <>
                <button
                  className="cancel-edit-button"
                  onClick={cancelEditing}
                >
                  Cancel
                </button>

                <button
                  className="save-edit-button"
                  onClick={saveRequirements}
                >
                  ✓ Save Changes
                </button>
              </>
            )}
          </div>

          <div className="category-container">
            {categories.map(category => (
              <RequirementCard
                key={category.title}
                category={category}
                requirements={
                  isEditing ? draftRequirements : requirements
                }
                isEditing={isEditing}
                onChange={updateRequirement}
              />
            ))}
          </div>

          <div className="confirmation-area">
            <div>
              <h3>Ready to plan your journey?</h3>

              <p>
                Review your details before creating your itinerary.
              </p>
            </div>

            <button
              className="confirm-button"
              disabled={isEditing}
              onClick={() => {
                stopVoiceAssistant();
                setGenerationError("");
                setConfirmed(true);
              }}
            >
              Confirm Requirements →
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Conversation;
