// Onemove: the member table's page checkbox.
// SelectReplay runs the selection logic of src/app/franchises/members/page.tsx and src/features/member/MemberTable.tsx
// as it was before commit 646f271 (2025-02-24) and after commit d369ad3 (2025-02-25): the same state, effects, useMemo
// dependency arrays and handlers, on eight sample members in two pages, so the wrong selection really happens in the
// reader's browser. Only the comparisons are written with === and the markup is the demo's own.
// FixLog lists the five commits of 2025-02-24 and 25 on those two files (line counts from git show --numstat).
/* eslint-disable react-hooks/exhaustive-deps -- the dependency arrays are copied from the case code on purpose */
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Held, useAutoplay } from "../case/motion";
import s from "./onemoveSelect.module.css";

type Sel = { id: number; name: string };
type Member = Sel & { page: number; branch: string; pass: string };
/** onPageSelected, tagged with the page whose members its closure holds (the demo reads it; the case code did not) */
type PageHandler = ((checked: boolean, members?: Member[]) => void) & { page?: number };

// sample members (names made up for the demo)
const MEMBERS: Member[] = [
  { id: 1, name: "김다온", page: 1, branch: "강남점", pass: "10회권" },
  { id: 2, name: "이한결", page: 1, branch: "강남점", pass: "3개월권" },
  { id: 3, name: "박소율", page: 1, branch: "역삼점", pass: "20회권" },
  { id: 4, name: "최윤후", page: 1, branch: "역삼점", pass: "1개월권" },
  { id: 5, name: "정하린", page: 2, branch: "강남점", pass: "10회권" },
  { id: 6, name: "한서진", page: 2, branch: "역삼점", pass: "6개월권" },
  { id: 7, name: "오지안", page: 2, branch: "강남점", pass: "20회권" },
  { id: 8, name: "윤도경", page: 2, branch: "역삼점", pass: "3개월권" },
];
const PAGES = [MEMBERS.slice(0, 4), MEMBERS.slice(4)];
const ALL: Sel[] = MEMBERS.map(({ id, name }) => ({ id, name }));

function Check({ checked, onClick, label, head, row }: { checked: boolean; onClick: () => void; label: string; head?: boolean; row?: number }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} aria-label={label} className={s.check} data-head={head || undefined} data-row={row} onClick={onClick}>
      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.6 6.3 5 8.6l4.4-5" /></svg>
    </button>
  );
}

/* the table body, the pages, and what the header checkbox's handler uses */
function Grid({ members, selected, onSelected, head, uses, page, onPage }: {
  members: Member[]; selected: Sel[]; onSelected: (m: Sel[]) => void; head: ReactNode; uses?: number; page: number; onPage: (p: number) => void;
}) {
  return (
    <>
      <div className={s.table} role="table" aria-label="회원 목록">
        <div className={s.tr} data-hrow="" role="row">
          <span role="columnheader">{head}</span>
          <span role="columnheader">이름</span>
          <span role="columnheader">지점</span>
          <span role="columnheader">수강권</span>
        </div>
        {members.map((m) => {
          // copied from MemberTable.tsx: the row checkbox finds the member in the list and adds or splices it
          const at = selected.findIndex((x) => x.id === m.id);
          return (
            <div key={m.id} className={s.tr} role="row">
              <span role="cell">
                <Check
                  checked={at > -1}
                  label={`${m.name} 선택`}
                  row={m.id}
                  onClick={() => {
                    if (at > -1) {
                      const copy = [...selected];
                      copy.splice(at, 1);
                      onSelected(copy);
                    } else onSelected([...selected, { id: m.id, name: m.name }]);
                  }}
                />
              </span>
              <span role="cell">{m.name}</span>
              <span role="cell">{m.branch}</span>
              <span role="cell">{m.pass}</span>
            </div>
          );
        })}
      </div>
      <div className={s.pager} role="group" aria-label="페이지">
        {[1, 2].map((p) => (
          <button key={p} type="button" aria-current={page === p ? "page" : undefined} onClick={() => onPage(p)}>{p}</button>
        ))}
      </div>
      <div className={s.probe} data-bad={uses !== page || undefined}>
        <span>헤더 체크박스가 쓰는 members</span>
        <b key={uses}>{uses}페이지 회원</b>
      </div>
    </>
  );
}

/* MemberTable.tsx before d369ad3: the columns, header checkbox included, are made again only when isPageSelected changes */
function TableBefore(p: { members: Member[]; selected: Sel[]; onSelected: (m: Sel[]) => void; isPageSelected: boolean; onPageSelected: PageHandler; page: number; onPage: (n: number) => void }) {
  const { isPageSelected, onPageSelected } = p;
  const columns = useMemo(
    () => ({
      head: <Check head checked={isPageSelected} label="이 페이지 전체 선택" onClick={() => onPageSelected(!isPageSelected)} />,
      uses: onPageSelected.page,
    }),
    [isPageSelected],
  );
  return <Grid {...p} head={columns.head} uses={columns.uses} />;
}

/* MemberTable.tsx after d369ad3: the header passes the members it draws, and members is in the dependency array */
function TableAfter(p: { members: Member[]; selected: Sel[]; onSelected: (m: Sel[]) => void; isPageSelected: boolean; onPageSelected: PageHandler; page: number; onPage: (n: number) => void }) {
  const { members, isPageSelected, onPageSelected } = p;
  const columns = useMemo(
    () => ({
      head: <Check head checked={isPageSelected} label="이 페이지 전체 선택" onClick={() => onPageSelected(!isPageSelected, members)} />,
      uses: members[0].page,
    }),
    [isPageSelected, members],
  );
  return <Grid {...p} head={columns.head} uses={columns.uses} />;
}

/* the frame around both versions: the toolbar of the member page, the table, and the selection list */
function Screen({ allSelected, onAll, selected, children }: { allSelected: boolean; onAll: (checked: boolean) => void; selected: Sel[]; children: ReactNode }) {
  const count = new Map<number, number>();
  selected.forEach((x) => count.set(x.id, (count.get(x.id) ?? 0) + 1));
  const chips = (list: [number, number][], ghost?: boolean) => (
    <ul className={s.chips} aria-hidden={ghost || undefined} data-ghost={ghost || undefined}>
      {list.map(([id, n], i) => {
        const m = MEMBERS.find((x) => x.id === id)!;
        return (
          <li key={id} style={{ ["--i" as string]: i }}>
            <span>{m.page}p</span>
            {m.name}
            {n > 1 && <b>×{n}</b>}
          </li>
        );
      })}
    </ul>
  );
  return (
    <div className={s.screen} data-ui="">
      <div className={s.actions}>
        {["수강권 부여", "수강권 연장/차감", "푸시 알림 보내기"].map((t, i) => (
          <span key={t} className={s.act} data-on={(selected.length > 0) || undefined} data-main={i === 2 || undefined}>{t}</span>
        ))}
      </div>
      <div className={s.bar}>
        <b>전체 회원 8명</b>
        <label className={s.all}>
          <Check checked={allSelected} label="전체 선택" onClick={() => onAll(!allSelected)} />
          <span>전체 선택 8명</span>
        </label>
      </div>
      {children}
      <div className={s.picked}>
        <p><code>selectedMembers</code><span>{selected.length}개</span></p>
        <div className={s.chipsHold}>
          {chips(MEMBERS.map((m) => [m.id, 2]), true)}
          {selected.length ? chips(Array.from(count.entries())) : <p className={s.empty}>비어 있음</p>}
        </div>
      </div>
    </div>
  );
}

/* members/page.tsx before 646f271 */
function Before() {
  const [page, setPage] = useState(1);
  const members = PAGES[page - 1];
  const currentPageMemberIds = useMemo(() => members.map((e) => e.id), [members]);
  const [selectedMembers, setSelectedMembers] = useState<Sel[]>([]);
  const [isPageSelected, setIsPageSelected] = useState(false);
  const [isAllSelected, setIsAllSelected] = useState(false);

  useEffect(() => {
    if (!!selectedMembers.length && selectedMembers.filter((e) => currentPageMemberIds.includes(e.id)).length === currentPageMemberIds.length)
      setIsPageSelected(true);
    else setIsPageSelected(false);
  }, [currentPageMemberIds, isPageSelected, selectedMembers]);

  useEffect(() => {
    if (selectedMembers.length > 0 && selectedMembers.length === ALL.length) {
      setIsAllSelected(true);
      setIsPageSelected(true);
    } else setIsAllSelected(false);
  }, [selectedMembers]);

  const onPageSelected: PageHandler = (checked) => {
    setIsPageSelected(checked);
    const pageMembers = members.map((e) => ({ id: e.id, name: e.name }));
    const newMembers = [...selectedMembers, ...pageMembers];
    const set = new Set(newMembers);
    const uniqueMembers = Array.from(set);
    if (checked) setSelectedMembers(uniqueMembers);
    else setSelectedMembers(selectedMembers.filter((e) => !currentPageMemberIds.includes(e.id)));
  };
  onPageSelected.page = page;

  return (
    <Screen
      allSelected={isAllSelected}
      onAll={(checked) => {
        setIsAllSelected(checked);
        if (checked) setSelectedMembers(ALL);
        else setSelectedMembers([]);
      }}
      selected={selectedMembers}
    >
      <TableBefore
        members={members}
        selected={selectedMembers}
        // the case code compared members.length with the array allMemberIds, which is always unequal
        onSelected={(m) => {
          if (isAllSelected) setIsAllSelected(false);
          setSelectedMembers(m);
        }}
        isPageSelected={isPageSelected}
        onPageSelected={onPageSelected}
        page={page}
        onPage={setPage}
      />
    </Screen>
  );
}

/* members/page.tsx after d369ad3 */
function After() {
  const [page, setPage] = useState(1);
  const members = PAGES[page - 1];
  const currentPageMemberIds = useMemo(() => members.map((e) => e.id), [members]);
  const [selectedMembers, setSelectedMembers] = useState<Sel[]>([]);

  const checkedPage = useMemo(() => {
    if (!selectedMembers.length) return false;
    else return selectedMembers.filter((e) => currentPageMemberIds.includes(e.id)).length === currentPageMemberIds.length;
  }, [selectedMembers, currentPageMemberIds]);

  const allMemberSelected = useMemo(() => {
    if (!selectedMembers.length) return false;
    else return selectedMembers.filter((item1) => ALL.some((item2) => item1.id === item2.id)).length === ALL.length;
  }, [selectedMembers]);

  const onPageSelected: PageHandler = (_checked, list = members) => {
    if (!checkedPage) setSelectedMembers([...selectedMembers, ...list.map(({ id, name }) => ({ id, name }))]);
    else setSelectedMembers(selectedMembers.filter((e) => !currentPageMemberIds.includes(e.id)));
  };

  return (
    <Screen
      allSelected={allMemberSelected}
      onAll={(checked) => {
        if (checked) setSelectedMembers(ALL);
        else setSelectedMembers([]);
      }}
      selected={selectedMembers}
    >
      <TableAfter
        members={members}
        selected={selectedMembers}
        onSelected={(m) => setSelectedMembers(m)}
        isPageSelected={checkedPage}
        onPageSelected={onPageSelected}
        page={page}
        onPage={setPage}
      />
    </Screen>
  );
}

const DEPS = ["useMemo(…, [isPageSelected])", "useMemo(…, [isPageSelected, members])"];

export function SelectReplay() {
  const [fixed, setFixed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  // plays by itself: page 1 works, then page 2 is shown while the header still uses page 1, then the same with the fix
  useAutoplay(root, [
    ["[data-head]", 1300],
    ["[data-head]", 1300],
    ["2", 2200],
    ["[data-head]", 2600],
    ["1", 2600],
    ["수정 뒤 코드", 1200],
    ["2", 2000],
    ["[data-head]", 2400],
    ["1", 2200],
    ["수정 전 코드", 1000],
  ], { first: 1200 });
  return (
    <div className={s.card} ref={root} data-stage="">
      <div className={s.head}>
        <div className={s.title}>
          <b>회원 관리</b>
          <code><Held show={DEPS[fixed ? 1 : 0]} all={DEPS} /></code>
        </div>
        <div className={s.seg} role="group" aria-label="코드">
          <button type="button" aria-pressed={!fixed} onClick={() => setFixed(false)}>수정 전 코드</button>
          <button type="button" aria-pressed={fixed} onClick={() => setFixed(true)}>수정 뒤 코드</button>
        </div>
      </div>
      <div className={s.stage} key={fixed ? "after" : "before"}>{fixed ? <After /> : <Before />}</div>
    </div>
  );
}

/* the five commits on the two files, 2025-02-24 and 25 */
const SAME = "간헐적으로 발생하는 회원관리 선택박스 이슈 수정";
const LOG: { day?: string; t: string; what: string; msg: string; page: string; table?: string; key?: boolean }[] = [
  { day: "2월 24일", t: "17:45", what: "첫 effect 의존성에서 isPageSelected 를 빼고, 전체 선택은 effect 대신 식으로 계산", msg: SAME, page: "+30 −15", table: "+7 −3", key: true },
  { t: "17:51", what: "17:45 에 바꾼 effect 와 핸들러를 되돌림", msg: SAME, page: "+16 −11" },
  { t: "18:08", what: "목록 조회가 끝나면 선택 목록을 비우는 effect 추가", msg: SAME, page: "+4 −1" },
  { t: "22:43", what: "그 effect 를 지우고, 필터가 바뀔 때 선택 목록을 비움", msg: "회원관리 필터링 수정시, 체크박스 초기화 되도록 수정", page: "+1 −23" },
  { day: "2월 25일", t: "15:01", what: "체크 여부 state 두 개와 effect 두 개를 지우고 useMemo 로 계산, 헤더 체크박스가 members 를 넘김", msg: SAME, page: "+23 −30", table: "+3 −3" },
];

export function FixLog() {
  return (
    <div className={s.log} data-stage="">
      <div className={s.logHead} aria-hidden="true">
        <span>커밋</span>
        <span>바꾼 것</span>
        <span>page.tsx</span>
        <span>MemberTable.tsx</span>
      </div>
      {LOG.map((r) => (
        <div key={r.t} className={s.logRow}>
          <span className={s.when}>{r.day && <small>{r.day}</small>}{r.t}</span>
          <div className={s.what}>
            <p>{r.what}</p>
            <q>{r.msg}</q>
          </div>
          <span className={s.cell} data-on="" aria-label={`page.tsx ${r.page}`}>{r.page}</span>
          <span className={s.cell} data-on={(r.table && !r.key) || undefined} data-key={r.key || undefined} aria-label={r.table ? `MemberTable.tsx ${r.table}` : "MemberTable.tsx 변경 없음"}>
            {r.key ? <>key 만 {r.table}</> : r.table ?? "–"}
          </span>
        </div>
      ))}
    </div>
  );
}
