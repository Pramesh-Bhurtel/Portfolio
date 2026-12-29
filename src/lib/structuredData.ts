import { person, projects, siteUrl, social } from "./content";

const me = { "@id": `${siteUrl}/#person` };
const app = (title: string, category: string, extra: object = {}) => {
  const p = projects.find((x) => x.title === title)!;
  const code = p.links.find((l) => l.label === "View code")?.href;
  const url = p.links.find((l) => l.label === "Play")?.href ?? code;
  return { "@type": "SoftwareApplication", name: p.title, description: p.text, applicationCategory: category, url, ...(code && { sameAs: code }), ...extra };
};

/** Facts for search engines and assistants. Only what the page itself says. */
const graph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage", "@id": `${siteUrl}/#page`, url: `${siteUrl}/`, name: person.name, description: person.summary,
      inLanguage: "en", isPartOf: { "@id": `${siteUrl}/#website` }, mainEntity: me,
    },
    { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: `${siteUrl}/`, name: person.name, inLanguage: "en", publisher: me },
    {
      "@type": "Person", ...me, name: person.name, url: `${siteUrl}/`, image: `${siteUrl}/opengraph-image.jpg`, description: person.summary,
      email: `mailto:${person.email}`, sameAs: social.map((s) => s.href),
      address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" },
      affiliation: { "@type": "CollegeOrUniversity", name: "Lincoln International College" },
      alumniOf: [{ "@type": "EducationalOrganization", name: "Xavier International College" }, { "@type": "EducationalOrganization", name: "Valley Public High School" }],
      knowsAbout: ["Computer Science", "Web development", "Python programming", "Cybersecurity", "Network security", "Data analytics", "Sports community management", "Digital marketing"],
      award: "1st Runner-up, Prompt War, ICT Meetup v8.0 (2026)",
    },
    app("Friday", "UtilitiesApplication", { operatingSystem: "Windows 11", author: me }),
    app("Fire Ninja", "GameApplication", { operatingSystem: "Web browser", author: me }),
    app("ViperHarmonics", "MultimediaApplication", { operatingSystem: "Web browser", author: me }),
    app("Vivaguru", "EducationalApplication", { contributor: me }),
    app("NetGuard IDPS", "SecurityApplication", { contributor: me }),
  ],
};
export const structuredData = JSON.stringify(graph).replace(/</g, "\\u003c");
