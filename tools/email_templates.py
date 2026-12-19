"""Builds the branded Supabase auth email templates in email-templates/.
Run:  python3 tools/email_templates.py   then paste each file into Supabase: Authentication > Emails > Templates.
Supabase fills in {{ .ConfirmationURL }}, {{ .Email }} and {{ .NewEmail }} when it sends."""
import os
OUT = os.path.join(os.path.dirname(__file__), '..', 'email-templates')
SITE = 'https://chalklinestudy.com'

def layout(preheader, emoji, heading, body_html, button, note):
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>{heading}</title></head>
<body style="margin:0;padding:0;background:#EEF4FF;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">{preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF4FF;padding:28px 12px"><tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
    <tr><td align="center" style="padding:0 0 18px">
      <a href="{SITE}" style="text-decoration:none;color:#1D2330"><img src="{SITE}/icon-192.png" width="44" height="44" alt="" style="vertical-align:middle;border:0;border-radius:10px">
      <span style="font-size:22px;font-weight:800;vertical-align:middle;padding-left:8px;color:#1D2330">Chalkline</span></a>
    </td></tr>
    <tr><td style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 10px 30px rgba(29,78,216,.08)">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        <tr><td style="background:#2563EB;background-image:linear-gradient(135deg,#3B82F6,#1D4ED8);padding:28px 28px 24px;text-align:center;color:#ffffff;border-radius:20px 20px 0 0">
          <div style="font-size:40px;line-height:1">{emoji}</div>
          <div style="font-size:23px;font-weight:800;margin-top:10px;line-height:1.25">{heading}</div>
        </td></tr>
        <tr><td style="padding:26px 30px 6px;font-size:16px;line-height:1.55;color:#1D2330">{body_html}</td></tr>
        <tr><td align="center" style="padding:18px 30px 8px">
          <a href="{{{{ .ConfirmationURL }}}}" style="display:inline-block;background:#2563EB;color:#ffffff;text-decoration:none;font-weight:800;font-size:16px;padding:14px 32px;border-radius:999px">{button}</a>
        </td></tr>
        <tr><td style="padding:14px 30px 6px;font-size:13px;line-height:1.5;color:#5B6270">If the button doesn't work, copy this link into your browser:<br>
          <a href="{{{{ .ConfirmationURL }}}}" style="color:#2563EB;word-break:break-all">{{{{ .ConfirmationURL }}}}</a></td></tr>
        <tr><td style="padding:14px 30px 26px;font-size:13px;line-height:1.5;color:#8A909C">{note}</td></tr>
      </table>
    </td></tr>
    <tr><td align="center" style="padding:18px 12px 0;font-size:12px;line-height:1.6;color:#8A909C">
      Chalkline · your AI tutor on a live whiteboard<br>
      Questions? Just reply, or write to <a href="mailto:hello@chalklinestudy.com" style="color:#5B6270">hello@chalklinestudy.com</a>
    </td></tr>
  </table>
</td></tr></table>
</body></html>
'''

T = {
 'confirm-signup.html': ('Confirm your email', layout(
    'One tap to confirm your email and start learning with Emma.', '✏️', 'Confirm your email',
    'Hi there,<br><br>Thanks for signing up to Chalkline! Tap the button below to confirm <strong>{{ .Email }}</strong>. You\'ll be signed in straight away, and Emma will be ready at the whiteboard.',
    'Confirm my email',
    "Didn't sign up? You can safely ignore this email: no account is created until the email is confirmed.")),
 'reset-password.html': ('Reset your Chalkline password', layout(
    'Choose a new password for your Chalkline account.', '🔑', 'Reset your password',
    'Hi there,<br><br>Someone (hopefully you) asked to reset the password for <strong>{{ .Email }}</strong>. Tap the button below to choose a new one. The link works once and expires after an hour.',
    'Choose a new password',
    "Didn't ask for this? Ignore this email and your password stays the same. Nobody can change it without this link.")),
 'change-email.html': ('Confirm your new email address', layout(
    'Confirm the new email address for your Chalkline account.', '📬', 'Confirm your new email',
    'Hi there,<br><br>You asked to change your Chalkline email from <strong>{{ .Email }}</strong> to <strong>{{ .NewEmail }}</strong>. Tap the button below to confirm the change.',
    'Confirm new email',
    "Didn't ask for this? Ignore this email and your account keeps its current address. If you're worried, write to hello@chalklinestudy.com.")),
}

os.makedirs(OUT, exist_ok=True)
for name, (subject, html) in T.items():
    with open(os.path.join(OUT, name), 'w') as f: f.write(html)
with open(os.path.join(OUT, 'README.md'), 'w') as f:
    f.write('# Chalkline sign-in email templates\n\nPaste these into Supabase: **Authentication → Emails → Templates**. For each template, set the subject and replace the whole message body with the file\'s contents. They are generated by `tools/email_templates.py`; change that script, not these files.\n\n| Supabase template | Subject | File |\n|---|---|---|\n')
    for name, label in [('confirm-signup.html','Confirm signup'),('reset-password.html','Reset password'),('change-email.html','Change email address')]:
        f.write(f'| {label} | {T[name][0]} | `{name}` |\n')
    f.write('\nThe logo loads from https://chalklinestudy.com/icon-192.png, so keep that file on the site.\n')
print('wrote', len(T), 'templates')
