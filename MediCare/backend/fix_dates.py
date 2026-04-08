import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'medicare_backend.settings')
django.setup()

from billing.models import Bill
from django.utils import timezone

fixed = 0
for b in Bill.objects.all():
    if b.paid_at:
        b.paid_at = timezone.now()
        b.save(update_fields=['paid_at'])
        fixed += 1
print(f'Fixed {fixed} bills')
