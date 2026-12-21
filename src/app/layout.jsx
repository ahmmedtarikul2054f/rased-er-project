import { Hind_Siliguri } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";
import ReferralCapture from "@/components/ReferralCapture";
const hindSiliguri = Hind_Siliguri({
    subsets: ["bengali", "latin"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-hind-siliguri",
    display: "swap",
});
export const metadata = {
    title: "Bangladesh Top Work",
    description: "Bangladesh Top Work — Micro Earning & Referral Platform",
};
export default function RootLayout({ children, }) {
    return (<html lang="bn" className={hindSiliguri.variable}>
      <body className="antialiased min-h-screen">
        <Providers>{children}</Providers>
        <ReferralCapture />
      </body>
    </html>);
}
