import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useContent } from "@/lib/content";
import { API } from "@/lib/site";
import { Seo, breadcrumbs } from "@/components/Seo";
import { Reveal, MaskLine, PageFade } from "@/components/Motion";

const fmtError = (d) => (typeof d === "string" ? d : Array.isArray(d) ? d.map((e) => e?.msg).filter(Boolean).join(" ") : "Something went wrong. Please try again.");

function Field({ id, label, required, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="field-label">{label}{required && <span className="text-bordeaux"> *</span>}</label>
      {children}
    </div>
  );
}

function EnquiryForm({ version }) {
  const [params] = useSearchParams();
  const started = useRef(Date.now());
  const [state, setState] = useState({ status: "idle", error: "", reference: "" });
  const [form, setForm] = useState({ name: "", email: "", phone: "", country: "", preferred_contact: "email", subject: params.get("subject") || "The Ichthys", message: "", consent: false, website: "" });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.consent) return setState({ status: "error", error: "Please acknowledge the Privacy Policy to send your enquiry.", reference: "" });
    setState({ status: "sending", error: "", reference: "" });
    try {
      const res = await fetch(`${API}/enquiries`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, consent_version: version, elapsed_ms: Date.now() - started.current }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(fmtError(data?.detail));
      setState({ status: "sent", error: "", reference: data?.reference || "" });
    } catch (err) {
      setState({ status: "error", error: err.message || "Unable to send. Please try again.", reference: "" });
    }
  };

  if (state.status === "sent") {
    return (
      <div className="border border-hairline p-10" role="status" data-testid="enquiry-success">
        <p className="eyebrow mb-6">Received</p>
        <p className="font-display text-3xl font-light italic">Thank you. Your enquiry has been received.</p>
        <p className="body-copy mt-6">Reference <span className="text-bordeaux" data-testid="enquiry-reference">{state.reference}</span>. We will be in touch with discretion.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-8 sm:grid-cols-2" data-testid="enquiry-form">
      <Field id="name" label="Name" required><input id="name" className="field" autoComplete="name" required minLength={2} maxLength={120} value={form.name} onChange={set("name")} data-testid="enquiry-name" /></Field>
      <Field id="email" label="Email" required><input id="email" type="email" className="field" autoComplete="email" required value={form.email} onChange={set("email")} data-testid="enquiry-email" /></Field>
      <Field id="phone" label="Telephone (optional)"><input id="phone" type="tel" className="field" autoComplete="tel" maxLength={40} value={form.phone} onChange={set("phone")} data-testid="enquiry-phone" /></Field>
      <Field id="country" label="Country (optional)"><input id="country" className="field" autoComplete="country-name" maxLength={80} value={form.country} onChange={set("country")} data-testid="enquiry-country" /></Field>
      <Field id="preferred" label="Preferred contact">
        <select id="preferred" className="field" value={form.preferred_contact} onChange={set("preferred_contact")} data-testid="enquiry-preferred">
          <option value="email">Email</option>
          <option value="phone">Telephone</option>
        </select>
      </Field>
      <Field id="subject" label="Subject"><input id="subject" className="field" maxLength={120} value={form.subject} onChange={set("subject")} data-testid="enquiry-subject" /></Field>
      <div className="sm:col-span-2">
        <Field id="message" label="Your message" required><textarea id="message" rows={5} className="field resize-none" required minLength={10} maxLength={4000} value={form.message} onChange={set("message")} data-testid="enquiry-message" /></Field>
      </div>
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
      </div>
      <label htmlFor="consent" className="flex items-start gap-4 text-sm leading-relaxed sm:col-span-2">
        <input id="consent" type="checkbox" className="mt-1 h-4 w-4 accent-[#651C32]" checked={form.consent} onChange={set("consent")} data-testid="enquiry-consent" />
        <span>I have read the <Link to="/terms-of-service#privacy" className="underline underline-offset-4 hover:text-bordeaux">Privacy Policy</Link> and agree that Maison Zair may use these details to respond to my enquiry.</span>
      </label>
      <div className="flex flex-col gap-4 sm:col-span-2">
        <p aria-live="polite" className="text-sm text-bordeaux" data-testid="enquiry-error">{state.error}</p>
        <button type="submit" className="btn-maison self-start" disabled={state.status === "sending"} data-testid="enquiry-submit">
          {state.status === "sending" ? "Sending…" : "Send Private Enquiry"}
        </button>
      </div>
    </form>
  );
}

export default function Contact() {
  const { content } = useContent();
  const c = content.contact;
  const show = (v) => v && !v.startsWith("[");
  return (
    <PageFade>
      <Seo page="contact" path="/contact" jsonLd={[breadcrumbs([{ name: "Contact", path: "/contact" }])]} />
      <div className="shell grid gap-16 pb-28 pt-36 lg:grid-cols-12 lg:pt-48">
        <div className="lg:col-span-5">
          <p className="eyebrow mb-8">Private Enquiry</p>
          <h1 className="font-display text-[clamp(3rem,7vw,6.5rem)] font-light leading-[0.92]">
            <MaskLine>In</MaskLine>
            <MaskLine delay={0.12} className="italic">confidence</MaskLine>
          </h1>
          <Reveal delay={0.3}><p className="lede mt-10 text-ink/85">{c.intro}</p></Reveal>
          <Reveal delay={0.4} className="mt-12 space-y-3 text-sm">
            {show(c.email) && <p><a href={`mailto:${c.email}`} className="hover:text-bordeaux" data-testid="contact-email">{c.email}</a></p>}
            {show(c.phone) && <p><a href={`tel:${c.phone}`} className="hover:text-bordeaux">{c.phone}</a></p>}
            {show(c.responseNote) && <p className="text-stone">{c.responseNote}</p>}
          </Reveal>
        </div>
        <div className="relative lg:col-span-6 lg:col-start-7 lg:pt-6">
          <EnquiryForm version={content.legal.version} />
        </div>
      </div>
    </PageFade>
  );
}
