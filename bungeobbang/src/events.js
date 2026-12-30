// 사건 데이터. 선택지의 효과: rep 평판, money 돈, ally 이웃 관계, fish 내줄 붕어빵 수(warm이면 따뜻한 것만), busy 손이 묶이는 초
(function (root) {
  'use strict';
  const EVENTS = {
    haggle: {
      who: '단골이라는 아저씨', role: 'jinsang', time: 22,
      line: '어제는 4개 이천 원이었잖아! 나 단골인데 깎아 줘야지.',
      choices: [
        { id: 'explain', label: '재료값을 차분히 설명한다', rep: 2, busy: 6, say: '"…요새 팥값이 오르긴 했지." 투덜대며 물러났어요.' },
        { id: 'extra', label: '한 마리 덤으로 준다', fish: 1, rep: 8, busy: 1, say: '"역시 사장님!" 동네에 좋은 소문이 났어요.' },
        { id: 'discount', label: '500원 깎아 준다', money: -500, rep: -1, busy: 1, say: '"내일도 깎아 줘." 줄 선 손님들이 눈치를 봐요.' },
        { id: 'fight', label: '"안 살 거면 가세요!"', rep: -10, say: '고성이 오갔고 손님 몇이 발길을 돌렸어요.' },
      ],
      timeout: { rep: -8, say: '대꾸가 없자 "장사 이따위로 해?" 하고 소리치며 갔어요.' },
    },
    refund: {
      who: '화난 손님', role: 'jinsang', time: 22,
      line: '아까 산 거 다 식었잖아요! 이걸 돈 받고 팔아요?',
      choices: [
        { id: 'swap', label: '갓 구운 것으로 바꿔 준다', fish: 1, rep: 8, busy: 2, warm: true, say: '"이건 따뜻하네… 고맙습니다." 표정이 풀렸어요.' },
        { id: 'money', label: '사과하고 700원 환불한다', money: -700, rep: 3, busy: 1, say: '환불받고 조용히 돌아갔어요.' },
        { id: 'fight', label: '"식은 건 손님 탓이죠"', rep: -12, say: '"후기 다 남길 거예요!" 평판이 뚝 떨어졌어요.' },
      ],
      timeout: { rep: -9, say: '무시당했다며 화를 내고 갔어요.' },
    },
    cutline: {
      who: '새치기 손님', role: 'jinsang', time: 18,
      line: '나 바빠. 저 사람들 말고 나부터 줘. 두 배 낼게.',
      choices: [
        { id: 'order', label: '"줄 서신 분부터 드려요"', rep: 7, busy: 5, say: '기다리던 손님들이 고개를 끄덕였어요.' },
        { id: 'take', label: '두 배 받고 먼저 준다', fish: 2, money: 2800, rep: -9, busy: 1, say: '돈은 벌었지만 줄 선 손님들이 화났어요.' },
        { id: 'fight', label: '큰 소리로 쫓아낸다', rep: -4, busy: 2, say: '쫓아냈지만 분위기가 싸해졌어요.' },
      ],
      timeout: { rep: -6, say: '우물쭈물하는 사이 줄이 엉망이 됐어요.' },
    },
    turf1: {
      who: '옆 어묵 노점 사장', role: 'bully', time: 26,
      line: '어이, 여기 내가 12년 장사한 골목이야. 누구 허락 받고 판 벌였어?',
      choices: [
        { id: 'greet', label: '붕어빵 두 마리 건네며 인사한다', fish: 2, ally: 2, busy: 2, say: '"…반죽 잘 됐네. 나는 어묵, 너는 붕어빵. 겹치진 마."' },
        { id: 'deal', label: '팥·슈크림만 팔겠다고 약속한다', ally: 1, busy: 7, say: '"말은 통하는 친구네. 지켜보겠어."' },
        { id: 'fight', label: '"길에 주인이 어딨어요?"', ally: -2, rep: -3, say: '"두고 보자." 휴대폰을 들고 자리를 떴어요.' },
      ],
      timeout: { ally: -1, say: '"사람 말이 말 같지 않아?" 인상을 쓰고 갔어요.' },
    },
    turf2: {
      who: '옆 어묵 노점 사장', role: 'bully', time: 26,
      line: '내 손수레를 여기 대야겠어. 자네 천막 좀 옆으로 빼.',
      choices: [
        { id: 'share', label: '자리를 나누고 손님 줄을 함께 세운다', ally: 1, rep: 4, busy: 8, say: '어묵 손님이 붕어빵도 사기 시작했어요.' },
        { id: 'treat', label: '따뜻한 것 세 마리 드리며 부탁한다', fish: 3, ally: 2, busy: 2, say: '"허 참, 먹을 걸로 사람 마음을… 알았어."' },
        { id: 'refuse', label: '상인회에 중재를 부탁한다 (회비 3,000원)', money: -3000, ally: 1, busy: 1, say: '상인회장이 선을 그어 줬어요. 더는 못 밀어요.' },
        { id: 'fight', label: '버티며 언성을 높인다', ally: -2, rep: -8, say: '골목이 시끄러워졌고 손님들이 피해 갔어요.' },
      ],
      timeout: { ally: -1, rep: -4, say: '대답이 없자 손수레를 밀고 들어왔어요.' },
    },
    turf3: {
      who: '옆 어묵 노점 사장', role: 'bully', time: 24,
      line: '나 오늘 허리가 영 아니야. 내 어묵 국물 좀 봐줄 수 있나?',
      choices: [
        { id: 'help', label: '같이 봐 드린다', ally: 2, rep: 6, busy: 10, say: '"자네 없었으면 큰일 날 뻔했어. 단속 뜨면 내가 먼저 알려줌세."' },
        { id: 'fish', label: '붕어빵 두 마리 드리고 쉬시라 한다', fish: 2, ally: 1, busy: 1, say: '"고맙네. 살 것 같군."' },
        { id: 'no', label: '바쁘다고 거절한다', ally: -1, say: '"…그래, 장사가 먼저지."' },
      ],
      timeout: { ally: -1, say: '말없이 돌아가셨어요.' },
    },
  };
  if (typeof module !== 'undefined') module.exports = EVENTS;
  else root.EVENTS = EVENTS;
})(this);
