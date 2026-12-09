import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";
import RegisterForm from "@/components/auth/RegisterForm";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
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

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
      <RegisterForm callbackUrl={callbackUrl} />
    </div>
  );
}
