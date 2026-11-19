import type { IconShape } from "@acme/icons";

/** 아이콘 데이터의 path를 currentColor로 그린다. Icon과, viewBox 여백을 바꿔 직접 그리는 곳(Tag 삭제, Calendar 화살표)이 함께 쓴다. */
export function IconPaths({ paths }: { paths: IconShape["paths"] }): React.JSX.Element {
  return (
    <>
      {paths.map((path) => (
        <path
          clipRule={path.evenodd ? "evenodd" : undefined}
          d={path.d}
          fill="currentColor"
          fillRule={path.evenodd ? "evenodd" : undefined}
          key={path.d}
        />
      ))}
    </>
  );
}
