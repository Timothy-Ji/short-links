import { useState } from "react";

export function ShortLink({ url }: { url: string }) {
  const [isCopied, setIsCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(url);
    setIsCopied(true);
  }

  return (
    <p role="status">
      <a href={url}>{url}</a>{" "}
      <button type="button" onClick={handleCopy}>
        {isCopied ? "Copied" : "Copy"}
      </button>
    </p>
  );
}
