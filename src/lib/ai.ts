import { supabase } from './supabase'

export type StudentProfile = {
  grade?: string
  gpa?: string
  gpa_scale?: string
  class_rank?: string
  sat_math?: number | null
  sat_reading?: number | null
  act_composite?: number | null
  test_optional?: boolean
  ap_courses?: string
  ib_courses?: string
  dual_enrollment?: string
  course_rigor?: string
  activities?: unknown[]
  honors?: unknown[]
  essay_progress?: string
  intended_major?: string
  interests?: string[]
  goals?: string
  preferred_locations?: string[]
  school_type_preference?: string
}

export type AiInsightData = {
  whyMatch: string
  strengths: string[]
  gaps: string[]
  nextSteps: string[]
  thingsToVerify: string[]
  confidence: 'high' | 'medium' | 'low'
}

export type InsightType =
  | 'profile_analysis'
  | 'university_explanation'
  | 'scholarship_explanation'
  | 'opportunity_explanation'
  | 'roadmap_suggestions'

// Always read the current account. Profiles must never leak between sessions.
export async function getStudentProfile(): Promise<StudentProfile | null> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Sign in to see insights')
  const { data, error } = await supabase.from('student_profiles')
    .select('*').eq('user_id', user.id).maybeSingle()
  if (error) throw error
  return data
}

export async function saveStudentProfile(profile: StudentProfile): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Sign in to save your profile')
  const { data, error } = await supabase.from('student_profiles')
    .select('id').eq('user_id', user.id).maybeSingle()
  if (error) throw error
  const table = supabase.from('student_profiles')
  const write = data
    ? table.update({ ...profile, updated_at: new Date().toISOString() }).eq('user_id', user.id)
    : table.insert({ ...profile, user_id: user.id })
  const result = await write.select('id').single()
  if (result.error) throw result.error
}

export async function fetchAiInsight(
  type: InsightType,
  profile: StudentProfile | null,
  contextData?: Record<string, unknown>
): Promise<AiInsightData | null> {
  if (!profile) return null

  try {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return null
    const { data, error } = await supabase.functions.invoke('gemini-insights', {
      headers: { Authorization: 'Bearer ' + session.access_token },
      body: { ...contextData, type, profile },
      timeout: 35000,
    })
    if (error || !data || typeof data.whyMatch !== 'string') return null
    for (const field of ['strengths', 'gaps', 'nextSteps', 'thingsToVerify']) {
      if (!Array.isArray(data[field]) || !data[field].every((v: unknown) => typeof v === 'string')) return null
    }

    return {
      whyMatch: data.whyMatch,
      strengths: data.strengths,
      gaps: data.gaps,
      nextSteps: data.nextSteps,
      thingsToVerify: data.thingsToVerify,
      confidence: ['high', 'medium', 'low'].includes(data.confidence) ? data.confidence : 'low',
    }
  } catch {
    return null
  }
}
