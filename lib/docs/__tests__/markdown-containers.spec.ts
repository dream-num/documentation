import assert from 'node:assert/strict'
import { test } from 'node:test'
import { projectMarkdownContainers } from '../markdown-containers'

test('Markdown exports keep a titled notice and its links inside the surrounding list item', () => {
  const source = '1. Setup\n\n   :::warning 注意\n\n   - [First](#first)\n   - Second\n\n   :::\n\n2. Run'
  assert.equal(
    projectMarkdownContainers(source, 'quote'),
    '1. Setup\n\n   > [!WARNING: 注意]\n   > - [First](#first)\n   > - Second\n\n2. Run',
  )
})

test('nested notices are quoted in Markdown and skipped when extracting the page introduction', () => {
  const source = '::::note\nSee below.\n\n:::error\nInvalid input.\n:::\n::::\n\nIntroduction.'
  assert.equal(
    projectMarkdownContainers(source, 'quote'),
    '> [!NOTE]\n> See below.\n> \n> > [!ERROR]\n> > Invalid input.\n\nIntroduction.',
  )
  assert.equal(projectMarkdownContainers(source, 'omit').trimStart(), 'Introduction.')
})

test('literal fences in code and unfinished notices remain readable', () => {
  const source = '````mdx\n```\n:::note\nExample\n:::\n````\n\n:::info\nUnclosed'
  assert.equal(projectMarkdownContainers(source, 'quote'), source)
  assert.equal(projectMarkdownContainers(source, 'omit'), source)
})
