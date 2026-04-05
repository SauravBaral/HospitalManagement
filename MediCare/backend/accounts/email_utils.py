from django.core.mail import send_mail
from django.conf import settings
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from django.contrib.auth.tokens import default_token_generator


def send_verification_email(user):
    """Send email verification link to newly registered patient."""
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)
    verify_url = f"http://localhost:5173/verify-email?uid={uid}&token={token}"

    send_mail(
        subject='Verify Your Email — Medicare Connect',
        message=f"""Dear {user.first_name or user.username},

Thank you for registering at Medicare Connect Hospital Management System.

Please verify your email address by clicking the link below:

{verify_url}

This link will expire in 24 hours.

If you did not register, please ignore this email.

Regards,
Medicare Connect Team
""",
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=True,
    )


def send_doctor_credentials_email(email, first_name, last_name, username, password):
    """Send login credentials to newly created doctor."""
    send_mail(
        subject='Your Doctor Account — Medicare Connect',
        message=f"""Dear Dr. {first_name} {last_name},

Your doctor account has been created on Medicare Connect Hospital Management System by the administrator.

Your Login Credentials:
  Email:    {email}
  Username: {username}
  Password: {password}

Login at: http://localhost:5173

For security, please change your password after your first login.

Regards,
Medicare Connect Admin Team
""",
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[email],
        fail_silently=True,
    )
