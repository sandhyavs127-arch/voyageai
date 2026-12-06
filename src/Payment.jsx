
import React, { useState } from "react";
import "./Payment.css";

export default function Payment({
  requirements = {},
  arrangements = {},
  onBack,
  onPaymentComplete,
}) {
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [selectedBank, setSelectedBank] = useState("SBI");
  const [paymentStatus, setPaymentStatus] = useState("");

  const getPrice = (value) => {
    if (typeof value === "number") return value;
    return Number(String(value || "").replace(/[₹,\s]/g, "")) || 0;
  };

  const hotel = arrangements.selectedHotel;
  const flight = arrangements.selectedFlight;

  const hotelPrice = getPrice(
    hotel?.pricePerNight ?? hotel?.price
  );

  const flightPrice = getPrice(
    flight?.pricePerPerson ?? flight?.price
  );

  const duration =
    Number(String(requirements.duration || "4").match(/\d+/)?.[0]) || 4;

  const travellers =
    Number(String(requirements.travellers || "2").match(/\d+/)?.[0]) || 2;

  const totalAmount =
    hotelPrice * duration + flightPrice * travellers;

  const handlePayment = () => {
    setPaymentStatus(
      "Demo payment selected. Connect a payment gateway to process real payments."
    );
  };

  return (
    <div className="payment-page">
      <div className="payment-container">

        <button className="payment-back" onClick={onBack}>
          ← Back to Arrangements
        </button>

        <div className="payment-header">
          <h1>Complete Your Payment</h1>
          <p>You're one step closer to your Goa adventure!</p>
        </div>

        <div className="payment-grid">

          <div className="payment-card">
            <h2>Booking Summary</h2>

            <div className="payment-detail">
              <span>Destination</span>
              <strong>{requirements.destination || "Goa"}</strong>
            </div>

            <div className="payment-detail">
              <span>Travellers</span>
              <strong>{travellers} People</strong>
            </div>

            <div className="payment-detail">
              <span>Hotel</span>
              <strong>{hotel?.name || hotel?.hotelName || "Selected Hotel"}</strong>
            </div>

            <div className="payment-detail">
              <span>Flight</span>
              <strong>
                {flight?.airline || flight?.name || "Selected Flight"}
              </strong>
            </div>

            <div className="payment-total">
              <span>Total Amount</span>
              <h2>
                ₹{totalAmount.toLocaleString("en-IN")}
              </h2>
            </div>
          </div>

          <div className="payment-card">
            <h2>Choose Payment Method</h2>

            <div className="payment-methods">

              {["UPI", "Card", "Net Banking", "Wallet"].map((method) => (
                <button
                  key={method}
                  className={`payment-option ${
                    paymentMethod === method ? "active" : ""
                  }`}
                  onClick={() => setPaymentMethod(method)}
                >
                  {method === "UPI" && "📱"}
                  {method === "Card" && "💳"}
                  {method === "Net Banking" && "🏦"}
                  {method === "Wallet" && "👛"}
                  {" "}{method}
                </button>
              ))}

            </div>

            {paymentMethod === "UPI" && (
              <div className="payment-input-section">
                <label>UPI ID</label>
                <input placeholder="example@upi" />
              </div>
            )}

            {paymentMethod === "Card" && (
              <div className="payment-input-section">
                <label>Card Number</label>
                <input placeholder="Enter card number" />
                <label>Cardholder Name</label>
                <input placeholder="Name on card" />
                <div className="payment-card-row">
                  <input placeholder="MM/YY" />
                  <input placeholder="CVV" type="password" />
                </div>
              </div>
            )}

            {paymentMethod === "Net Banking" && (
              <div className="payment-input-section">
                <label>Select Your Bank</label>
                <select
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                >
                  <option value="SBI">State Bank of India</option>
                  <option value="HDFC">HDFC Bank</option>
                  <option value="ICICI">ICICI Bank</option>
                  <option value="Axis">Axis Bank</option>
                  <option value="Kotak">Kotak Mahindra Bank</option>
                  <option value="Canara">Canara Bank</option>
                  <option value="Indian Bank">Indian Bank</option>
                </select>
              </div>
            )}

            {paymentMethod === "Wallet" && (
              <div className="payment-input-section">
                <label>Select Wallet</label>
                <select>
                  <option>Paytm</option>
                  <option>Amazon Pay</option>
                  <option>PhonePe</option>
                </select>
              </div>
            )}

            <button
              className="pay-button"
              onClick={handlePayment}
              disabled={totalAmount <= 0}
            >
              Pay ₹{totalAmount.toLocaleString("en-IN")}
            </button>

            {paymentStatus && (
              <p className="payment-message">{paymentStatus}</p>
            )}

            <p className="payment-security">
              🔒 Secure demo payment interface
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
