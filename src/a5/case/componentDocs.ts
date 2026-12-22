// One docs page per component group. Previews are screenshots of the real built components
// (public/ds-shots, captured by .claude/qa/ds-shots.cjs in light and dark); props come from JSDoc (dsApi.json).

export interface DocSection {
  title: string;
  desc: string;
  shot: string;
  code: string;
}
export interface ComponentDoc {
  id: string;
  title: string;
  lead: string;
  api: string[];
  when?: string;
  sections: DocSection[];
}

export const COMPONENT_DOCS: ComponentDoc[] = [
  {
    id: "button",
    title: "Button",
    lead: "기본 액션 버튼. 모양(variant) 6종 · 색(color) 5종 · 크기 5단계를 조합합니다.",
    api: ["Button"],
    when: "loading 이면 스피너를 띄우고 자동으로 비활성. pressed·defaultPressed·onPressedChange 를 주면 토글 버튼으로 동작합니다.",
    sections: [
      {
        title: "크기",
        desc: "xs·sm·md·lg·xl 5단계, 기본값은 sm. Input·Checkbox 도 같은 5단계를 씁니다.",
        shot: "button-sizes",
        code: `<Button size="xs" color="primary">저장</Button>
<Button size="sm" color="primary">저장</Button>  {/* 기본 */}
<Button size="md" color="primary">저장</Button>
<Button size="lg" color="primary">저장</Button>
<Button size="xl" color="primary">저장</Button>`,
      },
      {
        title: "모양 × 색",
        desc: "위에서부터 solid · soft · outline · ghost (이 밖에 flat · link). 색은 default · primary · danger · success · warning 이고, 실제 값은 시멘틱 토큰에서 옵니다.",
        shot: "button-matrix",
        code: `<Button variant="solid" color="primary">저장</Button>
<Button variant="soft" color="danger">삭제</Button>
<Button variant="outline">취소</Button>
<Button variant="ghost" color="success">저장</Button>`,
      },
      {
        title: "상태",
        desc: "loading · disabled · pressed(토글) · link. 토글은 예전 ToggleButton 을 흡수한 것입니다.",
        shot: "button-states",
        code: `<Button color="primary" loading>저장</Button>
<Button disabled>비활성</Button>
<Button variant="outline" defaultPressed>고정됨</Button>
<Button variant="link" color="primary">자세히</Button>`,
      },
    ],
  },
  {
    id: "tag",
    title: "Tag",
    lead: "라벨·상태·카운트를 표시하는 칩. StatusChip · ProfileChip · CountBadge 를 하나로 합쳤습니다.",
    api: ["Tag"],
    when: "dot(상태 점) · leading(아바타·아이콘) · monospace(코드·ID) · closable(닫기) 를 지원하고, count 를 주면 숫자 배지가 됩니다.",
    sections: [
      {
        title: "톤 × 모양",
        desc: "위에서부터 soft · outline · solid, 색은 neutral · info · success · warning · danger · premium.",
        shot: "tag",
        code: `<Tag color="info">진행</Tag>
<Tag color="success" variant="outline">완료</Tag>
<Tag color="danger" variant="solid">취소</Tag>`,
      },
    ],
  },
  {
    id: "input",
    title: "Input",
    lead: "한 줄 텍스트 입력. text · email · number · password · search · date 등 10가지 type 을 받습니다.",
    api: ["Input"],
    when: "Field 안에 두면 id · invalid · disabled · required 가 자동으로 연결됩니다. onChange 는 문자열 값을 주고, debounceMs 로 지연시킬 수 있습니다.",
    sections: [
      {
        title: "기본 · 오류 · 비활성",
        desc: "기본 · invalid · disabled.",
        shot: "input",
        code: `<Input placeholder="검색어 입력" />
<Input defaultValue="잘못된 값" invalid />
<Input placeholder="비활성" disabled />`,
      },
    ],
  },
  {
    id: "pagination",
    title: "Pagination",
    lead: "목록 하단의 페이지 이동. DataTable 에 pagination 을 넘기면 표 아래에 붙습니다.",
    api: [],
    sections: [
      {
        title: "기본",
        desc: "처음 · 이전 · 페이지 번호 · 다음 · 끝. 범위 문구는 labels.range 로 바꿉니다.",
        shot: "pagination",
        code: `<Pagination total={240} limit={20} page={page} onChange={setPage} />`,
      },
    ],
  },
  {
    id: "callout",
    title: "Callout",
    lead: "화면 안에 두는 안내 문구(아이콘 + 제목·본문). Callout · CalloutIcon · CalloutText 를 조합합니다.",
    api: [],
    sections: [
      {
        title: "안내 · 경고",
        desc: "예전 Alert 와 시스템 배너를 이 컴포넌트 하나로 합쳤습니다.",
        shot: "callout",
        code: `<Callout color="primary">
  <CalloutIcon />
  <CalloutText>변경 사항은 저장 후 바로 반영됩니다.</CalloutText>
</Callout>
<Callout color="warning">
  <CalloutIcon />
  <CalloutText title="확인 필요">폐기 처리된 항목은 복구할 수 없습니다.</CalloutText>
</Callout>`,
      },
    ],
  },
  {
    id: "empty",
    title: "EmptyState",
    lead: "비어 있는 목록·표·페이지의 안내. 아이콘 → 제목 → 설명 → 동작(CTA) 순서로 세로 가운데 정렬합니다.",
    api: ["EmptyState"],
    when: "size 는 sm · md · lg — 표의 empty 자리부터 전체 페이지까지. 표 안에 md 를 쓴 것을 /ds-fix 가 sm 으로 고쳤습니다.",
    sections: [
      {
        title: "기본",
        desc: "기본 크기(md).",
        shot: "empty",
        code: `<EmptyState title="데이터가 없습니다" description="조건을 바꿔 다시 검색해 보세요." />
<DataTable empty={{ content: <EmptyState size="sm" title="데이터가 없습니다" /> }} … />`,
      },
    ],
  },
];
