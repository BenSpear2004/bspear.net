import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { judge } from './guard.ts'
import { bridges, fuse, keywordRank, tokens, type Schema } from './retrieval.ts'

describe('guard lets ordinary work through', () => {
  for (const line of [
    'npm test && npm run build',
    'git push -u origin fix/save-button',
    'git commit -m "Never force push; git push origin main is refused"',
    'git fetch origin main && git merge origin/main',
    'grep -rn "npm run deploy" docs',
    'gh pr create --title "Fix save"',
    'cat .env.example',
    'ls -la # git push origin main',
  ])
    it(line, () => assert.equal(judge(line).ok, true))
})

describe('guard refuses landing, shipping and secrets', () => {
  for (const line of [
    'git push origin main',
    'git push origin HEAD:main',
    'git push origin refs/heads/main',
    'git push -f origin fix/save',
    'git push origin +fix/save',
    'git push',
    'npm test && git push origin main',
    'bash -c "git push origin main"',
    'echo $(cat .env)',
    'echo "$(git push origin main)"',
    'cat .env.production',
    'sudo -E git push origin main',
    'CI=1 npx firebase deploy',
    'gh pr merge 12 --squash',
    'gh pr review 12 --approve',
    'npm publish',
    'git -C app push origin master',
  ])
    it(line, () => assert.equal(judge(line).ok, false))
})

describe('retrieval', () => {
  const schema: Schema = {
    customers: ['id', 'name'],
    orders: ['id', 'customers_id', 'total'],
    order_items: ['id', 'orders_id', 'menu_id'],
    menu: ['id', 'title', 'price'],
  }
  it('drops filler words and adds singulars', () => assert.deepEqual(tokens('Show me the orders'), ['orders', 'order']))
  it('ranks by matching names', () => assert.equal(keywordRank(schema, 'price of the menu')[0], 'menu'))
  it('finds nothing without a match', () => assert.deepEqual(keywordRank(schema, 'xyz'), []))
  it('puts a table both lists like first', () => assert.equal(fuse(['a', 'b'], ['b', 'c'])[0], 'b'))
  it('adds the tables that join two distant ones', () =>
    assert.deepEqual(bridges(schema, ['customers', 'menu']).sort(), ['order_items', 'orders']))
})
