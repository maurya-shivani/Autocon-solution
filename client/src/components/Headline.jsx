/**
 * Renders a headline from Site Settings: "\n" becomes a line break and the
 * highlighted word (first match on each line) is shown in the brand gradient.
 */
export default function Headline({ text, highlight }) {
  return String(text || '')
    .split('\n')
    .map((line, i, lines) => {
      const at = highlight ? line.indexOf(highlight) : -1;
      return (
        <span key={i}>
          {at === -1 ? (
            line
          ) : (
            <>
              {line.slice(0, at)}
              <span className="text-gradient-brand">{highlight}</span>
              {line.slice(at + highlight.length)}
            </>
          )}
          {i < lines.length - 1 && <br />}
        </span>
      );
    });
}
