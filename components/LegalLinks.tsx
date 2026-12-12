import Link from "next/link";
export const professional = {
  name: "Dr. Giorgio Comola",
  role: "Odontoiatra",
  vat: "02432560999",
  address: "Via Roberto Ardigò 15, 20133 Milano, Italia",
  email: "drcomola@gmail.com",
  register:
    "Albo degli Odontoiatri dell’Ordine dei Medici Chirurghi e degli Odontoiatri di Genova, n. 1750.",
};
export function LegalLinks({ home = false }: { home?: boolean }) {
  return (
    <footer className={home ? "legalLinks homeLegal" : "legalLinks"}>
      {!home && (
        <p>
          {professional.name} · {professional.role} · {professional.address} ·{" "}
          <a href={"mailto:" + professional.email}>{professional.email}</a>
        </p>
      )}
      <nav aria-label="Informazioni legali">
        <span>P. IVA {professional.vat}</span>
        <Link prefetch={false} href="/it/legal/professionista">
          Dati professionali
        </Link>
        <Link prefetch={false} href="/it/legal/privacy">
          Privacy
        </Link>
        <Link prefetch={false} href="/it/legal/cookie">
          Cookie
        </Link>
        {!home && (
          <Link prefetch={false} href="/it/legal/accessibilita">
            Accessibilità
          </Link>
        )}
      </nav>
    </footer>
  );
}
