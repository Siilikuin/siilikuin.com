import type { Metadata } from "next";
import Link from "next/link";
import { MINISIGN_PUBLIC_KEY, TASKUSANAKIRJA_URL } from "../../lib/site";
import CTASection from "../../components/CTASection";

const FEATURES = [
  "Searches on every keystroke",
  "240,000 headwords, 24.5 million word forms",
  "Finds the base word from any inflected form",
  "Works on phones, and offline",
];

const TECH_STACK = [
  "Rust",
  "Finite state transducers (for the search index)",
  "WebAssembly (for the browser version)",
  "Static files on Cloudflare, no server",
];

const OPEN_SOURCE = [
  {
    name: "Selkouutiset Archive",
    href: "https://github.com/hiAndrewQuinn/selkouutiset-archive",
    description: "A daily archive of Yle's news in easy Finnish, by date, with English translations.",
  },
  {
    name: "audio2anki",
    href: "https://github.com/hiAndrewQuinn/audio2anki",
    description: "Turns MP3 files and their Whisper-generated subtitles into Anki flashcards.",
  },
  {
    name: "finyap",
    href: "https://github.com/hiAndrewQuinn/finyap",
    description: "Learn Finnish by writing Finnish. With guardrails, of course.",
  },
  {
    name: "shell-bling-ubuntu",
    href: "https://github.com/hiAndrewQuinn/shell-bling-ubuntu",
    description: "Scripts that make the shell of a fresh Ubuntu machine nice to use.",
  },
];

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="text-xs md:text-sm text-fg-gray space-y-1">
      {items.map((item) => (
        <li key={item} className="flex items-start">
          <span className="text-fg-seafoam mr-2" aria-hidden="true">•</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export const metadata: Metadata = {
  title: "Software",
};

export default function SoftwarePage() {
  return (
    <>
      <main className="px-8 md:px-12 py-16 max-w-7xl mx-auto relative z-10 mt-20">
        <section className="mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-fg-violet mb-6">
            Software
          </h1>
          <p className="text-lg md:text-xl text-fg-gray max-w-3xl">
            Built and maintained by Siilikuin.
          </p>
        </section>

        <section className="mb-16">
          <div className="bg-bg-white rounded-xl shadow-sm p-8 md:p-10">
            <div className="flex flex-col md:flex-row items-start justify-between gap-6 mb-6">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-fg-violet mb-2">
                  Taskusanakirja
                </h2>
                <p className="text-sm md:text-base text-fg-seafoam font-medium">
                  Finnish-English dictionary for the browser and the terminal
                </p>
              </div>
              <Link
                href={TASKUSANAKIRJA_URL}
                className="bg-bg-seafoam text-fg-seafoam px-6 py-3 rounded-lg hover:opacity-90 transition-opacity font-medium"
              >
                Open it →
              </Link>
            </div>

            <p className="text-sm md:text-base text-fg-gray mb-6">
              A modern, fast Finnish-English dictionary that searches keystroke-by-keystroke. Built because existing
              options were either slow, cluttered with ads, or required a constant internet connection. Taskusanakirja
              runs right in your browser, or as a single file in your terminal. Either way it works offline, and
              it&apos;s free: no ads, no account, no tracking.
            </p>

            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <h3 className="text-sm md:text-base font-semibold text-fg-violet mb-2">Features</h3>
                <BulletList items={FEATURES} />
              </div>
              <div>
                <h3 className="text-sm md:text-base font-semibold text-fg-violet mb-2">Tech Stack</h3>
                <BulletList items={TECH_STACK} />
              </div>
              <div>
                <h3 className="text-sm md:text-base font-semibold text-fg-violet mb-2">Status</h3>
                <p>
                  <span className="inline-block px-3 py-1 bg-bg-seafoam text-fg-seafoam rounded-full text-sm font-medium">
                    Active Development
                  </span>
                </p>
                <p className="text-fg-gray mt-2 text-sm">
                  <Link href="https://taskusanakirja.com/docs/downloads/" className="underline hover:text-fg-violet transition-colors">
                    21 downloads
                  </Link>{" "}
                  for Windows, macOS, Linux, Android and more
                </p>
              </div>
            </div>

            <div id="minisign" className="mt-8 pt-6 border-t border-bg-gray">
              <h3 className="text-sm md:text-base font-semibold text-fg-violet mb-2">Verify your download</h3>
              <p className="text-sm text-fg-gray mb-2">
                Every download is signed with minisign. This is the{" "}
                <a href="/minisign.pub" className="underline hover:text-fg-violet transition-colors">public key</a>.
                Check that it matches the one on{" "}
                <Link href="https://taskusanakirja.com/docs/verification/" className="underline hover:text-fg-violet transition-colors">
                  taskusanakirja.com
                </Link>
                , which is hosted separately.
              </p>
              <code className="block text-xs md:text-sm text-fg-violet break-all">{MINISIGN_PUBLIC_KEY}</code>
            </div>
          </div>
        </section>

        <section className="mb-20">
          <h2 className="text-2xl md:text-3xl font-bold text-fg-violet mb-6">Also free, and open source</h2>
          <ul className="grid md:grid-cols-2 gap-6">
            {OPEN_SOURCE.map((project) => (
              <li key={project.name} className="bg-bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-bold text-fg-violet mb-1">
                  <Link href={project.href} className="underline hover:text-fg-seafoam transition-colors">
                    {project.name}
                  </Link>
                </h3>
                <p className="text-sm md:text-base text-fg-gray">{project.description}</p>
              </li>
            ))}
          </ul>
          <p className="text-sm md:text-base text-fg-gray mt-6">
            More at{" "}
            <Link href="https://finnish.andrew-quinn.me/" className="underline hover:text-fg-violet transition-colors">
              finnish.andrew-quinn.me
            </Link>{" "}
            and on{" "}
            <Link href="https://github.com/hiAndrewQuinn" className="underline hover:text-fg-violet transition-colors">
              GitHub
            </Link>
            .
          </p>
        </section>

        <CTASection />
      </main>
    </>
  );
}
