import { html } from "htm/react";
import { useState } from "react";
import { CheckCircle, PawPrint } from "@/components/CatIcons.js";
import styles from "./support.module.css";
export default function CopyValue({ label, value }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("کپی شد");
    } catch {
      setStatus("دستی کپی کن");
    }
  }
  return html`<div className=${styles.method}>
      <div>
        <bdi>${label}</bdi>
        <button
          type="button"
          aria-label=${"کپی " + label}
          onClick=${copy}
          onBlur=${() => setStatus("")}
        >
          ${status === "کپی شد" ? html`<${CheckCircle} />` : html`<${PawPrint} size=${18} />`}
          <span role="status">${status || "کپی"}</span>
        </button>
      </div>
      <code dir="ltr">${value}</code>
    </div>`;
}
