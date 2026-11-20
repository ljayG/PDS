import { close as closeIcon } from "@acme/icons";
import { ButtonIcon } from "./button-icon";
import { FieldMessage, StatusIcon } from "./field-message";
import type { MessageKind } from "./field-message";
import { Icon } from "./icon";

export type AlertStatus = "info" | "success" | "warning" | "error";
/** inline 상태(hint, info, success, error). 입력 필드 메시지와 같다. */
export type AlertInlineStatus = MessageKind;

/**
 * banner: 화면 위(top app bar 아래) 전체 폭, 가운데 정렬 한 줄. 서비스 전반의 중요한 알림.
 * contents: 콘텐츠 안의 박스. 왼쪽 상태색 테두리, 여러 줄.
 * inline: 필드나 콘텐츠 바로 아래 작은 글자 메시지. 입력 필드의 메시지와 같은 모양이다.
 */
export type AlertType = "banner" | "contents" | "inline";

interface AlertBaseProps {
  /** 메시지. banner는 한 줄로 말줄임한다. */
  children: React.ReactNode;
  /** 여백 같은 레이아웃용이다. */
  className?: string;
}

export type AlertProps = AlertBaseProps &
  (
    | {
        type?: "banner";
        /** 상태. 기본 info. */
        status?: AlertStatus;
        /** 주면 오른쪽에 닫기 버튼을 그린다. 닫는 것(렌더링하지 않기)은 쓰는 쪽이 한다. */
        onClose?: () => void;
        /** 닫기 버튼의 이름. 기본 "닫기". */
        closeLabel?: string;
      }
    | { type: "contents"; status?: AlertStatus }
    | {
        type: "inline";
        /** 상태. 기본 hint(회색 안내). warning은 없다(Figma). */
        status?: AlertInlineStatus;
      }
  );

// 값은 Figma PDS_v2_leejw Alert(11431:39207) 기준. 아이콘은 Figma icon/system-*(16px)로 입력 필드 메시지와 같다(StatusIcon).
// banner: 상태별 surface-*-subtler 배경, text-basic 15px, 좌우 20(화면 여백) 위아래 16, 아이콘과 글자 사이 4. 테두리·radius 없음.
// contents: banner와 같은 배경 + 왼쪽 4px border-*-light, text-subtle 15px, 좌우 16 위아래 8, 사이 8. 아이콘은 24px 줄 높이 가운데.
// inline: 배경 없음, 13px, 상태 색 글자(FieldMessage).
// Figma 정의가 없어 정한 것(사용자 확인):
// - 상태 이름은 info/success/warning/error로 통일한다(Figma banner·contents의 danger·infromation, inline의 error·info). hint는 inline만.
// - banner 닫기 버튼은 Figma에 없고 가이드에만 있어 onClose를 줄 때만 그린다. ButtonIcon small(32, 아이콘 20), 오른쪽 12.
//   이때 글자가 가운데에 남도록 좌우 여백을 같게 넓힌다.
// - error·warning은 role="alert"(즉시 읽음), 나머지는 role="status"(가이드). banner의 닫기 버튼은 이 영역 밖에 둬 알림과 함께 읽히지 않게 한다.
const surfaces: Record<AlertStatus, { box: string; border: string }> = {
  info: { box: "bg-surface-info-subtler", border: "border-border-info-light" },
  success: { box: "bg-surface-success-subtler", border: "border-border-success-light" },
  warning: { box: "bg-surface-warning-subtler", border: "border-border-warning-light" },
  error: { box: "bg-surface-danger-subtler", border: "border-border-danger-light" },
};

const roleOf = (status: AlertStatus | AlertInlineStatus): "alert" | "status" =>
  status === "error" || status === "warning" ? "alert" : "status";

/** 페이지 안에 놓이는 상태 메시지(Figma Alert). 딤, 버튼, 제목이 없다. 결정이 필요하면 Modal을 쓴다. */
export function Alert(props: AlertProps): React.JSX.Element {
  const { children, className } = props;

  if (props.type === "inline") {
    const status = props.status ?? "hint";
    return <FieldMessage className={className} kind={status} role={roleOf(status)} text={children} />;
  }

  const status = props.status ?? "info";
  const surface = surfaces[status];

  if (props.type === "contents") {
    return (
      <div
        className={[
          "flex items-start gap-2 border-l-4 px-4 py-2 text-body-small text-text-subtle",
          surface.box,
          surface.border,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        role={roleOf(status)}
      >
        <span className="flex h-6 shrink-0 items-center">
          <StatusIcon kind={status} />
        </span>
        <span className="min-w-0 flex-1 break-words">{children}</span>
      </div>
    );
  }

  const { onClose, closeLabel = "닫기" } = props;
  return (
    <div
      className={[
        "relative flex items-center justify-center py-4 text-body-small text-text-basic",
        onClose ? "px-12" : "px-5",
        surface.box,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex min-w-0 items-center gap-1" role={roleOf(status)}>
        <StatusIcon kind={status} />
        <span className="min-w-0 truncate">{children}</span>
      </div>
      {onClose ? (
        <ButtonIcon aria-label={closeLabel} className="absolute right-3" onClick={onClose} size="small">
          <Icon className="text-icon-gray" icon={closeIcon} />
        </ButtonIcon>
      ) : null}
    </div>
  );
}
