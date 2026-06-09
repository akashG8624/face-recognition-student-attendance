from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.core.mail import send_mail
from django.conf import settings
from .models import Student
from .serializers import StudentSerializer
from .knn_attendance import train_knn_classifier, face_cascade
import cv2

@api_view(["GET", "POST"])
def students_list(request):
    if request.method == "GET":
        students = Student.objects.all()
        serializer = StudentSerializer(students, many=True)
        return Response(serializer.data)
    elif request.method == "POST":
        serializer = StudentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(["PUT", "DELETE"])
def student_detail(request, pk):
    try:
        student = Student.objects.get(pk=pk)
    except Student.DoesNotExist:
        return Response({"error": "Student not found"}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "PUT":
        serializer = StudentSerializer(student, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    elif request.method == "DELETE":
        student.delete()
        return Response({"status": "Deleted"}, status=status.HTTP_204_NO_CONTENT)

from .models import Student, AttendanceLog
from django.utils import timezone

def mark_attendance_for_student(name, batch):
    try:
        student = Student.objects.get(name=name, batch=batch)

        attendance, created = AttendanceLog.objects.get_or_create(
            student=student,
            date=timezone.now().date(),
            defaults={
                "time": timezone.now().time()
            }
        )

        if created:
            student.attendance = True
            student.save()

        return created

    except Student.DoesNotExist:
        return False


@api_view(["GET"])
def start_knn_attendance(request):
    batch = request.GET.get("batch")

    if not batch:
        return Response(
            {"error": "Batch parameter required"},
            status=400
        )

    students = Student.objects.filter(batch=batch)

    if not students.exists():
        return Response(
            {"error": f"No students found in batch {batch}"},
            status=400
        )

    try:
        knn_clf = train_knn_classifier(batch)
    except ValueError as e:
        return Response({"error": str(e)}, status=400)

    cap = cv2.VideoCapture(0)

    if not cap.isOpened():
        return Response(
            {"error": "Webcam not accessible"},
            status=400
        )

    results = []
    present_names = set()
    marked_students = set()  # Prevent duplicate marking in same session

    try:
        while True:
            ret, frame = cap.read()

            if not ret:
                break

            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

            faces = face_cascade.detectMultiScale(
                gray,
                scaleFactor=1.1,
                minNeighbors=5,
                minSize=(50, 50)
            )

            for (x, y, w, h) in faces:
                try:
                    face = gray[y:y+h, x:x+w]
                    face_resized = cv2.resize(face, (100, 100))
                    face_flatten = face_resized.flatten().reshape(1, -1)

                    name = knn_clf.predict(face_flatten)[0]

                    color = (0, 255, 0)

                    if name in marked_students:
                        text = f"{name} (Already Marked)"
                    else:
                        text = f"{name} (Press C)"

                    cv2.rectangle(
                        frame,
                        (x, y),
                        (x + w, y + h),
                        color,
                        2
                    )

                    cv2.putText(
                        frame,
                        text,
                        (x, y - 10),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.7,
                        color,
                        2
                    )

                except Exception as e:
                    print("Prediction error:", e)

            cv2.imshow("Attendance System", frame)

            key = cv2.waitKey(1) & 0xFF

            # Press C to confirm attendance
            if key == ord("c"):
                for (x, y, w, h) in faces:
                    try:
                        face = gray[y:y+h, x:x+w]
                        face_resized = cv2.resize(face, (100, 100))
                        face_flatten = face_resized.flatten().reshape(1, -1)

                        name = knn_clf.predict(face_flatten)[0]

                        # Skip if already marked in this session
                        if name in marked_students:
                            continue

                        created = mark_attendance_for_student(
                            name,
                            batch
                        )

                        marked_students.add(name)
                        present_names.add(name)

                        student = Student.objects.get(
                            name=name,
                            batch=batch
                        )

                        results.append({
                            "name": student.name,
                            "email": student.email,
                            "batch": student.batch,
                            "present": True,
                            "attendance_created": created
                        })

                    except Exception as e:
                        print("Attendance marking error:", e)

            # Press Q to quit
            if key == ord("q"):
                break

    finally:
        cap.release()
        cv2.destroyAllWindows()

    # Add absent students
    for student in students:
        if student.name not in present_names:
            results.append({
                "name": student.name,
                "email": student.email,
                "batch": student.batch,
                "present": False
            })

    return Response(results)

@api_view(["POST"])
def send_email(request):
    to = request.data.get("to")
    subject = request.data.get("subject")
    body = request.data.get("body")
    if not to or not subject or not body:
        return Response({"error": "Missing fields"}, status=status.HTTP_400_BAD_REQUEST)
    send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [to])
    return Response({"status": "Email sent"})


from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Student, AttendanceLog

@api_view(["GET"])
def attendance_report(request):

    batch = request.GET.get("batch")
    date = request.GET.get("date")

    if not batch or not date:
        return Response(
            {"error": "batch and date required"},
            status=400
        )

    students = Student.objects.filter(batch=batch)

    total_lectures = AttendanceLog.objects.filter(
        student__batch=batch
    ).values("date").distinct().count()

    report = []

    for student in students:

        attended = AttendanceLog.objects.filter(
            student=student
        ).count()

        present = AttendanceLog.objects.filter(
            student=student,
            date=date
        ).exists()

        percentage = (
            round((attended / total_lectures) * 100, 2)
            if total_lectures > 0 else 0
        )

        report.append({
            "id": student.id,
            "name": student.name,
            "email": student.email,
            "batch": student.batch,
            "present": present,
            "total_lectures": total_lectures,
            "attended_lectures": attended,
            "attendance_percentage": percentage
        })

    return Response(report)


from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Student

@api_view(["GET"])
def batch_list(request):
    batches = Student.objects.values_list("batch", flat=True).distinct()
    return Response(list(batches))
