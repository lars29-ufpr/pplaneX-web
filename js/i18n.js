export const TRIBUTE_CHIACCIO = {
  pt: 'Em homenagem ao Prof. Ary Orozimbo Chiaccio, mestre e inspiração desde os meus tempos de Unicamp.',
  en: 'In tribute to Prof. Ary Orozimbo Chiaccio, mentor and inspiration since my days at Unicamp.',
  es: 'En homenaje al Prof. Ary Orozimbo Chiaccio, maestro e inspiración desde mis tiempos en la Unicamp.',
  fr: 'En hommage au Prof. Ary Orozimbo Chiaccio, maître et source d’inspiration depuis mon passage à l’Unicamp.',
  ru: 'В память о проф. Ary Orozimbo Chiaccio — наставнике и источнике вдохновения со времён моей учёбы в Unicamp.',
  bg: 'В знак на почит към проф. Ary Orozimbo Chiaccio — учител и вдъхновение още от времето ми в Unicamp.',
  uk: 'На вшанування пам’яті проф. Ary Orozimbo Chiaccio — наставника й джерела натхнення з часів мого навчання в Unicamp.',
  de: 'In Würdigung von Prof. Ary Orozimbo Chiaccio, Lehrer und Inspiration seit meiner Zeit an der Unicamp.',
  it: 'In omaggio al Prof. Ary Orozimbo Chiaccio, maestro e ispirazione fin dai miei tempi alla Unicamp.',
  ja: 'Unicamp 時代から師であり指針であり続けてくださる Ary Orozimbo Chiaccio 教授に敬意を表します。',
  zh: '谨以此致敬自 Unicamp 求学时期起便予我启迪与指引的 Ary Orozimbo Chiaccio 教授。'
};

export function getTribute(lang = 'pt') {
  return TRIBUTE_CHIACCIO[lang] || TRIBUTE_CHIACCIO.pt;
}

const TRIBUTE_POLKING = {'pt': 'Inspirado na tradição pedagógica de John Polking para exploração visual de campos de direções e equações diferenciais.', 'en': 'Inspired by John Polking’s pedagogical work on visual exploration of direction fields and differential equations.', 'es': 'Inspirado en la tradición pedagógica de John Polking para la exploración visual de campos de direcciones y ecuaciones diferenciales.', 'fr': 'Inspiré par la tradition pédagogique de John Polking pour l’exploration visuelle des champs de directions et des équations différentielles.', 'ru': 'Вдохновлено педагогическим подходом John Polking к визуальному исследованию полей направлений и дифференциальных уравнений.', 'bg': 'Вдъхновено от педагогическата традиция на John Polking за визуално изследване на полета на направления и диференциални уравнения.', 'uk': 'Натхненно педагогічною традицією John Polking щодо візуального дослідження полів напрямків і диференціальних рівнянь.', 'de': 'Inspiriert von John Polkings pädagogischer Arbeit zur visuellen Erkundung von Richtungsfeldern und Differentialgleichungen.', 'it': 'Ispirato alla tradizione didattica di John Polking per l’esplorazione visiva dei campi di direzione e delle equazioni differenziali.', 'ja': '方向場と微分方程式の視覚的探求に関する John Polking の教育的伝統に着想を得ています。', 'zh': '受 John Polking 在方向场与微分方程可视化探索教学传统的启发。'};

export function getTributePolking(lang = 'pt') {
  const code = String(lang || 'pt').toLowerCase().slice(0, 2);
  return TRIBUTE_POLKING[code] || TRIBUTE_POLKING.en || TRIBUTE_POLKING.pt;
}
