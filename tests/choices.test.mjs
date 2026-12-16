import test from 'node:test'
import assert from 'node:assert/strict'
import { pickAnswerChoice } from '../index.js'

const warningChoices = [
  { value: 'postpone', label: 'Отложить', aliases: ['отлож'] },
  { value: 'continue', label: 'Продолжить', aliases: ['продолж'] },
]
const deferChoices = [
  { value: 'yes', label: 'Да, возобновить', aliases: ['да', 'возобнов', 'напомин'] },
  { value: 'no', label: 'Нет, остановить', aliases: ['нет', 'останов'] },
]
const answer = (selected, custom) => ({
  answers: [{ id: 'choice', selected, ...(custom === undefined ? {} : { custom }) }],
})

test('accepts only an explicitly chosen warning option', () => {
  assert.equal(pickAnswerChoice(answer(['Продолжить']), 'choice', warningChoices), 'continue')
  assert.equal(pickAnswerChoice(answer(['Отложить']), 'choice', warningChoices), 'postpone')
  assert.equal(pickAnswerChoice(answer([]), 'choice', warningChoices), undefined)
  assert.equal(pickAnswerChoice(answer([], 'что-то непонятное'), 'choice', warningChoices), undefined)
  assert.equal(pickAnswerChoice(answer([], 'лучше отложить'), 'choice', warningChoices), 'postpone')
})

test('custom text overrides a selected option, as the question contract specifies', () => {
  assert.equal(pickAnswerChoice(answer(['Отложить'], 'продолжить'), 'choice', warningChoices), 'continue')
  assert.equal(pickAnswerChoice(answer(['Продолжить'], 'пожалуй, отложу'), 'choice', warningChoices), 'postpone')
})

test('short yes/no aliases match whole words, not substrings of other words', () => {
  const postpone = pickAnswerChoice(answer([], 'да, возобновить'), 'choice', deferChoices)
  assert.equal(postpone, 'yes')
  assert.equal(pickAnswerChoice(answer([], 'нет, остановить'), 'choice', deferChoices), 'no')
  assert.equal(pickAnswerChoice(answer([], 'не надо'), 'choice', deferChoices), undefined)
})

test('the existing single-choice answer shape without custom still works', () => {
  assert.equal(pickAnswerChoice(answer(['Да, возобновить']), 'choice', deferChoices), 'yes')
  assert.equal(pickAnswerChoice({ answers: [{ id: 'choice', selected: [] }] }, 'choice', deferChoices), undefined)
})
