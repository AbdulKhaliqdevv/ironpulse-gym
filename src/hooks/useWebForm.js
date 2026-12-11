import { useCallback, useState } from "react";
import { FORM_CONFIG } from "../config";

/** Sends a form to the Apps Script endpoint. status: idle | sending | ok | error */
export function useWebForm() {
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  const send = useCallback(async (fields) => {
    setStatus("sending");
    try {
      const res = await fetch(FORM_CONFIG.endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" }, // keeps the request "simple": no CORS preflight
        body: JSON.stringify({ domain: window.location.hostname, ...fields }),
      });
      const json = await res.json();
      if (json.success) {
        setStatus("ok");
        setMessage("Thank you! We received your message and will contact you shortly.");
        return true;
      }
      setStatus("error");
      setMessage(json.message || "Something went wrong. Please try again.");
    } catch {
      setStatus("error");
      setMessage("Network error. Please check your connection or message us on WhatsApp.");
    }
    return false;
  }, []);

  const reset = useCallback(() => {
    setStatus("idle");
    setMessage("");
  }, []);
  return { status, message, send, reset };
}
