import { FaRegCopy } from "react-icons/fa";
import { notify } from "../Notify";

const CopyData = ({
  text,
  size = `truncate max-w-[200px] text-[14px]`,
  iconSize = 9,
  className = "",
  iconClassName = "",
  showText = true,
  children,
}) => {
  if (text == null || text === "" || text === "-") {
    return <span className={className || "text-muted-foreground"}>{text || "-"}</span>;
  }

  const handleCopy = (e) => {
    e?.stopPropagation?.();
    navigator.clipboard.writeText(String(text));
    notify({
      type: "success",
      message: "Copied!",
      position: "right-bottom",
    });
  };

  return (
    <div className={`inline-flex items-center gap-0.5 ${className}`}>
      {children ? (
        children
      ) : showText ? (
        <span className={`dark:text-white ${size}`} title={String(text)}>
          {text}
        </span>
      ) : null}
      <button
        type="button"
        onClick={handleCopy}
        title={`${text}`}
        aria-label={`${text}`}
        className="text-primary hover:text-primary/80 focus:outline-none cursor-pointer p-0.5 rounded transition-colors inline-flex items-center justify-center shrink-0"
      >
        <FaRegCopy
          size={iconSize}
          style={{ width: `${iconSize}px`, height: `${iconSize}px` }}
          className={`text-primary shrink-0 ${iconClassName}`}
        />
      </button>
    </div>
  );
};

export default CopyData;
