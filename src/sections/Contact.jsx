import { useState } from "react";
import emailjs from "@emailjs/browser";
import Alert from "../components/Alert";
import { Particles } from "../components/Particles";
import Reveal from "../components/Reveal";
import { mySocials } from "../constants";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertType, setAlertType] = useState("success");
  const [alertMessage, setAlertMessage] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const showAlertMessage = (type, message) => {
    setAlertType(type);
    setAlertMessage(message);
    setShowAlert(true);
    setTimeout(() => {
      setShowAlert(false);
    }, 5000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          name: formData.name,
          email: formData.email,
          message: formData.message,
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );
      setIsLoading(false);
      setFormData({ name: "", email: "", message: "" });
      showAlertMessage("success", "Your message has been sent!");
    } catch (error) {
      setIsLoading(false);
      console.log(error);
      showAlertMessage("danger", "Something went wrong!");
    }
  };

  return (
    <section className="relative flex items-center c-space section-spacing">
      <Particles
        className="absolute inset-0 -z-50"
        quantity={100}
        ease={80}
        color={"#ffffff"}
        refresh
      />
      {showAlert && <Alert type={alertType} text={alertMessage} />}
      <div className="contact-layout">
        <Reveal className="contact-intro">
          <p className="contact-intro__eyebrow">LET&apos;S BUILD SOMETHING</p>
          <h2 className="text-heading">Let&apos;s talk engineering.</h2>
          <p className="contact-intro__copy">
            Whether you&apos;re looking to collaborate on mechanical design, CAD
            modelling, or engineering projects, I&apos;d be glad to hear from you.
          </p>
          <a className="contact-intro__email" href="mailto:vishesh2623@gmail.com">
            vishesh2623@gmail.com <span aria-hidden="true">↗</span>
          </a>
          <div className="contact-intro__links">
            {mySocials.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target={social.name === "Email" ? undefined : "_blank"}
                rel={social.name === "Email" ? undefined : "noreferrer"}
              >
                {social.name} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
          <a
            className="contact-intro__resume"
            href="/assets/projects/final_resume.pdf"
            download="final_resume.pdf"
          >
            Download resume <span aria-hidden="true">↓</span>
          </a>
        </Reveal>

        <div className="contact-form-card">
          <Reveal as="form" className="w-full" onSubmit={handleSubmit}>
            <div className="mb-5">
              <label htmlFor="name" className="field-label">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                className="field-input field-input-focus"
                placeholder="Enter your name"
                autoComplete="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-5">
              <label htmlFor="email" className="field-label">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="field-input field-input-focus"
                placeholder="Enter your email"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="mb-5">
              <label htmlFor="message" className="field-label">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows="4"
                className="field-input field-input-focus"
                placeholder="Share a little about your project..."
                autoComplete="off"
                value={formData.message}
                onChange={handleChange}
                required
              />
            </div>
            <button
              type="submit"
              className="contact-submit"
              disabled={isLoading}
            >
              {!isLoading ? "Send message" : "Sending..."}
              {!isLoading && <span aria-hidden="true">↗</span>}
            </button>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default Contact;