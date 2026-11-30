from django.db import models

class ContactMessage(models.Model):
    name = models.CharField(max_length=80)
    email = models.EmailField()
    project_type = models.CharField(max_length=80, blank=True)
    message = models.TextField(max_length=2000)
    created_at = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} — {self.created_at:%Y-%m-%d}"
