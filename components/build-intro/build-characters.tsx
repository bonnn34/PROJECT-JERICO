/** Server-rendered characters preserve the complete text from the first render.
 * Put the complete accessible name on the data-build="type" parent. Headline
 * line/outline selectors exclude these inline character spans. */
export function BuildCharacters({ text }: { text: string }) {
  return Array.from(text).map((character, index) => (
    <span data-build-char aria-hidden="true" key={index}>{character}</span>
  ));
}
