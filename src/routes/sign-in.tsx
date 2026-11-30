import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { AuthLayout } from "@/features/auth/components/auth-layout";
import { SignInForm } from "@/features/auth/components/sign-in-form";

export const Route = createFileRoute("/sign-in")({ component: SignInPage });

function SignInPage() {
	return (
		<AuthLayout
			title="Log in to your account"
			headerAction={
				<Button variant="link" className="px-0" nativeButton={false} render={<Link to="/sign-up" />}>
					Create account
				</Button>
			}
		>
			<SignInForm />
		</AuthLayout>
	);
}
