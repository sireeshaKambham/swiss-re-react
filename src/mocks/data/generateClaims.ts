import type { Claim } from '../../features/claims/claims.types'
import type { ClaimStatus } from '../../shared/ui/StatusBadge'

const FIRST_NAMES = [
  'Jane', 'Floyd', 'Ronald', 'Marvin', 'Jerome', 'Kathryn', 'Jacob', 'Kristin',
  'Esther', 'Cameron', 'Brooklyn', 'Leslie', 'Jenny', 'Robert', 'Wade', 'Devon',
]

const LAST_NAMES = [
  'Cooper', 'Miles', 'Richards', 'McKinney', 'Bell', 'Murphy', 'Jones', 'Watson',
  'Howard', 'Williamson', 'Simmons', 'Alexander', 'Wilson', 'Fox', 'Warren', 'Lane',
]

const CHANNELS: Claim['channel'][] = ['Email', 'SFTP', 'Portal']
const REGIONS = [
  'United States', 'Kiribati', 'Israel', 'Iran', 'Réunion', 'Curaçao',
  'Brazil', 'Slovakia', 'Canada', 'Germany', 'France', 'India', 'Japan', 'Australia',
]

const STATUSES: ClaimStatus[] = ['open', 'pending', 'closed', 'rejected']

const ASSIGNEES = [
  'john@abc.com', 'sara@abc.com', 'mike@abc.com', 'anna@abc.com',
  'tom@abc.com', 'lisa@abc.com', 'ben@abc.com', 'amy@abc.com',
]

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function pick<T>(items: T[], seed: number): T {
  return items[Math.floor(seededRandom(seed) * items.length)]!
}

export function generateClaims(count: number): Claim[] {
  const claims: Claim[] = []

  for (let i = 0; i < count; i += 1) {
    const seed = i + 1
    const firstName = pick(FIRST_NAMES, seed)
    const lastName = pick(LAST_NAMES, seed * 3)
    const createdAt = new Date(Date.UTC(2024, 0, 1) + i * 3_600_000).toISOString()

    claims.push({
      id: String(i + 1),
      claimantName: `${firstName} ${lastName}`,
      channel: pick(CHANNELS, seed * 5),
      claimId: `CLM-${String(10001 + i).padStart(5, '0')}`,
      assignee: pick(ASSIGNEES, seed * 7),
      region: pick(REGIONS, seed * 11),
      status: pick(STATUSES, seed * 13),
      createdAt,
    })
  }

  return claims
}
