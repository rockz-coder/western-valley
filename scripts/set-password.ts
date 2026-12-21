/**
 * Goldeneye: set a new password for an admin user (like `wp user update --user_pass`).
 *
 *   npm run user:password -- admin@example.com
 *   npm run user:password -- old@example.com new@example.com   (also changes the email)
 *
 * Asks for the new password twice (typing is hidden), saves it (Payload hashes it) and
 * clears a login lock-out. Without an email it lists the admin users' emails.
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import readline from 'node:readline'

/** Ask a question without showing what is typed. */
const askHidden = (question: string): Promise<string> =>
  new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
    let muted = false
    const write = (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput
    ;(rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) => {
      if (!muted || s.includes('\n')) write.call(rl, muted ? '\n' : s)
    }
    rl.question(question, (answer) => {
      rl.close()
      resolve(answer)
    })
    muted = true
  })

const main = async () => {
  const email = (process.argv[2] || '').trim().toLowerCase()
  const payload = await getPayload({ config })

  if (!email) {
    const users = await payload.find({ collection: 'users', limit: 100, depth: 0 })
    console.log('Admin users:')
    for (const u of users.docs) console.log(`  ${u.email}`)
    console.log('\nRun again with an email: npm run user:password -- you@example.com')
    process.exit(0)
  }

  const found = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
  })
  const user = found.docs[0]
  if (!user) {
    console.error(`No admin user with the email ${email}. Run without an email to list them.`)
    process.exit(1)
  }

  // optional second email = change the login email too
  const newEmail = (process.argv[3] || '').trim().toLowerCase()

  const first = await askHidden(`New password for ${email}: `)
  const again = await askHidden('Type it again: ')
  if (!first || first !== again) {
    console.error('The two passwords are empty or do not match. Nothing changed.')
    process.exit(1)
  }

  await payload.update({
    collection: 'users',
    id: user.id,
    data: {
      password: first,
      loginAttempts: 0,
      lockUntil: null,
      ...(newEmail ? { email: newEmail } : {}),
    } as never,
    depth: 0,
  })
  console.log(
    `Password changed${newEmail ? ` and email changed to ${newEmail}` : ''}. Log in at /admin with ${newEmail || email}.`,
  )
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
