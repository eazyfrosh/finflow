"use client";

import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { Reveal, SectionHeading } from "./reveal";

const faqs = [
  {
    q: "Is FinFlow Studio for creating real financial documents?",
    a: "No. FinFlow Studio is strictly for UI/UX demonstrations, software testing, and education. Every document is fictional, uses made-up brands and data, and carries a visible 'fictional document' notice. It does not connect to, imitate, or recreate any real financial institution or service.",
  },
  {
    q: "What document types can I create?",
    a: "Six types: payment confirmations, crypto transfers, wallet receipts, invoices, deposit confirmations, and withdrawal confirmations. Each is fully customizable with your own fictional brand, colors, and content.",
  },
  {
    q: "Can I export my documents?",
    a: "Yes. You can export any document as a high-resolution PNG or a print-ready PDF with a single click. Exports happen entirely in your browser.",
  },
  {
    q: "Do I need to sign in to try it?",
    a: "You can play with the interactive live preview on this page without an account. To save projects, upload logos, and export, create a free account — no credit card required.",
  },
  {
    q: "Where is my data stored?",
    a: "When Firebase is configured, projects sync to your account. Otherwise the app runs in a local demo mode and stores your work in your browser. Either way, all data is fictional.",
  },
  {
    q: "Can I use my own logo and branding?",
    a: "Absolutely — upload a fictional logo, pick from six themes, set custom accent colors, and choose your typography. Just keep all branding fictional and non-infringing.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="relative py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="FAQ"
          title="Frequently asked questions"
          description="Everything you need to know about creating fictional documents responsibly."
        />
        <Reveal>
          <div className="mt-12 rounded-2xl border border-border bg-card px-6">
            <Accordion type="single">
              {faqs.map((f, i) => (
                <AccordionItem key={i} value={`item-${i}`}>
                  <AccordionTrigger>{f.q}</AccordionTrigger>
                  <AccordionContent>
                    <p className="text-sm leading-relaxed">{f.a}</p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
