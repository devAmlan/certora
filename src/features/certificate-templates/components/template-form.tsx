import { zodResolver } from "@hookform/resolvers/zod";
import { FileTextIcon, ImageIcon, InfoIcon, PlusIcon, XIcon } from "lucide-react";
import { type KeyboardEvent, type ReactNode, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { AttachDesignDialog } from "@/features/certificate-templates/components/attach-design-dialog";
import { AttachedDesignCard } from "@/features/certificate-templates/components/attached-design-card";
import { TemplateCreatedDialog } from "@/features/certificate-templates/components/template-created-dialog";
import {
	FORMATS,
	LEVELS,
	TIME_FRAMES,
	TYPES,
	type TemplateFormValues,
	templateSchema,
} from "@/features/certificate-templates/schemas";
import type { CertificateTemplateSummary } from "@/lib/certificate-templates";
import { DESIGNS } from "@/lib/designs";

function Section({
	title,
	description,
	required,
	children,
}: {
	title: string;
	description: string;
	required?: boolean;
	children: ReactNode;
}) {
	return (
		<section className="flex flex-col gap-4">
			<div>
				<h2 className="text-lg font-semibold">
					{title}
					{required && <span className="ml-1 text-destructive">*</span>}
				</h2>
				<p className="text-sm text-muted-foreground">{description}</p>
			</div>
			{children}
		</section>
	);
}

function InfoLabel({ children, hint }: { children: ReactNode; hint: string }) {
	return (
		<FieldLabel>
			{children}
			<Tooltip>
				<TooltipTrigger render={<InfoIcon className="size-4 text-muted-foreground" />} />
				<TooltipContent>{hint}</TooltipContent>
			</Tooltip>
		</FieldLabel>
	);
}

function SelectField<T extends string>({
	label,
	placeholder,
	options,
	value,
	onChange,
}: {
	label: string;
	placeholder: string;
	options: readonly T[];
	value: T | undefined;
	onChange: (v: T) => void;
}) {
	return (
		<Field>
			<FieldLabel>{label}</FieldLabel>
			<Select value={value ?? null} onValueChange={(v) => v && onChange(v as T)}>
				<SelectTrigger className="w-full">
					<SelectValue placeholder={placeholder} />
				</SelectTrigger>
				<SelectContent>
					{options.map((o) => (
						<SelectItem key={o} value={o}>
							{o}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</Field>
	);
}

type TemplateFormProps = {
	/** edit mode: prefills the form and saves instead of creating */
	template?: CertificateTemplateSummary;
};

export function TemplateForm({ template }: TemplateFormProps) {
	const isEditing = template !== undefined;
	const {
		control,
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<TemplateFormValues>({
		resolver: zodResolver(templateSchema),
		defaultValues: {
			name: template?.name ?? "",
			designs: DESIGNS.filter((d) => d.name === template?.designName).map((d) => d.id),
			description: "",
			skills: [],
		},
	});
	const [skillInput, setSkillInput] = useState("");

	const [created, setCreated] = useState({ open: false, name: "" });

	// ponytail: nothing is saved until the template API exists
	const onSubmit = handleSubmit((values) => {
		if (isEditing) toast.success(`“${values.name}” saved`);
		else setCreated({ open: true, name: values.name });
	});

	return (
		<form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
			<div className="flex-1 overflow-y-auto">
				<div className="mx-auto flex max-w-3xl flex-col gap-10 px-6 py-8">
					<Section
						title="Name"
						required
						description="Specify the name of the occasion on which you would like to issue certificates."
					>
						<Field data-invalid={!!errors.name}>
							<Input placeholder="Certificate template name" aria-invalid={!!errors.name} {...register("name")} />
							<FieldError errors={[errors.name]} />
						</Field>
					</Section>

					<Separator />

					<Section title="Appearance" required description="Attach one or more designs to this certificate template.">
						<Controller
							control={control}
							name="designs"
							render={({ field }) => {
								const attached = field.value.flatMap((id) => DESIGNS.filter((d) => d.id === id));

								function move(from: number, to: number) {
									const next = [...field.value];
									const [id] = next.splice(from, 1);
									if (id !== undefined) next.splice(to, 0, id);
									field.onChange(next);
								}

								return (
									<div className="flex flex-col gap-3">
										{attached.length > 0 && (
											<ul className="flex flex-col gap-3">
												{attached.map((d, index) => (
													<li key={d.id}>
														<AttachedDesignCard
															design={d}
															canMoveUp={index > 0}
															canMoveDown={index < attached.length - 1}
															onMoveUp={() => move(index, index - 1)}
															onMoveDown={() => move(index, index + 1)}
															onRemove={() => field.onChange(field.value.filter((id) => id !== d.id))}
														/>
													</li>
												))}
											</ul>
										)}
										<AttachDesignDialog
											attachedIds={field.value}
											onAttach={field.onChange}
											trigger={
												attached.length === 0 ? (
													<button
														type="button"
														className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed bg-muted/30 text-sm transition-colors hover:bg-muted/50"
													>
														<ImageIcon className="size-16 text-muted-foreground/40" strokeWidth={1} />
														<span className="flex items-center gap-2 font-medium">
															<PlusIcon className="size-4" /> Attach Design
														</span>
													</button>
												) : (
													<Button type="button" variant="outline" size="sm" className="w-fit">
														<PlusIcon /> Add Design
													</Button>
												)
											}
										/>
									</div>
								);
							}}
						/>
					</Section>

					<Separator />

					<Section
						title="Enhanced Details"
						description="Add more details about your event, such as type, level, format, duration, price, and related skills."
					>
						<FieldGroup>
							<div className="grid gap-4 sm:grid-cols-2">
								<Controller
									control={control}
									name="type"
									render={({ field }) => (
										<SelectField label="Type" placeholder="Select type" options={TYPES} value={field.value} onChange={field.onChange} />
									)}
								/>
								<Controller
									control={control}
									name="level"
									render={({ field }) => (
										<SelectField label="Level" placeholder="Select level" options={LEVELS} value={field.value} onChange={field.onChange} />
									)}
								/>
								<Controller
									control={control}
									name="format"
									render={({ field }) => (
										<SelectField label="Format" placeholder="Select format" options={FORMATS} value={field.value} onChange={field.onChange} />
									)}
								/>
								<Field>
									<FieldLabel>Duration</FieldLabel>
									<div className="flex gap-2">
										<Input
											type="number"
											min={0}
											placeholder="0"
											className="w-24"
											{...register("durationValue", { setValueAs: (v) => (v === "" ? undefined : Number(v)) })}
										/>
										<Controller
											control={control}
											name="durationUnit"
											render={({ field }) => (
												<Select value={field.value ?? null} onValueChange={(v) => v && field.onChange(v)}>
													<SelectTrigger className="flex-1">
														<SelectValue placeholder="Select time frame" />
													</SelectTrigger>
													<SelectContent>
														{TIME_FRAMES.map((t) => (
															<SelectItem key={t} value={t}>
																{t}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
											)}
										/>
									</div>
								</Field>
							</div>
						</FieldGroup>
					</Section>

					<Separator />

					<Section title="About & Skills" description="Add a detailed description of your event and a link to its website.">
						<FieldGroup>
							<Field>
								<InfoLabel hint="Shown on the certificate page.">Description</InfoLabel>
								<Textarea
									rows={4}
									placeholder="ex. The holder of this badge attended ACME's Healthcare Webinar dedicated to the impact of political decisions on healthcare."
									{...register("description")}
								/>
								<FieldDescription className="flex items-center justify-end gap-1">
									<FileTextIcon className="size-4" /> Supports Markdown
								</FieldDescription>
							</Field>
							<Controller
								control={control}
								name="skills"
								render={({ field }) => {
									function addSkill(e: KeyboardEvent<HTMLInputElement>) {
										const skill = skillInput.trim();
										if (e.key !== "Enter" || !skill) return;
										e.preventDefault();
										if (!field.value.includes(skill)) field.onChange([...field.value, skill]);
										setSkillInput("");
									}
									return (
										<Field>
											<InfoLabel hint="Press Enter to add a skill.">Skills</InfoLabel>
											<Input
												placeholder="Start typing skill name..."
												value={skillInput}
												onChange={(e) => setSkillInput(e.target.value)}
												onKeyDown={addSkill}
											/>
											{field.value.length > 0 && (
												<div className="flex flex-wrap gap-2">
													{field.value.map((s) => (
														<Badge key={s} variant="secondary" className="gap-1">
															{s}
															<button
																type="button"
																aria-label={`Remove ${s}`}
																onClick={() => field.onChange(field.value.filter((x) => x !== s))}
															>
																<XIcon className="size-3" />
															</button>
														</Badge>
													))}
												</div>
											)}
										</Field>
									);
								}}
							/>
						</FieldGroup>
					</Section>

					<Separator />

					<Section
						title="Earning Criteria"
						description="Add an earning criteria to showcase the specific requirements to earn this award."
					>
						{/* ponytail: earning criteria editor not specified yet */}
						<Button type="button" variant="outline" className="w-fit">
							<PlusIcon /> Add Earning Criteria
						</Button>
					</Section>
				</div>
			</div>
			<div className="flex shrink-0 justify-end border-t bg-background px-6 py-3">
				<Button type="submit">{isEditing ? "Save Changes" : "Create Certificate Template"}</Button>
			</div>
			<TemplateCreatedDialog
				open={created.open}
				name={created.name}
				onOpenChange={(open) => setCreated((c) => ({ ...c, open }))}
			/>
		</form>
	);
}
