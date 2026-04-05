from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Appointment


@receiver(post_save, sender=Appointment)
def appointment_notification(sender, instance, created, **kwargs):
    try:
        from accounts.models import Notification

        if created:
            Notification.objects.create(
                user=instance.patient,
                title='Appointment Booked',
                message=f'Your appointment with Dr. {instance.doctor.get_full_name()} on {instance.date} at {instance.time_slot} has been booked. Status: Pending.',
                type='appointment',
            )
            Notification.objects.create(
                user=instance.doctor,
                title='New Appointment Request',
                message=f'New appointment request from {instance.patient.get_full_name()} on {instance.date} at {instance.time_slot}. Reason: {instance.reason}',
                type='appointment',
            )
        else:
            status_messages = {
                'confirmed': ('Appointment Confirmed', f'Your appointment with Dr. {instance.doctor.get_full_name()} on {instance.date} has been confirmed.'),
                'cancelled': ('Appointment Cancelled', f'Your appointment with Dr. {instance.doctor.get_full_name()} on {instance.date} has been cancelled.'),
                'completed': ('Appointment Completed', f'Your appointment with Dr. {instance.doctor.get_full_name()} on {instance.date} has been completed.'),
            }
            if instance.status in status_messages:
                title, message = status_messages[instance.status]
                Notification.objects.create(
                    user=instance.patient, title=title, message=message, type='appointment',
                )

            # Auto-generate bill when appointment is completed
            if instance.status == 'completed':
                _auto_generate_bill(instance)
    except Exception:
        pass


def _auto_generate_bill(appointment):
    """Create a bill automatically when appointment is completed."""
    from billing.models import Bill

    # Don't create duplicate bills
    if Bill.objects.filter(appointment=appointment).exists():
        return

    # Get doctor's consultation fee
    fee = 0
    try:
        fee = float(appointment.doctor.doctor_profile.consultation_fee)
    except Exception:
        fee = 500  # default fallback

    doctor_name = f"Dr. {appointment.doctor.get_full_name()}"
    items = [{'description': f'Consultation - {doctor_name}', 'quantity': 1, 'unitPrice': fee, 'total': fee}]

    bill = Bill.objects.create(
        patient=appointment.patient,
        appointment=appointment,
        items=items,
        subtotal=fee,
        tax=0,
        discount=0,
        total=fee,
    )

    # Notify patient about the bill
    from accounts.models import Notification
    Notification.objects.create(
        user=appointment.patient,
        title='New Bill Generated',
        message=f'A bill of Rs. {fee} has been generated for your appointment with {doctor_name} on {appointment.date}.',
        type='bill',
    )
