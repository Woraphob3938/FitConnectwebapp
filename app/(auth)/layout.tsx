import AuthProvider from "@/components/auth/auth-provider";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[calc(100svh-9rem)] flex-col items-center justify-center bg-surface-muted px-4 py-8 sm:py-12">
      <AuthProvider>{children}</AuthProvider>
    </div>
  );
}
