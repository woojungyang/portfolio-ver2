// Outro — how to reach me, and nothing else
import s from "../a5.module.css";
import { profile } from "../data";
import Screen from "./Screen";
import { Reveal } from "./Scrub";

export default function Outro() {
  return (
    <Screen className={`${s.outro} ${s.onBlack}`} id="contact">
      <Reveal
        as="h2"
        className={`${s.outroTitle} ${s.serif}`}
        x={-90}
        range={[0, 0.6]}
        offset={["start 0.98", "start 0.6"]}
      >
        Contact
      </Reveal>
      <footer className={s.foot}>
        <p>
          You can email me at :{" "}
          <a className={s.footLink} href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <br />
          or find my code on{" "}
          <a
            className={s.footLink}
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            github.com/woojungyang
          </a>
        </p>
        <p className={s.socials}>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
          >
            GH
          </a>
          <a href={`mailto:${profile.email}`} aria-label="Email">
            @
          </a>
          <a href="#top" aria-label="맨 위로">
            ↑
          </a>
        </p>
      </footer>
    </Screen>
  );
}
