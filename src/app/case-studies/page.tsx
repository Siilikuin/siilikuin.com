import type { Metadata } from "next";
import Link from "next/link";
import CTASection from "../../components/CTASection";

export const metadata: Metadata = {
  title: "Case Studies",
};

export default function CaseStudiesPage() {
  return (
    <>
      <main className="px-8 md:px-12 py-16 max-w-7xl mx-auto relative z-10 mt-20">
        <section className="mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-fg-violet mb-6">
            Case Studies
          </h1>
          <p className="text-lg md:text-xl text-fg-gray max-w-3xl">
            How things I&apos;ve built actually turned out, with measurements.
          </p>
        </section>

        <section className="mb-20">
          <article className="bg-bg-white rounded-xl shadow-sm">
            <Link href="https://taskusanakirja.com/docs/fast/" className="block p-8 md:p-10">
              <h2 className="text-2xl md:text-3xl font-bold text-fg-violet mb-3">
                How fast is Taskusanakirja?
              </h2>
              <p className="text-sm md:text-base text-fg-gray mb-4">
                Searching 24.5 million Finnish word forms on every keystroke, in a typical 56 microseconds, from an
                index of 9.6 MB. What was measured, what it was compared with, and where it loses.
              </p>
              <span className="text-fg-seafoam font-medium">Read it on taskusanakirja.com →</span>
            </Link>
          </article>
        </section>

        <CTASection />
      </main>
    </>
  );
}
