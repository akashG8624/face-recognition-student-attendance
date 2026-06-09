from django.urls import path
from . import views

urlpatterns = [
    path("students/", views.students_list),
    path("students/<int:pk>/", views.student_detail),
    path("attendance-knn/", views.start_knn_attendance),
    path("send-email/", views.send_email),
    path("attendance-report/", views.attendance_report),
    path("batches/", views.batch_list),   # <-- new endpoint
]
