export interface UrlRequest {
  original_url: string // required, http(s)://, max 2048 chars
  expires_at?: string | null // ISO-8601 UTC, must be in the future; null = never expires
}

export interface UrlResponse {
  url_id: string
  short_code: string // 7 chars [0-9A-Za-z]; row key and API path param
  short_url: string // full public short link
  original_url: string
  click_count: number
  expires_at: string | null
  created_at: string
  updated_at: string | null
}
