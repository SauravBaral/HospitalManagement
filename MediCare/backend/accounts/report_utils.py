"""PDF report generation using ReportLab."""
import io
from datetime import date
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer


def generate_report_pdf(report_type):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=0.5 * inch, bottomMargin=0.5 * inch)
    styles = getSampleStyleSheet()
    elements = []

    title = f"Medicare Connect — {report_type.replace('_', ' ').title()} Report"
    elements.append(Paragraph(title, styles['Title']))
    elements.append(Paragraph(f"Generated on: {date.today().strftime('%B %d, %Y')}", styles['Normal']))
    elements.append(Spacer(1, 20))

    if report_type == 'appointments':
        elements += _appointments_report(styles)
    elif report_type == 'users':
        elements += _users_report(styles)
    elif report_type == 'leaves':
        elements += _leaves_report(styles)
    else:
        elements.append(Paragraph("Unknown report type.", styles['Normal']))

    doc.build(elements)
    buffer.seek(0)
    return buffer


def _table_style():
    return TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e40af')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 9),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
        ('TOPPADDING', (0, 0), (-1, 0), 8),
        ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor('#f8fafc')),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#f1f5f9')]),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
        ('FONTSIZE', (0, 1), (-1, -1), 8),
        ('TOPPADDING', (0, 1), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 1), (-1, -1), 5),
    ])


def _appointments_report(styles):
    from appointments.models import Appointment
    elements = []
    total = Appointment.objects.count()
    elements.append(Paragraph(f"Total Appointments: {total}", styles['Normal']))
    elements.append(Spacer(1, 10))

    data = [['#', 'Patient', 'Doctor', 'Date', 'Time', 'Status']]
    for i, a in enumerate(Appointment.objects.select_related('patient', 'doctor').order_by('-date')[:200], 1):
        data.append([
            str(i),
            a.patient.get_full_name(),
            f"Dr. {a.doctor.get_full_name()}",
            str(a.date),
            a.time_slot,
            a.status.capitalize(),
        ])

    if len(data) > 1:
        t = Table(data, colWidths=[30, 120, 120, 80, 80, 70])
        t.setStyle(_table_style())
        elements.append(t)
    else:
        elements.append(Paragraph("No appointments found.", styles['Normal']))
    return elements


def _users_report(styles):
    from django.contrib.auth import get_user_model
    User = get_user_model()
    elements = []
    for role in ['admin', 'doctor', 'receptionist', 'patient']:
        users = User.objects.filter(role=role).order_by('first_name')
        elements.append(Paragraph(f"{role.capitalize()}s ({users.count()})", styles['Heading3']))
        elements.append(Spacer(1, 5))
        data = [['#', 'Name', 'Email', 'Phone', 'Status']]
        for i, u in enumerate(users[:100], 1):
            data.append([str(i), u.get_full_name(), u.email, u.phone or '-',
                         'Active' if u.is_active else 'Inactive'])
        if len(data) > 1:
            t = Table(data, colWidths=[30, 140, 160, 100, 60])
            t.setStyle(_table_style())
            elements.append(t)
        elements.append(Spacer(1, 15))
    return elements


def _leaves_report(styles):
    from leaves.models import LeaveRequest
    elements = []
    total = LeaveRequest.objects.count()
    elements.append(Paragraph(f"Total Leave Requests: {total}", styles['Normal']))
    elements.append(Spacer(1, 10))

    data = [['#', 'Staff', 'Role', 'From', 'To', 'Days', 'Status']]
    for i, lr in enumerate(LeaveRequest.objects.select_related('user').order_by('-created_at')[:200], 1):
        data.append([
            str(i),
            lr.user.get_full_name(),
            lr.user.role.capitalize(),
            str(lr.start_date),
            str(lr.end_date),
            str(lr.days),
            lr.status.capitalize(),
        ])

    if len(data) > 1:
        t = Table(data, colWidths=[30, 110, 70, 75, 75, 40, 70])
        t.setStyle(_table_style())
        elements.append(t)
    else:
        elements.append(Paragraph("No leave requests found.", styles['Normal']))
    return elements
