import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";
import LoginForm from "@/components/auth/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;
  const callbackUrl = params.callbackUrl?.startsWith("/")
    ? params.callbackUrl
    : "/";

  const user = await getSessionUser();
  if (user) {
    redirect(callbackUrl);
  }

  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
      <LoginForm callbackUrl={callbackUrl} googleEnabled={googleEnabled} />
    </div>
  );
}
