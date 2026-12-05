
import React, { useEffect, useState } from "react";
import "./SmartTravelArrangements.css";

function getNumber(value) {
  if (typeof value === "number") return value;

  if (!value) return 0;

  return Number(String(value).replace(/[₹,\s]/g, "")) || 0;
}

function getDuration(value) {
  const match = String(value || "").match(/\d+/);
  return match ? Number(match[0]) : 1;
}

function getTravellers(value) {
  const match = String(value || "").match(/\d+/);
  return match ? Number(match[0]) : 1;
}

function formatPrice(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function SmartTravelArrangements({
  requirements = {},
  hotels = [],
  flights = [],
  onConfirm,
  onBack,
}) {
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [selectedFlight, setSelectedFlight] = useState(null);

  useEffect(() => {
    setSelectedHotel(null);
    setSelectedFlight(null);
  }, [hotels, flights]);

  const destination = requirements.destination || "Your destination";
  const travellers = getTravellers(requirements.travellers);
  const duration = getDuration(requirements.duration);
  const budget = getNumber(requirements.budget);

  const hotelPrice = selectedHotel
    ? getNumber(
        selectedHotel.pricePerNight ?? selectedHotel.price
      )
    : 0;

  const flightPrice = selectedFlight
    ? getNumber(
        selectedFlight.pricePerPerson ?? selectedFlight.price
      )
    : 0;

  const hotelCost = hotelPrice * duration;
  const flightCost = flightPrice * travellers;
  const totalCost = hotelCost + flightCost;

  const remainingBudget = budget - totalCost;

  const hasValidPrices =
    selectedHotel &&
    selectedFlight &&
    hotelPrice > 0 &&
    flightPrice > 0;

  return (
    <div className="arrangements-page">

      {/* HEADER */}

      <div className="arrangements-header">
        <p className="arrangements-label">
          VOYAGE AI • TRAVEL PLANNER
        </p>

        <h1>Your Travel Arrangements</h1>

        <p>
          Choose your hotel and flight for your trip to{" "}
          <strong>{destination}</strong>.
        </p>
      </div>

      {/* TRIP SUMMARY */}

      <div className="arrangements-summary">
        <div>
          <span>Destination</span>
          <strong>{destination}</strong>
        </div>

        <div>
          <span>Travellers</span>
          <strong>{travellers}</strong>
        </div>

        <div>
          <span>Duration</span>
          <strong>{duration} days</strong>
        </div>

        <div>
          <span>Your Budget</span>
          <strong>
            {budget > 0 ? formatPrice(budget) : "Not provided"}
          </strong>
        </div>
      </div>

      {/* HOTEL SELECTION */}

      <section className="arrangement-section">

        <div className="section-heading">
          <div>
            <p>FIND YOUR STAY</p>
            <h2>Available Hotels</h2>
          </div>

          <span className="best-tag">
            HOTEL OPTIONS
          </span>
        </div>

        {hotels.length > 0 ? (
          <div className="arrangement-options">

            {hotels.map((hotel, index) => {
              const name =
                hotel.name || hotel.hotelName || "Hotel";

              const price = getNumber(
                hotel.pricePerNight ?? hotel.price
              );

              const isSelected =
                selectedHotel === hotel;

              return (
                <article
                  className={`recommendation-card hotel-card ${
                    isSelected ? "selected" : ""
                  }`}
                  key={hotel.id || hotel.hotelId || index}
                >
                  {hotel.image && (
                    <img
                      src={hotel.image}
                      alt={name}
                    />
                  )}

                  <div className="recommendation-content">

                    <span className="recommendation-type">
                      {hotel.type || hotel.category || "Accommodation"}
                    </span>

                    <h3>{name}</h3>

                    <p>
                      {hotel.description || hotel.address || ""}
                    </p>

                    {hotel.rating && (
                      <div className="rating">
                        ★ {hotel.rating} / 5
                      </div>
                    )}

                    <div className="price">
                      {price > 0
                        ? formatPrice(price)
                        : "Price unavailable"}

                      <small> / night</small>
                    </div>

                    <button
                      className="select-option-button"
                      onClick={() => setSelectedHotel(hotel)}
                    >
                      {isSelected ? "✓ Selected" : "Select Hotel"}
                    </button>

                  </div>
                </article>
              );
            })}

          </div>
        ) : (
          <div className="arrangements-empty">
            <h3>No hotel data available</h3>
            <p>
              Hotel options will appear here when hotel data
              is received from the backend.
            </p>
          </div>
        )}

      </section>

      {/* FLIGHT SELECTION */}

      <section className="arrangement-section">

        <div className="section-heading">
          <div>
            <p>PLAN YOUR JOURNEY</p>
            <h2>Available Flights</h2>
          </div>

          <span className="best-tag">
            FLIGHT OPTIONS
          </span>
        </div>

        {flights.length > 0 ? (
          <div className="arrangement-options">

            {flights.map((flight, index) => {
              const name =
                flight.airline ||
                flight.name ||
                flight.flightName ||
                "Flight";

              const price = getNumber(
                flight.pricePerPerson ?? flight.price
              );

              const isSelected =
                selectedFlight === flight;

              return (
                <article
                  className={`transport-card flight-card ${
                    isSelected ? "selected" : ""
                  }`}
                  key={flight.id || flight.flightId || index}
                >

                  <div className="transport-icon">
                    ✈
                  </div>

                  <div className="transport-content">

                    <span>FLIGHT</span>

                    <h3>{name}</h3>

                    <p>
                      {flight.flightNumber || ""}
                    </p>

                    <div className="transport-details">
                      <span>
                        {flight.departure || flight.departureTime || ""}
                      </span>

                      <span>
                        {flight.arrival || flight.arrivalTime || ""}
                      </span>
                    </div>

                    {flight.duration && (
                      <p>Duration: {flight.duration}</p>
                    )}

                  </div>

                  <div className="transport-price">
                    <strong>
                      {price > 0
                        ? formatPrice(price)
                        : "Price unavailable"}
                    </strong>

                    <small>Per traveller</small>

                    <button
                      className="select-option-button"
                      onClick={() => setSelectedFlight(flight)}
                    >
                      {isSelected ? "✓ Selected" : "Select Flight"}
                    </button>
                  </div>

                </article>
              );
            })}

          </div>
        ) : (
          <div className="arrangements-empty">
            <h3>No flight data available</h3>
            <p>
              Flight options will appear here when flight data
              is received from the backend.
            </p>
          </div>
        )}

      </section>

      {/* BUDGET OVERVIEW */}

      <section className="budget-section">

        <p className="arrangements-label">
          YOUR TRIP COST
        </p>

        <h2>Budget Overview</h2>

        <div className="budget-breakdown">

          <div>
            <span>Hotel Stay</span>

            <strong>
              {selectedHotel && hotelPrice > 0
                ? formatPrice(hotelCost)
                : "Not selected"}
            </strong>
          </div>

          <div>
            <span>Flight Tickets</span>

            <strong>
              {selectedFlight && flightPrice > 0
                ? formatPrice(flightCost)
                : "Not selected"}
            </strong>
          </div>

          <div className="budget-total">
            <span>Total Selected Cost</span>

            <strong>
              {hasValidPrices
                ? formatPrice(totalCost)
                : "Pending selection"}
            </strong>
          </div>

          {hasValidPrices && budget > 0 && (
            <div
              className={
                remainingBudget >= 0
                  ? "budget-remaining"
                  : "budget-warning"
              }
            >
              <span>
                {remainingBudget >= 0
                  ? "Remaining Budget"
                  : "Over Budget"}
              </span>

              <strong>
                {formatPrice(Math.abs(remainingBudget))}
              </strong>
            </div>
          )}

        </div>

        <p className="budget-disclaimer">
          Costs are calculated using the selected hotel and
          flight prices received from the available data.
          Other expenses are not included.
        </p>

      </section>

      {/* ACTION BUTTONS */}

      <div className="arrangements-actions">

        <button
          className="back-button"
          onClick={onBack}
        >
          ← Back
        </button>

        <button
          className="confirm-button"
          disabled={!hasValidPrices}
          onClick={() =>
            onConfirm?.({
              hotel: selectedHotel,
              flight: selectedFlight,
              hotelCost,
              flightCost,
              totalCost,
              remainingBudget,
            })
          }
        >
          Confirm Arrangements →
        </button>

      </div>

    </div>
  );
}

export default SmartTravelArrangements;
