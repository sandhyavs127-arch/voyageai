
import React from "react";
import "./BudgetDashboard.css";

export default function BudgetDashboard({
  requirements = {},
  arrangements = {},
  onBack,
  onContinue,
}) {
  const getNumber = (value) => {
    if (typeof value === "number") return value;

    if (!value) return null;

    const parsed = Number(
      String(value).replace(/[₹,\s]/g, "")
    );

    return Number.isFinite(parsed) ? parsed : null;
  };

  const formatPrice = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN")}`;

  const budget = getNumber(requirements.budget);

  // Accept both the current and previous arrangement property names.
  const hotelCost = getNumber(
    arrangements.hotelCost ??
    arrangements.estimatedHotelCost
  );

  const flightCost = getNumber(
    arrangements.flightCost ??
    arrangements.estimatedFlightCost
  );

  const hasHotelCost = hotelCost !== null;
  const hasFlightCost = flightCost !== null;

  const hasBothCosts = hasHotelCost && hasFlightCost;

  const totalSpent = hasBothCosts
    ? hotelCost + flightCost
    : null;

  const remaining =
    budget !== null && totalSpent !== null
      ? budget - totalSpent
      : null;

  const percentage =
    budget !== null && budget > 0 && totalSpent !== null
      ? (totalSpent / budget) * 100
      : null;

  const categories = [
    {
      name: "Hotel Accommodation",
      amount: hotelCost,
      icon: "🏨",
    },
    {
      name: "Flight Tickets",
      amount: flightCost,
      icon: "✈️",
    },
  ];

  return (
    <main className="budget-dashboard">

      {/* HEADER */}

      <header className="budget-header">
        <p>VOYAGE AI • SMART BUDGET PLANNER</p>

        <h1>Manage Your Travel Budget</h1>

        <span>
          Review the selected hotel and flight costs for your
          trip to{" "}
          <strong>
            {requirements.destination || "your destination"}
          </strong>.
        </span>
      </header>

      {/* TOP SUMMARY CARDS */}

      <section className="budget-top-cards">

        <div className="budget-stat-card">
          <span>Your Total Budget</span>

          <strong>
            {budget !== null
              ? formatPrice(budget)
              : "Not provided"}
          </strong>

          <small>Your planned spending limit</small>
        </div>

        <div className="budget-stat-card">
          <span>Selected Travel Cost</span>

          <strong>
            {totalSpent !== null
              ? formatPrice(totalSpent)
              : "Awaiting prices"}
          </strong>

          <small>Hotel and flight costs</small>
        </div>

        <div className="budget-stat-card">

          <span>
            {remaining === null
              ? "Budget Status"
              : remaining >= 0
              ? "Remaining Budget"
              : "Over Budget"}
          </span>

          <strong
            className={
              remaining === null
                ? ""
                : remaining >= 0
                ? "positive-value"
                : "negative-value"
            }
          >
            {remaining !== null
              ? formatPrice(Math.abs(remaining))
              : "Not available"}
          </strong>

          <small>
            {remaining === null
              ? "Requires budget and selected prices"
              : remaining >= 0
              ? "Available after selected arrangements"
              : "Reduce costs to meet your budget"}
          </small>

        </div>

      </section>

      {/* BUDGET PROGRESS */}

      <section className="budget-progress-section">

        <div className="budget-progress-heading">
          <div>
            <p>BUDGET UTILISATION</p>
            <h2>Your Spending Overview</h2>
          </div>

          <strong>
            {percentage !== null
              ? `${percentage.toFixed(1)}%`
              : "--"}
          </strong>
        </div>

        <div className="budget-progress-track">
          <div
            className={
              remaining !== null && remaining < 0
                ? "budget-progress-fill over"
                : "budget-progress-fill"
            }
            style={{
              width:
                percentage !== null
                  ? `${Math.min(percentage, 100)}%`
                  : "0%",
            }}
          />
        </div>

        <div className="budget-progress-labels">
          <span>
            Spent:{" "}
            {totalSpent !== null
              ? formatPrice(totalSpent)
              : "Not available"}
          </span>

          <span>
            Budget:{" "}
            {budget !== null
              ? formatPrice(budget)
              : "Not provided"}
          </span>
        </div>

      </section>

      {/* EXPENSE BREAKDOWN */}

      <section className="budget-expenses-section">

        <div className="budget-section-title">
          <div>
            <p>EXPENSE BREAKDOWN</p>
            <h2>Where Your Money Goes</h2>
          </div>
        </div>

        <div className="expense-list">

          {categories.map((category) => (
            <div className="expense-row" key={category.name}>

              <div className="expense-category">
                <div className="expense-icon">
                  {category.icon}
                </div>

                <span>{category.name}</span>
              </div>

              <strong>
                {category.amount !== null
                  ? formatPrice(category.amount)
                  : "Not available"}
              </strong>

            </div>
          ))}

        </div>

      </section>

      {/* BUDGET INSIGHT */}

      <section className="budget-insight">

        <div className="insight-icon">✦</div>

        <div>

          <h3>
            {!hasBothCosts
              ? "Travel cost details are incomplete"
              : remaining === null
              ? "Your travel cost is calculated"
              : remaining >= 0
              ? "Your trip is within budget!"
              : "Your trip exceeds the planned budget"}
          </h3>

          <p>
            {!hasBothCosts
              ? "Select a hotel and flight with valid prices to calculate your total travel cost."
              : remaining === null
              ? `Your selected hotel and flight cost ${formatPrice(totalSpent)}. Add your trip budget to see the remaining amount.`
              : remaining >= 0
              ? `You have ${formatPrice(remaining)} remaining after your selected hotel and flight arrangements.`
              : `Your selected arrangements exceed your budget by ${formatPrice(Math.abs(remaining))}.`}
          </p>

        </div>

      </section>

      {/* TOTAL COST */}

      <section className="budget-total-section">

        <div>
          <span>Total Selected Travel Cost</span>

          <strong>
            {totalSpent !== null
              ? formatPrice(totalSpent)
              : "Awaiting prices"}
          </strong>
        </div>

        <div>
          <span>Budget Difference</span>

          <strong
            className={
              remaining === null
                ? ""
                : remaining >= 0
                ? "positive-value"
                : "negative-value"
            }
          >
            {remaining !== null
              ? `${remaining >= 0 ? "+" : "-"}${formatPrice(Math.abs(remaining))}`
              : "Not available"}
          </strong>
        </div>

      </section>

      {/* ACTION BUTTONS */}

      <div className="budget-actions">

        <button
          className="budget-back-button"
          onClick={onBack}
        >
          ← Back
        </button>

        <button
          className="budget-continue-button"
          disabled={!hasBothCosts}
          onClick={() =>
            onContinue?.({
              budget,
              hotelCost,
              flightCost,
              totalSpent,
              remaining,
            })
          }
        >
          Continue Your Journey →
        </button>

      </div>

      <p className="budget-disclaimer">
        This dashboard calculates costs using the selected hotel
        and flight prices. Other expenses are not included.
      </p>

    </main>
  );
}
