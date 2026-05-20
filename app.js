const form = document.getElementById('briefForm');
const output = document.getElementById('output');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const storyboardBtn = document.getElementById('storyboardBtn');
const copyJsonBtn = document.getElementById('copyJsonBtn');

let currentMarkdown = '';
let currentJson = '';

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function getFormData(formEl) {
  return Object.fromEntries(new FormData(formEl).entries());
}

function buildNegativePrompt() {
  return '文字、字幕、テロップ、ロゴ、透かし、企業名、サービス名、読めない看板、過度な演出、不自然な手、不自然な指、不自然な顔、人物の重複、背景の破綻、余計な小物、暗すぎる画面、極端な広角、アニメ風、漫画風、ファンタジー表現、過剰な美化、構図が分かりにくい状態';
}

function buildCompositionNote(scene) {
  const noteMap = {
    phone_check: '人物は中央。スマホを胸より上で持ち、顔と手元が見える距離。上部に余白。',
    happy_skip: '全身が入る距離で正面。動きが分かる瞬間を止め、左右どちらかに余白。',
    shy_questioned: '胸上中心。少し体を引いて照れ笑いを見せる。上部に余白。',
    show_phone: '顔の横でスマホを見せる。正面寄りで画面と表情を同時に見せる。',
    truck_turn: 'トラック扉と上半身を同時に入れる。斜め後ろから振り返りを強調。',
    driving: '助手席目線。ハンドルを握る手と前向き表情が同時に見える構図。',
    break_drink: '胸上から腰上。飲み物を持つ手と安堵表情を見せ、上部に余白。',
    point_from_truck: '窓越しに指差し。指先と顔が重ならない角度で下部に余白。',
    tire_check: '低いアングル。タイヤとしゃがみ姿勢を同時に入れて信頼感を出す。',
    ok_sign: 'しゃがんだ姿勢を保ちつつOKサインを手前に。顔と手にピント。',
    tired_with_box: '荷物を抱えて俯く姿を中央配置。背景はトラックの一部だけ。',
    sad_on_handle: '助手席側から斜め。ハンドルに頭を預ける姿勢を見せる。',
    anxious_phone: '壁背景で胸上。スマホと不安顔を見せ、上部余白を広めに確保。',
    point_front: 'トラック前で正面。指差しの手をやや手前にして訴求力を出す。',
    cta: '人物をやや上寄せ。スマホと誘導ジェスチャーを見せ、下部を広く空ける。'
  };
  return noteMap[scene.type] || '人物と動作が分かる位置で撮影し、テロップ余白を残す。';
}

function buildImagePrompt(scene, data) {
  return [
    '実写風、ショート動画広告の絵コンテ用参考画像、縦型9:16。',
    `被写体は${scene.outfit}の${scene.castMood}。`,
    `${scene.shoot}`,
    `感情トーンは${scene.toneHint}。`,
    `カメラ位置は${scene.cameraHint}。`,
    '後からテロップやCTAを入れやすい余白を残す。',
    '画像内テキストなし、ロゴなし、企業名なし。',
    `撮影場所は${scene.locationHint}、小道具は${scene.propHint}。`,
    `動画全体のトーンは${data.tone}。現場で再現しやすい構図。`
  ].join(' ');
}

function getStoryboardParts(scene) {
  const common = {
    personHead: '<circle cx="180" cy="172" r="20" fill="#ffd9c0"/>',
    personBody: '<rect x="158" y="192" width="44" height="86" rx="16" fill="#5a84c7"/>',
    leftArmDown: '<rect x="140" y="198" width="18" height="64" rx="9" fill="#5a84c7" transform="rotate(10 149 230)"/>',
    rightArmDown: '<rect x="202" y="198" width="18" height="64" rx="9" fill="#5a84c7" transform="rotate(-10 211 230)"/>',
    leftLeg: '<rect x="164" y="274" width="14" height="72" rx="7" fill="#324b78"/>',
    rightLeg: '<rect x="182" y="274" width="14" height="72" rx="7" fill="#324b78"/>',
    phone: '<rect x="215" y="212" width="20" height="34" rx="5" fill="#222"/>',
    cup: '<rect x="222" y="220" width="16" height="22" rx="4" fill="#e8f4ff" stroke="#6ca3d9"/>',
    box: '<rect x="224" y="246" width="64" height="56" rx="6" fill="#d9b384" stroke="#a97a4f"/>',
    wheel: '<circle cx="85" cy="300" r="42" fill="#2f3640"/><circle cx="85" cy="300" r="18" fill="#8c96a0"/>',
    truckWindow: '<rect x="232" y="120" width="86" height="56" rx="8" fill="#d9ecff" stroke="#88a7c4"/>',
    truckBody: '<rect x="220" y="176" width="122" height="150" rx="10" fill="#f2f5fa" stroke="#b7c4d3"/>',
    steering: '<circle cx="258" cy="248" r="30" fill="none" stroke="#3d4754" stroke-width="8"/>',
    telopTop: '<rect x="20" y="20" width="320" height="74" rx="14" fill="#ffffff" opacity="0.88"/>',
    telopBottom: '<rect x="20" y="538" width="320" height="82" rx="14" fill="#ffffff" opacity="0.88"/>'
  };

  const parts = {
    phone_check: `${common.personHead}${common.personBody}${common.leftArmDown}${common.rightArmDown}${common.phone}`,
    happy_skip: `${common.personHead}<rect x="158" y="192" width="44" height="80" rx="16" fill="#4fbe78"/><rect x="130" y="202" width="20" height="62" rx="10" fill="#4fbe78" transform="rotate(-38 140 232)"/><rect x="210" y="202" width="20" height="62" rx="10" fill="#4fbe78" transform="rotate(40 220 232)"/><rect x="150" y="270" width="14" height="74" rx="7" fill="#2f7f50" transform="rotate(12 157 307)"/><rect x="186" y="270" width="14" height="74" rx="7" fill="#2f7f50" transform="rotate(-12 193 307)"/>`,
    shy_questioned: `${common.personHead}${common.personBody}<rect x="135" y="206" width="18" height="60" rx="9" fill="#5a84c7" transform="rotate(-18 144 236)"/><rect x="208" y="206" width="18" height="60" rx="9" fill="#5a84c7" transform="rotate(28 217 236)"/>${common.leftLeg}${common.rightLeg}`,
    show_phone: `${common.personHead}${common.personBody}${common.leftArmDown}<rect x="210" y="196" width="18" height="64" rx="9" fill="#5a84c7" transform="rotate(-38 219 228)"/><rect x="232" y="178" width="22" height="38" rx="5" fill="#222"/>${common.leftLeg}${common.rightLeg}`,
    truck_turn: `${common.truckBody}${common.truckWindow}<circle cx="176" cy="206" r="20" fill="#ffd9c0"/><rect x="156" y="226" width="44" height="84" rx="16" fill="#4c6d95"/><rect x="138" y="232" width="18" height="62" rx="9" fill="#4c6d95" transform="rotate(15 147 263)"/><rect x="202" y="232" width="18" height="62" rx="9" fill="#4c6d95" transform="rotate(-32 211 263)"/>`,
    driving: `${common.truckBody}${common.truckWindow}${common.steering}<circle cx="180" cy="214" r="20" fill="#ffd9c0"/><rect x="158" y="234" width="44" height="80" rx="16" fill="#4c6d95"/><rect x="212" y="232" width="18" height="50" rx="9" fill="#4c6d95" transform="rotate(-30 221 257)"/><rect x="136" y="232" width="18" height="50" rx="9" fill="#4c6d95" transform="rotate(30 145 257)"/>`,
    break_drink: `${common.truckBody}${common.truckWindow}<circle cx="178" cy="210" r="20" fill="#ffd9c0"/><rect x="156" y="230" width="44" height="80" rx="16" fill="#4c6d95"/><rect x="132" y="234" width="18" height="54" rx="9" fill="#4c6d95" transform="rotate(22 141 261)"/><rect x="206" y="232" width="18" height="54" rx="9" fill="#4c6d95" transform="rotate(-46 215 259)"/>${common.cup}`,
    point_from_truck: `${common.truckBody}${common.truckWindow}<circle cx="178" cy="208" r="20" fill="#ffd9c0"/><rect x="156" y="228" width="44" height="84" rx="16" fill="#4c6d95"/><rect x="128" y="236" width="18" height="60" rx="9" fill="#4c6d95" transform="rotate(6 137 266)"/><rect x="206" y="228" width="18" height="72" rx="9" fill="#4c6d95" transform="rotate(-55 215 264)"/>`,
    tire_check: `${common.wheel}<circle cx="178" cy="256" r="18" fill="#ffd9c0"/><rect x="160" y="274" width="40" height="64" rx="14" fill="#4c6d95"/><rect x="136" y="278" width="16" height="52" rx="8" fill="#4c6d95" transform="rotate(-26 144 304)"/><rect x="202" y="278" width="16" height="52" rx="8" fill="#4c6d95" transform="rotate(22 210 304)"/>`,
    ok_sign: `${common.wheel}<circle cx="178" cy="256" r="18" fill="#ffd9c0"/><rect x="160" y="274" width="40" height="64" rx="14" fill="#4c6d95"/><rect x="136" y="278" width="16" height="52" rx="8" fill="#4c6d95" transform="rotate(-10 144 304)"/><rect x="204" y="270" width="18" height="62" rx="9" fill="#4c6d95" transform="rotate(-32 213 301)"/>`,
    tired_with_box: `${common.truckBody}<circle cx="176" cy="190" r="20" fill="#ffd9c0"/><rect x="156" y="210" width="44" height="84" rx="16" fill="#4c6d95"/><rect x="136" y="222" width="18" height="64" rx="9" fill="#4c6d95" transform="rotate(10 145 254)"/><rect x="202" y="222" width="18" height="64" rx="9" fill="#4c6d95" transform="rotate(-10 211 254)"/>${common.box}`,
    sad_on_handle: `${common.truckBody}${common.steering}<circle cx="184" cy="235" r="20" fill="#ffd9c0"/><rect x="162" y="250" width="44" height="74" rx="16" fill="#4c6d95"/><rect x="140" y="260" width="18" height="56" rx="9" fill="#4c6d95" transform="rotate(20 149 288)"/><rect x="206" y="258" width="18" height="56" rx="9" fill="#4c6d95" transform="rotate(-35 215 286)"/>`,
    anxious_phone: `${common.personHead}${common.personBody}${common.leftArmDown}<rect x="206" y="204" width="18" height="62" rx="9" fill="#5a84c7" transform="rotate(-26 215 235)"/>${common.phone}${common.leftLeg}${common.rightLeg}`,
    point_front: `${common.truckBody}${common.personHead}${common.personBody}<rect x="132" y="206" width="18" height="62" rx="9" fill="#4c6d95" transform="rotate(12 141 237)"/><rect x="208" y="198" width="18" height="74" rx="9" fill="#4c6d95" transform="rotate(-55 217 235)"/>${common.leftLeg}${common.rightLeg}`,
    cta: `${common.personHead}${common.personBody}<rect x="132" y="206" width="18" height="62" rx="9" fill="#5a84c7" transform="rotate(10 141 237)"/><rect x="208" y="198" width="18" height="72" rx="9" fill="#5a84c7" transform="rotate(-48 217 234)"/><rect x="234" y="188" width="20" height="34" rx="5" fill="#222"/>${common.leftLeg}${common.rightLeg}`
  };

  const bg = scene.isNegative ? '#f1f2f4' : '#f8fbff';
  const frame = scene.isNegative ? '#cfd3d8' : '#cfd9e8';
  const overlays = `${common.telopTop}${scene.type === 'cta' ? common.telopBottom : ''}`;

  return {
    bg,
    frame,
    overlays,
    actor: parts[scene.type] || parts.phone_check
  };
}

function createSceneStoryboardSvg(scene, data) {
  const p = getStoryboardParts(scene);
  const floor = scene.isNegative
    ? '<rect x="0" y="420" width="360" height="220" fill="#dfe2e6"/>'
    : '<rect x="0" y="420" width="360" height="220" fill="#d9edf8"/>';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="640" viewBox="0 0 360 640">
  <rect x="2" y="2" width="356" height="636" rx="22" fill="${p.bg}" stroke="${p.frame}" stroke-width="3"/>
  ${floor}
  ${p.overlays}
  ${p.actor}
  <rect x="16" y="16" width="328" height="608" rx="18" fill="none" stroke="#e7e9ef" stroke-width="2"/>
</svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function scenePlan(data) {
  const cta = data.cta || '今すぐチェック';
  const cast = data.cast || '男女1名';

  const base = [
    {
      id: 1,
      time: '0-2',
      line: 'あのワザで\n転職したら',
      shoot: '撮影場所：壁背景\nスマホで転職チェック。\n少しワクワクした表情。',
      edit: '効果音：あり\n強調箇所：ワザ\nテロップ処理：冒頭大きめ\n色味：明るくPOP\nCTA指示：なし',
      type: 'phone_check',
      locationHint: '白い壁背景',
      propHint: 'スマホ',
      cameraHint: 'やや斜め前の胸上',
      toneHint: '期待感のあるポジティブ',
      outfit: '私服',
      castMood: `20代後半〜30代前半の${cast}、転職を考える一般ユーザー風`,
      isNegative: false
    },
    {
      id: 2,
      time: '2-4',
      line: '年収アップ\nしちゃいました！',
      shoot: '撮影場所：壁背景\nスキップして喜ぶ。\n全身が見える構図。',
      edit: '効果音：キラキラ\n強調箇所：年収アップ\nテロップ処理：キーワード拡大\n色味：高彩度\nCTA指示：なし',
      type: 'happy_skip',
      locationHint: '白い壁背景',
      propHint: 'なし',
      cameraHint: '正面の全身ショット',
      toneHint: '明るく弾むポジティブ',
      outfit: '私服',
      castMood: `20代後半〜30代前半の${cast}、喜びが伝わる雰囲気`,
      isNegative: false
    },
    {
      id: 3,
      time: '4-6',
      line: '450万円って\nどういうこと!?',
      shoot: '撮影場所：壁背景\n友達に問い詰められる想定。\n照れ笑いでごまかす。',
      edit: '効果音：驚きSE\n強調箇所：なし\nテロップ処理：質問系\n色味：明るめ\nCTA指示：なし',
      type: 'shy_questioned',
      locationHint: '白い壁背景',
      propHint: 'なし',
      cameraHint: '友達目線の正面寄り',
      toneHint: '軽い驚きと親しみ',
      outfit: '私服',
      castMood: `20代後半〜30代前半の${cast}、照れたリアクション`,
      isNegative: false
    },
    {
      id: 4,
      time: '6-8',
      line: 'まぁまぁ\n落ち着いて',
      shoot: '撮影場所：壁背景\n手でなだめる動き。\n少し照れた表情。',
      edit: '効果音：なし\n強調箇所：なし\nテロップ処理：短文\n色味：自然\nCTA指示：なし',
      type: 'shy_questioned',
      locationHint: '白い壁背景',
      propHint: 'なし',
      cameraHint: 'やや斜め前の上半身',
      toneHint: '軽い余裕と親しみ',
      outfit: '私服',
      castMood: `20代後半〜30代前半の${cast}、落ち着かせる雰囲気`,
      isNegative: false
    },
    {
      id: 5,
      time: '8-10',
      line: 'この方法\n教えたよ！',
      shoot: '撮影場所：壁背景\nスマホをカメラに見せる。\nおすすめする笑顔。',
      edit: '効果音：キラリン\n強調箇所：方法\nテロップ処理：中央寄せ\n色味：明るい\nCTA指示：なし',
      type: 'show_phone',
      locationHint: '白い壁背景',
      propHint: 'スマホ',
      cameraHint: '正面の胸上',
      toneHint: '紹介の前向きさ',
      outfit: '私服',
      castMood: `20代後半〜30代前半の${cast}、友達に共有する雰囲気`,
      isNegative: false
    },
    {
      id: 6,
      time: '10-12',
      line: 'ドライバーなら\nここから！',
      shoot: '撮影場所：トラック入口\n扉に手をかけ振り返る。\n働く顔つきに切替。',
      edit: '効果音：ピコン\n強調箇所：ここから\nテロップ処理：場面転換\n色味：クリア\nCTA指示：なし',
      type: 'truck_turn',
      locationHint: 'トラック入口',
      propHint: 'トラック扉',
      cameraHint: '斜め後ろから肩越し',
      toneHint: '仕事モードへの切替',
      outfit: '作業着',
      castMood: `20代後半〜40代の${cast}、ドライバーとして前向きな雰囲気`,
      isNegative: false
    },
    {
      id: 7,
      time: '12-14',
      line: '年収を\n上げたい！',
      shoot: '撮影場所：トラック内\nハンドルを握る。\n停車中の運転風。',
      edit: '効果音：ポンッ\n強調箇所：年収\nテロップ処理：短く太字\n色味：明るい\nCTA指示：なし',
      type: 'driving',
      locationHint: 'トラック内',
      propHint: 'ハンドル',
      cameraHint: '助手席側から斜め前',
      toneHint: '前向きで力強い',
      outfit: '作業着',
      castMood: `20代後半〜40代の${cast}、働く意欲があるドライバー風`,
      isNegative: false
    },
    {
      id: 8,
      time: '14-16',
      line: '土日休みも\nほしい！',
      shoot: '撮影場所：トラック内\n飲み物で休憩。\nほっとした表情。',
      edit: '効果音：ポンッ\n強調箇所：土日休み\nテロップ処理：吹き出し風\n色味：やわらかい\nCTA指示：なし',
      type: 'break_drink',
      locationHint: 'トラック内',
      propHint: '飲み物',
      cameraHint: '助手席目線の中距離',
      toneHint: '安心感のあるポジティブ',
      outfit: '作業着',
      castMood: `20代後半〜40代の${cast}、休憩中の自然な雰囲気`,
      isNegative: false
    },
    {
      id: 9,
      time: '16-18',
      line: 'あなたに\nピッタリな',
      shoot: '撮影場所：トラック窓\n窓越しで指差し。\n自信ある笑顔。',
      edit: '効果音：キラッ\n強調箇所：ピッタリ\nテロップ処理：視線誘導\n色味：明るい\nCTA指示：なし',
      type: 'point_from_truck',
      locationHint: 'トラック窓越し',
      propHint: 'トラック窓',
      cameraHint: '外から窓越し正面',
      toneHint: '呼びかけの親しみ',
      outfit: '作業着',
      castMood: `20代後半〜40代の${cast}、頼れるドライバー風`,
      isNegative: false
    },
    {
      id: 10,
      time: '18-20',
      line: '好条件案件も\n見つかる',
      shoot: '撮影場所：タイヤ周り\nしゃがんで点検。\n真面目な表情。',
      edit: '効果音：低めSE\n強調箇所：好条件\nテロップ処理：下線想定\n色味：自然\nCTA指示：なし',
      type: 'tire_check',
      locationHint: 'トラック外のタイヤ周り',
      propHint: 'タイヤ',
      cameraHint: '低い位置から斜め前',
      toneHint: '信頼感重視',
      outfit: '作業着',
      castMood: `20代後半〜40代の${cast}、丁寧に作業する雰囲気`,
      isNegative: false
    },
    {
      id: 11,
      time: '20-22',
      line: '見つけやすい！\n安心です',
      shoot: '撮影場所：タイヤ周り\nしゃがんだままOKサイン。\n明るく自信。',
      edit: '効果音：キラキラ\n強調箇所：見つけやすい\nテロップ処理：短く表示\n色味：明るい\nCTA指示：なし',
      type: 'ok_sign',
      locationHint: 'トラック外のタイヤ周り',
      propHint: 'タイヤ',
      cameraHint: 'やや低め正面',
      toneHint: '自信と安心感',
      outfit: '作業着',
      castMood: `20代後半〜40代の${cast}、前向きに伝える雰囲気`,
      isNegative: false
    },
    {
      id: 12,
      time: '22-24',
      line: '職場が\n合わない…',
      shoot: '撮影場所：トラック外\n荷物を持って俯く。\n疲れた表情。',
      edit: '効果音：なし\n強調箇所：なし\nテロップ処理：控えめ\n色味：グレー寄り\nCTA指示：なし',
      type: 'tired_with_box',
      locationHint: 'トラック外',
      propHint: '段ボール',
      cameraHint: '正面やや斜め前',
      toneHint: '共感のネガティブ',
      outfit: '作業着',
      castMood: `20代後半〜50代前半の${cast}、疲労がある雰囲気`,
      isNegative: true
    },
    {
      id: 13,
      time: '24-26',
      line: '収入が低くて\nつらい…',
      shoot: '撮影場所：トラック内\nハンドルに頭を置く。\n落ち込む姿勢。',
      edit: '効果音：低いSE\n強調箇所：なし\nテロップ処理：細め\n色味：グレー寄り\nCTA指示：なし',
      type: 'sad_on_handle',
      locationHint: 'トラック内',
      propHint: 'ハンドル',
      cameraHint: '助手席側から斜め',
      toneHint: '沈んだ共感トーン',
      outfit: '作業着',
      castMood: `20代後半〜50代前半の${cast}、悩んでいる雰囲気`,
      isNegative: true
    },
    {
      id: 14,
      time: '26-28',
      line: '転職が\n不安なら',
      shoot: '撮影場所：壁背景\nスマホを見て悩む。\n不安な表情。',
      edit: '効果音：なし\n強調箇所：不安\nテロップ処理：短文\n色味：ややグレー\nCTA指示：次で強く',
      type: 'anxious_phone',
      locationHint: '白い壁背景',
      propHint: 'スマホ',
      cameraHint: '正面の胸上',
      toneHint: '不安への共感',
      outfit: '私服',
      castMood: `20代後半〜50代前半の${cast}、転職に迷う一般ユーザー風`,
      isNegative: true
    },
    {
      id: 15,
      time: '28-30',
      line: `${cta}\n今すぐ！`,
      shoot: '撮影場所：トラック前\nカメラに指差し。\n行動を促す表情。',
      edit: '効果音：シュピーン\n強調箇所：今すぐ\nテロップ処理：CTA大きめ\n色味：明るい\nCTA指示：下部に配置',
      type: 'cta',
      locationHint: 'トラック前',
      propHint: 'スマホまたは指差し',
      cameraHint: '正面の中距離',
      toneHint: '勢いあるCTA',
      outfit: '作業着',
      castMood: `20代後半〜40代の${cast}、行動を促す力強い雰囲気`,
      isNegative: false
    }
  ];

  const negativePrompt = buildNegativePrompt();
  return base.map((scene) => {
    const imagePrompt = buildImagePrompt(scene, data);
    const compositionNote = buildCompositionNote(scene);

    // 将来的に本物の画像生成APIを使う場合は、
    // createSceneStoryboardSvg(scene, data) の代わりに、
    // APIから返ってきた画像URLを imageUrl に入れる。
    const imageUrl = createSceneStoryboardSvg(scene, data);

    return {
      ...scene,
      imagePrompt,
      negativePrompt,
      compositionNote,
      imageUrl
    };
  });
}

function renderChecklist(items) {
  return `<ul>${items.map((item) => `<li>□ ${escapeHtml(item)}</li>`).join('')}</ul>`;
}

function renderSceneTable(scenes) {
  return `
    <div class="scene-cards">
      ${scenes.map((scene) => `
        <article class="scene-card">
          <div class="scene-card__left">
            <img class="scene-card__img" src="${scene.imageUrl}" alt="シーン${scene.id}の参考画像" />
            <p class="scene-card__label">参考構図イメージ</p>
          </div>
          <div class="scene-card__right">
            <div class="scene-card__grid">
              <div><span class="scene-k">尺</span><p>${escapeHtml(scene.time)}</p></div>
              <div><span class="scene-k">セリフ</span><p>${escapeHtml(scene.line).replaceAll('\n', '<br />')}</p></div>
              <div><span class="scene-k">撮影</span><p>${escapeHtml(scene.shoot).replaceAll('\n', '<br />')}</p></div>
              <div><span class="scene-k">編集</span><p>${escapeHtml(scene.edit).replaceAll('\n', '<br />')}</p></div>
            </div>
            <details class="scene-details">
              <summary>画像生成プロンプトを見る</summary>
              <p><strong>imagePrompt</strong><br />${escapeHtml(scene.imagePrompt)}</p>
              <p><strong>negativePrompt</strong><br />${escapeHtml(scene.negativePrompt)}</p>
              <p><strong>compositionNote</strong><br />${escapeHtml(scene.compositionNote)}</p>
            </details>
          </div>
        </article>
      `).join('')}
    </div>
  `;
}

function renderOutputHtml(data, scenes) {
  const scriptBasic = [
    '誤字脱字はないか',
    'キャストが読み方に迷う箇所はないか',
    '表示タイトル、テキスト内容は適切か',
    '現実的に撮影、編集可能な内容か',
    '著作権に触れる箇所はないか',
    '薬機法に抵触する表現はないか',
    '景品表示法に抵触する表現はないか',
    '不当な比較広告にあたる表現はないか',
    '企業イメージを損ねる内容ではないか',
    '音読して読みやすさや尺の整合性を確認したか',
    '30秒以内の動画になっているか',
    'CTAは明確か'
  ];

  const scriptQuality = [
    '冒頭5秒以内に3カット以上入っているか',
    '誰に向けたメッセージか明確か',
    '顧客の痛みを捉えているか',
    '商品、サービスがどんなものか分かるか',
    'ベネフィットは明確か',
    'オファーは魅力的か',
    'CTAを見せるタイミングは適切か',
    'ターゲットは混在していないか',
    '編集指示は全シーンに記載されているか'
  ];

  const voiceCheck = [
    '企画の目的は理解したか',
    '商品内容は理解したか',
    '噛んでいないか',
    '声がこもっていないか',
    '想定の尺に収まるよう読めているか',
    '感情移入できているか',
    '抑揚がついているか'
  ];

  const shootCheck = [
    '企画の目的は理解したか',
    '商品内容は理解したか',
    'カメラに映る範囲の容姿は整っているか',
    '背景に余計なものは映っていないか',
    '顔が明るく見えるよう照明は整っているか',
    '雑音が入っていないか',
    '素材の長さは使用尺より1秒以上長く撮れているか',
    '全力で楽しんでいるか'
  ];

  const editBasic = [
    '話す言葉とタイミングが合っているか',
    'テロップの表示時間は適切か',
    '誤字脱字はないか',
    'セーフティゾーンからはみ出していないか',
    '著作権に違反する画像や動画はないか'
  ];

  const editQuality = [
    '冒頭空白がないか',
    '冒頭5秒以内に変化があるか',
    '同じ画角が5秒以上続いていないか',
    '0.2秒以上カットが遅れていないか',
    'BGMのタイミングがズレていないか',
    '4色以上色が混在していないか',
    'フォントは3つ以上混在していないか',
    '人間が美しく見えるよう光が補正されているか',
    'シーンごとにSE、効果音が入っているか'
  ];

  return `
    <h2>${escapeHtml(data.projectTitle)}</h2>

    <h3>1. 企画概要</h3>
    <ul>
      <li>企画名：${escapeHtml(data.projectTitle)}</li>
      <li>目的：${escapeHtml(data.purpose)}</li>
      <li>コアメッセージ：${escapeHtml(data.coreMessage)}</li>
      <li>キャスト設定：${escapeHtml(data.cast)}</li>
    </ul>

    <h3>2. 商品内容</h3>
    <ul>
      <li>商品名：${escapeHtml(data.serviceName)}</li>
      <li>商品ペルソナ：${escapeHtml(data.target)}</li>
      <li>商品ニーズ：${escapeHtml(data.pain)}</li>
      <li>商品メリット：${escapeHtml(data.benefit)}</li>
      <li>商品オファー：条件に合う求人提案と転職相談</li>
      <li>動画内CTA：${escapeHtml(data.cta)}</li>
    </ul>

    <h3>3. 原稿作成時チェック項目</h3>
    <p><strong>【基本項目】</strong></p>
    ${renderChecklist(scriptBasic)}
    <p><strong>【クオリティ項目】</strong></p>
    ${renderChecklist(scriptQuality)}

    <h3>4. 撮影・音声チェック項目</h3>
    <p><strong>【音声項目】</strong></p>
    ${renderChecklist(voiceCheck)}
    <p><strong>【撮影項目】</strong></p>
    ${renderChecklist(shootCheck)}

    <h3>5. 編集時チェック項目</h3>
    <p><strong>【基本項目】</strong></p>
    ${renderChecklist(editBasic)}
    <p><strong>【クオリティ項目】</strong></p>
    ${renderChecklist(editQuality)}

    <h3>6. 原稿設定</h3>
    <ul>
      <li>サイズ：縦</li>
      <li>広告出稿：有</li>
      <li>想定媒体：TikTok / Instagram Reels / YouTube Shorts</li>
      <li>ナレーション：人間喋り</li>
      <li>ミュージック：明るくPOPなBGM</li>
      <li>フォント：Vlog風で見やすいフォント</li>
      <li>色：企業カラーを所々使用</li>
      <li>準備物：スマホ、作業着、段ボール、飲み物、トラック</li>
    </ul>

    <h3>7. 秒数別シーン表</h3>
    ${renderSceneTable(scenes)}
  `;
}

function generateMarkdown(data, scenes) {
  return `# ${data.projectTitle}

## 1. 企画概要

- 企画名：${data.projectTitle}
- 目的：${data.purpose}
- コアメッセージ：${data.coreMessage}
- キャスト設定：${data.cast}

## 2. 商品内容

- 商品名：${data.serviceName}
- 商品ペルソナ：${data.target}
- 商品ニーズ：${data.pain}
- 商品メリット：${data.benefit}
- 商品オファー：条件に合う求人提案と転職相談
- 動画内CTA：${data.cta}

## 3. 原稿作成時チェック項目

### 基本項目

- [ ] 誤字脱字はないか
- [ ] キャストが読み方に迷う箇所はないか
- [ ] 表示タイトル、テキスト内容は適切か
- [ ] 現実的に撮影、編集可能な内容か
- [ ] 著作権に触れる箇所はないか
- [ ] 薬機法に抵触する表現はないか
- [ ] 景品表示法に抵触する表現はないか
- [ ] 不当な比較広告にあたる表現はないか
- [ ] 企業イメージを損ねる内容ではないか
- [ ] 音読して読みやすさや尺の整合性を確認したか
- [ ] 30秒以内の動画になっているか
- [ ] CTAは明確か

### クオリティ項目

- [ ] 冒頭5秒以内に3カット以上入っているか
- [ ] 誰に向けたメッセージか明確か
- [ ] 顧客の痛みを捉えているか
- [ ] 商品、サービスがどんなものか分かるか
- [ ] ベネフィットは明確か
- [ ] オファーは魅力的か
- [ ] CTAを見せるタイミングは適切か
- [ ] ターゲットは混在していないか
- [ ] 編集指示は全シーンに記載されているか

## 4. 撮影・音声チェック項目

### 音声項目

- [ ] 企画の目的は理解したか
- [ ] 商品内容は理解したか
- [ ] 噛んでいないか
- [ ] 声がこもっていないか
- [ ] 想定の尺に収まるよう読めているか
- [ ] 感情移入できているか
- [ ] 抑揚がついているか

### 撮影項目

- [ ] 企画の目的は理解したか
- [ ] 商品内容は理解したか
- [ ] カメラに映る範囲の容姿は整っているか
- [ ] 背景に余計なものは映っていないか
- [ ] 顔が明るく見えるよう照明は整っているか
- [ ] 雑音が入っていないか
- [ ] 素材の長さは使用尺より1秒以上長く撮れているか
- [ ] 全力で楽しんでいるか

## 5. 編集時チェック項目

### 基本項目

- [ ] 話す言葉とタイミングが合っているか
- [ ] テロップの表示時間は適切か
- [ ] 誤字脱字はないか
- [ ] セーフティゾーンからはみ出していないか
- [ ] 著作権に違反する画像や動画はないか

### クオリティ項目

- [ ] 冒頭空白がないか
- [ ] 冒頭5秒以内に変化があるか
- [ ] 同じ画角が5秒以上続いていないか
- [ ] 0.2秒以上カットが遅れていないか
- [ ] BGMのタイミングがズレていないか
- [ ] 4色以上色が混在していないか
- [ ] フォントは3つ以上混在していないか
- [ ] 人間が美しく見えるよう光が補正されているか
- [ ] シーンごとにSE、効果音が入っているか

## 6. 原稿設定

- サイズ：縦
- 広告出稿：有
- 想定媒体：TikTok / Instagram Reels / YouTube Shorts
- ナレーション：人間喋り
- ミュージック：明るくPOPなBGM
- フォント：Vlog風で見やすいフォント
- 色：企業カラーを所々使用
- 準備物：スマホ、作業着、段ボール、飲み物、トラック

## 7. 秒数別シーン表

| 尺 | セリフ | 撮影 | 編集 | 参考画像 |
|---|---|---|---|---|
${scenes.map((scene) => `| ${scene.time} | ${scene.line.replaceAll('\n', ' / ')} | ${scene.shoot.replaceAll('\n', ' / ')} | ${scene.edit.replaceAll('\n', ' / ')} | Web画面参照 |`).join('\n')}

## 8. 画像生成プロンプト一覧

${scenes.map((scene) => `### シーン${scene.id}（${scene.time}）\n\n- imagePrompt: ${scene.imagePrompt}\n- negativePrompt: ${scene.negativePrompt}\n- compositionNote: ${scene.compositionNote}`).join('\n\n')}
`;
}

function generateStoryboardJson(data) {
  const scenes = scenePlan(data);
  return JSON.stringify(scenes.map((scene) => ({
    scene_id: scene.id,
    scene_time: scene.time,
    scene_line: scene.line.replaceAll('\n', ''),
    image_prompt: scene.imagePrompt,
    negative_prompt: scene.negativePrompt,
    composition_note: scene.compositionNote,
    image_url: scene.imageUrl
  })), null, 2);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = getFormData(form);
  const scenes = scenePlan(data);
  currentMarkdown = generateMarkdown(data, scenes);
  currentJson = '';
  output.innerHTML = renderOutputHtml(data, scenes);
  copyBtn.style.display = '';
  downloadBtn.style.display = '';
  copyJsonBtn.style.display = 'none';
});

storyboardBtn.addEventListener('click', () => {
  const data = getFormData(form);
  currentJson = generateStoryboardJson(data);
  currentMarkdown = '';
  output.innerHTML = `<h3>絵コンテ用参考画像プロンプト（JSON）</h3><pre style="white-space:pre-wrap;word-break:break-all;background:#f6f8fa;padding:1rem;border-radius:6px;font-size:.85rem;line-height:1.6;">${escapeHtml(currentJson)}</pre>`;
  copyBtn.style.display = 'none';
  downloadBtn.style.display = 'none';
  copyJsonBtn.style.display = '';
});

copyBtn.addEventListener('click', async () => {
  if (!currentMarkdown) return alert('先に指示書を生成してください。');
  await navigator.clipboard.writeText(currentMarkdown);
  copyBtn.textContent = 'コピーしました';
  setTimeout(() => (copyBtn.textContent = 'Markdownをコピー'), 1200);
});

copyJsonBtn.addEventListener('click', async () => {
  if (!currentJson) return alert('先に絵コンテプロンプトを生成してください。');
  await navigator.clipboard.writeText(currentJson);
  copyJsonBtn.textContent = 'コピーしました';
  setTimeout(() => (copyJsonBtn.textContent = 'JSONをコピー'), 1200);
});

downloadBtn.addEventListener('click', () => {
  if (!currentMarkdown) return alert('先に指示書を生成してください。');
  const blob = new Blob([currentMarkdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'short-video-direction.md';
  link.click();
  URL.revokeObjectURL(url);
});
