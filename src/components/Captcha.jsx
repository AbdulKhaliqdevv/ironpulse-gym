import { useCallback, useEffect, useRef, useState } from "react";
import { makeCaptcha, matchesCaptcha } from "../lib/captcha.js";

export function useCaptcha() {
  const [code, setCode] = useState(""); // made after mount, so server and client HTML match
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const ref = useRef(null);

  const refresh = useCallback(() => {
    setCode(makeCaptcha());
    setInput("");
    setError("");
  }, []);
  useEffect(() => refresh(), [refresh]);

  const type = (value) => {
    setInput(value);
    setError("");
  };

  // true only when the typed text matches; a wrong guess gets a new code
  const verify = () => {
    if (matchesCaptcha(code, input)) return true;
    if (input.trim()) {
      setCode(makeCaptcha());
      setInput("");
      setError("That code did not match. Type the new one.");
    } else {
      setError("Please type the code shown.");
    }
    ref.current?.focus();
    return false;
  };

  const ok = matchesCaptcha(code, input);
  return { code, input, type, ok, error, verify, refresh, ref };
}

export default function Captcha({ id, captcha }) {
  const { code, input, type, ok, refresh, ref } = captcha;
  const error = captcha.error || (input.length === 5 && !ok ? "That code did not match." : "");
  return (
    <div className="captcha">
      <label htmlFor={id}>Type the code shown</label>
      <div className="captcha__row">
        <span className="captcha__code" role="img" aria-label={"Code: " + code.split("").join(" ")}>
          {[...code].map((c, i) => (
            <span key={i} aria-hidden="true" style={{ transform: `rotate(${((c.charCodeAt(0) * (i + 3)) % 31) - 15}deg)` }}>
              {c}
            </span>
          ))}
        </span>
        <button type="button" className="captcha__new" onClick={refresh} aria-label="Get a new code">
          &#8635;
        </button>
        <input id={id} ref={ref} type="text" value={input} onChange={(e) => type(e.target.value)} maxLength={5} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="Code" aria-invalid={error ? "true" : undefined} aria-describedby={error ? id + "-err" : undefined} />
      </div>
      {error && (
        <p className="captcha__err" id={id + "-err"} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
