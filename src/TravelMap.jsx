
import React from "react";
import "./TravelMap.css";

export default function TravelMap({
  requirements = {},
  itinerary = [],
  onBack,
  onContinue,
}) {
  const destination = requirements.destination || "Ooty";
  const startingLocation = requirements.startingLocation || "Chennai";

  const mapQuery = encodeURIComponent(destination);
  const directionsUrl = `https://www.google.com/maps/dir/${encodeURIComponent(
    startingLocation
  )}/${mapQuery}`;

  const mapUrl = `https://www.google.com/maps?q=${mapQuery}&output=embed`;

  const stops = itinerary.length
    ? itinerary.flatMap((day) =>
        (day.activities || [])
          .filter((activity) =>
            ["Sightseeing", "Nature", "Adventure", "Culture", "Experience"].includes(
              activity.category
            )
          )
          .map((activity) => ({
            name: activity.name,
            description: activity.description,
            day: day.day,
          }))
      )
    : [
        {
          name: "Explore local attractions",
          description: "Discover popular places at your destination.",
          day: 1,
        },
        {
          name: "Nature and scenic viewpoints",
          description: "Enjoy the natural surroundings.",
          day: 2,
        },
        {
          name: "Local experiences",
          description: "Explore culture and local activities.",
          day: 3,
        },
      ];

  return (
    <main className="travel-map-page">
      <header className="travel-map-header">
        <p>VOYAGE AI • TRAVEL NAVIGATION</p>
        <h1>Explore Your Journey</h1>
        <span>
          View your destination and plan your travel route.
        </span>
      </header>

      <section className="route-summary">
        <div className="route-location">
          <span>STARTING FROM</span>
          <h2>📍 {startingLocation}</h2>
        </div>

        <div className="route-connector">
          <div />
          <span>✈</span>
          <div />
        </div>

        <div className="route-location">
          <span>YOUR DESTINATION</span>
          <h2>📌 {destination}</h2>
        </div>
      </section>

      <section className="map-container">
        <div className="map-heading">
          <div>
            <p>DESTINATION MAP</p>
            <h2>Explore on the Map</h2>
          </div>
          <span>Google Maps</span>
        </div>

        <iframe
          title={`Map of ${destination}`}
          src={mapUrl}
          width="100%"
          height="420"
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
        />

        <a
          className="open-maps-link"
          href={directionsUrl}
          target="_blank"
          rel="noreferrer"
        >
          Open directions in Google Maps ↗
        </a>
      </section>

      <section className="route-stops-section">
        <div className="route-stops-heading">
          <div>
            <p>YOUR TRAVEL PLAN</p>
            <h2>Places to Explore</h2>
          </div>
          <span>{stops.length} suggested stops</span>
        </div>

        {stops.length > 0 ? (
          <div className="route-stops-list">
            {stops.map((stop, index) => (
              <div className="route-stop-card" key={`${stop.name}-${index}`}>
                <div className="stop-number">{index + 1}</div>
                <div className="stop-info">
                  <span>DAY {stop.day || 1}</span>
                  <h3>{stop.name}</h3>
                  <p>{stop.description}</p>
                </div>
                <span className="stop-pin">📍</span>
              </div>
            ))}
          </div>
        ) : (
          <p>No sightseeing stops have been added yet.</p>
        )}
      </section>

      <section className="map-tip">
        <span>✦</span>
        <div>
          <h3>Travel smarter with Voyage AI</h3>
          <p>
            Your map currently shows the destination. Actual sightseeing
            coordinates, stop-to-stop routes, distances and travel times
            will be connected through maps APIs.
          </p>
        </div>
      </section>

      <div className="travel-map-actions">
        <button className="map-back-button" onClick={onBack}>
          ← Back
        </button>
        <button
          className="map-continue-button"
          onClick={() => onContinue?.()}
        >
          Continue →
        </button>
      </div>
    </main>
  );
}
