import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Narmada Saving & Credit Co-operative Ltd.",
    short_name: "Narmada Saving & Credit",
    description:
      "Member-owned saving and credit cooperative in Bharatpur-15, Chitwan.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#044D01",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
