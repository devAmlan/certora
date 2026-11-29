import { Link } from "@tanstack/react-router";
import { CopyIcon, EyeIcon, PencilIcon } from "lucide-react";
import { ItemMenu } from "@/components/shared/item-menu";
import { ResourceList } from "@/components/shared/resource-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type Design = { id: string; name: string; kind: string; format: string; createdAt: Date };

// ponytail: static sample until designs come from the API
const DESIGNS: Design[] = [
	{ id: "d1", name: "My design #1", kind: "Certificate", format: "A4 · Landscape", createdAt: new Date() },
];
const FILTERS = ["Format", "Creation Date", "Used in Credential Templates"];

function DesignActions({ id }: { id: string }) {
	return (
		<>
			<Button variant="outline">
				<CopyIcon /> Copy
			</Button>
			<Button render={<Link to="/designs/create" search={{ designTemplateId: id }} />}>
				<PencilIcon /> Edit
			</Button>
		</>
	);
}

export function DesignList() {
	return (
		<ResourceList
			noun="design"
			filters={FILTERS}
			items={DESIGNS}
			columns={[
				{ header: "Type", cell: (d) => <Badge variant="secondary">{d.kind}</Badge> },
				{ header: "Format", cell: (d) => d.format },
			]}
			renderDetails={(d) => (
				<>
					<div className="flex items-center gap-2">
						<Badge variant="secondary">{d.kind}</Badge>
						<Badge variant="outline">{d.format}</Badge>
					</div>
					<Button variant="ghost" size="sm" className="-ml-2 w-fit text-primary hover:text-primary">
						<EyeIcon /> Preview
					</Button>
				</>
			)}
			renderActions={(d) => <DesignActions id={d.id} />}
			// ponytail: delete is a no-op until designs come from the API
			renderMenu={(d) => <ItemMenu noun="design" name={d.name} onDelete={() => {}} />}
		/>
	);
}
