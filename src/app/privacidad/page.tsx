import Link from "next/link";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { getLocale } from "@/lib/locale";

type Section = { title: string; items: string[] };
type Policy = {
  title: string;
  updated: string;
  intro: string;
  sections: Section[];
};

const policy: Policy = {
  title: "Privacy policy",
  updated: "Last updated: December 2026",
  intro:
    "This policy explains how EDEN processes the personal data of people who use the platform (administrators, employees and members), in line with Regulation (EU) 2016/679 (GDPR).",
  sections: [
    {
      title: "1. Data controller",
      items: ["Owner: EDEN SaaS"],
    },
    {
      title: "2. Data we process",
      items: [
        "Account: full name, email, username, role and password (stored encrypted, never in readable text).",
        "Work activity: shifts, clock-in and clock-out records and related platform usage.",
        "Club management: member, sales and inventory data entered by the club.",
        "Technical data: login session, selected language and security logs required to operate the service.",
      ],
    },
    {
      title: "3. Purposes and legal basis",
      items: [
        "Managing access and user accounts: performance of the relationship with the club (Art. 6(1)(b) GDPR).",
        "Organising shifts and recording working hours: legal obligation (Art. 6(1)(c) GDPR).",
        "Managing members, sales and inventory: legitimate interest and performance of the relationship with members (Art. 6(1)(b) and (f) GDPR).",
        "Service security and prevention of unauthorised access: legitimate interest (Art. 6(1)(f) GDPR).",
      ],
    },
    {
      title: "4. Recipients and processors",
      items: [
        "Supabase: database hosting and authentication.",
        "Vercel: hosting and running of the web application.",
        "We do not sell personal data or share it with third parties unless legally required.",
        "If a provider processes data outside the European Economic Area, appropriate safeguards such as standard contractual clauses apply.",
      ],
    },
    {
      title: "5. Retention",
      items: [
        "Account data is kept while the person has a relationship with the club.",
        "Working-time records are kept for 4 years, as required by labour law.",
        "After that, data is blocked and deleted once it is no longer needed to address possible liabilities.",
      ],
    },
    {
      title: "6. Invitations",
      items: [
        "Invitations are sent as a personal link valid for 24 hours. The link only creates the invited person's account and stops working once used or expired.",
      ],
    },
    {
      title: "7. Your rights",
      items: [
        "You may exercise your rights of access, rectification, erasure, objection, restriction and portability by contacting your club administrator.",
        "If you believe your rights have not been respected, you may lodge a complaint with your data protection authority (in Spain, the AEPD: www.aepd.es).",
      ],
    },
    {
      title: "8. Security",
      items: [
        "We apply reasonable technical and organisational measures: encrypted connections (HTTPS), encrypted passwords, role-based access control and separation of each club's data.",
      ],
    },
  ],
};

export default async function PrivacidadPage() {
  const locale = await getLocale();

  return (
    <main className="relative min-h-screen bg-[#080808] px-6 py-16 text-[#f2ecdc]">
      <div className="absolute right-6 top-6">
        <LanguageSwitcher locale={locale} />
      </div>
      <article className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="text-sm font-semibold text-[#d7ad45] hover:text-[#f2d879]"
        >
          EDEN
        </Link>
        <h1 className="mt-8 text-4xl font-semibold">{policy.title}</h1>
        <p className="mt-2 text-sm text-[#8f8672]">{policy.updated}</p>
        <p className="mt-6 leading-8 text-[#b7ad98]">{policy.intro}</p>
        {policy.sections.map((section) => (
          <section key={section.title} className="mt-8">
            <h2 className="text-xl font-semibold text-[#d7ad45]">
              {section.title}
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-6 leading-7 text-[#b7ad98]">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
      </article>
    </main>
  );
}
