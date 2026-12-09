import Link from "next/link";
import { verifyGift } from "@/lib/giving";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Gift status",
  robots: { index: false, follow: false },
};
export default async function Result({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref = "" } = await searchParams,
    status = await verifyGift(ref).catch(() => "pending");
  const text =
    status === "paid"
      ? "Thank you. Your gift has been received."
      : status === "unknown"
        ? "We could not find that gift reference."
        : status === "unsuccessful"
          ? "Your payment was not completed."
          : "Your payment has not yet been confirmed.";
  return (
    <main className="shell py-20">
      <p className="eyebrow">WDM giving</p>
      <h1 className="font-display text-4xl my-5">{text}</h1>
      {status === "pending" && (
        <p>
          Bank and mobile money confirmations can take time. Refresh this page
          to check again before sending another payment.
        </p>
      )}
      <Link className="btn-secondary mt-5" href="/donate">
        Back to giving
      </Link>
    </main>
  );
}
