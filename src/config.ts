// Site configuration for Rough & Nolin Lake Services LLC.
// Single source of truth for business details. Markup uses {{placeholder}}
// tokens ({{phoneDisplay}}, {{email}}, ...) that the build replaces from
// this file; page authors never hard-code phone, email, or Facebook URL.

export interface NavItem {
  label: string;
  href: string;
  children?: NavItem[];
}

export interface Lake {
  name: string;
  counties: string[];
  communities: string[];
}

export const siteConfig = {
  businessName: "Rough & Nolin Lake Services LLC",
  ownerName: "Dylan Mahurin",
  phoneDisplay: "270.200.0551",
  phoneHref: "tel:+12702000551",
  smsHref: "sms:+12702000551",
  email: "rnlakeservices@gmail.com",
  facebookUrl: "https://www.facebook.com/Roughnolinlakeservices/",
  productionUrl: "https://roughnolinlakeservices.com",
  // GitHub Pages preview path. Source markup stays root-relative; the
  // build prefixes this in preview mode and omits it in production mode.
  basePath: "/rnlakeservices",
  // Flip to true only at production launch: enables canonical tags,
  // index,follow robots meta, and an allow-all robots.txt.
  allowProductionIndexing: false,
  // Consultation form delivery. Empty endpoint + preview mode means the
  // form validates and shows a preview notice instead of sending.
  formEndpoint: "https://roughnolinlakeservices.com/consultations",
  formPreviewMode: false,
  turnstileSiteKey: "0x4AAAAAAHJhB_A-BF20a5cI",
  ga4Id: "G-2FD0WMQ96G",
  searchConsoleVerification: "",
  nav: [
    {
      label: "Services",
      href: "/lake-house-management-concierge/",
      children: [
        {
          label: "Lake House Management & Concierge",
          href: "/lake-house-management-concierge/",
        },
        { label: "Property Maintenance", href: "/property-maintenance/" },
        {
          label: "Property Improvements & Construction",
          href: "/property-improvements-construction/",
        },
      ],
    },
    { label: "Our Work", href: "/our-work/" },
    { label: "Service Areas", href: "/service-areas/" },
    { label: "About", href: "/about-dylan-and-the-team/" },
    { label: "Request a Consultation", href: "/request-a-consultation/" },
  ] as NavItem[],
  lakes: [
    {
      name: "Rough River Lake",
      counties: ["Breckinridge", "Hardin", "Grayson"],
      communities: [
        "Falls of Rough",
        "McDaniels",
        "Leitchfield",
        "Hardinsburg",
        "Harned",
        "Westview",
        "Hudson",
        "Caneyville",
        "Axtel",
        "Fentress Hideout",
      ],
    },
    {
      name: "Nolin River Lake",
      counties: ["Edmonson", "Grayson", "Hart"],
      communities: [
        "Clarkson",
        "Wax",
        "Cub Run",
        "Bee Spring",
        "Mammoth Cave",
        "Brownsville",
        "Anneta",
        "Broad Ford",
        "Iberia",
        "Moutardier",
      ],
    },
  ] as Lake[],
};
