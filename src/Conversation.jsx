
import ReviewConfirm from "./ReviewConfirm";
import TravelItinerary from "./TravelItinerary";
import SmartTravelArrangements from "./SmartTravelArrangements";
import { useState } from "react";
import "./Conversation.css";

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

function extractRequirements(text, previous) {
  const result = { ...previous };

  const destinationMatch = text.match(
    /\b(?:trip|travel|go|visit|to)\s+(?:to\s+)?([A-Z][a-zA-Z-]+(?:\s+[A-Z][a-zA-Z-]+)?)(?=\s+(?:for|with|from|on|starting|budget|under|around)\b|[,.\n]|$)/
  );

  if (
    destinationMatch &&
    !/^(to|for|with|from)$/i.test(destinationMatch[1])
  ) {
    result.destination = destinationMatch[1];
  }

  const startMatch = text.match(
    /\b(?:starting\s+from|from)\s+([A-Za-z][a-zA-Z\s-]*?)(?=\s+(?:for|with|on|budget|and)\b|[,.\n]|$)/i
  );

  if (startMatch) {
    result.startingLocation = startMatch[1].trim();
  }

  const travellersMatch = text.match(
    /\b(\d+)\s*(?:people|persons|travellers|travelers|adults|members)\b/i
  );

  if (travellersMatch) {
    result.travellers = `${travellersMatch[1]} People`;
  }

  const durationMatch = text.match(
    /\b(\d+)\s*[- ]?\s*(days?|nights?)\b/i
  );

  if (durationMatch) {
    result.duration = `${durationMatch[1]} ${durationMatch[2]}`;
  }

  const budgetMatch = text.match(
    /(?:₹|rs\.?|rupees)\s?([\d,]+)|\b(\d[\d,]*)\s*(?:rupees|inr)\b/i
  );

  if (budgetMatch) {
    const amount = (budgetMatch[1] || budgetMatch[2]).replace(/,/g, "");
    result.budget = `₹${amount.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
  }

  if (/\b(per person|each person|per head)\b/i.test(text)) {
    result.budgetType = "Per person";
  } else if (
    /\b(total budget|overall budget|for everyone|entire trip)\b/i.test(text)
  ) {
    result.budgetType = "Total for everyone";
  }

  const dateMatch = text.match(
    /\b(?:on|from|starting|between)\s+((?:\d{1,2}\s+)?(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+\d{1,2})?)/i
  );

  if (dateMatch) {
    result.dates = dateMatch[1];
  }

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
      ...new Set([...result.interests, ...foundInterests])
    ];
  }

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
      foundStyle.charAt(0).toUpperCase() + foundStyle.slice(1);
  }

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
  const [confirmed, setConfirmed] = useState(false);
  const [showItinerary, setShowItinerary] = useState(false);
  const [showArrangements, setShowArrangements] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello! Welcome to Voyage AI. Tell me about your dream trip. Where would you like to travel?"
    }
  ]);

  const [requirements, setRequirements] = useState(initialRequirements);
  const [draftRequirements, setDraftRequirements] = useState(initialRequirements);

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

  const sendMessage = () => {
    if (!message.trim()) return;

    const userMessage = message.trim();

    setMessages(previous => [
      ...previous,
      { sender: "user", text: userMessage }
    ]);

    setRequirements(previous =>
      extractRequirements(userMessage, previous)
    );

    setMessage("");
    setConfirmed(false);
    setShowItinerary(false);
    setShowArrangements(false);

    setTimeout(() => {
      setMessages(previous => [
        ...previous,
        {
          sender: "ai",
          text: "Got it! I have updated your trip requirements. Tell me more about your preferences so I can understand your journey better."
        }
      ]);
    }, 500);
  };

  const requiredFields = [
    "destination",
    "startingLocation",
    "travellers",
    "duration",
    "budget"
  ];

  const completedFields = requiredFields.filter(
    key => requirements[key]
  ).length;

  const progress = Math.round(
    (completedFields / requiredFields.length) * 100
  );

  // Hotel and flight arrangements page
  if (showArrangements) {
    return (
      <SmartTravelArrangements
        requirements={requirements}
        hotels={[]}
        flights={[]}
        onBack={() => {
          setShowArrangements(false);
          setShowItinerary(true);
        }}
        onConfirm={() => {
          // Budget dashboard navigation will be connected
          // after the hotel and flight selection flow is integrated.
        }}
      />
    );
  }

  // Travel itinerary page
  if (showItinerary) {
    return (
      <TravelItinerary
        requirements={requirements}
        itinerary={[]}
        weather={null}
        onBack={() => {
          setShowItinerary(false);
          setConfirmed(true);
        }}
        onContinue={() => {
          setShowItinerary(false);
          setShowArrangements(true);
        }}
      />
    );
  }

  // Review and confirm page
  if (confirmed) {
    return (
      <ReviewConfirm
        requirements={requirements}
        onBack={() => setConfirmed(false)}
        onGenerate={() => {
          setShowItinerary(true);
        }}
      />
    );
  }

  return (
    <div className="conversation-page">
      <header className="conversation-navbar">
        <button className="back-button" onClick={onBack}>
          ← Back
        </button>

        <h2 className="conversation-logo">
          Voyage<span>AI</span>
        </h2>

        <span className="live-status">● LIVE SESSION</span>
      </header>

      <main className="conversation-layout">
        {/* LEFT: VOICE CONVERSATION */}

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
            <button
              className={`conversation-mic ${listening ? "active" : ""}`}
              onClick={() => setListening(!listening)}
              aria-label="Toggle microphone"
            >
              <span>🎙</span>
            </button>

            <p>
              {listening
                ? "Microphone interface selected"
                : "Tap to start voice interaction"}
            </p>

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
                onClick={sendMessage}
                aria-label="Send message"
              >
                ➤
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT: REQUIREMENTS DASHBOARD */}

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
              onClick={() => setConfirmed(true)}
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
