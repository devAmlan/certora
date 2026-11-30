import { ChevronRightIcon } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { ElementTile } from "@/features/design-editor/components/element-tile";
import type { ElementAsset, ElementCategory } from "@/features/design-editor/element-catalog";

type ElementRowProps = {
	category: ElementCategory;
	onShowAll: () => void;
	onAdd: (item: ElementAsset) => void;
};

/** one category as a horizontally scrolling strip */
export function ElementRow({ category, onShowAll, onAdd }: ElementRowProps) {
	const scrollerRef = useRef<HTMLUListElement>(null);

	function handleScrollNext() {
		const scroller = scrollerRef.current;
		if (scroller) scroller.scrollBy({ left: scroller.clientWidth * 0.8, behavior: "smooth" });
	}

	return (
		<section className="flex flex-col gap-3" aria-labelledby={`elements-${category.id}`}>
			<div className="flex items-center justify-between">
				<h3 id={`elements-${category.id}`} className="text-sm font-medium">
					{category.label}
				</h3>
				<Button variant="link" size="sm" className="h-auto px-0 normal-case" onClick={onShowAll}>
					Show All
				</Button>
			</div>
			<div className="relative">
				<ul
					ref={scrollerRef}
					className="flex snap-x gap-3 overflow-x-auto pr-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
				>
					{category.items.map((item) => (
						<li key={item.id} className="w-28 shrink-0 snap-start">
							<ElementTile item={item} onAdd={onAdd} className="w-full" />
						</li>
					))}
				</ul>
				<Button
					variant="outline"
					size="icon-sm"
					aria-label={`More ${category.label.toLowerCase()}`}
					onClick={handleScrollNext}
					className="absolute top-1/2 right-0 -translate-y-1/2 rounded-full bg-background shadow-sm"
				>
					<ChevronRightIcon />
				</Button>
			</div>
		</section>
	);
}
