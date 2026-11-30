import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/shared/password-input";
import { type SignUpValues, signUpSchema } from "@/features/auth/schemas";

export function SignUpForm() {
	const navigate = useNavigate();
	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<SignUpValues>({
		resolver: zodResolver(signUpSchema),
		defaultValues: { name: "", email: "", password: "" },
	});

	// ponytail: no auth backend yet; replace with the sign-up mutation once the API exists
	const onSubmit = handleSubmit(() => navigate({ to: "/dashboard" }));

	return (
		<form onSubmit={onSubmit} noValidate>
			<FieldGroup>
				<Field data-invalid={!!errors.name}>
					<FieldLabel htmlFor="sign-up-name">Full name</FieldLabel>
					<Input
						id="sign-up-name"
						autoComplete="name"
						placeholder="John Doe"
						className="h-11"
						aria-invalid={!!errors.name}
						{...register("name")}
					/>
					<FieldError errors={[errors.name]} />
				</Field>
				<Field data-invalid={!!errors.email}>
					<FieldLabel htmlFor="sign-up-email">Work email</FieldLabel>
					<Input
						id="sign-up-email"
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
					<FieldLabel htmlFor="sign-up-password">Password</FieldLabel>
					<PasswordInput
						id="sign-up-password"
						autoComplete="new-password"
						placeholder="••••••••"
						className="h-11"
						aria-invalid={!!errors.password}
						aria-describedby="sign-up-password-hint"
						{...register("password")}
					/>
					{errors.password ? (
						<FieldError errors={[errors.password]} />
					) : (
						<FieldDescription id="sign-up-password-hint">At least 8 characters.</FieldDescription>
					)}
				</Field>
				<Button type="submit" size="lg" className="h-11 w-full" disabled={isSubmitting}>
					Create account
				</Button>
			</FieldGroup>
		</form>
	);
}
