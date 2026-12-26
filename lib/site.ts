export const site = {
  name: "School Shaik",
  legalName: "School Shaik Private Limited",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://example.com",
  description:
    "School Shaik Private Limited is an India-headquartered software consultancy building web apps, SaaS products, agentic AI and automation for clients globally.",
  whatsappDisplay: "+91 83283 17811",
};

const DEFAULT_WHATSAPP_NUMBER = "918328317811";

export function whatsappLink(message = "Hello School Shaik, I would like to discuss a project.") {
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
