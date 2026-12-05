from django.db.models import Sum
from django.http import HttpResponse
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from bookings.models import Booking
from fleet.models import Vehicle, Route, Trip
from accounts.models import User
from openpyxl import Workbook
from reportlab.pdfgen import canvas
from io import BytesIO

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def summary(request):
    return Response({"users":User.objects.count(),"vehicles":Vehicle.objects.count(),
        "routes":Route.objects.filter(is_active=True).count(),
        "trips":Trip.objects.filter(status="scheduled").count(),
        "bookings":Booking.objects.count(),
        "revenue":str(Booking.objects.filter(status="confirmed").aggregate(total=Sum("total_amount"))["total"] or 0)})

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def export_report(request):
    fmt=request.query_params.get("format","xlsx")
    rows=[("Metric","Value"),("Users",User.objects.count()),("Vehicles",Vehicle.objects.count()),
        ("Routes",Route.objects.count()),("Confirmed revenue",
        str(Booking.objects.filter(status="confirmed").aggregate(total=Sum("total_amount"))["total"] or 0))]
    if fmt=="pdf":
        output=BytesIO(); pdf=canvas.Canvas(output); y=800
        pdf.drawString(72,y,"OPBTMS Operational Report"); y-=30
        for label,value in rows:
            pdf.drawString(72,y,f"{label}: {value}"); y-=20
        pdf.save()
        response=HttpResponse(output.getvalue(),content_type="application/pdf")
        response["Content-Disposition"]="attachment; filename=opbtms-report.pdf"
        return response
    workbook=Workbook(); sheet=workbook.active; sheet.title="OPBTMS Report"
    for row in rows: sheet.append(row)
    output=BytesIO(); workbook.save(output)
    response=HttpResponse(output.getvalue(),content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
    response["Content-Disposition"]="attachment; filename=opbtms-report.xlsx"
    return response
