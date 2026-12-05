
import { useEffect, useState } from "react";
import "./TravelItinerary.css";

function TravelItinerary({
  requirements = {},
  itinerary = [],
  weather = null,
  loading = false,
  error = null,
  onBack,
  onContinue,
}) {
  const [activeDay, setActiveDay] = useState(0);

  const days = Array.isArray(itinerary) ? itinerary : [];

  useEffect(() => {
    setActiveDay(0);
  }, [itinerary]);

  const destination = requirements.destination || "Your Destination";
  const duration = requirements.duration || `${days.length} Days`;
  const selectedDay = days[activeDay];

  const formatWeather = (value) => {
    if (!value) return null;

    if (typeof value === "string") return value;

    return [
      value.temperature,
      value.condition,
      value.description,
    ].filter(Boolean).join(" • ");
  };

  const getActivities = (day) => {
    if (Array.isArray(day?.attractions)) return day.attractions;
    if (Array.isArray(day?.activities)) return day.activities;
    return [];
  };

  return (
    <div className="itinerary-page">
      <header className="itinerary-navbar">
        <button className="itinerary-back" onClick={onBack}>
          ← Back
        </button>

        <h2 className="itinerary-logo">
          Voyage<span>AI</span>
        </h2>

        <span className="itinerary-status">
          ✦ YOUR TRAVEL PLAN
        </span>
      </header>

      <main className="itinerary-container">
        <section className="itinerary-hero">
          <div className="itinerary-hero-overlay"></div>

          <div className="itinerary-hero-content">
            <span className="itinerary-eyebrow">
              ✦ YOUR PERSONAL JOURNEY
            </span>

            <h1>
              Explore <span>{destination}</span>
            </h1>

            <p>
              Discover attractions and plan your journey.
            </p>

            <div className="itinerary-hero-details">
              <span>📍 {destination}</span>
              <span>◷ {duration}</span>
              <span>♙ {requirements.travellers || "Travellers"}</span>
            </div>
          </div>
        </section>

        <section className="itinerary-stats">
          <article className="itinerary-stat">
            <div className="stat-icon gold-icon">📅</div>
            <div>
              <span>TRIP DURATION</span>
              <h3>{duration}</h3>
            </div>
          </article>

          <article className="itinerary-stat">
            <div className="stat-icon purple-icon">👥</div>
            <div>
              <span>TRAVELLERS</span>
              <h3>{requirements.travellers || "Not specified"}</h3>
            </div>
          </article>

          <article className="itinerary-stat">
            <div className="stat-icon green-icon">💰</div>
            <div>
              <span>YOUR BUDGET</span>
              <h3>
                {requirements.budget
                  ? `₹${Number(requirements.budget).toLocaleString("en-IN")}`
                  : "Not specified"}
              </h3>
            </div>
          </article>

          <article className="itinerary-stat">
            <div className="stat-icon blue-icon">📍</div>
            <div>
              <span>ATTRACTION DAYS</span>
              <h3>{days.length}</h3>
            </div>
          </article>
        </section>

        <section className="itinerary-section-heading">
          <div>
            <span className="itinerary-eyebrow">
              YOUR ADVENTURE
            </span>
            <h2>Your day-by-day itinerary</h2>
            <p>
              Explore the tourist attractions planned for each day.
            </p>
          </div>

          <span className="itinerary-day-count">
            {days.length} DAYS
          </span>
        </section>

        {loading ? (
          <div className="arrangements-empty">
            <h3>Preparing your itinerary...</h3>
            <p>Loading attraction information from the travel service.</p>
          </div>
        ) : error ? (
          <div className="arrangements-empty">
            <h3>Unable to load your itinerary</h3>
            <p>{error}</p>
          </div>
        ) : days.length === 0 ? (
          <div className="arrangements-empty">
            <h3>Your itinerary is not available yet</h3>
            <p>
              Tourist attraction details will appear here when the backend
              sends the itinerary data.
            </p>
          </div>
        ) : (
          <>
            <section className="itinerary-day-tabs">
              {days.map((day, index) => (
                <button
                  key={day.id || index}
                  className={`itinerary-day-tab ${
                    activeDay === index ? "active" : ""
                  }`}
                  onClick={() => setActiveDay(index)}
                >
                  <span>{day.day || `Day ${index + 1}`}</span>
                  <strong>{day.title || "Attractions"}</strong>
                  <small>
                    {getActivities(day).length} attractions
                  </small>
                </button>
              ))}
            </section>

            {selectedDay && (
              <section className="itinerary-day-content">
                <div className="itinerary-day-heading">
                  <div>
                    <span className="itinerary-eyebrow">
                      {selectedDay.day || `Day ${activeDay + 1}`}
                    </span>

                    <h2>{selectedDay.title || "Your attractions"}</h2>
                    <p>{selectedDay.subtitle || ""}</p>
                  </div>

                  <div className="day-decoration">✧</div>
                </div>

                {formatWeather(selectedDay.weather || weather) && (
                  <div className="activity-card">
                    <div className="activity-marker">🌤️</div>
                    <div className="activity-information">
                      <div className="activity-title-row">
                        <h3>Weather Information</h3>
                        <span className="activity-category">
                          Weather API
                        </span>
                      </div>
                      <p>
                        {formatWeather(selectedDay.weather || weather)}
                      </p>
                    </div>
                  </div>
                )}

                <div className="activity-timeline">
                  {getActivities(selectedDay).length > 0 ? (
                    getActivities(selectedDay).map((attraction, index) => (
                      <article
                        className="activity-card"
                        key={attraction.id || index}
                      >
                        <div className="activity-time">
                          {attraction.time || "Visit"}
                        </div>

                        <div className="activity-marker">
                          {attraction.icon || "📍"}
                        </div>

                        <div className="activity-information">
                          <div className="activity-title-row">
                            <h3>
                              {attraction.name || attraction.title || "Attraction"}
                            </h3>

                            <span className="activity-category">
                              {attraction.category || "Tourist Attraction"}
                            </span>
                          </div>

                          <p>
                            {attraction.description ||
                              "Attraction information will be provided by the dataset."}
                          </p>

                          {attraction.location && (
                            <div className="activity-bottom">
                              <span>📍 {attraction.location}</span>
                            </div>
                          )}
                        </div>
                      </article>
                    ))
                  ) : (
                    <div className="arrangements-empty">
                      <h3>No attractions available for this day</h3>
                      <p>
                        Attraction details will appear when they are
                        provided by the backend.
                      </p>
                    </div>
                  )}
                </div>

                <div className="itinerary-day-navigation">
                  <button
                    disabled={activeDay === 0}
                    onClick={() => setActiveDay(activeDay - 1)}
                  >
                    ← Previous Day
                  </button>

                  <span>
                    DAY {activeDay + 1} / {days.length}
                  </span>

                  <button
                    disabled={activeDay === days.length - 1}
                    onClick={() => setActiveDay(activeDay + 1)}
                  >
                    Next Day →
                  </button>
                </div>
              </section>
            )}
          </>
        )}

        <section className="itinerary-final-card">
          <div>
            <span>✦ YOUR JOURNEY IS WAITING</span>
            <h2>Ready for your travel arrangements?</h2>
            <p>
              Continue to view available hotels and flights for your trip.
            </p>
          </div>

          <button onClick={onContinue}>
            Continue to Travel Arrangements →
          </button>
        </section>

        <footer className="itinerary-footer">
          <strong>VOYAGE<span>AI</span></strong>
          <p>Discover more. Worry less. Travel better.</p>
        </footer>
      </main>
    </div>
  );
}

export default TravelItinerary;
