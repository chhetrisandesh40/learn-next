import Link from "next/link";
import ResetPasswordForm from "../components/ResetPasswordForm";

export default async function ResetPasswordPage({ searchParams }) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <main className="mx-auto max-w-sm p-6">
        <p>This link is missing its token. <Link href="/forgot-password" className="text-blue-600">Request a new one</Link></p>
      </main>
    );
  }

  return <ResetPasswordForm token={token} />;
}