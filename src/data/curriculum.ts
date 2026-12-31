import {
  CircuitComponentId,
  ComponentDetail,
  DrawingStepInfo,
  PhasorStepInfo,
  QuizQuestion,
} from '../types/transformer';

export const DRAWING_STEPS: DrawingStepInfo[] = [
  {
    step: 1,
    title: '畫出理想變壓器核心',
    subtitle: '步驟 1 / 6 · 建立電壓與電流轉換中樞',
    zoneLabel: '理想變壓器轉換電路',
    description:
      '先在圖面正中央畫出代表鐵心耦合的兩條垂直直線，左側畫出一次側線圈 N₁（感應電勢 E₁），右側畫出二次側線圈 N₂（感應電勢 E₂）。這是整個等效電路的能量傳遞核心。',
    keyFormula: 'a = N₁ / N₂ = E₁ / E₂ = I₂ / I₁\'',
    drawingTip: '作圖訣竅：把理想變壓器放在中央，左右保留對稱空間給一次與二次繞組。',
    componentsAdded: ['ideal'],
  },
  {
    step: 2,
    title: '串聯一次側繞組阻抗',
    subtitle: '步驟 2 / 6 · 加入銅損電阻 R₁ 與漏磁電抗 X₁',
    zoneLabel: '一次繞組等效電路',
    description:
      '實際線圈以銅線繞製且磁通無法 100% 交鏈，因此在一次側上導線依序串聯繞組電阻 R₁（代表一次銅損）與漏磁電抗 X₁（代表漏磁通壓降），並標出輸入端電壓 V₁ 與流入電流 I₁。',
    keyFormula: 'V₁ = -E₁ + I₁R₁ + jI₁X₁',
    drawingTip: '作圖訣竅：R₁ 與 X₁ 屬於導線本身特性，必須與主迴路「串聯」。',
    componentsAdded: ['R1', 'X1'],
  },
  {
    step: 3,
    title: '並聯鐵心激磁支路',
    subtitle: '步驟 3 / 6 · 畫出激磁電導 Gₑ 與激磁電納 Bₘ',
    zoneLabel: '鐵心等效電路',
    description:
      '在一次繞組阻抗之後、理想變壓器前端並聯兩條支路：激磁電導 Gₑ（流過鐵損電流 Iₑ，代表磁滯損與渦流損）與激磁電納 Bₘ（流過磁化電流 Iₘ，建立主磁通 φ）。兩者合成為激磁電流 I₀。',
    keyFormula: 'I₀ = Iₑ + jIₘ　｜　I₁ = I₀ + I₁\'',
    drawingTip: '作圖訣竅：鐵損與磁化取決於感應電壓 E₁，即使無載也存在，故必須「並聯」。',
    componentsAdded: ['Ge', 'Bm'],
  },
  {
    step: 4,
    title: '串聯二次側繞組阻抗',
    subtitle: '步驟 4 / 6 · 加入二次電阻 R₂ 與漏磁電抗 X₂',
    zoneLabel: '二次繞組等效電路',
    description:
      '在理想變壓器右側（二次側）的上導線串聯二次側繞組電阻 R₂ 與漏磁電抗 X₂，並標示向右流出的二次電流 I₂ 與輸出端電壓 V₂。',
    keyFormula: 'E₂ = V₂ + I₂R₂ + jI₂X₂',
    drawingTip: '作圖訣竅：左右結構對稱，一次側有 R₁, X₁，二次側同樣串聯 R₂, X₂。',
    componentsAdded: ['R2', 'X2'],
  },
  {
    step: 5,
    title: '接上開關 S 與負載 Z_L',
    subtitle: '步驟 5 / 6 · 區分無載與有載運轉狀態',
    zoneLabel: '輸出負載迴路',
    description:
      '在二次側輸出端 V₂ 接上控制開關 S 與負載阻抗 Z_L。當 S 切斷（無載）時 I₂ = 0、I₁\' = 0，一次側僅餘激磁電流 I₀；當 S 閉合（有載）時功率經理想變壓器傳遞至負載。',
    keyFormula: 'I₂ = V₂ / Z_L　｜　S 切斷時 I₁ = I₀',
    drawingTip: '互動試試看：直接在圖上點擊開關 S，觀察無載與有載電流變化！',
    componentsAdded: ['load'],
  },
  {
    step: 6,
    title: '完成實際變壓器等效電路',
    subtitle: '步驟 6 / 6 · 四大功能區塊與完整電路總覽',
    zoneLabel: '完整實際變壓器等效電路',
    description:
      '加上四大功能區塊標註（一次繞組、鐵心等效、理想變壓器轉換、二次繞組），即完成標準實際變壓器的等效電路圖，可立即切換至互動模擬或動手組裝練習！',
    keyFormula: 'P_in = P_out + P_i (E₁²Gₑ) + P_c (I₁²R₁ + I₂²R₂)',
    drawingTip: '點擊畫面上任意元件，即可查看物理意義與對應公式，或切換到「動手組裝」自己畫一遍。',
    componentsAdded: ['ideal', 'R1', 'X1', 'Ge', 'Bm', 'R2', 'X2', 'load'],
  },
];

export const COMPONENT_DETAILS: Record<CircuitComponentId, ComponentDetail> = {
  R1: {
    id: 'R1',
    symbol: 'R₁',
    name: '一次側繞組電阻',
    zone: 'primary',
    zoneName: '一次繞組等效電路',
    physicalMeaning:
      '代表一次側銅導線本身的直流/交流等效電阻。當電流 I₁ 流過時會產生焦耳熱消耗，即一次側銅損。',
    formula: 'P_c1 = I₁² R₁　｜　壓降 = I₁ R₁',
    keyNote: '銅損屬於「可變損失」，會隨負載電流平方增減。',
  },
  X1: {
    id: 'X1',
    symbol: 'X₁',
    name: '一次側漏磁電抗',
    zone: 'primary',
    zoneName: '一次繞組等效電路',
    physicalMeaning:
      '一次繞組產生的磁通中，有少部分未經鐵心與二次側交鏈而漏逸至空氣中，此漏磁通在電路中以串聯電感電抗 X₁ 等效。',
    formula: 'X₁ = 2πf L₁　｜　壓降 = j I₁ X₁',
    keyNote: '漏磁電抗不消耗實功率，但會造成電壓降與相位偏移。',
  },
  Ge: {
    id: 'Ge',
    symbol: 'Gₑ',
    name: '激磁電導（鐵損電導）',
    zone: 'core',
    zoneName: '鐵心等效電路',
    physicalMeaning:
      '代表矽鋼片鐵心在交變磁場下產生的磁滯損與渦流損（合稱鐵損）。流過的鐵損電流 Iₑ 與感應電勢同相，消耗實功率。',
    formula: 'Iₑ = E₁ Gₑ　｜　鐵損 P_i = E₁² Gₑ',
    keyNote: '常考重點！鐵損幾乎不隨負載改變，屬於「固定損失」，常由開路（無載）試驗測得。',
  },
  Bm: {
    id: 'Bm',
    symbol: 'Bₘ',
    name: '激磁電納（磁化電納）',
    zone: 'core',
    zoneName: '鐵心等效電路',
    physicalMeaning:
      '代表在鐵心中建立交鏈主磁通 φ 所需的無功磁化支路。磁化電流 Iₘ 與主磁通 φ 同相，滯後感應電壓 90°。',
    formula: 'Iₘ = E₁ Bₘ　｜　I₀ = √(Iₑ² + Iₘ²)',
    keyNote: 'Bₘ 僅建立磁場而不消耗平均實功率，與 Gₑ 並聯組成激磁支路。',
  },
  ideal: {
    id: 'ideal',
    symbol: 'N₁ : N₂',
    name: '理想變壓器轉換電路',
    zone: 'ideal',
    zoneName: '理想變壓器轉換電路',
    physicalMeaning:
      '假設無銅損、無鐵損、無漏磁的理想耦合核心，單純負責依匝數比 a 進行電壓變換、電流變換與阻抗匹配。',
    formula: 'a = N₁ / N₂ = E₁ / E₂ = I₂ / I₁\'',
    keyNote: '正常供電時，鐵心內的交鏈主磁通 φ 是由一、二次側繞組的磁動勢共同作用產生並維持恆定。',
  },
  R2: {
    id: 'R2',
    symbol: 'R₂',
    name: '二次側繞組電阻',
    zone: 'secondary',
    zoneName: '二次繞組等效電路',
    physicalMeaning:
      '代表二次側銅線繞組的電阻。負載接通後流過二次電流 I₂，會產生二次側銅損與電阻壓降。',
    formula: 'P_c2 = I₂² R₂　｜　併入一次側 R₂\' = a² R₂',
    keyNote: '併入一次側時，電阻須乘以匝數比平方 a² 才能維持銅損不變（(I₂/a)²·(a²R₂) = I₂²R₂）。',
  },
  X2: {
    id: 'X2',
    symbol: 'X₂',
    name: '二次側漏磁電抗',
    zone: 'secondary',
    zoneName: '二次繞組等效電路',
    physicalMeaning:
      '二次側電流 I₂ 產生的磁通中未與一次側交鏈的漏磁通，以串聯電抗 X₂ 表示。',
    formula: 'X₂ = 2πf L₂　｜　併入一次側 X₂\' = a² X₂',
    keyNote: '漏抗壓降 I₂ X₂ 在相量圖上超前電流 I₂ 剛好 90°。',
  },
  load: {
    id: 'load',
    symbol: 'S · Z_L',
    name: '開關 S 與負載阻抗 Z_L',
    zone: 'secondary',
    zoneName: '二次側負載迴路',
    physicalMeaning:
      '連接於二次側輸出端 V₂ 的外部用電設備（如冷氣機、馬達等電感性負載，或電阻性、電容性負載）。開關 S 控制投入或切離負載。',
    formula: 'I₂ = V₂ / Z_L　｜　P_out = V₂ I₂ cosθ₂',
    keyNote: '負載功率因數性質會直接影響電壓調整率（電感性負載使 V₂ 下降較明顯，電容性負載甚至可能使 V₂ 上升）。',
  },
};

export interface BuilderPartDef {
  id: CircuitComponentId;
  symbol: string;
  label: string;
  category: 'primary' | 'core' | 'ideal' | 'secondary';
  hint: string;
  wrongSlotFeedback: string;
}

export const BUILDER_PARTS: BuilderPartDef[] = [
  {
    id: 'R1',
    symbol: 'R₁',
    label: '一次繞組電阻',
    category: 'primary',
    hint: '位於一次側最左側，串聯於輸入端 V₁ 之後。',
    wrongSlotFeedback: 'R₁ 是一次側繞組電阻，應該「串聯」在一次側上導線的輸入端位置。',
  },
  {
    id: 'X1',
    symbol: 'X₁',
    label: '一次漏磁電抗',
    category: 'primary',
    hint: '緊接在 R₁ 右側，與 R₁ 串聯組成一次側漏阻抗。',
    wrongSlotFeedback: 'X₁ 是一次側漏磁電抗，應緊接在 R₁ 之後串聯於一次側上導線。',
  },
  {
    id: 'Ge',
    symbol: 'Gₑ',
    label: '激磁電導（鐵損）',
    category: 'core',
    hint: '屬於鐵心並聯支路左側（電阻符號），流過鐵損電流 Iₑ。',
    wrongSlotFeedback: 'Gₑ 代表鐵心損失，與負載電流無關而取決於感應電壓 E₁，必須放在中央左側的「並聯」激磁支路！',
  },
  {
    id: 'Bm',
    symbol: 'Bₘ',
    label: '激磁電納（磁化）',
    category: 'core',
    hint: '屬於鐵心並聯支路右側（電感線圈符號），流過磁化電流 Iₘ。',
    wrongSlotFeedback: 'Bₘ 負責建立主磁通 φ，應與 Gₑ 並聯在一次側與理想變壓器之間的鐵心支路！',
  },
  {
    id: 'ideal',
    symbol: 'N₁ : N₂',
    label: '理想變壓器核心',
    category: 'ideal',
    hint: '放在正中央，分隔一次側（E₁）與二次側（E₂）。',
    wrongSlotFeedback: '理想變壓器核心（N₁ : N₂ 與雙鐵心線）位於整個等效電路的正中央。',
  },
  {
    id: 'R2',
    symbol: 'R₂',
    label: '二次繞組電阻',
    category: 'secondary',
    hint: '位於二次側上導線，緊接理想變壓器右側。',
    wrongSlotFeedback: 'R₂ 是二次側繞組電阻，應該串聯在理想變壓器右側的二次上導線。',
  },
  {
    id: 'X2',
    symbol: 'X₂',
    label: '二次漏磁電抗',
    category: 'secondary',
    hint: '緊接在 R₂ 右側，串聯於二次側輸出端 V₂ 之前。',
    wrongSlotFeedback: 'X₂ 是二次側漏磁電抗，應緊接在 R₂ 右側串聯於二次上導線。',
  },
  {
    id: 'load',
    symbol: 'S · Z_L',
    label: '開關與負載',
    category: 'secondary',
    hint: '接在最右側二次端電壓 V₂ 的輸出迴路上。',
    wrongSlotFeedback: '開關 S 與負載 Z_L 應連接在最右側的二次側輸出端 V₂ 處。',
  },
];

export const PHASOR_STEPS: PhasorStepInfo[] = [
  {
    step: 1,
    symbol: 'V₂',
    name: '二次側端電壓',
    equation: 'V₂ ∠ 0°（參考相量）',
    geometryRule: '從原點水平向右畫出，作為整張相量圖的 0° 基準向量。',
    relatedComponent: 'load',
    color: '#0f172a',
  },
  {
    step: 2,
    symbol: 'I₂',
    name: '二次側負載電流',
    equation: 'I₂ ∠ ±θ₂',
    geometryRule: '電感性負載時滯後 V₂ 角度 θ₂（向右下方）；電阻性同相；電容性超前 V₂。',
    relatedComponent: 'load',
    color: '#1e3a8a',
  },
  {
    step: 3,
    symbol: 'I₂R₂',
    name: '二次側電阻壓降',
    equation: 'I₂R₂ // I₂',
    geometryRule: '從 V₂ 箭頭末端出發，畫出與 I₂ 平行且同方向的線段。',
    relatedComponent: 'R2',
    color: '#b45309',
  },
  {
    step: 4,
    symbol: 'I₂X₂',
    name: '二次側漏抗壓降',
    equation: 'jI₂X₂ ⊥ I₂R₂（超前 I₂ 90°）',
    geometryRule: '從 I₂R₂ 末端逆時針轉 90°（超前 I₂ 90°）畫出垂直壓降向量。',
    relatedComponent: 'X2',
    color: '#d97706',
  },
  {
    step: 5,
    symbol: 'E₂',
    name: '二次側感應電勢',
    equation: 'E₂ = V₂ + I₂R₂ + jI₂X₂',
    geometryRule: '從原點直接連到 I₂X₂ 末端，形成二次側電壓封閉多邊形。',
    relatedComponent: 'ideal',
    color: '#be123c',
  },
  {
    step: 6,
    symbol: 'E₁ / a',
    name: '折算一次感應電勢',
    equation: 'E₁ / a = E₂',
    geometryRule: '由理想變壓器匝數比關係，E₁/a 與 E₂ 大小相等、方向完全重合。',
    relatedComponent: 'ideal',
    color: '#9f1239',
  },
  {
    step: 7,
    symbol: 'φ',
    name: '鐵心主磁通',
    equation: 'φ 超前 E₂ 90°',
    geometryRule: '因感應電勢滯後磁通 90°，從原點將 E₂ 逆時針旋轉 90° 畫出主磁通 φ。',
    relatedComponent: 'ideal',
    color: '#0369a1',
  },
  {
    step: 8,
    symbol: 'Iₘ',
    name: '磁化電流',
    equation: 'Iₘ // φ',
    geometryRule: '磁化電流負責建立主磁通，從原點沿著 φ 的方向重合畫出。',
    relatedComponent: 'Bm',
    color: '#0f766e',
  },
  {
    step: 9,
    symbol: 'Iₑ',
    name: '鐵損電流',
    equation: 'Iₑ ⊥ φ（與 -E₁ 同相）',
    geometryRule: '代表消耗實功率的鐵損分量，從原點沿 -E₁ 方向（逆時針垂直於 φ）畫出。',
    relatedComponent: 'Ge',
    color: '#0d9488',
  },
  {
    step: 10,
    symbol: 'I₀',
    name: '激磁電流',
    equation: 'I₀ = Iₘ + Iₑ',
    geometryRule: '以 Iₘ 與 Iₑ 構成矩形（虛線），對角線即為無載激磁電流 I₀。',
    relatedComponent: 'Ge',
    color: '#047857',
  },
  {
    step: 11,
    symbol: "I₁'",
    name: '一次負載分量電流',
    equation: "I₁' = −I₂ / a（大小差 a 倍，相位差 180°）",
    geometryRule:
      '由磁動勢平衡 N₁I₁\' + N₂I₂ = 0 移項得 I₁\' = −I₂ / a：大小與 I₂ 相差 a 倍（|I₂| : |I₁\'| = a : 1），且負號代表方向與 I₂ 完全相反（相位差 180°）。',
    relatedComponent: 'ideal',
    color: '#1d4ed8',
  },
  {
    step: 12,
    symbol: 'I₁',
    name: '一次側總電流',
    equation: "I₁ = I₁' + I₀",
    geometryRule: '以 I₁\' 與 I₀ 做平行四邊形合成，得到實際流入一次側的總電流 I₁。',
    relatedComponent: 'R1',
    color: '#1e40af',
  },
  {
    step: 13,
    symbol: '-E₁',
    name: '一次側反電勢分量',
    equation: '|-E₁| = |E₁| = a · |E₂|（相位差 180°）',
    geometryRule:
      '由匝數比關係 E₁ = a · E₂，一次感應電勢 E₁ 與 E₂ 同相且長度為 E₂ 的 a 倍；外加電源電壓須先以大小相等、方向相反（差 180°）的 -E₁ 抵消 E₁。',
    relatedComponent: 'ideal',
    color: '#dc2626',
  },
  {
    step: 14,
    symbol: 'I₁R₁',
    name: '一次側電阻壓降',
    equation: 'I₁R₁ // I₁',
    geometryRule: '從 -E₁ 末端出發，畫出與一次總電流 I₁ 平行且同方向的電阻壓降。',
    relatedComponent: 'R1',
    color: '#b45309',
  },
  {
    step: 15,
    symbol: 'I₁X₁',
    name: '一次側漏抗壓降',
    equation: 'jI₁X₁ ⊥ I₁R₁（超前 I₁ 90°）',
    geometryRule: '從 I₁R₁ 末端逆時針旋轉 90°（超前 I₁ 90°）畫出一次漏抗壓降。',
    relatedComponent: 'X1',
    color: '#d97706',
  },
  {
    step: 16,
    symbol: 'V₁',
    name: '一次側輸入端電壓',
    equation: 'V₁ = -E₁ + I₁R₁ + jI₁X₁',
    geometryRule: '從原點連至 I₁X₁ 末端即完成 V₁，V₁ 與 I₁ 的夾角即一次側功率因數角 θ₁！',
    relatedComponent: 'R1',
    color: '#9a3412',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'tb-1',
    sourceLabel: '隨堂練習 1 · 鐵損觀念',
    question: '在變壓器的等效電路中，下列何者代表變壓器的鐵損？',
    options: [
      { label: 'A', text: '一次線圈電阻 R₁' },
      { label: 'B', text: '二次線圈電阻 R₂' },
      { label: 'C', text: '激磁電導 Gₑ' },
      { label: 'D', text: '漏磁電抗 X₁、X₂' },
    ],
    correctIndex: 2,
    explanation:
      '鐵損（磁滯損＋渦流損）發生在鐵心中且消耗實功率，在鐵心等效電路中以並聯的「激磁電導 Gₑ」表示（Pᵢ = E₁² Gₑ）；R₁、R₂ 代表銅損，X₁、X₂ 代表漏磁通，Bₘ 代表建立主磁通。',
    relatedComponent: 'Ge',
  },
  {
    id: 'tb-2',
    sourceLabel: '隨堂練習 2 · 交鏈磁通觀念',
    question: '正常供電中的變壓器，鐵心內的交鏈磁通，下列敘述何者正確？',
    options: [
      { label: 'A', text: '由一次側繞組單獨產生' },
      { label: 'B', text: '由二次側繞組單獨產生' },
      { label: 'C', text: '由一、二次側繞組共同產生' },
      { label: 'D', text: '依情況有時一次側、有時二次側單獨產生' },
    ],
    correctIndex: 2,
    explanation:
      '正常有載供電時，二次側電流 I₂ 會產生去磁磁動勢 N₂I₂，一次側隨即增加負載分量電流 I₁\' 使 N₁I₁\' 抵消之，因此鐵心內的交鏈主磁通 φ 是由一、二次側繞組的合成磁動勢（N₁I₁ − N₂I₂ = N₁I₀）共同作用產生。',
    relatedComponent: 'ideal',
  },
  {
    id: 'draw-3',
    sourceLabel: '等效電路作圖觀念',
    question: '繪製實際變壓器等效電路時，為什麼鐵心支路（Gₑ 與 Bₘ）要採用「並聯」而非串聯？',
    options: [
      { label: 'A', text: '因為鐵心是絕緣體，不能串聯' },
      { label: 'B', text: '因為即使二次側無載開路（I₂ = 0），仍須有激磁電流 I₀ 建立磁通並產生鐵損' },
      { label: 'C', text: '為了讓一次側銅損歸零' },
      { label: 'D', text: '純粹為了圖面左右對稱好看' },
    ],
    correctIndex: 1,
    explanation:
      '當開關 S 打開（無載）時，二次側無電流（I₂ = 0、I₁\' = 0），但一次側仍須從電源汲取激磁電流 I₀（由 Iₑ 與 Iₘ 組成）來維持主磁通與鐵損，因此激磁支路必須並聯於理想變壓器之前。',
    relatedComponent: 'Bm',
  },
  {
    id: 'ref-4',
    sourceLabel: '等效電路整合與簡化',
    question: '某變壓器匝數比 a = N₁ / N₂ = 4，二次側繞組電阻 R₂ = 0.2 Ω。若將二次側電路「併入一次側」，等效電阻 R₂\' 應為多少？',
    options: [
      { label: 'A', text: '0.05 Ω（除以 a）' },
      { label: 'B', text: '0.8 Ω（乘以 a）' },
      { label: 'C', text: '3.2 Ω（乘以 a²）' },
      { label: 'D', text: '0.0125 Ω（除以 a²）' },
    ],
    correctIndex: 2,
    explanation:
      '由功率守恆與匝數比公式 a = √(Z₁ / Z₂)，將二次側電阻與電抗併入一次側時須乘以 a²：R₂\' = a² R₂ = 4² × 0.2 = 16 × 0.2 = 3.2 Ω。',
    relatedComponent: 'R2',
  },
  {
    id: 'phasor-5',
    sourceLabel: '相量圖作圖順序',
    question: '在電感性負載的實際變壓器相量圖中，畫完基準相量 V₂ 與滯後的 I₂ 後，壓降 I₂R₂ 與 I₂X₂ 的方向關係為何？',
    options: [
      { label: 'A', text: 'I₂R₂ 平行於 V₂，I₂X₂ 垂直於 V₂' },
      { label: 'B', text: 'I₂R₂ 平行於 I₂，I₂X₂ 超前 I₂ 90°（與 I₂R₂ 垂直）' },
      { label: 'C', text: 'I₂R₂ 滯後 I₂ 90°，I₂X₂ 與 I₂ 同相' },
      { label: 'D', text: '兩者皆與主磁通 φ 平行' },
    ],
    correctIndex: 1,
    explanation:
      '電阻壓降與流經該電阻的電流同相，故 I₂R₂ 平行於 I₂；電感性漏抗壓降超前電流 90°，故 I₂X₂ 從 I₂R₂ 末端逆時針旋轉 90° 畫出，最後由原點連至末端即得 E₂。',
    relatedComponent: 'X2',
  },
  {
    id: 'phasor-6',
    sourceLabel: '激磁與主磁通相位',
    question: '在變壓器相量圖中，主磁通 φ、二次感應電勢 E₂ 與磁化電流 Iₘ 三者的相位關係為何？',
    options: [
      { label: 'A', text: 'φ 與 E₂ 同相，Iₘ 滯後 φ 90°' },
      { label: 'B', text: 'Iₘ 與 φ 同相，且兩者皆超前 E₂ 90°' },
      { label: 'C', text: 'E₂ 超前 φ 90°，Iₘ 與 E₂ 同相' },
      { label: 'D', text: '三者皆互相差 120°' },
    ],
    correctIndex: 1,
    explanation:
      '依據法拉第感應定律 e = -N dφ/dt，感應電勢 E₂ 滯後主磁通 φ 90°（即 φ 超前 E₂ 90°）；而磁化電流 Iₘ 直接產生主磁通，故 Iₘ 與 φ 同相。',
    relatedComponent: 'Bm',
  },
];
