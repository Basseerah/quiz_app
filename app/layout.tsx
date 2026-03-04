import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: '--font-inter' });
const sora = Sora({ subsets: ["latin"], weight: ['300', '400', '500', '600', '700', '800'], variable: '--font-sora' });

export const metadata: Metadata = {
    title: "NeuralLearn – AI Learning Universe",
    description: "AI-powered quiz platform for adaptive learning",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body className={`${inter.variable} ${sora.variable} font-inter antialiased`}>
                <div className="bg-neural-mesh" aria-hidden="true" />
                <div className="bg-grid-pattern" aria-hidden="true" />
                {children}
            </body>
        </html>
    );
}
