import cv2, os
from django.conf import settings
from sklearn.neighbors import KNeighborsClassifier
from django.utils import timezone
from .models import Student, AttendanceLog

# Robust cascade
face_cascade = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_alt2.xml"
)

def extract_face_features(image_path):
    img = cv2.imread(image_path)
    if img is None:
        return None
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(50, 50))
    if len(faces) == 0:
        return None
    (x, y, w, h) = max(faces, key=lambda f: f[2] * f[3])
    face = gray[y:y+h, x:x+w]
    face_resized = cv2.resize(face, (100, 100))
    return face_resized.flatten()

def train_knn_classifier(batch):
    features, labels = [], []
    media_path = os.path.join(settings.MEDIA_ROOT, "images")
    for student in Student.objects.filter(batch=batch):
        img_path = os.path.join(media_path, os.path.basename(student.photo.name))
        if os.path.exists(img_path):
            face_features = extract_face_features(img_path)
            if face_features is not None:
                features.append(face_features)
                labels.append(student.name)
    if not features:
        raise ValueError("No valid student face images found for training.")
    n_neighbors = min(3, len(features))
    knn_clf = KNeighborsClassifier(n_neighbors=n_neighbors)
    knn_clf.fit(features, labels)
    return knn_clf

# def mark_attendance_for_student(name, batch):
#     try:
#         student = Student.objects.get(name=name, batch=batch)
#         today = timezone.now().date()
#         already_logged = AttendanceLog.objects.filter(student=student, date=today).exists()
#         if not already_logged:
#             student.mark_attendance()
#             AttendanceLog.objects.create(
#                 student=student,
#                 date=today,
#                 time=timezone.now().time()
#             )
#     except Student.DoesNotExist:
#         pass
