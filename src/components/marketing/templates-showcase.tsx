"use client";

import { motion } from "framer-motion";
import { DocumentPreview } from "@/components/document/document-preview";
import { Reveal, SectionHeading } from "./reveal";
import { createDefaultDocument } from "@/lib/document-defaults";
import { DOCUMENT_TYPES, DOCUMENT_THEMES } from "@/lib/constants";
import { PRESET_SAMPLES } from "@/lib/document-defaults";

const showcase = DOCUMENT_TYPES.map((meta, i) => {
  const base = createDefaultDocument(meta.type);
  return {
    meta,
    data: {
      ...base,
      ...PRESET_SAMPLES[meta.type],
      documentType: meta.type,
      theme: DOCUMENT_THEMES[i % DOCUMENT_THEMES.length],
      accentColor: DOCUMENT_THEMES[i % DOCUMENT_THEMES.length].accent,
    },
  };
});

export function TemplatesShowcase() {
  return (
    <section id="templates" className="relative py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Template gallery"
          title={
            <>
              Six document types,{" "}
              <span className="gradient-text">endless variations</span>
            </>
          }
          description="Start from a professionally designed template and make it yours in seconds."
        />

        <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {showcase.map((item, i) => (
            <Reveal key={item.meta.type} delay={(i % 3) * 0.08}>
              <motion.div
                whileHover={{ y: -8 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="group"
              >
                <div className="mb-4 flex scale-90 justify-center transition-transform group-hover:scale-95">
                  <DocumentPreview data={item.data} />
                </div>
                <div className="text-center">
                  <h3 className="font-semibold">{item.meta.label}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.meta.description}
                  </p>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
