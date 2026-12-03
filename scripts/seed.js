import {
  CHECKINS,
  DECISIONS,
  DEMO_PASSWORD,
  LABELED_PAIRS,
  PEOPLE,
  RETURNING_USER,
  TEAM_INVITE_CODE,
  TEAM_NAME,
  TODAY_CHECKINS,
} from './seed-data.js'
import { analyzeCheckin } from '../api/_lib/analysis.js'
import { defaultAi } from '../api/_lib/ai/provider.js'
import { getAdmin } from '../api/_lib/supabaseAdmin.js'

const BUSINESS_DAYS = 10
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const isoDate = (date) => date.toISOString().slice(0, 10)
const isWeekend = (date) => [0, 6].includes(date.getUTCDay())

function todayUtc() {
  const now = new Date()
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
}

function previousBusinessDays(count, from) {
  const days = []
  const cursor = new Date(from)
  while (days.length < count) {
    cursor.setUTCDate(cursor.getUTCDate() - 1)
    if (!isWeekend(cursor)) days.unshift(isoDate(cursor))
  }
  return days
}

async function findUserByEmail(admin, email) {
  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 })
    if (error) throw error
    const found = data.users.find((u) => u.email === email)
    if (found || data.users.length < 200) return found ?? null
  }
}

async function ensureUser(admin, person) {
  const existing = await findUserByEmail(admin, person.email)
  if (existing) {
    const { error } = await admin.auth.admin.updateUserById(existing.id, { password: DEMO_PASSWORD })
    if (error) throw error
    return existing.id
  }
  const { data, error } = await admin.auth.admin.createUser({
    email: person.email,
    password: DEMO_PASSWORD,
    email_confirm: true,
  })
  if (error) throw error
  return data.user.id
}

const must = ({ data, error }) => {
  if (error) throw error
  return data
}

async function resetTeam(admin) {
  must(await admin.from('teams').delete().eq('name', TEAM_NAME))
  return must(
    await admin.from('teams').insert({ name: TEAM_NAME, invite_code: TEAM_INVITE_CODE }).select('id').single(),
  ).id
}

function buildCheckinPlan(dates, today) {
  const plan = []
  for (const [person, entries] of Object.entries(CHECKINS)) {
    entries.forEach((entry, index) => entry && plan.push({ person, date: dates[index], entry }))
  }
  if (!isWeekend(today)) {
    for (const [person, entry] of Object.entries(TODAY_CHECKINS)) {
      plan.push({ person, date: isoDate(today), entry })
    }
  }
  return plan.sort((a, b) => a.date.localeCompare(b.date))
}

async function insertCheckin(admin, { teamId, userId, date, entry, aiEnabled }) {
  const createdAt = `${date}T09:00:00Z`
  const checkin = must(
    await admin
      .from('checkins')
      .insert({ team_id: teamId, user_id: userId, date, created_at: createdAt, ai_status: aiEnabled ? 'pending' : 'done' })
      .select('id, team_id, user_id, date')
      .single(),
  )
  const items = ['done', 'planned', 'blocker'].flatMap((kind) =>
    entry[kind === 'blocker' ? 'blockers' : kind].map((content) => ({ kind, content })),
  )
  must(
    await admin.from('checkin_items').insert(
      items.map((item, i) => ({
        ...item,
        checkin_id: checkin.id,
        team_id: teamId,
        user_id: userId,
        created_at: new Date(Date.parse(createdAt) + i * 1000).toISOString(),
      })),
    ),
  )
  return checkin
}

async function runAnalysis(admin, checkins) {
  let failures = 0
  for (const checkin of checkins) {
    try {
      await analyzeCheckin({ admin, ai: defaultAi, checkin, extractDecisionsEnabled: false })
      await admin.from('checkins').update({ ai_status: 'done' }).eq('id', checkin.id)
    } catch (error) {
      failures++
      console.warn(`  analysis failed for ${checkin.date}: ${error.message}`)
      await admin.from('checkins').update({ ai_status: 'failed' }).eq('id', checkin.id)
    }
    await pause(600)
  }
  return failures
}

async function reportDetectorQuality(admin, teamId) {
  const alerts = must(
    await admin
      .from('duplicate_alerts')
      .select('item_a_row:checkin_items!duplicate_alerts_item_a_fkey(content), item_b_row:checkin_items!duplicate_alerts_item_b_fkey(content)')
      .eq('team_id', teamId),
  )
  const found = alerts.map((a) => new Set([a.item_a_row.content, a.item_b_row.content]))
  const detected = (pair) => found.some((set) => set.has(pair.a) && set.has(pair.b))
  const expected = LABELED_PAIRS.filter((p) => p.duplicate)
  const truePositives = expected.filter(detected).length
  const falsePositives = LABELED_PAIRS.filter((p) => !p.duplicate && detected(p)).length
  console.log(`Alerts created: ${alerts.length}`)
  console.log(`Detector: ${truePositives}/${expected.length} duplicates found, ${falsePositives} false positive(s) on labeled non-duplicates`)
}

function printCredentials() {
  console.log('\nDemo credentials (password for all):', DEMO_PASSWORD)
  for (const p of PEOPLE) {
    const tag = p.role === 'lead' ? ' (lead)' : p.key === RETURNING_USER ? ' (returning from vacation)' : ''
    console.log(`  ${p.email}  ${p.fullName}${tag}`)
  }
  console.log(`Invite code: ${TEAM_INVITE_CODE}`)
}

async function main() {
  const admin = getAdmin()
  const aiEnabled = Boolean(process.env.GEMINI_API_KEY)
  if (!aiEnabled) console.warn('GEMINI_API_KEY not set: seeding without embeddings or duplicate alerts.')

  const today = todayUtc()
  const dates = previousBusinessDays(BUSINESS_DAYS, today)

  const userIds = {}
  for (const person of PEOPLE) userIds[person.key] = await ensureUser(admin, person)

  const teamId = await resetTeam(admin)
  must(
    await admin.from('profiles').upsert(
      PEOPLE.map((p) => ({ id: userIds[p.key], team_id: teamId, full_name: p.fullName, role: p.role })),
    ),
  )

  const checkins = []
  for (const item of buildCheckinPlan(dates, today)) {
    checkins.push(await insertCheckin(admin, { teamId, userId: userIds[item.person], ...item, aiEnabled }))
  }
  console.log(`Inserted ${checkins.length} check-ins`)

  must(
    await admin.from('decisions').insert(
      DECISIONS.map((d) => {
        const sourceDate = dates[d.dayIndex]
        const source = checkins.find((c) => c.user_id === userIds[d.author] && c.date === sourceDate)
        return {
          team_id: teamId,
          author_id: userIds[d.author],
          source_checkin_id: source?.id ?? null,
          summary: d.summary,
          created_at: `${sourceDate}T10:00:00Z`,
        }
      }),
    ),
  )
  console.log(`Inserted ${DECISIONS.length} decisions`)

  if (aiEnabled) {
    console.log('Embedding items and detecting duplicates (this takes a minute)...')
    const failures = await runAnalysis(admin, checkins)
    if (failures) console.warn(`${failures} check-in(s) failed analysis; re-run the seed or retry from the app.`)
    await reportDetectorQuality(admin, teamId)
  }
  printCredentials()
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
