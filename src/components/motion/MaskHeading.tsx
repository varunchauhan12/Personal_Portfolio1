import type { ElementType } from "react";

type Props = {
  as?: ElementType;
  id?: string;
  className?: string;
  lineClassName?: string;
  /** Each line rises from behind its own edge, one after another. */
  lines: string[];
  /** Offset into the page's stagger, when other reveals come first. */
  start?: number;
};

/** A heading whose lines reveal through a mask. Readable without JavaScript. */
export function MaskHeading({ as: Tag = "h2", id, className, lineClassName, lines, start = 0 }: Props) {
  return (
    <Tag id={id} className={className}>
      {lines.map((line, i) => (
        <span
          key={i}
          data-reveal="mask"
          className={lineClassName}
          style={{ "--i": start + i } as React.CSSProperties}
        >
          <span>{line}</span>
        </span>
      ))}
    </Tag>
  );
}

/** Turn "plain [[marked]] text" into text with lime markers that draw in. */
export function withMarkers(text: string, startIndex = 0) {
  return text.split(/(\[\[[^\]]+\]\])/).map((part, i) => {
    const match = part.match(/^\[\[(.+)\]\]$/);
    if (!match) return part;
    return (
      <mark
        key={i}
        className="marker"
        data-reveal="marker"
        style={{ "--i": startIndex + i } as React.CSSProperties}
      >
        {match[1]}
      </mark>
    );
  });
}
