from django.db import models
from django.utils import timezone

class Student(models.Model):
    name = models.CharField(max_length=50)
    dob = models.DateField()
    email = models.EmailField()
    batch = models.CharField(max_length=50)
    photo = models.ImageField(upload_to="images/")
    attendance = models.BooleanField(default=False)

    def mark_attendance(self):
        self.attendance = True
        self.save()

    def __str__(self):
        return f"{self.name} - {self.batch}"


class AttendanceLog(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    date = models.DateField(default=timezone.now)
    time = models.TimeField(default=timezone.now)

    class Meta:
        unique_together = ("student", "date")

    def __str__(self):
        return f"{self.student.name} - {self.date}"


