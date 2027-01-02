// Onemove act 1: the one line the push modal shows the staff, next to the members the request carries.
// The modal is src/features/program/ProgramMembersPushModal.tsx as of d369ad3: title "푸시알림" and a close button, the
// "선택회원" row with "{selectedMembers[0].name} 외 {length - 1}명", the title input ("제목 입력", "0 / 65"), the content
// textarea ("내용 입력", "0 / 150"), "취소" and "보내기"; the request is
// data: { franchise, members: selectedMembers.map((e) => e.id), ...inputValues }.
// The toolbar is the three buttons of src/features/member/MemberTableActionGroup.tsx, which open only when
// selectedMembers is not empty ("회원 등록" is left out, as in onemoveSelect).
// The two lists are what one press of the header checkbox on page 2 leaves in selectedMembers with the code before and
// after the fix: page 1's four members, page 2's four members (onemoveSelect Before and After). Names and ids are the
// demo's sample members (onemoveSelect MEMBERS).
// Left out of the demo: the inputs stay empty, so "보내기" is drawn but does nothing (the modal sends only with a title
// and a content); "취소" and the close button only close the modal (in the case code onClose also empties the list).
import { useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import s from "./onemovePush.module.css";

type Mode = "before" | "after";
type Sel = { id: number; name: string; page: number };

const PAGE1: Sel[] = [
  { id: 1, name: "김다온", page: 1 }, { id: 2, name: "이한결", page: 1 }, { id: 3, name: "박소율", page: 1 }, { id: 4, name: "최윤후", page: 1 },
];
const PAGE2: Sel[] = [
  { id: 5, name: "정하린", page: 2 }, { id: 6, name: "한서진", page: 2 }, { id: 7, name: "오지안", page: 2 }, { id: 8, name: "윤도경", page: 2 },
];
const LIST: Record<Mode, Sel[]> = { before: PAGE1, after: PAGE2 };
const IDS = (list: Sel[]) => `[${list.map((e) => e.id).join(", ")}]`;
const FIRSTS = [PAGE1[0].name, PAGE2[0].name];
const ALL_IDS = [IDS(PAGE1), IDS(PAGE2)];
const ALL_NAMES = [...PAGE1, ...PAGE2].map((e) => e.name);

const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** one member in the request: the id that is sent, the name, and the page the member is on (the staff is on page 2) */
function Row({ m }: { m: Sel }) {
  return (
    <div className={s.row}>
      <code className={s.id}><Held show={String(m.id)} all={["1", "2", "3", "4", "5", "6", "7", "8"]} className={s.swap} /></code>
      <span className={s.nm}><Held show={m.name} all={ALL_NAMES} className={s.swap} /></span>
      <span className={s.pgTag} data-bad={m.page !== 2 || undefined}>{m.page}페이지 회원</span>
    </div>
  );
}

export function PushPreview() {
  const reduce = useRef(still()).current;
  const [mode, setMode] = useState<Mode>("before");
  const [open, setOpen] = useState(reduce);
  const selectedMembers = LIST[mode];

  const root = useRef<HTMLDivElement>(null);
  // the modal opens on the list the old code leaves, the list is switched while it is open, and it is closed
  useAutoplay(root, [
    ["푸시 알림 보내기", 3000],
    ["수정 뒤 코드", 3000],
    ["수정 전 코드", 2600],
    ["취소", 1500],
  ], { first: 1100 });

  return (
    <div className={s.card} ref={root} data-stage="">
      <div className={s.head}>
        <div className={s.title}>
          <b>푸시 알림 모달과 요청</b>
          <span>2페이지에서 헤더 체크박스를 한 번 누른 뒤</span>
        </div>
        <div className={s.seg} role="group" aria-label="코드">
          <button type="button" aria-pressed={mode === "before"} onClick={() => setMode("before")}>수정 전 코드</button>
          <button type="button" aria-pressed={mode === "after"} onClick={() => setMode("after")}>수정 뒤 코드</button>
        </div>
      </div>

      <div className={s.grid}>
        <div className={s.screen}>
          <p className={s.lab}><span>직원이 보는 화면</span><span>2페이지</span></p>
          <div className={s.acts}>
            <span className={s.act}>수강권 부여</span>
            <span className={s.act}>수강권 연장/차감</span>
            <button type="button" className={s.act} data-main="" disabled={!selectedMembers.length} onClick={() => setOpen(true)}>푸시 알림 보내기</button>
          </div>
          <p className={s.here}>
            <span>이 페이지의 회원</span>
            <b>{PAGE2.map((e) => e.name).join(", ")}</b>
          </p>
          <p className={s.hint} aria-hidden={open || undefined}>‘푸시 알림 보내기’를 누르면 선택 목록을 그대로 모달에 넘겨요.</p>

          {open && (
            <div className={s.scrim}>
              <div className={s.modal} role="dialog" aria-label="푸시알림">
                <div className={s.mHead}>
                  <b>푸시알림</b>
                  <button type="button" className={s.x} aria-label="닫기" onClick={() => setOpen(false)}>
                    <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" /></svg>
                  </button>
                </div>
                <div className={s.item} data-gray="">
                  <span>선택회원</span>
                  <span className={s.who}>
                    <Held show={selectedMembers[0].name} all={FIRSTS} className={s.swap} />
                    {selectedMembers.length > 1 && <span>{` 외 ${selectedMembers.length - 1}명`}</span>}
                  </span>
                </div>
                <div className={s.item}>
                  <span className={s.ph}>제목 입력</span>
                  <span className={s.count}>0 / 65</span>
                </div>
                <div className={s.area}>
                  <span className={s.ph}>내용 입력</span>
                  <span className={s.count}>0 / 150</span>
                </div>
                <div className={s.mFoot}>
                  <button type="button" className={s.btn} onClick={() => setOpen(false)}>취소</button>
                  <span className={s.btn} data-main="">보내기</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className={s.req} data-open={open || undefined}>
          <p className={s.lab}><span>보내기를 누르면 가는 요청</span><span>members {selectedMembers.length}명</span></p>
          <pre className={s.data}>
            {"data: {\n  franchise,\n  "}
            <mark>{"members: "}<span className={s.inl}><Held show={IDS(selectedMembers)} all={ALL_IDS} className={s.swap} /></span></mark>
            {",\n  ...inputValues,\n}"}
          </pre>
          <div className={s.ids}>
            <p className={s.part}>모달에 이름이 보이는 회원</p>
            <Row m={selectedMembers[0]} />
            <p className={s.part}>{`모달에는 ‘외 ${selectedMembers.length - 1}명’으로만 보이는 회원`}</p>
            <div className={s.rest}>
              {selectedMembers.slice(1).map((m, i) => <Row key={i} m={m} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
