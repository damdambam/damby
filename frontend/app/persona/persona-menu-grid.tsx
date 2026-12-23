import Link from "next/link";
import { ArrowUpRight } from "@/components/pixel-icons";
import { Badge } from "@/components/ui/badge";
import { PixelScene } from "@/src/shared/ui/pixel/PixelImage";
import { PERSONA_MENUS } from "./persona-menus";

export function PersonaMenuGrid() {
  return (
    <nav aria-label="사주 하위 메뉴">
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {PERSONA_MENUS.map(({ slug, title, description, ready }) => (
          <li key={slug}>
            <Link
              href={`/persona/${slug}`}
              className="group pixel-box block h-full overflow-hidden hover:-translate-y-0.5"
            >
              <PixelScene id={`persona-${slug}`} />
              <div className="p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold">{title}</h2>
                  {ready ? (
                    <Badge className="h-6 px-2.5">
                      시작하기
                      <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="h-6 px-2.5 text-muted-foreground">
                      준비 중
                    </Badge>
                  )}
                </div>
                <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
