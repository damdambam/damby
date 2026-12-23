import { StatusDot } from "@/src/shared/ui/pixel/NameTag";
import { STATUS_LABELS, type PlacedEntity } from "../domain/agent";
import type { OfficeZone } from "../domain/zone";

type AgentListViewProps = {
  entities: PlacedEntity[];
  zones: OfficeZone[];
  onSelect: (entity: PlacedEntity) => void;
};

// 지도와 같은 데이터를 구역별 표로 보여 줍니다. 없는 구역을 적은 캐릭터는 "구역 없음"에 모읍니다.
export function AgentListView({ entities, zones, onSelect }: AgentListViewProps) {
  const groups = [
    ...zones.map(({ id, name }) => ({ id, name, members: entities.filter(({ zoneId }) => zoneId === id) })),
    { id: "unknown", name: "구역 없음", members: entities.filter(({ zoneId }) => !zones.some(({ id }) => id === zoneId)) },
  ].filter(({ members }) => members.length > 0);

  const hasStatus = entities.some(({ status }) => status);

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      {groups.map(({ id, name, members }) => (
        <section key={id} aria-labelledby={`zone-${id}`} className="min-w-0 border border-[#E5E7EB] bg-white p-4">
          <h3 id={`zone-${id}`} className="font-pixel text-[12px] text-[#111827]">{name}</h3>
          <table className="mt-2 w-full text-left text-sm text-[#111827]">
            <thead className="text-[#6B7280]">
              <tr>
                <th scope="col" className="w-32 py-1.5 font-normal">이름</th>
                <th scope="col" className="py-1.5 font-normal">소개</th>
                {hasStatus && <th scope="col" className="w-20 py-1.5 font-normal">상태</th>}
              </tr>
            </thead>
            <tbody>
              {members.map((entity) => (
                <tr key={entity.id} className="border-t border-[#E5E7EB]">
                  <td className="py-2 pr-2">
                    <button type="button" onClick={() => onSelect(entity)} className="text-left underline underline-offset-4">
                      {entity.label}
                    </button>
                  </td>
                  <td className="py-2 pr-2">{entity.description}</td>
                  {hasStatus && (
                    <td className="py-2 whitespace-nowrap">
                      {entity.status && (
                        <span className="flex items-center gap-1.5">
                          <StatusDot status={entity.status} />
                          {STATUS_LABELS[entity.status]}
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
