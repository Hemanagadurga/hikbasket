import { useState } from "react";
import { Mail, MapPin, Clock, Send } from "lucide-react";

import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaLinkedinIn,
} from "react-icons/fa";

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    alert("✅ Thank you! Your message has been sent.");

    setForm({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  return (
    <main className="contact-page">

      <section className="contact-hero">
        <h1>Contact HikBasket</h1>

        <p>
          We'd love to hear from you. Whether it's a question,
          suggestion or business enquiry, we're always happy to help.
        </p>
      </section>

      <section className="contact-content">

        <div className="contact-info">

          <div className="info-card">
            <Mail size={24} />
            <h3>Email</h3>
            <p>support@hikbasket.com</p>
          </div>

          <div className="info-card">
            <MapPin size={24} />
            <h3>Location</h3>
            <p>Andhra Pradesh, India</p>
          </div>

          <div className="info-card">
            <Clock size={24} />
            <h3>Working Hours</h3>
            <p>Monday - Saturday</p>
            <p>9:00 AM - 6:00 PM</p>
          </div>

          <div className="social-icons">
            <a href="#"><FaInstagram /></a>
            <a href="#"><FaFacebookF /></a>
            <a href="#"><FaYoutube /></a>
            <a href="#"><FaLinkedinIn /></a>
          </div>

        </div>

        <form className="contact-form" onSubmit={handleSubmit}>

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="subject"
            placeholder="Subject"
            value={form.subject}
            onChange={handleChange}
            required
          />

          <textarea
            rows="7"
            name="message"
            placeholder="Write your message..."
            value={form.message}
            onChange={handleChange}
            required
          />

          <button type="submit">
            <Send size={18} />
            Send Message
          </button>

        </form>

      </section>

      <section className="faq-section">

        <h2>Frequently Asked Questions</h2>

        <div className="faq-grid">

          <div className="faq-card">
            <h3>How do you review products?</h3>

            <p>
              We compare specifications, research features,
              study customer feedback and create unbiased reviews.
            </p>
          </div>

          <div className="faq-card">
            <h3>Do you sell products?</h3>

            <p>
              No. HikBasket only recommends products and
              redirects users to trusted online stores.
            </p>
          </div>

          <div className="faq-card">
            <h3>Can I advertise my products?</h3>

            <p>
              Yes. Please contact us using the business email.
            </p>
          </div>

        </div>

      </section>

    </main>
  );
}

export default Contact;