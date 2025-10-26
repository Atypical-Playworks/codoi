export interface Commit {
  sha: string
  message: string
  author_name: string
  author_email: string
  commit_date: string
  files_changed: number
  additions: number
  deletions: number
  raw_data?: Record<string, unknown>
}