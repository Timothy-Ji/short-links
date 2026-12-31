import { useState } from "react";

export function CopyButton({ slug }: { slug: string }) {
  const [isCopied, setIsCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(`${location.origin}/${slug}`);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }

  return (
    <button type="button" aria-label={`${isCopied ? "Copied" : "Copy"} /${slug}`} onClick={handleCopy}>
      {isCopied ? "Copied" : "Copy"}
    </button>
  );
}
