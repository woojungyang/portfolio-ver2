// The December persona review (commit be08388469, 2026-12-09, "페르소나 UX 리뷰 FE 개선") as two walks: the screens each
// persona works through, the spot where the screen gave no answer before that commit, and what the commit put there.
// The personas (a front-desk staffer and a subdivided-sales officer) are the user's account. Putting the front-desk
// staffer on the booking screens and the officer on the subdivided-sales screens follows the commit's two scopes; it is
// this write-up's reading, as is the order of the screens. Field names and messages are the shipped ko strings right
// before and at that commit (commit export 2026-12-25); each screen is cut down to the part that changed. Eight of the
// commit's fifteen fixes are shown. Names, room numbers, dates, amounts and counts are illustrative.
import { useRef, useState, type ReactNode } from "react";
import { Held, useAutoplay, type AutoStep } from "../case/motion";
import d from "./demos.module.css";
import p from "./adminProxy.module.css";
import w from "./adminPersona.module.css";

type StopKey = "chip" | "filter" | "ratio" | "won" | "register" | "grant" | "cancel" | "transfer";
type Stop = { key: StopKey; screen: string; spot: string; crumb: string; stuck: string; fix: string; live?: string };
type Person = { key: "front" | "owner"; name: string; job: string; stops: Stop[] };

const PEOPLE: Person[] = [
  {
    key: "front",
    name: "프런트 직원",
    job: "부킹 화면을 써요. 객실이 팔리고 있는지 보고, 요금과 재고를 확인해요.",
    stops: [
      {
        key: "chip", screen: "객실 관리", spot: "판매 상태", crumb: "부킹엔진 › 객실 관리",
        stuck: "목록의 판매 칸에는 ‘판매 불가’ 칩만 있었어요. 왜 못 파는지는 목록에 없었어요.",
        fix: "칩에 마우스를 올리면 고칠 일과 원인, 결과가 한 줄로 나와요. 원인과 결과를 화살표로 잇던 문장도 ‘원인:’과 ‘결과:’로 나눠 적었어요.",
      },
      {
        key: "filter", screen: "요금과 재고", spot: "넘어온 필터", crumb: "부킹엔진 › 요금과 재고", live: "전체 보기",
        stuck: "다른 화면에서 넘어오면 일부 객실만 걸러진 표가 열려요. 걸러서 보여 주는 중이라는 표시는 없었어요.",
        fix: "표 위에 ‘필터 적용 중’과 걸러진 개수를 적고, 한 번에 푸는 [전체 보기]를 붙였어요.",
      },
      {
        key: "ratio", screen: "요금과 재고", spot: "칸의 숫자", crumb: "부킹엔진 › 요금과 재고",
        stuck: "칸마다 ‘3/10’ 같은 숫자가 있어요. 무엇을 무엇으로 나눈 값인지는 화면에 없었고, 객실 줄과 상품 줄은 나누는 값도 서로 달라요.",
        fix: "범례에 줄마다 무엇을 무엇으로 나눈 값인지 적었어요.",
      },
      {
        key: "won", screen: "요금과 재고", spot: "요금 표기", crumb: "부킹엔진 › 요금과 재고",
        stuck: "요금 칸의 금액은 1만 원이 넘으면 ‘18.5만’처럼 줄여 적혔어요. 금액을 원 단위 그대로 적는 화면과 표기가 달랐어요.",
        fix: "1억 원이 안 되는 금액은 줄이지 않고 원 단위 그대로 적어요. 범례의 단위 설명도 같이 바꿨어요.",
      },
    ],
  },
  {
    key: "owner",
    name: "수분양 담당자",
    job: "수분양 화면을 써요. 수분양자를 등록하고, 숙박권을 지급하고, 예약을 취소하고, 명의 변경을 처리해요.",
    stops: [
      {
        key: "register", screen: "수분양자", spot: "새 수분양자 등록", crumb: "수분양 관리 › 수분양자 › 새 수분양자",
        stuck: "채우지 않은 칸 때문에 저장이 막혀도 제목은 ‘저장 실패’였어요. 서버가 저장하지 못한 것인지 내가 덜 채운 것인지 제목으로는 알 수 없었어요.",
        fix: "덜 채워서 막혔을 때는 제목이 ‘입력 필요 2건’처럼 남은 개수로 나와요. 빗금으로 이어 붙이던 항목은 한 줄에 하나씩 나눴어요.",
      },
      {
        key: "grant", screen: "숙박권", spot: "숙박권 지급", crumb: "수분양 관리 › 숙박권 › 숙박권 지급",
        stuck: "지급할 수 없는 사유가 여러 개면 한 줄에 이어 붙어 나왔어요. 어느 메뉴에서 풀어야 하는지는 괄호 안을 읽어야 알 수 있었어요.",
        fix: "사유를 한 줄에 하나씩 나누고 위에 개수를 적었어요. 지급 기준에서 풀어야 하는 사유에는 그 메뉴로 가는 링크를 붙였어요.",
      },
      {
        key: "cancel", screen: "예약", spot: "대리예약 취소", crumb: "수분양 관리 › 예약 › 예약 취소",
        stuck: "취소가 거절되면 창이 닫히고 알림만 떴어요. 다시 열면 적어 둔 취소 사유는 지워져 있었어요.",
        fix: "거절된 이유가 창 안에 나오고, 적어 둔 취소 사유도 그대로 남아 있어요.",
      },
      {
        key: "transfer", screen: "명의 변경", spot: "진행 상태", crumb: "수분양 관리 › 명의 변경",
        stuck: "접수만 한 명의 변경을 열면 아직 차례가 오지 않은 칸이 전부 ‘미설정’이었어요. 빠뜨린 설정인지 아직 차례가 아닌 것인지 알 수 없었어요.",
        fix: "차례가 오지 않은 칸은 ‘확인 전’, ‘적용 전’으로 적고, 언제 채워지는지도 함께 적었어요.",
      },
    ],
  },
];
const STOPS = PEOPLE.flatMap((x) => x.stops);
const STUCKS = STOPS.map((s) => s.stuck);
const FIXES = STOPS.map((s) => s.fix);
/* plays by itself: each person's screens in order; on every screen, first where it stopped, then what was put there */
const AUTO: AutoStep[] = PEOPLE.flatMap((x) =>
  x.stops.flatMap((s, i): AutoStep[] => [
    [i === 0 ? `[data-p="${x.key}"]` : `[data-s="${i}"]`, 2800],
    ["리뷰 후", s.live ? 2200 : 3400],
    ...(s.live ? [[s.live, 2300] as AutoStep] : []),
  ]),
);

/* shipped strings (ko) */
const REJECT_BEFORE = "취소 규정이 확정되지 않아 지금은 취소 불가";
const REJECT_AFTER = "취소 규정 미확정으로 취소 불가 · 화면에서 해결할 수 없는 상태로 시스템 담당자 확인 필요";
const BLOCKS = [
  "정책 지급 단위와 계약 구조 불일치 (위 계약 대상 항목에서 호실 선택 또는 지급 기준에서 단위 맞는 정책 선택 필요)",
  "정책 시즌 배정과 계약·사용기간 불일치 (지급 기준에서 시즌 배정 확인 필요)",
];
const MISSING = ["로그인 ID 미입력", "임시 비밀번호 미입력"];
const DAYS = ["12.14 월", "12.15 화", "12.16 수"];
const REST: [string, string[]][] = [
  ["디럭스 더블", ["3/10", "4/10", "6/10"]],
  ["패밀리 트윈", ["2/6", "2/6", "5/6"]],
  ["온돌 스위트", ["1/3", "0/3", "2/3"]],
  ["스탠다드 트윈", ["5/12", "7/12", "9/12"]],
];
const RATES: [string, [string, string][]][] = [
  ["룸온리 회원가", [["18.5만", "185,000"], ["18.5만", "185,000"], ["22만", "220,000"]]],
  ["룸온리 비회원가", [["20만", "200,000"], ["20만", "200,000"], ["24만", "240,000"]]],
  ["조식 패키지 회원가", [["23.5만", "235,000"], ["23.5만", "235,000"], ["27만", "270,000"]]],
  ["조식 패키지 비회원가", [["25만", "250,000"], ["25만", "250,000"], ["29만", "290,000"]]],
];

function Lab({ children, req }: { children: string; req?: boolean }) {
  return <span className={w.lab}>{children}{req && <i aria-hidden="true">*</i>}</span>;
}
/** One spot before and after the commit, laid out in one cell so the screen keeps its height when it changes. */
function Swap({ on, a, b, block }: { on: boolean; a: ReactNode; b: ReactNode; block?: boolean }) {
  const T = block ? "div" : "span";
  return (
    <T className={w.swap}>
      <T key={`a${on}`} aria-hidden={on || undefined} data-off={on ? "" : undefined}>{a}</T>
      <T key={`b${on}`} aria-hidden={!on || undefined} data-off={on ? undefined : ""} data-b="">{b}</T>
    </T>
  );
}

function CancelDialog({ kept, mark }: { kept?: boolean; mark?: ReactNode }) {
  return (
    <div className={w.dialog} role="group" aria-label="예약 취소">
      <b>예약을 취소할까요?</b>
      <p>예약이 취소되고 사용한 숙박권 2장이 반환됩니다.</p>
      {kept && <div className={w.danger} data-new="" role="alert">{REJECT_AFTER}</div>}
      <div className={w.f}>
        <span><Lab req>취소 사유</Lab>{mark}</span>
        <div className={w.area}>
          {kept ? <span className={w.hl}>수분양자 요청으로 일정 취소</span> : <span data-ph="">예) 수분양자 일정 변경</span>}
        </div>
      </div>
      <div className={w.dfoot}><span className={w.dbtn}>예약 취소</span></div>
    </div>
  );
}

function Screen({ k, after, all, onAll }: { k: StopKey; after: boolean; all: boolean; onAll: () => void }) {
  // the mark sits where this person stops; it leaves when the answer is on the screen
  const q = <i className={w.q} data-off={after ? "" : undefined} aria-hidden="true">?</i>;
  const wait = after ? undefined : "";
  switch (k) {
    case "chip":
      return (
        <div className={w.list}>
          <div><span>판매</span><span>객실명</span></div>
          <div><span><em data-t="ok">판매 중</em></span><span>디럭스 더블</span></div>
          <div><span><em data-t="warn">설정 필요 2/5</em></span><span>패밀리 트윈</span></div>
          <div>
            <span><em data-t="bad">판매 불가</em>{q}</span><span>스위트 오션</span>
            <span key={String(after)} className={w.tip} data-wait={wait} aria-hidden={!after || undefined} role="tooltip">
              투숙 기간 변경 · 원인: 투숙 기간 2026.12.31 종료 · 결과: 예약 불가
            </span>
          </div>
          <div><span><em data-t="ok">판매 중</em></span><span>온돌 스위트</span></div>
          <div><span><em data-t="ok">판매 중</em></span><span>스탠다드 트윈</span></div>
        </div>
      );
    case "filter": {
      const on = after && !all;
      return (
        <>
          <div className={w.notice} data-on={on ? "" : undefined} data-wait={on ? undefined : ""} aria-hidden={!on || undefined}>
            <span>필터 적용 중 · 객실 1건만 표시</span>
            <button type="button" className={w.link} disabled={!on} onClick={onAll}>전체 보기</button>
          </div>
          <div className={w.grid}>
            <div><span>대상</span>{DAYS.map((x) => <span key={x}>{x}</span>)}</div>
            <div><span>스위트 오션{q}</span><span>0/4</span><span>1/4</span><span>0/4</span></div>
            {REST.map(([name, cells], i) => (
              <div key={`${name}${all}`} data-in={all ? i + 1 : undefined} data-wait={all ? undefined : ""}>
                <span>{name}</span>{cells.map((x, c) => <span key={c}>{x}</span>)}
              </div>
            ))}
          </div>
        </>
      );
    }
    case "ratio":
      return (
        <>
          <div className={w.grid}>
            <div><span>대상</span>{DAYS.map((x) => <span key={x}>{x}</span>)}</div>
            <div><span>디럭스 더블</span><span>3/10{q}</span><span>4/10</span><span>6/10</span></div>
            <div data-prod=""><span>룸온리</span><span>2/6</span><span>3/6</span><span>4/6</span></div>
            <div data-prod=""><span>조식 패키지</span><span>1/4</span><span>1/4</span><span>2/4</span></div>
            <div data-sum=""><span>잔여 합계</span><span>7</span><span>6</span><span>4</span></div>
          </div>
          <p key={String(after)} className={w.legend} data-new={after ? "" : undefined} data-wait={wait} aria-hidden={!after || undefined}>
            숫자 A/B — 객실 줄: 판매 수 / 총 재고 · 상품 줄: 판매 수 / 상품 배정 · 잔여 합계 줄: 남은 객실 수
          </p>
        </>
      );
    case "won":
      return (
        <>
          <div className={w.grid}>
            <div><span>디럭스 더블 요금</span>{DAYS.map((x) => <span key={x}>{x}</span>)}</div>
            {RATES.map(([name, cells], r) => (
              <div key={name} data-prod="">
                <span>{name}</span>
                {cells.map(([short, full], c) => (
                  <span key={c}><Swap on={after} a={<>{short}{r === 0 && c === 0 && q}</>} b={full} /></span>
                ))}
              </div>
            ))}
          </div>
          <p className={w.legend}>
            <Swap on={after} a="금액 단위: 원 (1만 이상 만·억)" b={<span className={w.hl}>금액 단위: 원 (1억 이상 억)</span>} />
          </p>
        </>
      );
    case "register":
      return (
        <div className={w.card}>
          <div className={w.callout} role="alert">
            <b><Swap on={after} a="저장 실패" b={<span className={w.hl}>입력 필요 2건</span>} />{q}</b>
            <Swap block on={after} a={<p>{MISSING.join(" / ")}</p>} b={MISSING.map((x) => <p key={x}>{x}</p>)} />
          </div>
          <h5>계정 발급</h5>
          <div className={w.row2}>
            <div className={w.f}><Lab req>로그인 ID</Lab><div className={w.ctl} data-bad="" /></div>
            <div className={w.f}><Lab req>임시 비밀번호</Lab><div className={w.ctl} data-bad="" /></div>
          </div>
        </div>
      );
    case "grant":
      return (
        <div className={w.card}>
          <dl className={w.info}>
            <div><dt>받는 수분양자</dt><dd>수분양자 A</dd></div>
            <div><dt>계약</dt><dd>1203호</dd></div>
          </dl>
          <h5>지급 기준</h5>
          <Swap
            block
            on={after}
            a={<p className={w.warn}>지급 불가 사유: {BLOCKS.join(" · ")}{q}</p>}
            b={
              <div className={w.warnList}>
                <p className={w.warn}><span className={w.hl}>지급 불가 사유 2건</span></p>
                {BLOCKS.map((x) => (
                  <p key={x} className={w.warn}>{x} <span className={w.link}>지급 기준으로 이동</span></p>
                ))}
              </div>
            }
          />
        </div>
      );
    case "cancel":
      return (
        <>
          <div className={w.toast} data-wait={after ? "" : undefined} aria-hidden={after || undefined} role="status">
            <i aria-hidden="true">!</i><span>{REJECT_BEFORE}</span>
          </div>
          {/* before: the window closed and reopens empty; after: it stays open, taller by the reason it now shows */}
          <Swap block on={after} a={<CancelDialog mark={q} />} b={<CancelDialog kept />} />
        </>
      );
    case "transfer": {
      const soon = <Swap on={after} a={<span className={w.unset}>미설정</span>} b={<><span className={w.hl}>확인 전</span><small>영향 확인 시 자동 계산</small></>} />;
      const later = <Swap on={after} a={<span className={w.unset}>미설정</span>} b={<span className={w.hl}>적용 전</span>} />;
      return (
        <>
          <div className={w.dhead}><b>명의 변경</b><em>초안</em></div>
          <dl className={w.fields}>
            <div><dt>예약 연동 상태</dt><dd>{soon}{q}</dd></div>
            <div><dt>정산 연동 상태</dt><dd>{soon}</dd></div>
            <div><dt>연동 예약 수</dt><dd>{soon}</dd></div>
            <div><dt>조율 상태</dt><dd>{later}</dd></div>
            <div><dt>최종 결정</dt><dd>{later}</dd></div>
          </dl>
        </>
      );
    }
  }
}

export function PersonaWalkDemo() {
  const [pi, setPi] = useState(0);
  const [si, setSi] = useState(0);
  const [after, setAfter] = useState(false);
  const [all, setAll] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root, AUTO, { first: 1400 });
  const person = PEOPLE[pi];
  const stop = person.stops[si];
  const go = (np: number, ns: number) => { setPi(np); setSi(ns); setAfter(false); setAll(false); };

  return (
    <div className={d.fs} ref={root} data-stage="">
      <p className={d.pbHint}>
        두 사람이 거치는 화면을 순서대로 놓았어요. <b>사람과 화면을 눌러 보세요.</b> 리뷰 전에 어디서 멈췄는지, 12월 9일 커밋이 그 자리에 무엇을 넣었는지 나와요.
      </p>
      <div className={w.who} role="group" aria-label="따라갈 사람">
        {PEOPLE.map((x, i) => (
          <button key={x.key} type="button" data-p={x.key} aria-pressed={pi === i} onClick={() => go(i, 0)}>
            <b>{x.name}</b>
            <span>{x.job}</span>
          </button>
        ))}
      </div>
      <div className={w.route}>
        <i className={w.track} aria-hidden="true"><b style={{ transform: `scaleX(${(si + 1) / person.stops.length})` }} /></i>
        <ol key={person.key}>
          {person.stops.map((s, i) => (
            <li key={s.key}>
              <button type="button" data-s={i} aria-pressed={si === i} data-past={i < si ? "" : undefined} onClick={() => go(pi, i)}>
                <b>{s.spot}</b>
                <span>{s.screen}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className={w.stage} data-stage="">
        <div className={`${p.app} ${w.win}`} data-ui="">
          <div className={w.panes}>
            {STOPS.map((s) => {
              const on = s.key === stop.key;
              return (
                <div key={s.key} className={w.pane} data-on={on ? "" : undefined} aria-hidden={!on || undefined}>
                  <p className={w.crumb}>{s.crumb}</p>
                  <Screen k={s.key} after={on && after} all={on && all} onAll={() => setAll(true)} />
                </div>
              );
            })}
          </div>
        </div>
        <div className={w.read}>
          <div className={w.seg} role="group" aria-label="리뷰 전과 후">
            <button type="button" aria-pressed={!after} onClick={() => { setAfter(false); setAll(false); }}>리뷰 전</button>
            <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>리뷰 후</button>
          </div>
          <div className={w.note} data-bad="">
            <b>이 사람이 멈추는 곳</b>
            <p><Held show={stop.stuck} all={STUCKS} className={d.txb} /></p>
          </div>
          <div key={`${stop.key}:${after}`} className={w.note} data-in={after ? "" : undefined} data-wait={after ? undefined : ""} aria-hidden={!after || undefined}>
            <b>그 자리에 넣은 것</b>
            <p><Held show={stop.fix} all={FIXES} /></p>
          </div>
        </div>
      </div>
      <p className={d.rbCredit}>칸 이름과 안내 문구는 12월 9일 커밋 전후의 실제 문구예요. 화면은 바뀐 부분만 줄여 그렸고, 화면을 놓은 순서는 이 글에서 정리한 거예요. 이름, 호실, 날짜, 금액, 수량은 예시 값이에요.</p>
    </div>
  );
}
