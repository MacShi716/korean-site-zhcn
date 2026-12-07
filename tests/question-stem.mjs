/** Read Korean stem text without the speak button label. */
export function questionStemKoExpression() {
  return `(() => {
    const el = document.getElementById("question-stem");
    if (!el) return "";
    const fromData = el.getAttribute("data-ko");
    if (fromData) return fromData.trim();
    return el.textContent.replace(/\\s*🔊[\\s\\S]*$/, "").trim();
  })()`;
}