const form = document.getElementById('briefForm');
const output = document.getElementById('output');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const storyboardBtn = document.getElementById('storyboardBtn');
const copyJsonBtn = document.getElementById('copyJsonBtn');
const addSceneBtn = document.getElementById('addSceneBtn');
const pdfBtn = document.getElementById('pdfBtn');

let currentData = {};
let currentScenes = [];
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
    phone_check: '人物は画面中央。スマホを胸元より少し上に持ち、上部に余白。',
    happy_skip: '全身が入る距離。動きが分かる瞬間で撮影。',
    shy_questioned: '胸上中心。照れた表情と手振りが見える位置。',
    show_phone: '顔の横にスマホを提示し、画面と表情を同時に見せる。',
    truck_turn: 'トラック扉と振り返り上半身を同フレームに入れる。',
    driving: '助手席目線でハンドルと表情を同時に見せる。',
    break_drink: '飲み物を持つ手と安堵した表情が分かる距離。',
    point_from_truck: '窓越しに指差し。顔と指先が重ならない角度。',
    tire_check: '低めの位置からタイヤと点検姿勢を入れる。',
    ok_sign: 'しゃがんだ姿勢のままOKサインを前に出す。',
    tired_with_box: '荷物を抱えた俯き姿を中央に配置。',
    sad_on_handle: 'ハンドルに頭を預ける姿勢が分かる斜め構図。',
    anxious_phone: '壁背景でスマホと不安表情を見せる。',
    point_front: 'トラック前で強めの指差し。',
    cta: '人物をやや上に置き、下部CTA余白を確保。',
    custom: '人物・動作・視線・小道具が同時に分かる構図にする。'
  };
  return noteMap[scene.type] || noteMap.custom;
}

function buildImagePrompt(scene, data) {
  return [
    '実写風、ショート動画広告の絵コンテ用参考画像、縦型9:16。',
    `シーン時間は${scene.time}。`,
    `セリフは「${scene.line.replaceAll('\n', ' ')}」。`,
    `撮影指示：${scene.shoot.replaceAll('\n', ' ')}。`,
    `表情・動作・視線・背景・カメラ位置が分かる構図。`,
    '画像内テキストなし、ロゴなし、企業名なし。',
    '後からテロップを入れやすい余白を残す。',
    `全体トーンは${data.tone || '明るくPOP'}。`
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
    cta: `${common.personHead}${common.personBody}<rect x="132" y="206" width="18" height="62" rx="9" fill="#5a84c7" transform="rotate(10 141 237)"/><rect x="208" y="198" width="18" height="72" rx="9" fill="#5a84c7" transform="rotate(-48 217 234)"/><rect x="234" y="188" width="20" height="34" rx="5" fill="#222"/>${common.leftLeg}${common.rightLeg}`,
    custom: `${common.personHead}${common.personBody}${common.leftArmDown}${common.rightArmDown}${common.leftLeg}${common.rightLeg}`
  };

  const bg = scene.isNegative ? '#f1f2f4' : '#f8fbff';
  const frame = scene.isNegative ? '#cfd3d8' : '#cfd9e8';
  const overlays = `${common.telopTop}${scene.type === 'cta' ? common.telopBottom : ''}`;

  return { bg, frame, overlays, actor: parts[scene.type] || parts.custom };
}

function createSceneStoryboardSvg(scene) {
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

function normalizeScene(scene, data, index) {
  const time = scene.time || `${index * 2}-${index * 2 + 2}`;
  const normalized = {
    id: scene.id || index + 1,
    time,
    line: scene.line || '',
    shoot: scene.shoot || '',
    edit: scene.edit || '',
    soundEffect: scene.soundEffect || '',
    emphasis: scene.emphasis || '',
    type: scene.type || 'custom',
    isNegative: Boolean(scene.isNegative),
    imagePrompt: scene.imagePrompt || '',
    negativePrompt: scene.negativePrompt || buildNegativePrompt(),
    compositionNote: scene.compositionNote || buildCompositionNote(scene),
    imageUrl: scene.imageUrl || '',
    locationHint: scene.locationHint || '',
    propHint: scene.propHint || '',
    cameraHint: scene.cameraHint || '',
    toneHint: scene.toneHint || '',
    outfit: scene.outfit || '',
    castMood: scene.castMood || ''
  };

  if (!normalized.imagePrompt) normalized.imagePrompt = buildImagePrompt(normalized, data);
  if (!normalized.imageUrl) normalized.imageUrl = createSceneStoryboardSvg(normalized);
  return normalized;
}

function scenePlan(data) {
  const cta = data.cta || '今すぐチェック';
  const cast = data.cast || '男女1名';
  const base = [
    { line: 'あのワザで\n転職したら', shoot: '撮影場所：壁背景\nスマホで転職チェック。\n少しワクワクした表情。', edit: 'テロップ：冒頭インパクト', soundEffect: 'あり', emphasis: 'ワザ', type: 'phone_check', isNegative: false },
    { line: '年収アップ\nしちゃいました！', shoot: '撮影場所：壁背景\nスキップして喜ぶ。\n全身が見える構図。', edit: 'テロップ：キーワード拡大', soundEffect: 'キラキラ', emphasis: '年収アップ', type: 'happy_skip', isNegative: false },
    { line: '450万円って\nどういうこと!?', shoot: '撮影場所：壁背景\n友達に問い詰められる想定。\n照れ笑いでごまかす。', edit: 'テロップ：質問系', soundEffect: '驚きSE', emphasis: 'なし', type: 'shy_questioned', isNegative: false },
    { line: 'まぁまぁ\n落ち着いて', shoot: '撮影場所：壁背景\n手でなだめる動き。\n少し照れた表情。', edit: 'テロップ：短文', soundEffect: 'なし', emphasis: 'なし', type: 'shy_questioned', isNegative: false },
    { line: 'この方法\n教えたよ！', shoot: '撮影場所：壁背景\nスマホをカメラに見せる。\nおすすめする笑顔。', edit: 'テロップ：中央寄せ', soundEffect: 'キラリン', emphasis: '方法', type: 'show_phone', isNegative: false },
    { line: 'ドライバーなら\nここから！', shoot: '撮影場所：トラック入口\n扉に手をかけ振り返る。\n働く顔つきに切替。', edit: 'テロップ：場面転換', soundEffect: 'ピコン', emphasis: 'ここから', type: 'truck_turn', isNegative: false },
    { line: '年収を\n上げたい！', shoot: '撮影場所：トラック内\nハンドルを握る。\n停車中の運転風。', edit: 'テロップ：短く太字', soundEffect: 'ポンッ', emphasis: '年収', type: 'driving', isNegative: false },
    { line: '土日休みも\nほしい！', shoot: '撮影場所：トラック内\n飲み物で休憩。\nほっとした表情。', edit: 'テロップ：吹き出し風', soundEffect: 'ポンッ', emphasis: '土日休み', type: 'break_drink', isNegative: false },
    { line: 'あなたに\nピッタリな', shoot: '撮影場所：トラック窓\n窓越しで指差し。\n自信ある笑顔。', edit: 'テロップ：視線誘導', soundEffect: 'キラッ', emphasis: 'ピッタリ', type: 'point_from_truck', isNegative: false },
    { line: '好条件案件も\n見つかる', shoot: '撮影場所：タイヤ周り\nしゃがんで点検。\n真面目な表情。', edit: 'テロップ：下線想定', soundEffect: '低めSE', emphasis: '好条件', type: 'tire_check', isNegative: false },
    { line: '見つけやすい！\n安心です', shoot: '撮影場所：タイヤ周り\nしゃがんだままOKサイン。\n明るく自信。', edit: 'テロップ：短く表示', soundEffect: 'キラキラ', emphasis: '見つけやすい', type: 'ok_sign', isNegative: false },
    { line: '職場が\n合わない…', shoot: '撮影場所：トラック外\n荷物を持って俯く。\n疲れた表情。', edit: 'テロップ：控えめ', soundEffect: 'なし', emphasis: 'なし', type: 'tired_with_box', isNegative: true },
    { line: '収入が低くて\nつらい…', shoot: '撮影場所：トラック内\nハンドルに頭を置く。\n落ち込む姿勢。', edit: 'テロップ：細め', soundEffect: '低いSE', emphasis: 'なし', type: 'sad_on_handle', isNegative: true },
    { line: '転職が\n不安なら', shoot: '撮影場所：壁背景\nスマホを見て悩む。\n不安な表情。', edit: 'テロップ：短文', soundEffect: 'なし', emphasis: '不安', type: 'anxious_phone', isNegative: true },
    { line: `${cta}\n今すぐ！`, shoot: '撮影場所：トラック前\nカメラに指差し。\n行動を促す表情。', edit: 'テロップ：CTA大きめ', soundEffect: 'シュピーン', emphasis: '今すぐ', type: 'cta', isNegative: false }
  ];

  return base.map((scene, i) => normalizeScene({
    ...scene,
    id: i + 1,
    time: `${i * 2}-${i * 2 + 2}`,
    castMood: `20代後半〜50代前半の${cast}`,
    outfit: i < 5 || i === 13 ? '私服' : '作業着'
  }, data, i));
}

function renumberScenes() {
  currentScenes = currentScenes.map((scene, i) => ({
    ...scene,
    id: i + 1,
    time: `${i * 2}-${i * 2 + 2}`
  }));
}

function updateScene(sceneId, field, value) {
  const scene = currentScenes.find((s) => s.id === sceneId);
  if (!scene) return;
  scene[field] = value;
}

function moveScene(sceneId, direction) {
  const idx = currentScenes.findIndex((s) => s.id === sceneId);
  if (idx < 0) return;
  const target = direction === 'up' ? idx - 1 : idx + 1;
  if (target < 0 || target >= currentScenes.length) return;
  const [moved] = currentScenes.splice(idx, 1);
  currentScenes.splice(target, 0, moved);
  renumberScenes();
  renderApp();
}

function duplicateScene(sceneId) {
  const idx = currentScenes.findIndex((s) => s.id === sceneId);
  if (idx < 0) return;
  const copy = {
    ...currentScenes[idx],
    imageUrl: currentScenes[idx].imageUrl,
    id: 0
  };
  currentScenes.splice(idx + 1, 0, copy);
  renumberScenes();
  renderApp();
}

function deleteScene(sceneId) {
  const idx = currentScenes.findIndex((s) => s.id === sceneId);
  if (idx < 0) return;
  const ok = confirm('このシーンを削除しますか？');
  if (!ok) return;
  currentScenes.splice(idx, 1);
  renumberScenes();
  renderApp();
}

function addScene() {
  const i = currentScenes.length;
  const newScene = normalizeScene({
    id: i + 1,
    time: `${i * 2}-${i * 2 + 2}`,
    line: '',
    shoot: '',
    edit: '',
    soundEffect: '',
    emphasis: '',
    type: 'custom',
    imagePrompt: '',
    negativePrompt: buildNegativePrompt(),
    compositionNote: '人物・動作・視線・背景が分かるように撮影する。',
    imageUrl: '',
    isNegative: false
  }, currentData, i);
  currentScenes.push(newScene);
  renumberScenes();
  renderApp();
}

function renderChecklist(items) {
  return `<ul>${items.map((item) => `<li>□ ${escapeHtml(item)}</li>`).join('')}</ul>`;
}

function renderSceneEditor(scenes) {
  const typeOptions = [
    'phone_check', 'happy_skip', 'shy_questioned', 'show_phone', 'truck_turn',
    'driving', 'break_drink', 'point_from_truck', 'tire_check', 'ok_sign',
    'tired_with_box', 'sad_on_handle', 'anxious_phone', 'point_front', 'cta', 'custom'
  ];

  return `
    <p class="editor-tip">生成後に編集できます。現場に合わせてセリフ・撮影・編集を調整してください。</p>
    <div class="scene-cards">
      ${scenes.map((scene) => `
        <article class="scene-card" data-scene-id="${scene.id}">
          <div class="scene-card__left">
            <img class="scene-card__img" src="${scene.imageUrl}" alt="シーン${scene.id}の参考画像" />
            <p class="scene-card__label">参考構図イメージ</p>
            <input class="no-print" type="file" accept="image/*" data-action="upload-image" data-scene-id="${scene.id}" />
            <button class="scene-btn scene-btn--muted no-print" data-action="clear-image" data-scene-id="${scene.id}" type="button">画像を削除</button>
          </div>

          <div class="scene-card__right">
            <div class="scene-card__head">
              <h4>Scene ${String(scene.id).padStart(2, '0')} | ${escapeHtml(scene.time)}秒</h4>
              <div class="scene-actions no-print">
                <button class="scene-btn" data-action="move-up" data-scene-id="${scene.id}" type="button">上へ</button>
                <button class="scene-btn" data-action="move-down" data-scene-id="${scene.id}" type="button">下へ</button>
                <button class="scene-btn" data-action="duplicate" data-scene-id="${scene.id}" type="button">複製</button>
                <button class="scene-btn scene-btn--danger" data-action="delete" data-scene-id="${scene.id}" type="button">削除</button>
              </div>
            </div>

            <div class="scene-edit-grid">
              <label>尺
                <input data-field="time" data-scene-id="${scene.id}" value="${escapeHtml(scene.time)}" />
              </label>
              <label>シーンタイプ
                <select data-field="type" data-scene-id="${scene.id}">
                  ${typeOptions.map((t) => `<option value="${t}" ${t === scene.type ? 'selected' : ''}>${t}</option>`).join('')}
                </select>
              </label>
              <label>効果音
                <input data-field="soundEffect" data-scene-id="${scene.id}" value="${escapeHtml(scene.soundEffect)}" />
              </label>
              <label>強調箇所
                <input data-field="emphasis" data-scene-id="${scene.id}" value="${escapeHtml(scene.emphasis)}" />
              </label>
            </div>

            <label>セリフ
              <textarea data-field="line" data-scene-id="${scene.id}" rows="3">${escapeHtml(scene.line)}</textarea>
            </label>
            <label>撮影指示
              <textarea data-field="shoot" data-scene-id="${scene.id}" rows="4">${escapeHtml(scene.shoot)}</textarea>
            </label>
            <label>編集指示
              <textarea data-field="edit" data-scene-id="${scene.id}" rows="4">${escapeHtml(scene.edit)}</textarea>
            </label>

            <details class="scene-details">
              <summary>画像生成プロンプトを編集</summary>
              <label>imagePrompt
                <textarea data-field="imagePrompt" data-scene-id="${scene.id}" rows="4">${escapeHtml(scene.imagePrompt)}</textarea>
              </label>
              <label>negativePrompt
                <textarea data-field="negativePrompt" data-scene-id="${scene.id}" rows="3">${escapeHtml(scene.negativePrompt)}</textarea>
              </label>
              <label>compositionNote
                <textarea data-field="compositionNote" data-scene-id="${scene.id}" rows="3">${escapeHtml(scene.compositionNote)}</textarea>
              </label>
            </details>
          </div>
        </article>
      `).join('')}
    </div>
  `;
}

function renderOutputHtml(data, scenes) {
  const scriptBasic = [
    '誤字脱字はないか', 'キャストが読み方に迷う箇所はないか', '表示タイトル、テキスト内容は適切か',
    '現実的に撮影、編集可能な内容か', '著作権に触れる箇所はないか', '薬機法に抵触する表現はないか',
    '景品表示法に抵触する表現はないか', '不当な比較広告にあたる表現はないか', '企業イメージを損ねる内容ではないか',
    '音読して読みやすさや尺の整合性を確認したか', '30秒以内の動画になっているか', 'CTAは明確か'
  ];
  const scriptQuality = [
    '冒頭5秒以内に3カット以上入っているか', '誰に向けたメッセージか明確か', '顧客の痛みを捉えているか',
    '商品、サービスがどんなものか分かるか', 'ベネフィットは明確か', 'オファーは魅力的か',
    'CTAを見せるタイミングは適切か', 'ターゲットは混在していないか', '編集指示は全シーンに記載されているか'
  ];
  const voiceCheck = ['企画の目的は理解したか', '商品内容は理解したか', '噛んでいないか', '声がこもっていないか', '想定の尺に収まるよう読めているか', '感情移入できているか', '抑揚がついているか'];
  const shootCheck = ['企画の目的は理解したか', '商品内容は理解したか', 'カメラに映る範囲の容姿は整っているか', '背景に余計なものは映っていないか', '顔が明るく見えるよう照明は整っているか', '雑音が入っていないか', '素材の長さは使用尺より1秒以上長く撮れているか', '全力で楽しんでいるか'];
  const editBasic = ['話す言葉とタイミングが合っているか', 'テロップの表示時間は適切か', '誤字脱字はないか', 'セーフティゾーンからはみ出していないか', '著作権に違反する画像や動画はないか'];
  const editQuality = ['冒頭空白がないか', '冒頭5秒以内に変化があるか', '同じ画角が5秒以上続いていないか', '0.2秒以上カットが遅れていないか', 'BGMのタイミングがズレていないか', '4色以上色が混在していないか', 'フォントは3つ以上混在していないか', '人間が美しく見えるよう光が補正されているか', 'シーンごとにSE、効果音が入っているか'];

  return `
    <h2>${escapeHtml(data.projectTitle || '制作指示書')}</h2>
    <h3>1. 企画概要</h3>
    <ul>
      <li>企画名：${escapeHtml(data.projectTitle || '')}</li>
      <li>目的：${escapeHtml(data.purpose || '')}</li>
      <li>コアメッセージ：${escapeHtml(data.coreMessage || '')}</li>
      <li>キャスト設定：${escapeHtml(data.cast || '')}</li>
    </ul>

    <h3>2. 商品内容</h3>
    <ul>
      <li>商品名：${escapeHtml(data.serviceName || '')}</li>
      <li>商品ペルソナ：${escapeHtml(data.target || '')}</li>
      <li>商品ニーズ：${escapeHtml(data.pain || '')}</li>
      <li>商品メリット：${escapeHtml(data.benefit || '')}</li>
      <li>商品オファー：条件に合う求人提案と転職相談</li>
      <li>動画内CTA：${escapeHtml(data.cta || '')}</li>
    </ul>

    <h3>3. 原稿作成時チェック項目</h3>
    <p><strong>【基本項目】</strong></p>${renderChecklist(scriptBasic)}
    <p><strong>【クオリティ項目】</strong></p>${renderChecklist(scriptQuality)}

    <h3>4. 撮影・音声チェック項目</h3>
    <p><strong>【音声項目】</strong></p>${renderChecklist(voiceCheck)}
    <p><strong>【撮影項目】</strong></p>${renderChecklist(shootCheck)}

    <h3>5. 編集時チェック項目</h3>
    <p><strong>【基本項目】</strong></p>${renderChecklist(editBasic)}
    <p><strong>【クオリティ項目】</strong></p>${renderChecklist(editQuality)}

    <h3>6. 原稿設定</h3>
    <ul>
      <li>サイズ：縦</li><li>広告出稿：有</li>
      <li>想定媒体：TikTok / Instagram Reels / YouTube Shorts</li>
      <li>ナレーション：人間喋り</li><li>ミュージック：明るくPOPなBGM</li>
      <li>フォント：Vlog風で見やすいフォント</li><li>色：企業カラーを所々使用</li>
      <li>準備物：スマホ、作業着、段ボール、飲み物、トラック</li>
    </ul>

    <h3>7. 秒数別シーン表</h3>
    ${renderSceneEditor(scenes)}
  `;
}

function generateMarkdown(data, scenes) {
  return `# ${data.projectTitle || '制作指示書'}

## 1. 企画概要
- 企画名：${data.projectTitle || ''}
- 目的：${data.purpose || ''}
- コアメッセージ：${data.coreMessage || ''}
- キャスト設定：${data.cast || ''}

## 2. 商品内容
- 商品名：${data.serviceName || ''}
- 商品ペルソナ：${data.target || ''}
- 商品ニーズ：${data.pain || ''}
- 商品メリット：${data.benefit || ''}
- 商品オファー：条件に合う求人提案と転職相談
- 動画内CTA：${data.cta || ''}

## 7. 秒数別シーン表
${scenes.map((s) => `### Scene ${String(s.id).padStart(2, '0')} | ${s.time}

- セリフ：${s.line.replaceAll('\n', ' / ')}
- 撮影：${s.shoot.replaceAll('\n', ' / ')}
- 編集：${s.edit.replaceAll('\n', ' / ')}
- 効果音：${s.soundEffect}
- 強調箇所：${s.emphasis}
- シーンタイプ：${s.type}
- 構図メモ：${s.compositionNote}
- imagePrompt：${s.imagePrompt}
- negativePrompt：${s.negativePrompt}
`).join('\n')}`;
}

function generateStoryboardJson() {
  return JSON.stringify(currentScenes.map((scene) => ({
    scene_id: scene.id,
    scene_time: scene.time,
    scene_line: scene.line.replaceAll('\n', ' '),
    image_prompt: scene.imagePrompt,
    negative_prompt: scene.negativePrompt,
    composition_note: scene.compositionNote,
    image_url: scene.imageUrl
  })), null, 2);
}

function renderApp() {
  output.innerHTML = renderOutputHtml(currentData, currentScenes);
}

function exportPdf() {
  window.print();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  currentData = getFormData(form);
  currentScenes = scenePlan(currentData);
  renderApp();
  copyBtn.style.display = '';
  downloadBtn.style.display = '';
  copyJsonBtn.style.display = 'none';
  addSceneBtn.style.display = '';
  pdfBtn.style.display = '';
});

storyboardBtn.addEventListener('click', () => {
  if (currentScenes.length === 0) {
    currentData = getFormData(form);
    currentScenes = scenePlan(currentData);
  }
  currentJson = generateStoryboardJson();
  output.innerHTML = `<h3>絵コンテ用参考画像プロンプト（JSON）</h3><pre style="white-space:pre-wrap;word-break:break-all;background:#f6f8fa;padding:1rem;border-radius:6px;font-size:.85rem;line-height:1.6;">${escapeHtml(currentJson)}</pre>`;
  copyBtn.style.display = 'none';
  downloadBtn.style.display = 'none';
  pdfBtn.style.display = 'none';
  addSceneBtn.style.display = 'none';
  copyJsonBtn.style.display = '';
});

copyBtn.addEventListener('click', async () => {
  if (currentScenes.length === 0) return alert('先に指示書を生成してください。');
  await navigator.clipboard.writeText(generateMarkdown(currentData, currentScenes));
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
  if (currentScenes.length === 0) return alert('先に指示書を生成してください。');
  const markdown = generateMarkdown(currentData, currentScenes);
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'short-video-direction.md';
  link.click();
  URL.revokeObjectURL(url);
});

addSceneBtn.addEventListener('click', () => {
  if (currentScenes.length === 0) return alert('先に指示書を生成してください。');
  addScene();
});

pdfBtn.addEventListener('click', () => {
  if (currentScenes.length === 0) return alert('先に指示書を生成してください。');
  exportPdf();
});

output.addEventListener('input', (event) => {
  const target = event.target;
  const sceneId = Number(target.dataset.sceneId || 0);
  const field = target.dataset.field;
  if (!sceneId || !field) return;
  updateScene(sceneId, field, target.value);
});

output.addEventListener('change', (event) => {
  const target = event.target;
  if (target.dataset.action === 'upload-image') {
    const sceneId = Number(target.dataset.sceneId || 0);
    const file = target.files && target.files[0];
    if (!sceneId || !file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateScene(sceneId, 'imageUrl', String(reader.result || ''));
      const card = target.closest('.scene-card');
      if (!card) return;
      const img = card.querySelector('.scene-card__img');
      if (img) img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }
});

output.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  const action = target.dataset.action;
  const sceneId = Number(target.dataset.sceneId || 0);
  if (!action || !sceneId) return;

  if (action === 'move-up') moveScene(sceneId, 'up');
  if (action === 'move-down') moveScene(sceneId, 'down');
  if (action === 'duplicate') duplicateScene(sceneId);
  if (action === 'delete') deleteScene(sceneId);
  if (action === 'clear-image') {
    updateScene(sceneId, 'imageUrl', '');
    renderApp();
  }
});
