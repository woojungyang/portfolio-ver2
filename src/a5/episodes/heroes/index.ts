// One file per case hero; heroes.tsx renders these and falls back to the old scene while a file exports null.
import type { HeroComponent } from "./core";
import dowhat from "./dowhat";
import admin from "./admin";
import refclone from "./refclone";
import clinic from "./clinic";
import together from "./together";
import onemove from "./onemove";
import wooteek from "./wooteek";
import eventplus from "./eventplus";
import sasurea from "./sasurea";
import fitdoc from "./fitdoc";
import biza from "./biza";

export const NEW: Record<string, HeroComponent | null> = { dowhat, admin, refclone, clinic, together, onemove, wooteek, eventplus, sasurea, fitdoc, biza };
