import { Poppins } from "next/font/google";
import NavBar from "@/components/ui/NavBar";
import FloatingPlayer from "@/components/layout/FloatingPlayer";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export const metadata = {
  title: "Unirradio",
  description: "Radio web Unirradio: emisora principal, emisoras aliadas, programas y podcast.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={poppins.variable}>
      <body>
        <NavBar />
        {children}
        <FloatingPlayer />
      </body>
    </html>
  );
}
