import "./globals.css";
import "./dashboard.css";
export const metadata = {
  title: "Tu Jugada | Resultados de lotería",
  manifest: "/manifest.webmanifest",
  icons: "/icon.svg",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <body>{children}</body>
    </html>
  );
}
