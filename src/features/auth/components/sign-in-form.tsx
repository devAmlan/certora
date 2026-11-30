import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/shared/password-input";
import { type SignInValues, signInSchema } from "@/features/auth/schemas";

export function SignInForm() {
	const navigate = useNavigate();
	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<SignInValues>({
		resolver: zodResolver(signInSchema),
		defaultValues: { email: "", password: "" },
	});

	// ponytail: no auth backend yet; replace with the sign-in mutation once the API exists
	const onSubmit = handleSubmit(() => navigate({ to: "/dashboard" }));

	return (
		<form onSubmit={onSubmit} noValidate>
			<FieldGroup>
				<Field data-invalid={!!errors.email}>
					<FieldLabel htmlFor="sign-in-email">Email</FieldLabel>
					<Input
						id="sign-in-email"
						type="email"
						autoComplete="email"
						placeholder="john@acme.com"
						className="h-11"
						aria-invalid={!!errors.email}
						{...register("email")}
					/>
					<FieldError errors={[errors.email]} />
				</Field>
				<Field data-invalid={!!errors.password}>
					<FieldLabel htmlFor="sign-in-password">Password</FieldLabel>
					<PasswordInput
						id="sign-in-password"
						autoComplete="current-password"
						placeholder="••••••••"
						className="h-11"
						aria-invalid={!!errors.password}
						{...register("password")}
					/>
					<FieldError errors={[errors.password]} />
				</Field>
				<Button type="submit" size="lg" className="h-11 w-full" disabled={isSubmitting}>
					Sign in
				</Button>
			</FieldGroup>
		</form>
	);
}
