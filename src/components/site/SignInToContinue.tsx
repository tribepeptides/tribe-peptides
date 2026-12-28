import { Link } from "@tanstack/react-router";

type SignInToContinueProps = {
  copy: string;
  redirectTo?: string;
};

export function SignInToContinue({ copy, redirectTo }: SignInToContinueProps) {
  const search = redirectTo ? { redirect: redirectTo } : undefined;
  return (
    <div className="rounded-sm border border-border/60 bg-card p-6">
      <h2 className="font-display text-xl text-foreground">Sign in to continue</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{copy}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          to="/researcher-login"
          search={search}
          className="rounded-sm bg-primary px-6 py-3 text-xs font-semibold tracking-[0.15em] text-primary-foreground uppercase"
        >
          Sign in
        </Link>
        <Link
          to="/researcher-signup"
          search={search}
          className="rounded-sm border border-border px-6 py-3 text-xs font-semibold tracking-[0.15em] text-foreground uppercase"
        >
          Create account
        </Link>
      </div>
    </div>
  );
}
