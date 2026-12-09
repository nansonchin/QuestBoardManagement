import type { Metadata } from "next";
import "./globals.css";
import { Cinzel, Crimson_Pro } from "next/font/google";
import { PaperFilters } from "@/components/ui/PaperFilters";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "800"],
  variable: "--font-cinzel",
});
const crimson = Crimson_Pro({ subsets: ["latin"], variable: "--font-crimson" });

export const metadata: Metadata = {
  title: "Quest Board — Adventurers' Guild",
  description: "A Jira-style task board disguised as an adventurer guild.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${crimson.variable}`}
    >
      <body>
        <PaperFilters/>
        {children}
        </body>
    </html>
  );
}
