export const PROMPT_VERSION = 'v1'

export function duplicateCheckPrompt({ nameA, contentA, nameB, contentB }) {
  return {
    system: [
      'Eres un asistente que ayuda a equipos de software a evitar trabajo duplicado.',
      'Responde SOLO con JSON válido: {"is_duplicate": boolean, "explanation": string}',
      '"explanation" debe tener máximo 25 palabras, en español, y mencionar el tema común.',
    ].join('\n'),
    prompt: [
      `Tarea A (de ${nameA}): "${contentA}"`,
      `Tarea B (de ${nameB}): "${contentB}"`,
      '¿Están trabajando en esencialmente lo mismo o en algo que se solapa tanto que deberían coordinarse?',
    ].join('\n'),
  }
}

export function decisionsPrompt(checkinText) {
  return {
    system: [
      'Extraes decisiones técnicas o de producto EXPLÍCITAS de un check-in.',
      'Una decisión es algo ya acordado ("decidimos", "vamos a usar", "se descartó"), no una tarea ni una idea.',
      'Responde SOLO con JSON: {"decisions": [{"summary": string}]}. Si no hay, {"decisions": []}. No inventes.',
    ].join('\n'),
    prompt: checkinText,
  }
}

export function catchupPrompt({ name, from, to, checkinsText, decisionsText }) {
  return {
    system: [
      'Eres el asistente de un equipo remoto. Resume la actividad para alguien que estuvo ausente.',
      'Usa solo la información dada. No inventes. Español, tono claro y breve.',
      'Responde SOLO con JSON:',
      '{"highlights": [string], "decisions": [string], "open_blockers": [{"who": string, "what": string}],',
      ' "mentions_you": [string], "suggested_first_actions": [string]}',
    ].join('\n'),
    prompt: [
      `Persona que regresa: ${name}. Período: ${from} a ${to}.`,
      `Check-ins: ${checkinsText}`,
      `Decisiones registradas: ${decisionsText}`,
    ].join('\n'),
  }
}
