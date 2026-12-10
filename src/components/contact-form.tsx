"use client";

import { useState, type FormEvent } from "react";
import { Check, Copy, Mail } from "lucide-react";
import { SITE_NAME, SUPPORT_EMAIL } from "@/lib/site";
import { tools } from "@/lib/tools";

const topics = [
  "General question",
  "Report a wrong result",
  "Suggest a new tool",
  "Privacy question",
  "Accessibility problem",
];

/**
 * Builds an email and opens it in the visitor's own email app (mailto:).
 * The site has no server, so nothing is sent from this page.
 */
export function ContactForm() {
  const [topic, setTopic] = useState(topics[0]);
  const [tool, setTool] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = `[${SITE_NAME}] ${topic}${tool ? `: ${tool}` : ""}`;
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="contact-form-row">
        <label>
          <span>What is it about?</span>
          <select value={topic} onChange={(event) => setTopic(event.target.value)}>
            {topics.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label>
          <span>Which tool? <em>Optional</em></span>
          <select value={tool} onChange={(event) => setTool(event.target.value)}>
            <option value="">Not about a specific tool</option>
            {tools.map((item) => <option key={item.slug}>{item.name}</option>)}
          </select>
        </label>
      </div>
      <label>
        <span>Your message</span>
        <textarea
          rows={6}
          required
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={topic === "Report a wrong result" ? "The numbers you entered, the result you got, and the result you expected." : "Write your message here."}
        />
      </label>
      <div className="contact-form-actions">
        <button className="primary-button" type="submit"><Mail size={17} /> Open in my email app</button>
        <button className="secondary-button" type="button" onClick={copyEmail}>
          {copied ? <><Check size={17} /> Copied</> : <><Copy size={17} /> Copy email address</>}
        </button>
      </div>
      <p className="contact-form-note">This opens your own email app with the message filled in, ready for you to send. Nothing is sent from this page.</p>
    </form>
  );
}
