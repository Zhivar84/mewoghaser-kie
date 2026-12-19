import { html } from "htm/react";
import { Send, SupportCat } from "@/components/CatIcons.js";
import Navid from "./Navid.js";
import CopyValue from "./CopyValue.js";
import styles from "./support.module.css";
export const metadata = {
  title: "پشتیبانی | میوقصر کیه",
  description:
    "برای نوید از پیشنهادها و باگ‌های میوقصر کیه بنویس یا مهمونش کن به یک فنجون قهوه.",
};
const email = "non.noqteh@gmail.com";
const methods = [
  ["شماره کارت", "6219861928379360"],
  ["شماره شبا", "IR650560611828005315402601"],
  ["USDT · BSC (BEP20)", "0x12a51C9cAe93D91Fb2b3a579aC8ED9d9EF50DE7C"],
  ["TRX · TRON", "TW61xDG1JFohBzALGxK1EXUWnboi13S8f9"],
];
export default function Support() {
  return html`<div className=${styles.page}>
      <section className=${styles.hero}>
        <div>
          <h1>سلام، من نویدم!</h1>
          <p>
            گربهٔ برنامه‌نویسِ «میوقصر کیه» هستم. پیشنهادی داری یا باگی دیدی؟ برام بنویس کجا بودی و چی شد تا بتونم پیداش کنم.
          </p>
          <a href=${"mailto:" + email}>
            <${Send} size=${28} />
            <bdi dir="ltr">${email}</bdi>
          </a>
        </div>
        <${Navid} />
      </section>
      <section className=${styles.coffee}>
        <h2>
          <${SupportCat} size=${42} />
          یه فنجون قهوه برای این گربهٔ برنامه‌نویس؟
        </h2>
        <p>
          اگه از «میوقصر کیه» لذت بردی، می‌تونی مهمونم کنی به یه قهوه. حمایتت کمک می‌کنه وقت بیشتری برای بهتر کردنش بذارم.
        </p>
        <div className=${styles.grid}>
          ${methods.map(
            ([label, value]) =>
              html`<${CopyValue} key=${label} label=${label} value=${value} />`,
          )}
        </div>
        <small>
          قبل از واریز، مشخصات گیرنده رو چک کن. برای انتقال رمزارز، حتماً ارز و شبکه رو با هم تطبیق بده.
        </small>
      </section>
    </div>`;
}
