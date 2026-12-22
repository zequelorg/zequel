import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { createServiceClient } from '@/lib/shared/supabase/service'
import { generateOtp, otpEmailHtml } from '@/lib/otp'

function getResend() {
  return new Resend(process.env.RESEND_API_KEY)
}

export async function POST(request: NextRequest) {
  try {
    const { email, purpose } = await request.json()

    if (!email || !purpose) {
      return NextResponse.json({ error: 'Email and purpose required' }, { status: 400 })
    }

    if (!['signup', 'reset_password', 'change_password', 'delete_account'].includes(purpose)) {
      return NextResponse.json({ error: 'Invalid purpose' }, { status: 400 })
    }

    const supabase = createServiceClient()
    const code = generateOtp()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString()

    // Invalidate any existing unused codes for same email/purpose
    await supabase
      .from('otp_codes')
      .update({ used: true })
      .eq('email', email.toLowerCase())
      .eq('purpose', purpose)
      .eq('used', false)

    // Store new code
    const { error: insertError } = await supabase
      .from('otp_codes')
      .insert({
        email: email.toLowerCase(),
        code,
        purpose,
        expires_at: expiresAt,
      })

    if (insertError) {
      console.error('[Zequel] OTP insert error:', insertError)
      return NextResponse.json({ 
        error: 'Failed to generate code',
        details: insertError.message 
      }, { status: 500 })
    }

    const subjectMap: Record<string, string> = {
      signup: 'Verify your Zequel account',
      reset_password: 'Reset your Zequel password',
      change_password: 'Confirm your password change',
      delete_account: 'Confirm your Zequel account deletion',
    }

    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json({ error: 'Email service is not configured' }, { status: 500 })
    }

    // Send via Resend
    const { error: sendError } = await getResend().emails.send({
      from: 'Zequel <noreply@zequel.xyz>',
      to: email,
      subject: subjectMap[purpose] || 'Your Zequel verification code',
      html: otpEmailHtml({ code, purpose: purpose as 'signup' | 'reset_password' | 'change_password' | 'delete_account' }),
    })

    if (sendError) {
      console.error('[Zequel] Resend error:', sendError)
      return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[Zequel] OTP send error:', error)
    return NextResponse.json({ 
      error: 'Failed to process request',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
