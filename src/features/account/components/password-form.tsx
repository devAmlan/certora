import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { type PasswordValues, passwordSchema } from "@/features/account/schemas";

const EMPTY: PasswordValues = { currentPassword: "", newPassword: "", confirmPassword: "" };

type PasswordFormProps = {
	/** false when the account only signs in with Google */
	hasPassword: boolean;
	onDone: () => void;
};

export function PasswordForm({ hasPassword, onDone }: PasswordFormProps) {
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors, isDirty, isSubmitting },
	} = useForm<PasswordValues>({
		resolver: zodResolver(passwordSchema(hasPassword)),
		defaultValues: EMPTY,
	});

	// ponytail: no API yet; replace with POST /auth/password (signs out other sessions)
	const onSubmit = handleSubmit(() => {
		reset(EMPTY);
		toast.success(hasPassword ? "Password changed" : "Password set");
		onDone();
	});

	return (
		<form onSubmit={onSubmit} noValidate>
			<FieldGroup>
				{hasPassword && (
					<Field data-invalid={!!errors.currentPassword}>
						<FieldLabel htmlFor="account-current-password">Current password</FieldLabel>
						<PasswordInput
							id="account-current-password"
							autoComplete="current-password"
							aria-invalid={!!errors.currentPassword}
							{...register("currentPassword")}
						/>
						<FieldError errors={[errors.currentPassword]} />
					</Field>
				)}
				<Field data-invalid={!!errors.newPassword}>
					<FieldLabel htmlFor="account-new-password">New password</FieldLabel>
					<PasswordInput
						id="account-new-password"
						autoComplete="new-password"
						aria-invalid={!!errors.newPassword}
						aria-describedby="account-new-password-hint"
						{...register("newPassword")}
					/>
					{errors.newPassword ? (
						<FieldError errors={[errors.newPassword]} />
					) : (
						<FieldDescription id="account-new-password-hint">At least 8 characters.</FieldDescription>
					)}
				</Field>
				<Field data-invalid={!!errors.confirmPassword}>
					<FieldLabel htmlFor="account-confirm-password">Confirm new password</FieldLabel>
					<PasswordInput
						id="account-confirm-password"
						autoComplete="new-password"
						aria-invalid={!!errors.confirmPassword}
						{...register("confirmPassword")}
					/>
					<FieldError errors={[errors.confirmPassword]} />
				</Field>
				<Button type="submit" className="w-full" disabled={!isDirty || isSubmitting}>
					{hasPassword ? "Change Password" : "Set Password"}
				</Button>
			</FieldGroup>
		</form>
	);
}
