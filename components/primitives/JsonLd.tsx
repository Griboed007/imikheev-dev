/**
 * One `<script type="application/ld+json">` (019). `<` is escaped to `\u003c` so no value —
 * even a `</script>` in a title — can close the tag; JSON.parse of the text is unchanged.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
