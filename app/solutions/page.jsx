import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "Solutions",
  description: "See how our solution integrates into your website.",
};

const steps = [
  { title: "1. Connect", text: "Ek script ya API key add karein." },
  { title: "2. Customize", text: "Apne brand ke hisaab se look set karein." },
  { title: "3. Go live", text: "Deploy karein, bas itna hi." },
];

export default function SolutionsPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      {/* Hero */}
      <section className="mb-12 text-center">
        <h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-5xl">
          Apni website mein seamlessly integrate karein
        </h1>
        <p className="text-lg text-gray-500">
          Dekhiye hamara solution aapki website par kaisa dikhega.
        </p>
      </section>

      {/* Browser mockup with screenshot */}
      <section>
        <a href="https://mockup-tshirt-design.vercel.app" className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl shadow-black/10">
          <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-100 px-4 py-2.5">
            <span className="h-3 w-3 rounded-full bg-red-400" />
            <span className="h-3 w-3 rounded-full bg-yellow-400" />
            <span className="h-3 w-3 rounded-full bg-green-400" />
            <div
              className="ml-3 flex-1 rounded-md bg-white px-3 py-1 text-xs text-gray-400"
            >
              https://mockup-tshirt-design.vercel.app
            </div>
          </div>
          <Image
            src="/solutions/mockup-tshirt-design.png"
            alt="Client website with our solution integrated"
            width={1440}
            height={900}
            priority
            className="block h-auto w-full"
          />
        </a>
      </section>

      {/* Steps */}
      <section className="my-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((step) => (
          <div
            key={step.title}
            className="rounded-xl border border-gray-100 p-6 transition hover:shadow-md"
          >
            <h3 className="mb-2 text-lg font-semibold">{step.title}</h3>
            <p className="text-gray-500">{step.text}</p>
          </div>
        ))}
      </section>

      {/* CTA */}
      <section className="text-center">
        <Link
          href="/contact"
          className="inline-block rounded-lg bg-gray-900 px-8 py-3.5 font-semibold text-white transition hover:bg-gray-700"
        >
          Demo book karein
        </Link>
      </section>
    </main>
  );
}
