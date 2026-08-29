export const siteConfig = {
  name: "WDM",
  fullName: "Word Discipleship Movement",
  tagline: "Rooted in the Word. Formed as Disciples.",
  description:
    "Biblical teaching, conversations, and resources to help believers know Christ, grow in His Word, and live as His disciples.",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "hello@wdm.org",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "",
  address: "Serving disciples everywhere",
  social: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
    youtube: process.env.NEXT_PUBLIC_YOUTUBE_URL ?? "",
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "",
    x: process.env.NEXT_PUBLIC_X_URL ?? "",
  },
};

export const primaryNavigation = [
  { label: "Home", href: "/" },
  { label: "Teachings", href: "/teachings" },
  { label: "Read", href: "/read" },
  { label: "Watch", href: "/watch" },
  { label: "Listen", href: "/listen" },
  { label: "Series", href: "/series" },
  { label: "Topics", href: "/topics" },
  { label: "Events", href: "/events" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
