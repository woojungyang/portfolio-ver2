// Colour scales, semantic tokens (light/dark), spacing, radius and shadow — real values from the DS theme.
import { useState } from "react";
import s from "./case.module.css";
import { RADIUS, SCALES, SEMANTIC, SHADOW, SPACE } from "../dsTokens";

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (value: string) => {
    navigator.clipboard?.writeText(value).catch(() => undefined);
    setCopied(value);
    window.setTimeout(() => setCopied((c) => (c === value ? null : c)), 1200);
  };
  return { copied, copy };
}

export function ColorScales() {
  const { copied, copy } = useCopy();
  return (
    <div className={s.scales}>
      {SCALES.map((scale) => (
        <div key={scale.name} className={s.scaleRow}>
          <div className={s.scaleLabel}>
            <span>{scale.name}</span>
            <small>{scale.role}</small>
          </div>
          <div className={s.chips} style={{ ["--n" as string]: scale.swatches.length }}>
            {scale.swatches.map((w) => {
              const token = `--ds-color-${scale.name}-${w.stop}`;
              return (
                <button
                  key={w.stop}
                  type="button"
                  className={s.chip}
                  style={{ background: w.hex }}
                  title={`${token} · ${w.hex}`}
                  aria-label={`${token} ${w.hex} 복사`}
                  onClick={() => copy(w.hex)}
                >
                  <span className={s.chipTip}>{copied === w.hex ? "복사됨" : `${w.stop} · ${w.hex}`}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function SemanticTable() {
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead>
          <tr>
            <th>토큰</th>
            <th>Light</th>
            <th>Dark</th>
          </tr>
        </thead>
        {SEMANTIC.map((g) => (
          <tbody key={g.group}>
            {g.rows.map(([token, light, dark]) => (
              <tr key={token}>
                <td><code>{token}</code></td>
                <td><span className={s.sw} style={{ background: light }} /> <code className={s.val}>{light}</code></td>
                <td><span className={s.sw} style={{ background: dark }} /> <code className={s.val}>{dark}</code></td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

export function SpaceRadiusShadow() {
  return (
    <div className={s.found3}>
      <div>
        <h3 className={s.h3}>Space <span>{SPACE.length}</span></h3>
        <ul className={s.space}>
          {SPACE.map(([name, px]) => (
            <li key={name}>
              <code>{name}</code>
              <span className={s.spaceBar} style={{ width: px }} />
              <span className={s.val}>{px}px</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className={s.h3}>Radius <span>{RADIUS.length}</span></h3>
        <ul className={s.radius}>
          {RADIUS.map(([name, v]) => (
            <li key={name}>
              <span style={{ borderRadius: v }} />
              <code>{name}</code>
              <span className={s.val}>{v === "9999px" ? "full" : v}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className={s.h3}>Shadow <span>{SHADOW.length}</span></h3>
        <ul className={s.shadow}>
          {SHADOW.map(([name, v]) => (
            <li key={name}>
              <span style={{ boxShadow: v }} />
              <code>{name}</code>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
