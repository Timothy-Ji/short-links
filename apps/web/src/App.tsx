import { useEffect, useState } from "react";

export function App() {
  const [status, setStatus] = useState("checking…");

  useEffect(() => {
    fetch("/api/health")
      .then((res) => setStatus(res.ok ? "connected" : `error ${res.status}`))
      .catch(() => setStatus("unreachable"));
  }, []);

  return (
    <main>
      <h1>Short Links</h1>
      <p>API: {status}</p>
    </main>
  );
}
