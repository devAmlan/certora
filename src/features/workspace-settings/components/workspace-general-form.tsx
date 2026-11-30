import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { type WorkspaceNameValues, workspaceNameSchema } from "@/features/workspace-settings/schemas";

const REQUIRED_MARK = (
	<span aria-hidden className="text-destructive">
		*
	</span>
);

type WorkspaceGeneralFormProps = { id: string; name: string };

export function WorkspaceGeneralForm({ id, name }: WorkspaceGeneralFormProps) {
	const {
		register,
		handleSubmit,
		reset,
		formState: { errors, isDirty, isSubmitting },
	} = useForm<WorkspaceNameValues>({ resolver: zodResolver(workspaceNameSchema), defaultValues: { name } });

	// ponytail: no API yet; replace with PATCH /workspace and refresh the workspace switcher
	const onSubmit = handleSubmit((values) => {
		reset(values);
		toast.success("Workspace name saved");
	});

	return (
		<form onSubmit={onSubmit} noValidate>
			<FieldGroup>
				<Field>
					<FieldLabel htmlFor="workspace-id" className="text-base">
						Workspace ID {REQUIRED_MARK}
					</FieldLabel>
					<FieldDescription id="workspace-id-hint">
						This is a unique internal identifier for your workspace.
					</FieldDescription>
					<Input
						id="workspace-id"
						value={id}
						readOnly
						aria-describedby="workspace-id-hint"
						className="bg-muted text-muted-foreground"
					/>
				</Field>
				<Field data-invalid={!!errors.name}>
					<FieldLabel htmlFor="workspace-name" className="text-base">
						Workspace Name {REQUIRED_MARK}
					</FieldLabel>
					<FieldDescription id="workspace-name-hint">
						This is the internal name of your workspace in Certora.
					</FieldDescription>
					<Input
						id="workspace-name"
						required
						aria-invalid={!!errors.name}
						aria-describedby="workspace-name-hint"
						{...register("name")}
					/>
					<FieldError errors={[errors.name]} />
				</Field>
				<Button type="submit" className="w-fit" disabled={!isDirty || isSubmitting}>
					Save
				</Button>
			</FieldGroup>
		</form>
	);
}
