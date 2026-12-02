import Link from "next/link";
import VerifyEmailForm
 from "../components/VerifyEmailForm";

export default async function VerifyEmailPage({ searchParams }) {
  const { email } = await searchParams;

  if (!email) {
    return (
      <main className="mx-auto max-w-sm p-6">
        <p>Missing email. <Link href="/signup" className="text-blue-600">Go to sign up</Link></p>
      </main>
    );
  }

  return <VerifyEmailForm email={email} />;
}