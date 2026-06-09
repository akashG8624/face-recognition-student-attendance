from rest_framework import serializers
from .models import Student, AttendanceLog

class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = "__all__"

from rest_framework import serializers
from .models import AttendanceLog

class AttendanceLogSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(
        source="student.name",
        read_only=True
    )

    class Meta:
        model = AttendanceLog
        fields = [
            "id",
            "student",
            "student_name",
            "date",
            "time",
        ]

from rest_framework import serializers

class AttendanceReportSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    email = serializers.EmailField()
    batch = serializers.CharField()
    present = serializers.BooleanField()
    total_lectures = serializers.IntegerField()
    attended_lectures = serializers.IntegerField()
    attendance_percentage = serializers.FloatField()