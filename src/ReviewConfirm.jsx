
import "./ReviewConfirm.css";

const sections = [
  {
    title: "Trip Details",
    subtitle: "The basics of your journey",
    icon: "✈",
    fields: [
      ["Destination", "destination"],
      ["Starting Location", "startingLocation"],
      ["Travellers", "travellers"],
      ["Travel Dates", "dates"],
      ["Duration", "duration"]
    ]
  },
  {
    title: "Budget",
    subtitle: "Your spending plan",
    icon: "₹",
    fields: [
      ["Budget Amount", "budget"],
      ["Budget Type", "budgetType"]
    ]
  },
  {
    title: "Travel Experience",
    subtitle: "Experiences you love",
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
      ["Accommodation", "accommodation"]
    ]
  }
];

const interestImages = {
  beaches: "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=700",
  nature: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=700",
  adventure: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700",
  shopping: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=700",
  history: "https://images.unsplash.com/photo-1566139884669-1c4e5e7e9a3e?w=700",
  culture: "https://images.unsplash.com/photo-1533929736458-ca588d08c8be?w=700",
  mountains: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=700",
  wildlife: "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=700",
  food: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=700",
  temples: "https://images.unsplash.com/photo-1548013146-72479768bada?w=700",
  nightlife: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=700",
  photography: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=700"
};

const fallbackInterestImage =
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=700";

function displayValue(value) {
  if (Array.isArray(value)) {
    return value.length ? value.join(", ") : "Not provided";
  }

  return value || "Not provided";
}

function ReviewConfirm({ requirements = {}, onBack, onGenerate }) {
  const destination = requirements.destination?.trim();

  const destinationImage = destination
    ? `https://loremflickr.com/1400/650/${encodeURIComponent(destination)},travel`
    : fallbackInterestImage;

  const interests = Array.isArray(requirements.interests)
    ? requirements.interests
    : [];

  return (
    <div className="review-page">

      {/* NAVIGATION */}

      <header className="review-navbar">
        <button className="review-back" onClick={onBack}>
          ← Back to Requirements
        </button>

        <h2 className="review-logo">
          Voyage<span>AI</span>
        </h2>

        <div className="review-step">
          <span className="step-number">02</span>
          REVIEW & CONFIRM
        </div>
      </header>

      <main className="review-container">

        {/* INTRO */}

        <section className="review-intro">
          <span className="review-eyebrow">
            YOUR NEXT ADVENTURE AWAITS
          </span>

          <h1>
            Your journey.
            <span> Your story.</span>
          </h1>

          <p>
            Everything you've told us, beautifully organised.
            Take a final look before we create your personalised trip.
          </p>
        </section>

        {/* DESTINATION PHOTO BANNER */}

        <section className="destination-banner">
          <img
            className="destination-photo"
            src={destinationImage}
            alt={destination || "Travel destination"}
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = fallbackInterestImage;
            }}
          />

          <div className="destination-overlay"></div>

          <div className="destination-content">
            <span className="destination-tag">
              ✦ YOUR SELECTED DESTINATION
            </span>

            <h2>{destination || "Your Dream Destination"}</h2>

            <p>
              {requirements.startingLocation
                ? `Starting from ${requirements.startingLocation}`
                : "Your next unforgettable escape"}
            </p>

            <div className="destination-highlights">
              <span>◷ {displayValue(requirements.duration)}</span>
              <span>♙ {displayValue(requirements.travellers)}</span>
              <span>✧ {displayValue(requirements.dates)}</span>
            </div>
          </div>

          <div className="photo-corner-label">
            VOYAGE AI · TRIP PREVIEW
          </div>
        </section>

        {/* QUICK TRIP HIGHLIGHTS */}

        <section className="quick-highlights">
          <article className="highlight-card budget-highlight">
            <div className="highlight-icon">₹</div>
            <div>
              <span>YOUR TRIP BUDGET</span>
              <h3>{displayValue(requirements.budget)}</h3>
              <p>{displayValue(requirements.budgetType)}</p>
            </div>
          </article>

          <article className="highlight-card traveller-highlight">
            <div className="highlight-icon">♙</div>
            <div>
              <span>TRAVELLERS</span>
              <h3>{displayValue(requirements.travellers)}</h3>
              <p>People on this journey</p>
            </div>
          </article>

          <article className="highlight-card duration-highlight">
            <div className="highlight-icon">◷</div>
            <div>
              <span>TRIP DURATION</span>
              <h3>{displayValue(requirements.duration)}</h3>
              <p>Your travel timeline</p>
            </div>
          </article>
        </section>

        {/* MAIN DETAILS */}

        <section className="review-section-heading">
          <div>
            <span className="review-eyebrow">YOUR TRAVEL PROFILE</span>
            <h2>Every detail, in place.</h2>
          </div>

          <span className="review-ready">✓ READY FOR REVIEW</span>
        </section>

        <section className="review-sections">
          {sections.map((section, index) => (
            <article
              className={`review-card review-card-${index + 1}`}
              key={section.title}
            >
              <div className="review-card-heading">
                <div className="review-card-icon">
                  {section.icon}
                </div>

                <div>
                  <span className="review-card-index">
                    0{index + 1} / 04
                  </span>

                  <h3>{section.title}</h3>
                  <p>{section.subtitle}</p>
                </div>
              </div>

              <div className="review-fields">
                {section.fields.map(([label, key]) => (
                  <div className="review-field" key={key}>
                    <span>{label}</span>

                    <strong>
                      {displayValue(requirements[key])}
                    </strong>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </section>

        {/* INTEREST PHOTOS */}

        {interests.length > 0 && (
          <section className="interest-section">
            <div className="review-section-heading">
              <div>
                <span className="review-eyebrow">
                  HANDPICKED FOR YOU
                </span>

                <h2>Experiences you'll love.</h2>
              </div>
            </div>

            <div className="interest-gallery">
              {interests.map((interest) => {
                const image =
                  interestImages[interest.toLowerCase()] ||
                  fallbackInterestImage;

                return (
                  <article
                    className="interest-photo-card"
                    key={interest}
                  >
                    <img
                      src={image}
                      alt={interest}
                      loading="lazy"
                    />

                    <div className="interest-photo-overlay"></div>

                    <h3>{interest}</h3>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* FINAL ACTION */}

        <section className="review-final">
          <div className="final-decoration">✧</div>

          <div className="final-content">
            <span>THE ADVENTURE IS ALMOST HERE</span>

            <h2>Ready to explore the world?</h2>

            <p>
              Let Voyage AI turn your preferences into a
              personalised travel experience.
            </p>
          </div>

          <div className="final-actions">
            <button
              className="review-edit-button"
              onClick={onBack}
            >
              ← Edit Details
            </button>

            <button
              className="generate-button"
              onClick={onGenerate}
            >
              Generate My Travel Plan →
            </button>
          </div>
        </section>

        <footer className="review-footer">
          <strong>VOYAGE<span>AI</span></strong>
          <p>Discover more. Worry less. Travel better.</p>
        </footer>

      </main>
    </div>
  );
}

export default ReviewConfirm;
