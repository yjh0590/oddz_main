import { nationalLocations } from './national-data.js';

const prefectures = [
  ['hokkaido', '홋카이도', '北海道'], ['aomori', '아오모리', '青森県'], ['iwate', '이와테', '岩手県'],
  ['miyagi', '미야기', '宮城県'], ['akita', '아키타', '秋田県'], ['yamagata', '야마가타', '山形県'], ['fukushima', '후쿠시마', '福島県'],
  ['ibaraki', '이바라키', '茨城県'], ['tochigi', '도치기', '栃木県'], ['gunma', '군마', '群馬県'],
  ['saitama', '사이타마', '埼玉県'], ['chiba', '지바', '千葉県'], ['tokyo', '도쿄', '東京都'], ['kanagawa', '가나가와', '神奈川県'],
  ['niigata', '니가타', '新潟県'], ['toyama', '도야마', '富山県'], ['ishikawa', '이시카와', '石川県'],
  ['fukui', '후쿠이', '福井県'], ['yamanashi', '야마나시', '山梨県'], ['nagano', '나가노', '長野県'], ['gifu', '기후', '岐阜県'],
  ['shizuoka', '시즈오카', '静岡県'], ['aichi', '아이치', '愛知県'], ['mie', '미에', '三重県'],
  ['shiga', '시가', '滋賀県'], ['kyoto', '교토', '京都府'], ['osaka', '오사카', '大阪府'], ['hyogo', '효고', '兵庫県'],
  ['nara', '나라', '奈良県'], ['wakayama', '와카야마', '和歌山県'],
  ['tottori', '돗토리', '鳥取県'], ['shimane', '시마네', '島根県'], ['okayama', '오카야마', '岡山県'],
  ['hiroshima', '히로시마', '広島県'], ['yamaguchi', '야마구치', '山口県'],
  ['tokushima', '도쿠시마', '徳島県'], ['kagawa', '가가와', '香川県'], ['ehime', '에히메', '愛媛県'], ['kochi', '고치', '高知県'],
  ['fukuoka', '후쿠오카', '福岡県'], ['saga', '사가', '佐賀県'], ['nagasaki', '나가사키', '長崎県'],
  ['kumamoto', '구마모토', '熊本県'], ['oita', '오이타', '大分県'], ['miyazaki', '미야자키', '宮崎県'],
  ['kagoshima', '가고시마', '鹿児島県'], ['okinawa', '오키나와', '沖縄県'],
];

const regionGroups = [
  [7, '홋카이도·도호쿠'], [14, '간토'], [23, '주부'], [30, '간사이'],
  [35, '주고쿠'], [39, '시코쿠'], [47, '규슈·오키나와'],
];

export const regions = prefectures.map(([key, name, japanese], index) => ({
  key, name, japanese, group: regionGroups.find(([last]) => index < last)[1],
}));
export const regionByKey = new Map(regions.map(region => [region.key, region]));

// Preserve the display numbers and photo IDs already used by the Hokkaido catalog.
const locations = [
  [438, '삿포로', '札幌市', 'Sapporo', '죠잔케이 관광안내소', '定山渓観光案内所', '로콘 · 게을킹'],
  [188, '오타루', '小樽市', 'Otaru', '선몰 이치반가이', 'サンモール一番街', '알로라 로콘'],
  [187, '하코다테', '函館市', 'Hakodate', '하코다테 공원', '函館公園 旧函館博物館二号', '알로라 로콘 · 토게키스'],
  [214, '아사히카와', '旭川市', 'Asahikawa', '미치노에키 아사히카와', '道の駅あさひかわ', '알로라 로콘 · 코고미 · 빙큐보'],
  [216, '오비히로', '帯広市', 'Obihiro', '오비히로역 북쪽 광장', '帯広駅北口広場', '알로라 로콘 · 머드나기 · 로콘'],
  [215, '구시로', '釧路市', 'Kushiro', '미치노에키 아칸 단초노사토', '道の駅阿寒丹頂の里', '알로라 로콘 · 모크나이퍼'],
  [324, '비에이', '美瑛町', 'Biei', '호텔 라브니르', 'ホテル ラヴニール', '알로라 로콘 · 히스이 워글'],
  [142, '가미후라노', '上富良野町', 'Kamifurano', '히노데 공원', '日の出公園', '알로라 로콘 · 델케티'],
  [217, '아바시리', '網走市', 'Abashiri', '미치노에키 류효카이도 아바시리', '道の駅流氷街道網走', '알로라 로콘 · 포푸니라'],
  [190, '노보리베쓰', '登別市', 'Noboribetsu', '관광교류센터 누푸르', '観光交流センター ヌプル', '로콘 · 이븐곰'],
  [67, '왓카나이', '稚内市', 'Wakkanai', '키타카라', 'キタカラ', '알로라 로콘 · 알로라 나인테일'],
  [303, '기타미', '北見市', 'Kitami', '미치노에키 온네유 온천', '道の駅おんねゆ温泉', '알로라 로콘 · 로콘'],
  [445, '베쓰카이', '別海町', 'Betsukai', '미치노에키 오다이토', '道の駅おだいとう', '알로라 로콘 · 씨레오'],
  [444, '유베쓰', '湧別町', 'Yubetsu', '미치노에키 가미유베쓰 온천', '道の駅かみゆうべつ温泉チューリップの湯', '에블리 · 알로라 로콘 · 로콘'],
  [443, '쓰베쓰', '津別町', 'Tsubetsu', '목재공예관 키노스', 'つべつ木材工芸館 キノス', '알로라 로콘 · 바라철록 · 로콘'],
  [442, '호로노베', '幌延町', 'Horonobe', '호로노베 순록 관광목장', 'ほろのべトナカイ観光牧場', '알로라 로콘 · 플라베베 · 로콘'],
  [441, '앗사부', '厚沢部町', 'Assabu', '미치노에키 앗사부', '道の駅あっさぶ', '알로라 로콘 · 도롱마담 · 로콘'],
  [440, '유니', '由仁町', 'Yuni', '문화교류관 후레루', '文化交流館ふれーる', '알로라 로콘 · 태우지네 · 로콘'],
  [439, '스나가와', '砂川市', 'Sunagawa', '교류시설 스나이루', 'まちなか交流施設すないる', '알로라 로콘 · 나루림 · 로콘'],
  [307, '비호로', '美幌町', 'Bihoro', '비호로역 앞', '美幌駅', '알로라 로콘 · 통통코 · 로콘'],
  [306, '사루후쓰', '猿払村', 'Sarufutsu', '미치노에키 사루후쓰 공원', '道の駅さるふつ公園', '알로라 로콘 · 에이팜 · 로콘'],
  [305, '기코나이', '木古内町', 'Kikonai', '미치노에키 미소기노사토 기코나이', '道の駅みそぎの郷 きこない', '알로라 로콘 · 꼬모카 · 로콘'],
  [304, '우타시나이', '歌志内市', 'Utashinai', '미치노에키 우타시나이 치롤노유', '道の駅うたしないチロルの湯', '알로라 로콘 · 파쪼옥 · 로콘'],
  [302, '무로란', '室蘭市', 'Muroran', '에미란 과학관·도서관', 'えみらん DENZAI環境科学館・図書館', '알로라 로콘 · 네오비트 · 로콘'],
  [278, '도베쓰', '当別町', 'Tobetsu', '미치노에키 도베쓰', '北欧の風 道の駅とうべつ', '알로라 로콘 · 포트데스 · 데인차'],
  [221, '에리모', 'えりも町', 'Erimo', '에리모 등대공원', 'えりも町灯台公園', '알로라 로콘 · 루가루암'],
  [220, '샤리', '斜里町', 'Shari', '미치노에키 우토로 시리에토쿠', '道の駅うとろ・シリエトク', '펄기아 · 로콘'],
  [219, '히가시카와', '東川町', 'Higashikawa', '복합교류시설 센토퓨어 2', '複合交流施設せんとぴゅあ2', '알로라 로콘 · 디아루가'],
  [218, '아카이가와', '赤井川村', 'Akaigawa', '미치노에키 아카이가와', '道の駅あかいがわ', '알로라 로콘 · 바닐프티 · 몸지브림'],
  [193, '나카시베쓰', '中標津町', 'Nakashibetsu', '종합체육관 330° 아레나', '中標津町総合体育館330°アリーナ', '로콘 · 영치코'],
  [192, '리쿠베쓰', '陸別町', 'Rikubetsu', '미치노에키 오로라타운 93 리쿠베쓰', '道の駅オーロラタウン93りくべつ', '알로라 로콘 · 꽁어름'],
  [191, '혼베쓰', '本別町', 'Honbetsu', '미치노에키 스텔라 혼베쓰', '道の駅ステラ★ほんべつ', '메타몽 · 로콘'],
  [189, '네무로', '根室市', 'Nemuro', '메이지 공원 분수 광장', '明治公園 噴水広場', '알로라 로콘 · 마임꽁꽁'],
  [143, '겐부치', '剣淵町', 'Kembuchi', '그림책의 집', '絵本の館', '알로라 로콘 · 단칼빙'],
  [141, '미카사', '三笠市', 'Mikasa', '미카사 시립박물관 입구', '三笠市立博物館', '암나이트 · 두개도스 · 로콘'],
  [140, '도마코마이', '苫小牧市', 'Tomakomai', '이데미쓰 컬처파크', '出光カルチャーパーク', '나인테일 · 로콘'],
  [73, '아쇼로', '足寄町', 'Ashoro', '미치노에키 아쇼로 은하홀 21', '道の駅あしょろ銀河ホール21', '아그놈 · 알로라 로콘 · 엠라이트 · 유크시'],
  [72, '신토쿠', '新得町', 'Shintoku', '신토쿠역 앞', '新得駅', '알로라 로콘 · 깜지곰'],
  [71, '오조라', '大空町', 'Ohzora', '메만베쓰역 앞', '女満別駅', '찌르호크 · 로콘'],
  [70, '엔가루', '遠軽町', 'Engaru', '미치노에키 엔가루 모리노오호츠크', '道の駅遠軽 森のオホーツク', '알로라 로콘 · 눈여아'],
  [69, '몬베쓰', '紋別市', 'Mombetsu', '해양공원', '紋別市海洋公園', '알로라 로콘 · 대굴레오'],
  [68, '도요토미', '豊富町', 'Toyotomi', '정주지원센터 후랏토 키타', '定住支援センター ふらっと★きた', '알로라 로콘 · 밀탱크'],
  [66, '데시오', '天塩町', 'Teshio', '미치노에키 데시오', '道の駅てしお', '알로라 로콘 · 로콘'],
  [65, '핏푸', '比布町', 'Pippu', '핏푸역 앞 광장', 'JR比布駅前広場', '알로라 로콘 · 팽도리'],
  [64, '시베쓰', '士別市', 'Shibetsu', '미치노에키 사무라이 시베쓰', '道の駅羊のまち 侍・しべつ', '메리프 · 로콘'],
  [63, '가미노쿠니', '上ノ国町', 'Kaminokuni', '미치노에키 가미노쿠니 몬주', '道の駅上ノ国もんじゅ', '불꽃숭이 · 로콘'],
  [62, '모리', '森町', 'Mori', '모리역 앞', '森駅', '알로라 로콘 · 오케이징'],
  [61, '도야코', '洞爺湖町', 'Toyako', '도야호 도론노유 인근', '洞爺湖畔洞龍の湯', '꾸꾸리 · 로콘'],
  [60, '에니와', '恵庭市', 'Eniwa', '하나로드 에니와', '道と川の駅花ロードえにわ', '로콘'],
  [59, '이시카리', '石狩市', 'Ishikari', '하마마스 온천 입구', '浜益温泉', '모부기 · 로콘'],
];

const hokkaidoEntries = locations.map(([id, city, japanese, english, place, landmark, pokemon], index) => ({
  id, city, japanese, english, place, landmark, pokemon,
  region: 'hokkaido',
  number: 'HK-' + String(index + 1).padStart(3, '0'),
  art: '/lid-' + id + '.png',
  official: 'https://local.pokemon.jp/manhole/desc/' + id + '/?is_modal=1',
  map: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('北海道 ' + japanese + ' ' + landmark),
}));

export const entries = hokkaidoEntries.concat(nationalLocations.map(
  ([id, region, city, japanese, english, place, landmark, pokemon, coords, planned]) => ({
    id, region, city, japanese, english, place, landmark, pokemon, planned,
    number: 'JP-' + String(id).padStart(3, '0'),
    art: '/lid-' + id + '.webp',
    official: 'https://local.pokemon.jp/manhole/desc/' + id + '/?is_modal=1',
    map: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(
      coords ? coords.join(',') : regionByKey.get(region).japanese + ' ' + landmark,
    ),
  }),
));

const entriesByRegion = new Map(regions.map(region => [region.key, []]));
for (const entry of entries) entriesByRegion.get(entry.region).push(entry);

export function entriesForRegion(key) {
  return key === 'all' ? entries : entriesByRegion.get(key) ?? [];
}

export function filterEntries(entries, query, filter, collection) {
  const normalize = value => value.normalize('NFKC').toLowerCase().replace(/\s+/gu, '');
  const term = normalize(query);
  return entries.filter(entry => {
    const saved = collection.has(entry.id);
    if ((filter === 'saved' && !saved) || (filter === 'missing' && saved)) return false;
    const region = regionByKey.get(entry.region);
    return [entry.city, entry.japanese, entry.english, entry.place, entry.landmark, entry.pokemon, entry.number,
      region.name, region.japanese, region.key]
      .some(value => normalize(value).includes(term));
  });
}
