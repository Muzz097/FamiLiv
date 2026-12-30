<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Household invitation</title>
</head>
<body style="margin:0;padding:32px;background:#F4F2EB;color:#102B46;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#FFFDF8;border:1px solid #DCD8CC;border-radius:14px;">
        <tr>
            <td style="padding:32px;">
                <p style="margin:0 0 8px;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:#5F7285;">FamiLiv</p>
                <h1 style="margin:0 0 16px;font-size:26px;line-height:1.25;">You're invited to {{ $householdName }}</h1>
                <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">
                    {{ $invitation->creator?->name ?? 'A household owner' }} invited <strong>{{ $invitation->email }}</strong>
                    to join <strong>{{ $householdName }}</strong> as <strong>{{ $roleLabel }}</strong>.
                </p>
                <p style="margin:0 0 24px;font-size:15px;line-height:1.6;">
                    Open the invitation to review the details and choose whether to accept or decline.
                </p>
                <p style="margin:0 0 24px;">
                    <a href="{{ $inviteUrl }}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#3478D4;color:#FFFFFF;text-decoration:none;font-weight:bold;">
                        Review invitation
                    </a>
                </p>
                <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#5F7285;">
                    This invitation expires {{ $expiresAt ?? 'in 48 hours' }}. If the button does not work, copy this link into your browser:
                </p>
                <p style="margin:0;font-size:12px;line-height:1.6;word-break:break-all;color:#40566B;">{{ $inviteUrl }}</p>
            </td>
        </tr>
    </table>
</body>
</html>
