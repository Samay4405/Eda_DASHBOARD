import "../styles/globals.css";
import { ReactNode } from "react";

export const metadata = {
  title: "AI-EDA Dashboard",
  description: "AI-assisted exploratory data analysis for CSV datasets",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-background text-foreground min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
