import {
  CheckCircle,
  Heart,
  Shield,
  Sparkles,
  Target,
  ThumbsUp,
  Users,
} from "lucide-react";

const values = [
  {
    icon: Shield,
    title: "Honest Reviews",
    text: "Real usage insights",
  },
  {
    icon: CheckCircle,
    title: "Detailed Comparisons",
    text: "Side-by-side analysis",
  },
  {
    icon: ThumbsUp,
    title: "Trusted Recommendations",
    text: "Handpicked products",
  },
  {
    icon: Sparkles,
    title: "Better Decisions",
    text: "Save time and money",
  },
];

const statistics = [
  {
    icon: Users,
    value: "50K+",
    label: "Monthly shoppers",
  },
  {
    icon: CheckCircle,
    value: "500+",
    label: "Products reviewed",
  },
  {
    icon: Heart,
    value: "98%",
    label: "Happy users",
  },
];

function About() {
  return (
    <main className="about-page">
      <section className="about-intro">
        <div className="about-copy">
          <h1>About HikBasket</h1>

          <h2>We help you choose better.</h2>

          <p>
            HikBasket is a product discovery and review platform created
            to help people choose the right products with confidence.
          </p>

          <p>
            We research, compare and review products so you can save time,
            money and make better decisions.
          </p>

          <h3>Our Values</h3>

          <div className="about-values-grid">
            {values.map((value) => {
              const ValueIcon = value.icon;

              return (
                <article className="about-value-card" key={value.title}>
                  <ValueIcon size={24} />
                  <h4>{value.title}</h4>
                  <p>{value.text}</p>
                </article>
              );
            })}
          </div>

          <div className="about-mission-card">
            <div>
              <h3>Our Mission</h3>
              <p>
                To make online shopping simple, transparent and
                trustworthy for everyone.
              </p>
            </div>

            <Target size={42} />
          </div>
        </div>

        <div className="about-image-panel">
          <img
            src="https://images.unsplash.com/photo-1607083206968-13611e3d76db?auto=format&fit=crop&w=1200&q=90"
            alt="Shopping sale concept"
          />
        </div>
      </section>

      <section className="about-trust-section">
        <h2>Trusted by shoppers</h2>

        <div className="about-stats-grid">
          {statistics.map((statistic) => {
            const StatisticIcon = statistic.icon;

            return (
              <article className="about-stat-card" key={statistic.label}>
                <StatisticIcon size={27} />
                <strong>{statistic.value}</strong>
                <p>{statistic.label}</p>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}

export default About;