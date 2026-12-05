
import React from "react";
import "./DestinationDiscovery.css";

const discoverySections = [
  {
    title: "Sightseeing & Attractions",
    subtitle: "Places worth exploring",
    items: [
      {
        name: "Scenic Viewpoints",
        description: "Enjoy beautiful landscapes and panoramic views.",
        image:
          "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=800",
        tag: "Nature",
      },
      {
        name: "Waterfalls",
        description: "Discover peaceful waterfalls and refreshing surroundings.",
        image:
          "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=800",
        tag: "Adventure",
      },
      {
        name: "Heritage Attractions",
        description: "Explore historic places and local culture.",
        image:
          "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=800",
        tag: "Culture",
      },
    ],
  },
  {
    title: "Local Food Experiences",
    subtitle: "Discover flavours during your journey",
    items: [
      {
        name: "Traditional Local Cuisine",
        description: "Try dishes that reflect the region's food culture.",
        image:
          "https://images.unsplash.com/photo-1547592180-85f173990554?w=800",
        tag: "Local food",
      },
      {
        name: "Street Food",
        description: "Explore popular street food and local snacks.",
        image:
          "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800",
        tag: "Food",
      },
      {
        name: "Cafes & Desserts",
        description: "Take a break and enjoy coffee and sweet treats.",
        image:
          "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800",
        tag: "Cafe",
      },
    ],
  },
  {
    title: "Dining & Restaurants",
    subtitle: "Ideas for your food stops",
    items: [
      {
        name: "Family Dining",
        description: "A comfortable dining experience for your group.",
        image:
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
        tag: "Restaurant",
      },
      {
        name: "Outdoor Dining",
        description: "Enjoy a meal in a relaxed outdoor setting.",
        image:
          "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800",
        tag: "Dining",
      },
      {
        name: "Local Food Spots",
        description: "Explore places to experience regional flavours.",
        image:
          "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800",
        tag: "Local favourite",
      },
    ],
  },
];

export default function DestinationDiscovery({
  requirements = {},
  onBack,
  onContinue,
}) {
  const destination = requirements.destination || "Your Destination";

  return (
    <main className="discovery-page">
      <section className="discovery-hero">
        <img
          src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1800"
          alt="Beautiful travel landscape"
        />
        <div className="discovery-hero-overlay">
          <p>VOYAGE AI • DESTINATION GUIDE</p>
          <h1>Discover {destination}</h1>
          <span>
            Explore attractions, food experiences and places to enjoy during
            your trip.
          </span>
        </div>
      </section>

      <section className="discovery-intro">
        <p className="discovery-eyebrow">EXPLORE MORE</p>
        <h2>Make Every Moment Memorable</h2>
        <p>
          Get inspired by sightseeing, local flavours and dining experiences
          for your journey.
        </p>
      </section>

      {discoverySections.map((section) => (
        <section className="discovery-section" key={section.title}>
          <div className="discovery-section-heading">
            <div>
              <p>{section.subtitle}</p>
              <h2>{section.title}</h2>
            </div>
            <span>{section.items.length} ideas</span>
          </div>

          <div className="discovery-grid">
            {section.items.map((item) => (
              <article className="discovery-card" key={item.name}>
                <img src={item.image} alt={item.name} />
                <div className="discovery-card-content">
                  <span>{item.tag}</span>
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}

      <section className="discovery-note">
        <span>✦</span>
        <div>
          <h3>Your journey, your choices</h3>
          <p>
            These are general travel inspirations. Destination-specific
            attractions, verified restaurant names, ratings and live details
            will be connected through backend APIs.
          </p>
        </div>
      </section>

      <div className="discovery-actions">
        <button className="discovery-back" onClick={onBack}>
          ← Back
        </button>
        <button
          className="discovery-continue"
          onClick={() => onContinue?.()}
        >
          Continue →
        </button>
      </div>
    </main>
  );
}
